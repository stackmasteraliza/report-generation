import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import Dropdown from "../../components/Dropdown";
import Modal from "../../components/Modal";
import TemplateSelectionModal from "../../components/TemplateSelectionModal";
import ImageCropModal from "../../components/ImageCropModal";
import useModal from "../../hooks/useModal";
import { toast } from "sonner";
import {
  createWinner,
  getWinner,
  updateWinner,
  getCategoriesByTemplate,
  generateWinnerAiContent,
} from "../../services/winnersService";
import {
  uploadImage,
  extractTextFromDocument,
  uploadImagesParallel,
  uploadPdfsToOpenAIDirectly,
  testOpenAIFileReadability,
} from "../../services/uploadService";
import Skeleton from "../../components/skeletons/Skeleton";
import AddWinnerSkeleton from "../../components/skeletons/AddWinnerSkeleton";
import {
  applyProfileImageBackground,
  processProfileImageFile,
} from "../../utils/profileImageProcessing";
import "@fortawesome/fontawesome-free/css/all.min.css";

const PROFILE_IMAGE_BG_WHITE = "#ffffff";
const PROFILE_IMAGE_BG_BLACK = "#000000";

const AddWinner = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = !!id;
  const { isOpen, modalConfig, showModal, hideModal } = useModal();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [processingDocument, setProcessingDocument] = useState(false);
  const [transcriptInputMethod, setTranscriptInputMethod] = useState("text");
  const [uploadedDocument, setUploadedDocument] = useState(null);
  const [pdfUploadProgress, setPdfUploadProgress] = useState(0);
  const [pdfUploadStatus, setPdfUploadStatus] = useState("");
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoriesSource, setCategoriesSource] = useState(""); // 'api' or 'fallback'
  const [regeneratingAI, setRegeneratingAI] = useState(false);
  const [testingReadability, setTestingReadability] = useState(false);
  const [readabilityResults, setReadabilityResults] = useState(null);
  const [isDraggingPdf, setIsDraggingPdf] = useState(false);
  const [isDraggingTranscript, setIsDraggingTranscript] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const [isWinnerCropModalOpen, setIsWinnerCropModalOpen] = useState(false);
  const [winnerCropImageSrc, setWinnerCropImageSrc] = useState("");

  // Template selection modal
  const [showTemplateModal, setShowTemplateModal] = useState(!isEditMode);
  const [templateSelected, setTemplateSelected] = useState(false);

  // Track if form has been modified
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);

  // Note: Unsaved-changes popups removed — navigate directly

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    title: "",
    companyName: "",
    category: "",
    categoryShort: "",
    templateType: "",
    year: "",
    winnerPhoto: null,
    companyLogo: null,
    interviewTranscript: "",
    documents: [],
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [photoSourceFile, setPhotoSourceFile] = useState(null);
  const [photoReadyForBackground, setPhotoReadyForBackground] = useState(false);
  const [photoHasTransparency, setPhotoHasTransparency] = useState(false);
  const [photoManualBackgroundEnabled, setPhotoManualBackgroundEnabled] =
    useState(false);
  const [photoBackgroundColor, setPhotoBackgroundColor] = useState(
    PROFILE_IMAGE_BG_WHITE,
  );
  const [photoProcessing, setPhotoProcessing] = useState(false);

  // Store previous photo state for crop modal cancellation
  const [previousPhotoState, setPreviousPhotoState] = useState(null);

  // Field-level validation errors
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    title: "",
    companyName: "",
    category: "",
    companyLogo: "",
  });

  // Refs for scrolling to error fields
  const nameRef = useRef(null);
  const titleRef = useRef(null);
  const companyNameRef = useRef(null);
  const categoryRef = useRef(null);
  const yearRef = useRef(null);
  const winnerPhotoRef = useRef(null);
  const companyLogoRef = useRef(null);
  const transcriptRef = useRef(null);
  const pdfDocumentsRef = useRef(null);

  // Template configuration
  const getTemplateConfig = (templateType) => {
    const configs = {
      LEADERSHIP: {
        name: "Leadership",
        color: "teal",
        icon: "fa-user-tie",
        bgColor: "bg-teal-50",
        borderColor: "border-teal-300",
        textColor: "text-teal-700",
        pages: 17,
        description: "Individual award - company details are optional",
      },
      ENTERPRISE: {
        name: "Enterprise",
        color: "teal",
        icon: "fa-building",
        bgColor: "bg-teal-50",
        borderColor: "border-teal-300",
        textColor: "text-teal-700",
        pages: 17,
        description: "Company award - individual name is optional",
      },
      SUSTAINABILITY: {
        name: "Sustainability",
        color: "teal",
        icon: "fa-leaf",
        bgColor: "bg-teal-50",
        borderColor: "border-teal-300",
        textColor: "text-teal-700",
        pages: "Dynamic",
        description: "Company award - individual name is optional",
      },
      NON_WINNER: {
        name: "Non-Winner",
        color: "teal",
        icon: "fa-certificate",
        bgColor: "bg-teal-50",
        borderColor: "border-teal-300",
        textColor: "text-teal-700",
        pages: 7,
        description: "Provide either individual or company name",
      },
    };
    return configs[templateType] || configs.LEADERSHIP;
  };

  // Handle template parameter from URL
  useEffect(() => {
    const templateParam = searchParams.get("template");
    if (templateParam && !isEditMode && !templateSelected) {
      handleTemplateSelect(templateParam);
    }
  }, [searchParams, isEditMode, templateSelected]);

  // Load categories when template type changes
  useEffect(() => {
    if (!formData.templateType) return;

    const loadCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await getCategoriesByTemplate(formData.templateType);
        setCategories(response.categories || []);
        setCategoriesSource("api"); // Mark as API source
        // Clear selected category when template changes - REMOVED: This was causing the issue in edit mode
        // setFormData((prev) => ({ ...prev, category: "" }));
      } catch (err) {
        // Fallback to static categories if API fails
        const fallbackCategories = getFallbackCategories(formData.templateType);
        setCategories(fallbackCategories);
        setCategoriesSource("fallback"); // Mark as fallback source
        setCategoriesSource("fallback"); // Mark as fallback source
        // setFormData(prev => ({ ...prev, category: '' })); // REMOVED: Don't clear category here
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, [formData.templateType]);

  // Load winner data for edit mode
  useEffect(() => {
    if (!isEditMode) return;

    const loadWinner = async () => {
      try {
        setLoading(true);
        const winner = await getWinner(id);

        // Fetch file names from OpenAI if there are uploaded files
        let documentsWithNames = [];
        if (winner.uploadedFileIds && winner.uploadedFileIds.length > 0) {
          try {
            const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
            if (openaiApiKey) {
              // Fetch file details from OpenAI for each file ID
              const fileDetailsPromises = winner.uploadedFileIds.map(
                async (fileId, index) => {
                  try {
                    const response = await fetch(
                      `https://api.openai.com/v1/files/${fileId}`,
                      {
                        headers: {
                          Authorization: `Bearer ${openaiApiKey}`,
                        },
                      },
                    );

                    if (response.ok) {
                      const fileData = await response.json();
                      return {
                        id: fileId,
                        name: fileData.filename || `Document ${index + 1}`,
                        size: fileData.bytes || 0,
                        fileId: fileId,
                        status: "uploaded",
                        file: null,
                      };
                    } else {
                      // Fallback if API call fails
                      return {
                        id: fileId,
                        name: `Document ${index + 1}`,
                        size: 0,
                        fileId: fileId,
                        status: "uploaded",
                        file: null,
                      };
                    }
                  } catch (err) {
                    return {
                      id: fileId,
                      name: `Document ${index + 1}`,
                      size: 0,
                      fileId: fileId,
                      status: "uploaded",
                      file: null,
                    };
                  }
                },
              );

              documentsWithNames = await Promise.all(fileDetailsPromises);
            } else {
              // No API key, use generic names
              documentsWithNames = winner.uploadedFileIds.map(
                (fileId, index) => ({
                  id: fileId,
                  name: `Document ${index + 1}`,
                  size: 0,
                  fileId: fileId,
                  status: "uploaded",
                  file: null,
                }),
              );
            }
          } catch (err) {
            // Fallback to generic names
            documentsWithNames = winner.uploadedFileIds.map(
              (fileId, index) => ({
                id: fileId,
                name: `Document ${index + 1}`,
                size: 0,
                fileId: fileId,
                status: "uploaded",
                file: null,
              }),
            );
          }
        }

        // Populate form data
        setFormData({
          name: winner.name || "",
          title: winner.title || "",
          companyName: winner.companyName || "",
          category: winner.category || "",
          categoryShort: winner.categoryShort || "",
          templateType: winner.templateType || "LEADERSHIP",
          year: winner.year || "",
          winnerPhoto: winner.winnerPhoto || null,
          companyLogo: winner.companyLogo || null,
          interviewTranscript: winner.interviewTranscript || "",
          documents: documentsWithNames,
        });

        // Set previews
        if (winner.winnerPhoto) setPhotoPreview(winner.winnerPhoto);
        if (winner.companyLogo) setLogoPreview(winner.companyLogo);

        setPhotoSourceFile(null);
        setPhotoReadyForBackground(false);
        setPhotoHasTransparency(false);
        setPhotoManualBackgroundEnabled(false);
        setPhotoBackgroundColor(PROFILE_IMAGE_BG_WHITE);

        setTemplateSelected(true);
        setShowTemplateModal(false);

        // Store initial form data for comparison
        setInitialFormData({
          name: winner.name || "",
          title: winner.title || "",
          companyName: winner.companyName || "",
          category: winner.category || "",
          categoryShort: winner.categoryShort || "",
          templateType: winner.templateType || "LEADERSHIP",
          year: winner.year || "",
          winnerPhoto: winner.winnerPhoto || null,
          companyLogo: winner.companyLogo || null,
          interviewTranscript: winner.interviewTranscript || "",
          documents: documentsWithNames,
        });
      } catch (err) {
        setError("Failed to load winner details");
        showModal({
          title: "Error",
          message: "Failed to load winner details. redirecting to list...",
          type: "error",
          onConfirm: () => navigate("/winners"),
        });
      } finally {
        setLoading(false);
      }
    };

    loadWinner();
  }, [id, isEditMode, navigate]);

  // Fallback categories when API is unavailable
  const getFallbackCategories = (templateType) => {
    const leadershipCategories = [
      {
        value: "OUTSTANDING_LEADERS_IN_ASIA",
        label: "Outstanding Leaders in Asia",
      },
      {
        value: "ASIAS_MOST_INSPIRING_EXECUTIVES",
        label: "Asia's Most Inspiring Executives",
      },
      { value: "TECHNOLOGY_PIONEER", label: "Technology Pioneer" },
      { value: "INNOVATION_LEADER", label: "Innovation Leader" },
      {
        value: "DIGITAL_TRANSFORMATION_LEADER",
        label: "Digital Transformation Leader",
      },
      {
        value: "CUSTOMER_EXPERIENCE_EXCELLENCE",
        label: "Customer Experience Excellence",
      },
      { value: "SUPPLY_CHAIN_EXCELLENCE", label: "Supply Chain Excellence" },
      {
        value: "FINANCIAL_SERVICES_INNOVATION",
        label: "Financial Services Innovation",
      },
      { value: "HEALTHCARE_INNOVATION", label: "Healthcare Innovation" },
      { value: "EDUCATION_EXCELLENCE", label: "Education Excellence" },
      {
        value: "EMERGING_LEADER_OF_THE_YEAR",
        label: "Emerging Leader of the Year",
      },
    ];

    const enterpriseCategories = [
      { value: "BEST_ENTERPRISE_IN_ASIA", label: "Best Enterprise in Asia" },
      {
        value: "CORPORATE_EXCELLENCE_AWARD",
        label: "Corporate Excellence Award",
      },
      {
        value: "INDUSTRY_LEADERSHIP_AWARD",
        label: "Industry Leadership Award",
      },
      {
        value: "BUSINESS_INNOVATION_AWARD",
        label: "Business Innovation Award",
      },
      { value: "MARKET_LEADER_AWARD", label: "Market Leader Award" },
      {
        value: "ENTERPRISE_TECHNOLOGY_EXCELLENCE",
        label: "Enterprise Technology Excellence",
      },
      {
        value: "CORPORATE_SOCIAL_RESPONSIBILITY",
        label: "Corporate Social Responsibility",
      },
      { value: "RETAIL_EXCELLENCE", label: "Retail Excellence" },
      { value: "MANUFACTURING_EXCELLENCE", label: "Manufacturing Excellence" },
      { value: "REAL_ESTATE_INNOVATION", label: "Real Estate Innovation" },
      { value: "HOSPITALITY_EXCELLENCE", label: "Hospitality Excellence" },
      {
        value: "TRANSPORTATION_LOGISTICS_EXCELLENCE",
        label: "Transportation & Logistics Excellence",
      },
      {
        value: "ENERGY_UTILITIES_INNOVATION",
        label: "Energy & Utilities Innovation",
      },
      {
        value: "TELECOMMUNICATIONS_EXCELLENCE",
        label: "Telecommunications Excellence",
      },
      {
        value: "MEDIA_ENTERTAINMENT_INNOVATION",
        label: "Media & Entertainment Innovation",
      },
      {
        value: "AGRICULTURE_FOOD_INNOVATION",
        label: "Agriculture & Food Innovation",
      },
      { value: "FINTECH_INNOVATION", label: "Fintech Innovation" },
      { value: "HEALTHTECH_INNOVATION", label: "Healthtech Innovation" },
    ];

    const sustainabilityCategories = [
      { value: "SUSTAINABILITY_CHAMPION", label: "Sustainability Champion" },
      { value: "ENVIRONMENTAL_EXCELLENCE", label: "Environmental Excellence" },
      { value: "SOCIAL_IMPACT_LEADER", label: "Social Impact Leader" },
      { value: "GREEN_INNOVATION_AWARD", label: "Green Innovation Award" },
      {
        value: "SUSTAINABLE_BUSINESS_PRACTICES",
        label: "Sustainable Business Practices",
      },
      { value: "CLIMATE_ACTION_LEADER", label: "Climate Action Leader" },
      { value: "CIRCULAR_ECONOMY_PIONEER", label: "Circular Economy Pioneer" },
      { value: "ESG_EXCELLENCE_AWARD", label: "ESG Excellence Award" },
      {
        value: "CARBON_NEUTRAL_ACHIEVEMENT",
        label: "Carbon Neutral Achievement",
      },
    ];

    const allCategories = [
      ...leadershipCategories,
      ...enterpriseCategories,
      ...sustainabilityCategories,
    ];

    switch (templateType) {
      case "LEADERSHIP":
        return leadershipCategories;
      case "ENTERPRISE":
        return enterpriseCategories;
      case "SUSTAINABILITY":
        return sustainabilityCategories;
      case "NON_WINNER":
        return allCategories;
      default:
        return allCategories;
    }
  };

  // Handle template selection from modal
  const handleTemplateSelect = (templateType) => {
    setFormData((prev) => ({ ...prev, templateType, category: "" })); // Clear category when explicitly changing template
    setTemplateSelected(true);
    setShowTemplateModal(false);
    setHasUnsavedChanges(true);
  };

  // Check if form has been modified
  useEffect(() => {
    if (!initialFormData && !isEditMode && templateSelected) {
      // For new winner, mark as changed once template is selected
      setInitialFormData(formData);
      return;
    }

    if (!initialFormData) return;

    // Compare current form data with initial data
    const hasChanges =
      formData.name !== initialFormData.name ||
      formData.title !== initialFormData.title ||
      formData.companyName !== initialFormData.companyName ||
      formData.category !== initialFormData.category ||
      formData.categoryShort !== initialFormData.categoryShort ||
      formData.templateType !== initialFormData.templateType ||
      formData.year !== initialFormData.year ||
      formData.interviewTranscript !== initialFormData.interviewTranscript ||
      photoFile !== null ||
      logoFile !== null ||
      formData.documents.length !== initialFormData.documents.length;

    setHasUnsavedChanges(hasChanges);
  }, [
    formData,
    photoFile,
    logoFile,
    initialFormData,
    isEditMode,
    templateSelected,
  ]);

  // Field visibility rules based on template
  const getFieldVisibility = () => {
    const { templateType } = formData;

    return {
      showWinnerName:
        templateType === "LEADERSHIP" || templateType === "NON_WINNER",
      showWinnerPhoto: templateType === "LEADERSHIP",
      showCompanyName: templateType !== "NON_WINNER", // Hide for NON_WINNER
      showCompanyLogo:
        templateType === "LEADERSHIP" ||
        templateType === "ENTERPRISE" ||
        templateType === "SUSTAINABILITY",
      showTitle: templateType === "LEADERSHIP", // Only show for LEADERSHIP
      showCategoryShort: templateType !== "NON_WINNER", // Hide for NON_WINNER
      showYear: true, // Show for all templates including NON_WINNER

      // Required fields
      winnerNameRequired: templateType === "LEADERSHIP",
      winnerPhotoRequired: templateType === "LEADERSHIP",
      companyNameRequired:
        templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY",
      companyLogoRequired:
        templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY",

      // Labels
      winnerNameLabel:
        templateType === "NON_WINNER" ? "Nominee Name" : "Winner Name",
      companyNameLabel:
        templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY"
          ? "Company Name"
          : "Company Name",
      winnerPhotoLabel:
        templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY"
          ? "Company Logo"
          : "Winner Photo",
      titleLabel:
        templateType === "ENTERPRISE" || templateType === "SUSTAINABILITY"
          ? "Representative Title (Optional)"
          : "Title / Designation",
    };
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Year validation: only allow 4-digit numbers
    if (name === "year") {
      const currentYear = new Date().getFullYear();
      // Allow empty or up to 4 digits while typing, but block more than 4
      if (value === "" || (/^\d+$/.test(value) && value.length <= 4)) {
        // If 4 digits entered, check if it's within valid range
        if (value.length === 4) {
          const yearNum = parseInt(value, 10);
          if (yearNum < 1900 || yearNum > currentYear) {
            return;
          }
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
          setFieldErrors((prev) => ({ ...prev, [name]: "" }));
        }
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }

    // Clear transcript/PDF error when user types in transcript field
    if (
      name === "interviewTranscript" &&
      value.trim() !== "" &&
      fieldErrors.transcriptOrPdf
    ) {
      setFieldErrors((prev) => ({ ...prev, transcriptOrPdf: "" }));
      setError("");
    }
  };

  const processImageFile = async (file, type) => {
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      const errorMsg = "File size must be less than 20MB";
      showModal({
        title: "File Too Large",
        message: errorMsg,
        type: "error",
      });
      return;
    }

    if (!file.type.startsWith("image/")) {
      const errorMsg = "Please upload an image file (JPG, PNG, etc.)";
      try {
        toast.error(errorMsg);
      } catch (err) {}
      showModal({
        title: "Invalid File Type",
        message: errorMsg,
        type: "error",
      });
      return;
    }

    if (type === "photo") {
      setPhotoProcessing(true);
      try {
        const processed = await processProfileImageFile(
          file,
          PROFILE_IMAGE_BG_WHITE,
        );
        setPhotoSourceFile(file);
        setPhotoReadyForBackground(true);
        setPhotoHasTransparency(processed.hasTransparency);
        setPhotoManualBackgroundEnabled(false);
        setPhotoBackgroundColor(PROFILE_IMAGE_BG_WHITE);
        setPhotoPreview(processed.previewDataUrl);
        setPhotoFile(processed.uploadFile);

        try {
          toast.success("Winner photo uploaded successfully");
        } catch (err) {}
      } catch (err) {
        const errorMsg =
          "Failed to process winner photo. Please try another image.";
        setError(errorMsg);
        try {
          toast.error(errorMsg);
        } catch (toastErr) {}
      } finally {
        setPhotoProcessing(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result);
      setLogoFile(file);
      try {
        toast.success("Company logo uploaded successfully");
      } catch (err) {}
    };
    reader.readAsDataURL(file);
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () =>
        reject(new Error("Failed to read selected image."));
      reader.readAsDataURL(file);
    });

  const openWinnerPhotoCropModal = async (file) => {
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      const errorMsg = "File size must be less than 20MB";
      showModal({
        title: "File Too Large",
        message: errorMsg,
        type: "error",
      });
      return;
    }

    if (!file.type.startsWith("image/")) {
      const errorMsg = "Please upload an image file (JPG, PNG, etc.)";
      try {
        toast.error(errorMsg);
      } catch (err) {}
      showModal({
        title: "Invalid File Type",
        message: errorMsg,
        type: "error",
      });
      return;
    }

    try {
      const imageSrc = await fileToDataUrl(file);

      // Store current state before opening crop modal
      setPreviousPhotoState({
        preview: photoPreview,
        file: photoFile,
        sourceFile: photoSourceFile,
        readyForBackground: photoReadyForBackground,
        hasTransparency: photoHasTransparency,
        backgroundColor: photoBackgroundColor,
        manualBackgroundEnabled: photoManualBackgroundEnabled,
      });

      setWinnerCropImageSrc(imageSrc);
      setIsWinnerCropModalOpen(true);
    } catch (err) {
      const errorMsg =
        "Failed to load image for cropping. Please try another image.";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (toastErr) {}
    }
  };

  const handleWinnerCropCancel = () => {
    setIsWinnerCropModalOpen(false);
    setWinnerCropImageSrc("");

    // Revert to previous photo state if it exists
    if (previousPhotoState) {
      setPhotoPreview(previousPhotoState.preview);
      setPhotoFile(previousPhotoState.file);
      setPhotoSourceFile(previousPhotoState.sourceFile);
      setPhotoReadyForBackground(previousPhotoState.readyForBackground);
      setPhotoHasTransparency(previousPhotoState.hasTransparency);
      setPhotoBackgroundColor(previousPhotoState.backgroundColor);
      setPhotoManualBackgroundEnabled(
        previousPhotoState.manualBackgroundEnabled,
      );
      setPreviousPhotoState(null);
    }

    // Clear the file input to prevent reprocessing the same file
    const fileInput = document.getElementById("winner-photo");
    if (fileInput) fileInput.value = "";
  };

  const handleWinnerCropConfirm = async (croppedFile, previewUrl) => {
    setIsWinnerCropModalOpen(false);
    setWinnerCropImageSrc("");
    setPreviousPhotoState(null); // Clear previous state since crop was confirmed

    try {
      await processImageFile(croppedFile, "photo");
    } finally {
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handlePhotoBackgroundChange = async (color) => {
    if (!photoSourceFile) return;
    if (!photoHasTransparency && !photoManualBackgroundEnabled) return;

    setPhotoProcessing(true);
    try {
      const processed = await applyProfileImageBackground(
        photoSourceFile,
        color,
        !photoHasTransparency,
      );
      setPhotoBackgroundColor(color);
      setPhotoPreview(processed.previewDataUrl);
      setPhotoFile(processed.uploadFile);
    } catch (err) {
      const errorMsg = "Failed to apply selected background.";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (toastErr) {}
    } finally {
      setPhotoProcessing(false);
    }
  };

  const handlePhotoManualBackgroundToggle = async (enabled) => {
    if (!photoSourceFile || photoHasTransparency) return;

    setPhotoManualBackgroundEnabled(enabled);
    setPhotoProcessing(true);

    try {
      const processed = await processProfileImageFile(
        photoSourceFile,
        photoBackgroundColor,
        enabled,
      );
      setPhotoPreview(processed.previewDataUrl);
      setPhotoFile(processed.uploadFile);
    } catch (err) {
      const errorMsg = "Failed to update background mode.";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (toastErr) {}
    } finally {
      setPhotoProcessing(false);
    }
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (type === "photo") {
      openWinnerPhotoCropModal(file);
      return;
    }
    processImageFile(file, type);
  };

  // Drag & drop handlers for photo and logo
  const handlePhotoDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPhoto(true);
  };
  const handlePhotoDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPhoto(false);
  };
  const handlePhotoDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingPhoto) setIsDraggingPhoto(true);
  };
  const handlePhotoDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPhoto(false);
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    await openWinnerPhotoCropModal(files[0]);
  };

  const handleLogoDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingLogo(true);
  };
  const handleLogoDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingLogo(false);
  };
  const handleLogoDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingLogo) setIsDraggingLogo(true);
  };
  const handleLogoDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingLogo(false);
    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    await processImageFile(files[0], "logo");
  };

  const handleDocumentUpload = async (e) => {
    const files = Array.from(e.target.files);

    const invalidFiles = files.filter(
      (file) => file.type !== "application/pdf",
    );
    if (invalidFiles.length > 0) {
      const errorMsg =
        "Only PDF files are supported. Please upload PDF documents only.";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      // clear input so same file can be selected later
      e.target.value = "";
      return;
    }

    const oversizedFiles = files.filter(
      (file) => file.size > 512 * 1024 * 1024,
    );
    if (oversizedFiles.length > 0) {
      const errorMsg = `File size exceeds 512MB limit: ${oversizedFiles.map((f) => f.name).join(", ")}`;
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      e.target.value = "";
      return;
    }

    // Check for duplicates based on file name and size
    const existingDocuments = formData.documents;
    const duplicateFiles = [];
    const uniqueFiles = [];

    files.forEach((file) => {
      const isDuplicate = existingDocuments.some(
        (doc) => doc.name === file.name && doc.size === file.size,
      );

      if (isDuplicate) {
        duplicateFiles.push(file.name);
      } else {
        uniqueFiles.push(file);
      }
    });

    // Show warning if duplicates found
    if (duplicateFiles.length > 0) {
      const duplicateMsg = `Duplicate file${duplicateFiles.length > 1 ? "s" : ""} skipped: ${duplicateFiles.join(", ")}`;
      try {
        toast.warning(duplicateMsg);
      } catch (err) {
        // ignore toast errors
      }
    }

    // Only add unique files
    if (uniqueFiles.length > 0) {
      const newDocuments = uniqueFiles.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadDate: new Date().toISOString(),
        file: file,
        status: "pending",
        fileId: null,
      }));

      setFormData((prev) => ({
        ...prev,
        documents: [...prev.documents, ...newDocuments],
      }));

      // Clear transcript/PDF error when PDF is uploaded
      if (fieldErrors.transcriptOrPdf) {
        setFieldErrors((prev) => ({ ...prev, transcriptOrPdf: "" }));
      }

      // Feedback to user
      setError("");
      try {
        toast.success(
          `Added ${newDocuments.length} PDF${newDocuments.length > 1 ? "s" : ""}`,
        );
      } catch (err) {
        // ignore toast errors
      }
    } else if (duplicateFiles.length === 0) {
      // No files were added and no duplicates - shouldn't happen but handle it
      try {
        toast.info("No files were added");
      } catch (err) {
        // ignore toast errors
      }
    }

    // Allow selecting the same file again by clearing the input
    e.target.value = "";
  };

  // Handle drag and drop for PDF documents
  const handlePdfDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPdf(true);
  };

  const handlePdfDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPdf(false);
  };

  const handlePdfDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingPdf) setIsDraggingPdf(true);
  };

  const handlePdfDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingPdf(false);

    const files = Array.from(e.dataTransfer.files);

    if (files.length === 0) return;

    const invalidFiles = files.filter(
      (file) => file.type !== "application/pdf",
    );
    if (invalidFiles.length > 0) {
      const errorMsg =
        "Only PDF files are supported. Please upload PDF documents only.";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      return;
    }

    const oversizedFiles = files.filter(
      (file) => file.size > 512 * 1024 * 1024,
    );
    if (oversizedFiles.length > 0) {
      const errorMsg = `File size exceeds 512MB limit: ${oversizedFiles.map((f) => f.name).join(", ")}`;
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      return;
    }

    // Check for duplicates based on file name and size
    const existingDocuments = formData.documents;
    const duplicateFiles = [];
    const uniqueFiles = [];

    files.forEach((file) => {
      const isDuplicate = existingDocuments.some(
        (doc) => doc.name === file.name && doc.size === file.size,
      );

      if (isDuplicate) {
        duplicateFiles.push(file.name);
      } else {
        uniqueFiles.push(file);
      }
    });

    // Show warning if duplicates found
    if (duplicateFiles.length > 0) {
      const duplicateMsg = `Duplicate file${duplicateFiles.length > 1 ? "s" : ""} skipped: ${duplicateFiles.join(", ")}`;
      try {
        toast.warning(duplicateMsg);
      } catch (err) {
        // ignore toast errors
      }
    }

    // Only add unique files
    if (uniqueFiles.length > 0) {
      const newDocuments = uniqueFiles.map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadDate: new Date().toISOString(),
        file: file,
        status: "pending",
        fileId: null,
      }));

      setFormData((prev) => ({
        ...prev,
        documents: [...prev.documents, ...newDocuments],
      }));

      // Clear transcript/PDF error when PDF is uploaded
      if (fieldErrors.transcriptOrPdf) {
        setFieldErrors((prev) => ({ ...prev, transcriptOrPdf: "" }));
      }

      setError("");
      try {
        toast.success(
          `Added ${newDocuments.length} PDF${newDocuments.length > 1 ? "s" : ""}`,
        );
      } catch (err) {
        // ignore toast errors
      }
    } else if (duplicateFiles.length === 0) {
      // No files were added and no duplicates - shouldn't happen but handle it
      try {
        toast.info("No files were added");
      } catch (err) {
        // ignore toast errors
      }
    }
  };

  const removeDocument = (docId) => {
    // show confirmation modal before removing
    showModal({
      title: "Remove PDF",
      message: "Are you sure you want to remove this PDF document?",
      type: "error",
      confirmText: "Remove",
      showCancel: true,
      onConfirm: () => {
        setFormData((prev) => ({
          ...prev,
          documents: prev.documents.filter((doc) => doc.id !== docId),
        }));
        setError("");
        try {
          toast.success("PDF removed successfully");
        } catch (err) {}
      },
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleTranscriptDocumentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    await processTranscriptFile(file);

    // Clear input so same file can be selected again
    e.target.value = "";
  };

  // Process transcript document file (shared logic for both upload and drag-drop)
  const processTranscriptFile = async (file) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      const errorMsg =
        "Please upload a PDF, Word document (DOC/DOCX), or TXT file";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      const errorMsg = "File size must be less than 50MB";
      setError(errorMsg);
      try {
        toast.error(errorMsg);
      } catch (err) {
        // ignore toast errors
      }
      return;
    }

    const documentInfo = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified).toLocaleDateString(),
      uploadTime: new Date().toLocaleString(),
    };
    setUploadedDocument(documentInfo);

    setProcessingDocument(true);
    setError("");

    try {
      const result = await extractTextFromDocument(file);

      setUploadedDocument((prev) => ({
        ...prev,
        wordCount: result.wordCount,
        characterCount: result.characterCount,
        extractionStatus: "success",
      }));

      setFormData((prev) => ({
        ...prev,
        interviewTranscript: result.extractedText,
      }));

      const successMsg = `Text extracted successfully from ${result.fileName} (${result.wordCount} words, ${formatFileSize(result.fileSize)})`;
      setError("");

      // Show success toast for text extraction
      try {
        toast.success(successMsg);
      } catch (err) {
        // ignore toast errors
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Failed to extract text from document. Please try again.";
      setError(errorMsg);

      try {
        toast.error(errorMsg);
      } catch (toastErr) {
        // ignore toast errors
      }

      setUploadedDocument((prev) => ({
        ...prev,
        extractionStatus: "error",
        errorMessage: err.response?.data?.message || "Failed to extract text",
      }));
    } finally {
      setProcessingDocument(false);
    }
  };

  // Handle drag and drop for transcript document
  const handleTranscriptDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only allow drag if in document mode and no document uploaded yet
    if (transcriptInputMethod === "document" && !uploadedDocument) {
      setIsDraggingTranscript(true);
    }
  };

  const handleTranscriptDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingTranscript(false);
  };

  const handleTranscriptDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only allow drag if in document mode and no document uploaded yet
    if (transcriptInputMethod === "document" && !uploadedDocument) {
      if (!isDraggingTranscript) setIsDraggingTranscript(true);
    }
  };

  const handleTranscriptDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingTranscript(false);

    // Only process if in document mode and no document uploaded yet
    if (transcriptInputMethod !== "document" || uploadedDocument) {
      return;
    }

    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    // Only take the first file
    const file = files[0];
    await processTranscriptFile(file);
  };

  const removeUploadedDocument = () => {
    // Show confirmation modal before removing
    showModal({
      title: "Remove Document",
      message:
        "Are you sure you want to remove this document? The extracted text will also be cleared.",
      type: "error",
      confirmText: "Remove",
      showCancel: true,
      onConfirm: () => {
        setUploadedDocument(null);
        setFormData((prev) => ({
          ...prev,
          interviewTranscript: "",
        }));
        // Show success toast after removal
        try {
          toast.success("Document removed successfully");
        } catch (err) {
          // ignore toast errors
        }
      },
    });
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes("pdf")) return "fa-file-pdf text-red-500";
    if (fileType.includes("word") || fileType.includes("document"))
      return "fa-file-word text-blue-500";
    if (fileType.includes("text")) return "fa-file-text text-gray-500";
    return "fa-file text-gray-500";
  };

  const validateForm = () => {
    const visibility = getFieldVisibility();
    const errors = {};
    let isValid = true;

    // Template type is required
    if (!formData.templateType) {
      setError("Please select a template type");
      return false;
    }

    // Category is required
    if (!formData.category) {
      errors.category = "Please select an award category";
      isValid = false;
    }

    // Year is required
    if (!formData.year || formData.year.toString().trim() === "") {
      errors.year = "Year is required";
      isValid = false;
    } else if (formData.year.toString().length !== 4) {
      errors.year = "Please enter a proper year (4 digits required)";
      isValid = false;
    }

    // Template-specific validation
    if (visibility.winnerNameRequired && !formData.name) {
      errors.name = "Winner name is required for Leadership template";
      isValid = false;
    }

    if (visibility.companyNameRequired && !formData.companyName) {
      errors.companyName = "Company name is required for this template type";
      isValid = false;
    }

    // For NON_WINNER, the name field can contain either individual or company name
    // So we just check if the name field has a value
    if (formData.templateType === "NON_WINNER" && !formData.name) {
      errors.name = "Please provide a name (individual or company)";
      isValid = false;
    }

    // Company logo required for ENTERPRISE and SUSTAINABILITY
    // Check if new file uploaded OR existing logo is present
    if (visibility.companyLogoRequired && !logoFile && !formData.companyLogo) {
      errors.companyLogo = "Company logo is required for this template type";
      isValid = false;
    }

    // Winner photo required for LEADERSHIP and SUSTAINABILITY
    // Check if new file uploaded OR existing photo is present
    if (visibility.winnerPhotoRequired && !photoFile && !formData.winnerPhoto) {
      errors.winnerPhoto = "Winner photo is required for this template type";
      isValid = false;
    }

    // Validate that at least one of transcript or PDF documents is uploaded
    const hasTranscript =
      formData.interviewTranscript &&
      formData.interviewTranscript.trim() !== "";
    const hasPdfDocuments = formData.documents && formData.documents.length > 0;

    if (!hasTranscript && !hasPdfDocuments) {
      errors.transcriptOrPdf =
        "Please upload at least one PDF document or provide an interview transcript";
      setError(
        "Please upload at least one PDF document or provide an interview transcript",
      );
      isValid = false;
    }

    setFieldErrors(errors);

    if (!isValid) {
      // Only set generic error if no specific error was already set
      if (!hasTranscript && !hasPdfDocuments) {
        // Keep the specific error message about transcript/PDF
      } else {
        setError("Please fill in all required fields");
      }

      // Scroll to the first error field only if validation failed
      const errorFieldOrder = [
        "category",
        "year",
        "name",
        "title",
        "companyName",
        "winnerPhoto",
        "companyLogo",
        "transcriptOrPdf",
      ];
      const firstErrorField = errorFieldOrder.find((field) => errors[field]);

      if (firstErrorField) {
        const refMap = {
          name: nameRef,
          title: titleRef,
          companyName: companyNameRef,
          category: categoryRef,
          year: yearRef,
          winnerPhoto: winnerPhotoRef,
          companyLogo: companyLogoRef,
          transcriptOrPdf: transcriptRef,
        };

        const targetRef = refMap[firstErrorField];
        if (targetRef?.current) {
          // Add a small delay to ensure the error state is rendered
          setTimeout(() => {
            // Check if the element is already in view to avoid unnecessary scrolling
            const rect = targetRef.current.getBoundingClientRect();
            const isInView = rect.top >= 0 && rect.bottom <= window.innerHeight;

            if (!isInView) {
              targetRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center",
                inline: "nearest",
              });
            }

            // Focus the field if it's an input
            if (
              targetRef.current.tagName === "INPUT" ||
              targetRef.current.tagName === "TEXTAREA"
            ) {
              setTimeout(() => targetRef.current.focus(), 500);
            }
          }, 150);
        }
      }
    }

    return isValid;
  };

  // Helper function to build winner data object
  const buildWinnerData = (winnerPhotoUrl, companyLogoUrl, uploadedFileIds) => {
    const winnerData = {
      category: formData.category,
      templateType: formData.templateType,
      year: parseInt(formData.year),
    };

    // For ENTERPRISE and SUSTAINABILITY templates, use companyName as name
    // For other templates, use name field
    if (
      formData.templateType === "ENTERPRISE" ||
      formData.templateType === "SUSTAINABILITY"
    ) {
      // For company-focused templates, companyName becomes the primary name
      if (formData.companyName && formData.companyName.trim()) {
        winnerData.name = formData.companyName.trim();
        winnerData.companyName = formData.companyName.trim();
      }
    } else {
      // For individual-focused templates (LEADERSHIP, NON_WINNER)
      if (formData.name && formData.name.trim()) {
        winnerData.name = formData.name.trim();
      }

      if (formData.companyName && formData.companyName.trim()) {
        winnerData.companyName = formData.companyName.trim();
      }
    }

    if (formData.title && formData.title.trim()) {
      winnerData.title = formData.title.trim();
    }

    if (formData.categoryShort && formData.categoryShort.trim()) {
      winnerData.categoryShort = formData.categoryShort.trim();
    }

    if (formData.interviewTranscript && formData.interviewTranscript.trim()) {
      winnerData.interviewTranscript = formData.interviewTranscript.trim();
    }

    // Always set image URLs (including null to remove them)
    winnerData.winnerPhoto = winnerPhotoUrl || null;
    winnerData.companyLogo = companyLogoUrl || null;

    if (uploadedFileIds && uploadedFileIds.length > 0) {
      winnerData.uploadedFileIds = uploadedFileIds;
    }

    return winnerData;
  };

  // Test document readability - uploads to OpenAI and checks what content can be extracted
  const handleTestReadability = async () => {
    if (formData.documents.length === 0) {
      toast.error("Please upload at least one PDF document to test");
      return;
    }

    setTestingReadability(true);
    setReadabilityResults(null);

    try {
      const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
      if (!openaiApiKey) {
        throw new Error("OpenAI API key not configured");
      }

      // Upload PDFs to OpenAI
      const pdfFiles = formData.documents
        .filter((doc) => doc.file)
        .map((doc) => doc.file);

      if (pdfFiles.length === 0) {
        toast.error(
          "No new documents to test. Documents already uploaded cannot be re-tested.",
        );
        setTestingReadability(false);
        return;
      }

      toast.info(
        `Uploading ${pdfFiles.length} PDF(s) to OpenAI for testing...`,
      );

      const uploadResult = await uploadPdfsToOpenAIDirectly(
        pdfFiles,
        openaiApiKey,
        (progress) => {
          // Upload progress tracking
        },
      );

      // Now test what OpenAI can extract from each file using Assistants API
      const results = [];

      // Use the existing pre-configured assistant
      const assistantId = import.meta.env.VITE_ACES_ASSISTANT_ID;
      if (!assistantId) {
        throw new Error(
          "ACES Assistant ID not configured. Please set VITE_ACES_ASSISTANT_ID in .env",
        );
      }

      for (const fileInfo of uploadResult.files) {
        try {
          toast.info(`Analyzing ${fileInfo.fileName}...`);

          // Step 1: Create a thread with the file attached
          const threadResponse = await fetch(
            "https://api.openai.com/v1/threads",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${openaiApiKey}`,
                "Content-Type": "application/json",
                "OpenAI-Beta": "assistants=v2",
              },
              body: JSON.stringify({
                messages: [
                  {
                    role: "user",
                    content: `Please analyze this document and provide:

1. **Document Type**: What kind of document is this? (e.g., company report, interview transcript, presentation, etc.)

2. **Key Information Extracted**:
   - Names of individuals mentioned
   - Companies or organizations mentioned
   - Achievements, awards, or milestones
   - Important dates or timelines
   - Financial figures or metrics (if any)

3. **Structured Data**:
   - Are there any tables, charts, or graphs?
   - What data do they contain?
   - Any statistics or quantitative information?

4. **Content Quality**:
   - Readability score (1-10, where 10 is excellent)
   - Is the information clear and well-organized?
   - Are there any issues with the document (poor quality, missing pages, etc.)?

5. **Usefulness for Award Profile**:
   - What specific details would be most valuable for creating an award winner profile?
   - Are there any standout achievements or qualities mentioned?

Please be specific and extract actual content from the document.`,
                    attachments: [
                      {
                        file_id: fileInfo.fileId,
                        tools: [{ type: "file_search" }],
                      },
                    ],
                  },
                ],
              }),
            },
          );

          const thread = await threadResponse.json();

          // Step 2: Run the pre-configured assistant
          const runResponse = await fetch(
            `https://api.openai.com/v1/threads/${thread.id}/runs`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${openaiApiKey}`,
                "Content-Type": "application/json",
                "OpenAI-Beta": "assistants=v2",
              },
              body: JSON.stringify({
                assistant_id: assistantId, // Use existing assistant with proper file search setup
              }),
            },
          );

          const run = await runResponse.json();

          // Step 4: Poll for completion
          let runStatus = run;
          let attempts = 0;
          const maxAttempts = 30; // 30 seconds max

          while (
            runStatus.status !== "completed" &&
            runStatus.status !== "failed" &&
            attempts < maxAttempts
          ) {
            await new Promise((resolve) => setTimeout(resolve, 1000));

            const statusResponse = await fetch(
              `https://api.openai.com/v1/threads/${thread.id}/runs/${run.id}`,
              {
                headers: {
                  Authorization: `Bearer ${openaiApiKey}`,
                  "OpenAI-Beta": "assistants=v2",
                },
              },
            );

            runStatus = await statusResponse.json();
            attempts++;
          }

          if (runStatus.status === "completed") {
            // Step 5: Get the messages
            const messagesResponse = await fetch(
              `https://api.openai.com/v1/threads/${thread.id}/messages`,
              {
                headers: {
                  Authorization: `Bearer ${openaiApiKey}`,
                  "OpenAI-Beta": "assistants=v2",
                },
              },
            );

            const messages = await messagesResponse.json();
            const assistantMessage = messages.data.find(
              (m) => m.role === "assistant",
            );
            const analysis =
              assistantMessage?.content[0]?.text?.value ||
              "No analysis available";

            results.push({
              fileName: fileInfo.fileName,
              fileId: fileInfo.fileId,
              fileSize: fileInfo.fileSize,
              success: true,
              analysis: analysis,
              error: null,
            });
          } else {
            results.push({
              fileName: fileInfo.fileName,
              fileId: fileInfo.fileId,
              fileSize: fileInfo.fileSize,
              success: false,
              analysis: null,
              error: `Analysis timed out or failed. Status: ${runStatus.status}`,
            });
          }

          // Note: We don't delete the assistant since we're using a pre-configured one
          // The thread will be automatically cleaned up by OpenAI after 60 days
        } catch (err) {
          results.push({
            fileName: fileInfo.fileName,
            fileId: fileInfo.fileId,
            fileSize: fileInfo.fileSize,
            success: false,
            analysis: null,
            error: err.message,
          });
        }
      }

      setReadabilityResults(results);
      toast.success("Document readability test completed!");
    } catch (err) {
      toast.error(err.message || "Failed to test document readability");
    } finally {
      setTestingReadability(false);
    }
  };

  const handleSaveAndGenerate = async (e) => {
    // Prevent any default behavior that might cause page jumping
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");
    setFieldErrors({});

    try {
      let uploadedFileIds = [];

      // Get existing file IDs
      const existingFileIds = formData.documents
        .filter((doc) => doc.fileId)
        .map((doc) => doc.fileId);

      uploadedFileIds = [...existingFileIds];

      // Filter for NEW documents
      const newDocuments = formData.documents.filter(
        (doc) => doc.file && !doc.fileId,
      );

      if (newDocuments.length > 0) {
        setPdfUploadStatus(
          `Uploading ${newDocuments.length} new PDF(s) to OpenAI...`,
        );
        setPdfUploadProgress(0);
        setUploadingImages(true);

        const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY;
        if (!openaiApiKey) {
          throw new Error(
            "OpenAI API key not configured. Please add VITE_OPENAI_API_KEY to your .env file.",
          );
        }

        const pdfFiles = newDocuments.map((doc) => doc.file);
        const pdfUploadResult = await uploadPdfsToOpenAIDirectly(
          pdfFiles,
          openaiApiKey,
          (progress) => {
            setPdfUploadProgress(progress);
            setPdfUploadStatus(`Uploading PDFs to OpenAI... ${progress}%`);
          },
        );

        const newFileIds = pdfUploadResult.files.map((f) => f.fileId);
        uploadedFileIds = [...uploadedFileIds, ...newFileIds];

        setPdfUploadStatus(
          `✓ ${newFileIds.length} new PDF(s) uploaded successfully to OpenAI`,
        );

        setTimeout(() => {
          setPdfUploadStatus("");
          setPdfUploadProgress(0);
        }, 3000);
      }

      let winnerPhotoUrl = formData.winnerPhoto;
      let companyLogoUrl = formData.companyLogo;

      if (photoFile || logoFile) {
        setUploadingImages(true);
        const uploadResults = await uploadImagesParallel(
          {
            photo: photoFile,
            logo: logoFile,
          },
          {
            photo: "aces-awards/winners",
            logo: "aces-awards/logos",
          },
        );

        // Only update if a new URL is returned (meaning a file was uploaded)
        if (uploadResults.photoUrl) winnerPhotoUrl = uploadResults.photoUrl;
        if (uploadResults.logoUrl) companyLogoUrl = uploadResults.logoUrl;

        setUploadingImages(false);
      }

      const winnerData = buildWinnerData(
        winnerPhotoUrl,
        companyLogoUrl,
        uploadedFileIds,
      );

      let result;
      if (isEditMode) {
        // Step 1: Update winner
        result = await updateWinner(id, winnerData);

        // Step 2: Regenerate AI content
        setRegeneratingAI(true);
        try {
          await generateWinnerAiContent(result.id);
          toast.success(
            "Winner updated and AI content regenerated successfully!",
          );
        } catch (aiErr) {
          toast.warning(
            "Winner updated, but AI content regeneration failed. You can regenerate it later from the PDF Create page.",
          );
        } finally {
          setRegeneratingAI(false);
        }

        navigate(`/create-pdf?winnerId=${result.id}`);
      } else {
        result = await createWinner(winnerData);
        navigate(`/create-pdf?winnerId=${result.id}`);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to save winner. Please try again.";
      setError(errorMessage);

      if (errorMessage.includes("not valid for template type")) {
        showModal({
          title: "Category Mismatch",
          message: errorMessage,
          type: "error",
        });
      }
    } finally {
      setLoading(false);
      setUploadingImages(false);
      setRegeneratingAI(false);
    }
  };

  // Regenerate AI content for existing winner (standalone - not used, kept for reference)
  const handleRegenerateAI = async () => {
    if (!id) return;

    setRegeneratingAI(true);
    setError("");

    try {
      await generateWinnerAiContent(id);

      showModal({
        title: "Success",
        message:
          "AI content regenerated successfully! The report has been updated with fresh content.",
        type: "success",
      });

      // Optionally reload winner data to show updated content
      const winnerData = await getWinner(id);
      setFormData((prev) => ({
        ...prev,
        interviewTranscript: winnerData.interviewTranscript || "",
      }));
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Failed to regenerate AI content. Please try again.";
      setError(errorMessage);

      showModal({
        title: "Error",
        message: errorMessage,
        type: "error",
      });
    } finally {
      setRegeneratingAI(false);
    }
  };

  const visibility = getFieldVisibility();
  const templateConfig = formData.templateType
    ? getTemplateConfig(formData.templateType)
    : null;

  if (loading && isEditMode) {
    return (
      <div className="flex h-screen text-slate-700 bg-slate-50">
        <Sidebar sidebarOpen={sidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
            <AddWinnerSkeleton />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen text-slate-700 bg-slate-50">
      <Sidebar sidebarOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-sm text-slate-500 mb-2">
                <a href="/winners" className="hover:text-teal-600">
                  Reports
                </a>
                <i className="fa-solid fa-chevron-right text-xs"></i>
                <span className="text-slate-900">
                  {isEditMode ? "Edit Report" : "Add New Report"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">
                {isEditMode ? "Edit Report" : "Add New Report"}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {isEditMode
                  ? "Update winner details and regenerate report"
                  : "Fill in the winner details to generate their report"}
              </p>
            </div>

            {/* Template Badge */}
            {templateConfig && (
              <div
                className={`mb-6 p-4 rounded-lg border-2 ${templateConfig.borderColor} ${templateConfig.bgColor}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`flex items-center justify-center w-10 h-10 bg-white rounded-lg border-2 ${templateConfig.borderColor}`}
                    >
                      <i
                        className={`fa-solid ${templateConfig.icon} ${templateConfig.textColor} text-lg`}
                      ></i>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className={`font-bold ${templateConfig.textColor}`}>
                          {templateConfig.name} Template
                        </h3>
                        <span
                          className={`px-2 py-0.5 text-xs font-semibold rounded-full bg-white ${templateConfig.textColor}`}
                        >
                          {templateConfig.pages} pages
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">
                        {templateConfig.description}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTemplateModal(true)}
                    className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-white transition-colors"
                  >
                    Change Template
                  </button>
                </div>
              </div>
            )}

            {/* Form Container */}
            <div className="bg-white rounded-lg border border-slate-200">
              {/* Error Message */}
              {error && (
                <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-circle-exclamation text-red-500 mr-2"></i>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              {/* PDF Upload Progress */}
              {pdfUploadStatus && (
                <div className="m-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      {pdfUploadProgress < 100 ? (
                        <i className="fa-solid fa-spinner fa-spin text-green-500 mr-2"></i>
                      ) : (
                        <i className="fa-solid fa-check-circle text-green-500 mr-2"></i>
                      )}
                      <p className="text-sm text-green-700 font-medium">
                        {pdfUploadStatus}
                      </p>
                    </div>
                    {pdfUploadProgress > 0 && pdfUploadProgress < 100 && (
                      <span className="text-xs text-green-600 font-semibold">
                        {pdfUploadProgress}%
                      </span>
                    )}
                  </div>
                  {pdfUploadProgress > 0 && pdfUploadProgress < 100 && (
                    <div className="w-full bg-green-100 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${pdfUploadProgress}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              )}

              {/* Upload Progress */}
              {uploadingImages && !pdfUploadStatus && (
                <div className="m-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center">
                    <i className="fa-solid fa-spinner fa-spin text-blue-500 mr-2"></i>
                    <p className="text-sm text-blue-700">
                      Uploading images to Cloudinary...
                    </p>
                  </div>
                </div>
              )}

              {/* Section A: Basic Information */}
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  Basic Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Winner Name - Conditional */}
                  {visibility.showWinnerName && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {visibility.winnerNameLabel}{" "}
                        {visibility.winnerNameRequired && (
                          <span className="text-red-500">*</span>
                        )}
                      </label>
                      <input
                        ref={nameRef}
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder={
                          formData.templateType === "NON_WINNER"
                            ? "Enter nominee name"
                            : "Enter winner's full name"
                        }
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                          fieldErrors.name
                            ? "border-red-500"
                            : "border-slate-200"
                        }`}
                        required={visibility.winnerNameRequired}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-sm text-red-600">
                          <i className="fa-solid fa-circle-exclamation mr-1"></i>
                          {fieldErrors.name}
                        </p>
                      )}
                      {formData.templateType === "NON_WINNER" &&
                        !fieldErrors.name && (
                          <p className="text-xs text-slate-500 mt-1">
                            This name will be displayed on the PDF report
                          </p>
                        )}
                    </div>
                  )}

                  {/* Company Name - Conditional */}
                  {visibility.showCompanyName && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {visibility.companyNameLabel}{" "}
                        {visibility.companyNameRequired && (
                          <span className="text-red-500">*</span>
                        )}
                      </label>
                      <input
                        ref={companyNameRef}
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleInputChange}
                        placeholder="Enter company name"
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                          fieldErrors.companyName
                            ? "border-red-500"
                            : "border-slate-200"
                        }`}
                        required={visibility.companyNameRequired}
                      />
                      {fieldErrors.companyName && (
                        <p className="mt-1 text-sm text-red-600">
                          <i className="fa-solid fa-circle-exclamation mr-1"></i>
                          {fieldErrors.companyName}
                        </p>
                      )}
                      {(formData.templateType === "ENTERPRISE" ||
                        formData.templateType === "SUSTAINABILITY") &&
                        !fieldErrors.companyName && (
                          <p className="text-xs text-slate-500 mt-1">
                            <i
                              className={`fa-solid ${templateConfig.icon} ${templateConfig.textColor} mr-1`}
                            ></i>
                            This is a company award
                          </p>
                        )}
                    </div>
                  )}

                  {/* Title - Conditional */}
                  {visibility.showTitle && (
                    <div ref={titleRef}>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        {visibility.titleLabel}
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder={
                          formData.templateType === "ENTERPRISE" ||
                          formData.templateType === "SUSTAINABILITY"
                            ? "e.g., CEO, Representative"
                            : "e.g., CEO, CTO, Director"
                        }
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                          fieldErrors.title
                            ? "border-red-500"
                            : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.title && (
                        <p className="mt-1 text-sm text-red-600">
                          <i className="fa-solid fa-circle-exclamation mr-1"></i>
                          {fieldErrors.title}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Award Category */}
                  <div ref={categoryRef}>
                    <Dropdown
                      label="Award Category"
                      value={formData.category}
                      onChange={(value) => {
                        setFormData((prev) => ({ ...prev, category: value }));
                        // Clear category error when user selects a value
                        if (fieldErrors.category) {
                          setFieldErrors((prev) => ({ ...prev, category: "" }));
                        }
                      }}
                      options={[
                        {
                          value: "",
                          label: loadingCategories
                            ? "Loading categories..."
                            : "Select a category",
                        },
                        ...categories.map((cat) => ({
                          value: cat.value,
                          label: cat.label,
                        })),
                      ]}
                      placeholder={
                        loadingCategories ? "Loading..." : "Select a category"
                      }
                      disabled={loadingCategories || !formData.templateType}
                      required={true}
                      error={fieldErrors.category}
                    />
                  </div>

                  {/* Category Source Indicator */}
                  {/* {categoriesSource && !loadingCategories && (
                    <div className="col-span-2">
                      {categoriesSource === "api" ? (
                        <div className="flex items-center text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                          <i className="fa-solid fa-check-circle mr-2"></i>
                          <span>
                            Categories loaded from API ({categories.length}{" "}
                            items)
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                          <i className="fa-solid fa-exclamation-triangle mr-2"></i>
                          <span>
                            Using fallback categories - Backend not available (
                            {categories.length} items)
                          </span>
                        </div>
                      )}
                    </div>
                  )} */}

                  {/* Category Short - Conditional */}
                  {/* {visibility.showCategoryShort && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Category Short (for badge)
                      </label>
                      <input
                        type="text"
                        name="categoryShort"
                        value={formData.categoryShort}
                        onChange={handleInputChange}
                        placeholder="e.g., ASIA'S MOST\nADMIRABLE LEADERS"
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Use \n for line breaks
                      </p>
                    </div>
                  )} */}

                  {/* Year - Conditional */}
                  {visibility.showYear && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Year <span className="text-red-500">*</span>
                      </label>
                      <input
                        ref={yearRef}
                        type="number"
                        name="year"
                        value={formData.year}
                        onChange={handleInputChange}
                        onWheel={(e) => e.target.blur()}
                        min="1900"
                        max={new Date().getFullYear()}
                        pattern="\d{4}"
                        title="Please enter a 4-digit year"
                        placeholder="e.g. 2026"
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent ${
                          fieldErrors.year
                            ? "border-red-500"
                            : "border-slate-200"
                        }`}
                        required
                      />
                      {fieldErrors.year && (
                        <p className="mt-1 text-sm text-red-600">
                          <i className="fa-solid fa-circle-exclamation mr-1"></i>
                          {fieldErrors.year}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Section B: Image Uploads - Hide for NON_WINNER */}
              {formData.templateType !== "NON_WINNER" && (
                <div className="p-6 border-b border-slate-200">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">
                    Image Uploads
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Winner Photo - Conditional */}
                    {visibility.showWinnerPhoto && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          {visibility.winnerPhotoLabel}{" "}
                          {visibility.winnerPhotoRequired && (
                            <span className="text-red-500">*</span>
                          )}
                        </label>
                        <div
                          ref={winnerPhotoRef}
                          onDragEnter={handlePhotoDragEnter}
                          onDragOver={handlePhotoDragOver}
                          onDragLeave={handlePhotoDragLeave}
                          onDrop={handlePhotoDrop}
                          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                            fieldErrors.winnerPhoto
                              ? "border-red-500 hover:border-red-600"
                              : isDraggingPhoto
                                ? "border-teal-500 bg-teal-50"
                                : "border-slate-200 hover:border-teal-500"
                          }`}
                        >
                          {photoPreview ? (
                            <div className="relative">
                              <img
                                src={photoPreview}
                                alt="Winner"
                                className="w-32 h-32 object-cover rounded-lg mx-auto mb-3"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setPhotoPreview(null);
                                  setPhotoFile(null);
                                  setPhotoSourceFile(null);
                                  setPhotoReadyForBackground(false);
                                  setPhotoHasTransparency(false);
                                  setPhotoManualBackgroundEnabled(false);
                                  setPhotoBackgroundColor(
                                    PROFILE_IMAGE_BG_WHITE,
                                  );
                                  setFormData((prev) => ({
                                    ...prev,
                                    winnerPhoto: null,
                                  }));
                                  // Clear the file input if it exists
                                  const fileInput =
                                    document.getElementById("winner-photo");
                                  if (fileInput) fileInput.value = "";

                                  // Show success toast
                                  try {
                                    toast.success(
                                      "Winner photo removed successfully",
                                    );
                                  } catch (err) {
                                    // ignore toast errors
                                  }
                                }}
                                className="text-sm text-red-600 hover:text-red-700"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <>
                              <i
                                className={`fa-solid fa-cloud-arrow-up text-3xl mb-3 ${
                                  fieldErrors.winnerPhoto
                                    ? "text-red-400"
                                    : "text-slate-400"
                                }`}
                              ></i>
                              <p
                                className={`text-sm mb-2 ${
                                  fieldErrors.winnerPhoto
                                    ? "text-red-600"
                                    : "text-slate-600"
                                }`}
                              >
                                Drag & drop or click to upload
                              </p>
                              <p className="text-xs text-slate-400">
                                Max 20MB • JPG, PNG
                              </p>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  handleImageUpload(e, "photo");
                                  // Clear photo error when user uploads a file
                                  if (fieldErrors.winnerPhoto) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      winnerPhoto: "",
                                    }));
                                  }
                                }}
                                className="hidden"
                                id="winner-photo"
                              />
                              <label
                                htmlFor="winner-photo"
                                className="inline-block mt-3 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer text-sm font-medium"
                              >
                                Choose File
                              </label>
                            </>
                          )}
                        </div>
                        {fieldErrors.winnerPhoto && (
                          <p className="mt-2 text-sm text-red-600">
                            <i className="fa-solid fa-circle-exclamation mr-1"></i>
                            {fieldErrors.winnerPhoto}
                          </p>
                        )}
                        {visibility.winnerPhotoRequired &&
                          !fieldErrors.winnerPhoto && (
                            <p className="text-xs text-slate-500 mt-2">
                              <i className="fa-solid fa-info-circle mr-1"></i>
                              Required for this template type
                            </p>
                          )}

                        {photoReadyForBackground && (
                          <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
                            <p className="text-xs font-medium text-slate-700 mb-2">
                              {photoHasTransparency
                                ? "Transparent background detected. Choose background color for final image."
                                : "No transparency detected. If this is a cutout image, enable manual background mode."}
                            </p>
                            {!photoHasTransparency && (
                              <label className="flex items-center gap-2 text-xs text-slate-700 mb-2">
                                <input
                                  type="checkbox"
                                  checked={photoManualBackgroundEnabled}
                                  onChange={(event) =>
                                    handlePhotoManualBackgroundToggle(
                                      event.target.checked,
                                    )
                                  }
                                  disabled={photoProcessing}
                                  className="h-3.5 w-3.5 rounded border-slate-300"
                                />
                                Apply background anyway
                              </label>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handlePhotoBackgroundChange(
                                    PROFILE_IMAGE_BG_WHITE,
                                  )
                                }
                                disabled={
                                  photoProcessing ||
                                  (!photoHasTransparency &&
                                    !photoManualBackgroundEnabled)
                                }
                                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                                  photoBackgroundColor.toLowerCase() ===
                                  PROFILE_IMAGE_BG_WHITE
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                                } disabled:opacity-60 disabled:cursor-not-allowed`}
                              >
                                White (Default)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handlePhotoBackgroundChange(
                                    PROFILE_IMAGE_BG_BLACK,
                                  )
                                }
                                disabled={
                                  photoProcessing ||
                                  (!photoHasTransparency &&
                                    !photoManualBackgroundEnabled)
                                }
                                className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                                  photoBackgroundColor.toLowerCase() ===
                                  PROFILE_IMAGE_BG_BLACK
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                                } disabled:opacity-60 disabled:cursor-not-allowed`}
                              >
                                Black
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <label
                                className="text-xs text-slate-600"
                                htmlFor="add-winner-profile-bg-color"
                              >
                                Custom
                              </label>
                              <input
                                id="add-winner-profile-bg-color"
                                type="color"
                                value={photoBackgroundColor}
                                onChange={(event) =>
                                  handlePhotoBackgroundChange(
                                    event.target.value,
                                  )
                                }
                                disabled={
                                  photoProcessing ||
                                  (!photoHasTransparency &&
                                    !photoManualBackgroundEnabled)
                                }
                                className="h-8 w-10 rounded border border-slate-300 bg-white p-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                              />
                              {photoProcessing && (
                                <span className="text-xs text-slate-500">
                                  Processing...
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Company Logo - Conditional */}
                    {visibility.showCompanyLogo && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Company Logo{" "}
                          {visibility.companyLogoRequired && (
                            <span className="text-red-500">*</span>
                          )}
                        </label>
                        <div
                          ref={companyLogoRef}
                          onDragEnter={handleLogoDragEnter}
                          onDragOver={handleLogoDragOver}
                          onDragLeave={handleLogoDragLeave}
                          onDrop={handleLogoDrop}
                          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                            fieldErrors.companyLogo
                              ? "border-red-500 hover:border-red-600"
                              : isDraggingLogo
                                ? "border-teal-500 bg-teal-50"
                                : "border-slate-200 hover:border-teal-500"
                          }`}
                        >
                          {logoPreview ? (
                            <div className="relative">
                              <img
                                src={logoPreview}
                                alt="Logo"
                                className="w-32 h-32 object-contain rounded-lg mx-auto mb-3"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setLogoPreview(null);
                                  setLogoFile(null);
                                  setFormData((prev) => ({
                                    ...prev,
                                    companyLogo: null,
                                  }));
                                  // Clear the file input if it exists
                                  const fileInput =
                                    document.getElementById("company-logo");
                                  if (fileInput) fileInput.value = "";

                                  // Show success toast
                                  try {
                                    toast.success(
                                      "Company logo removed successfully",
                                    );
                                  } catch (err) {
                                    // ignore toast errors
                                  }
                                }}
                                className="text-sm text-red-600 hover:text-red-700"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <>
                              <i
                                className={`fa-solid fa-cloud-arrow-up text-3xl mb-3 ${
                                  fieldErrors.companyLogo
                                    ? "text-red-400"
                                    : "text-slate-400"
                                }`}
                              ></i>
                              <p
                                className={`text-sm mb-2 ${
                                  fieldErrors.companyLogo
                                    ? "text-red-600"
                                    : "text-slate-600"
                                }`}
                              >
                                Drag & drop or click to upload
                              </p>
                              <p className="text-xs text-slate-400">
                                Max 20MB • JPG, PNG
                              </p>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  handleImageUpload(e, "logo");
                                  // Clear logo error when user uploads a file
                                  if (fieldErrors.companyLogo) {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      companyLogo: "",
                                    }));
                                  }
                                }}
                                className="hidden"
                                id="company-logo"
                              />
                              <label
                                htmlFor="company-logo"
                                className="inline-block mt-3 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer text-sm font-medium"
                              >
                                Choose File
                              </label>
                            </>
                          )}
                        </div>
                        {fieldErrors.companyLogo && (
                          <p className="mt-2 text-sm text-red-600">
                            <i className="fa-solid fa-circle-exclamation mr-1"></i>
                            {fieldErrors.companyLogo}
                          </p>
                        )}
                        {visibility.companyLogoRequired &&
                          !fieldErrors.companyLogo && (
                            <p className="text-xs text-slate-500 mt-2">
                              <i className="fa-solid fa-info-circle mr-1"></i>
                              Required for {templateConfig.name} template
                            </p>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Section C: Interview Transcript (Optional - provides additional context to PDFs) */}
              <div
                ref={transcriptRef}
                className={`p-6 border-b ${
                  fieldErrors.transcriptOrPdf
                    ? "border-red-300 bg-red-50"
                    : "border-slate-200"
                }`}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  <i className="fa-solid fa-comments text-blue-500 mr-2"></i>
                  Interview Transcript (Optional)
                </h2>

                {fieldErrors.transcriptOrPdf && (
                  <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
                    <div className="flex items-center">
                      <i className="fa-solid fa-circle-exclamation text-red-600 mr-2"></i>
                      <p className="text-sm text-red-700 font-medium">
                        {fieldErrors.transcriptOrPdf}
                      </p>
                    </div>
                  </div>
                )}
                {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <i className="fa-solid fa-info-circle text-blue-600 mt-0.5 mr-3"></i>
                    <div>
                      <h4 className="text-sm font-medium text-blue-900 mb-1">Enhanced AI Content Generation</h4>
                      <p className="text-sm text-blue-700">
                        Add an interview transcript to provide additional context alongside your PDF documents.
                        The AI will combine information from both sources for more comprehensive and personalized content.
                      </p>
                    </div>
                  </div>
                </div> */}

                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    How would you like to add the interview transcript?
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="transcriptMethod"
                        value="text"
                        checked={transcriptInputMethod === "text"}
                        onChange={(e) => {
                          setTranscriptInputMethod(e.target.value);
                          if (uploadedDocument) {
                            setUploadedDocument(null);
                          }
                        }}
                        className="mr-2 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-sm text-slate-700">
                        Type directly
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="transcriptMethod"
                        value="document"
                        checked={transcriptInputMethod === "document"}
                        onChange={(e) =>
                          setTranscriptInputMethod(e.target.value)
                        }
                        className="mr-2 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-sm text-slate-700">
                        Upload document
                      </span>
                    </label>
                  </div>
                </div>

                {transcriptInputMethod === "text" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Interview Transcript
                    </label>
                    <textarea
                      name="interviewTranscript"
                      value={formData.interviewTranscript}
                      onChange={handleInputChange}
                      placeholder="Example:&#10;Q: What was your biggest achievement this year?&#10;A: We launched our sustainability initiative that reduced carbon emissions by 40%..."
                      rows="8"
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-vertical"
                    />
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-slate-500">
                        Use Q&A format for best AI content generation results
                      </p>
                      <span className="text-xs text-slate-400">
                        {formData.interviewTranscript.length} characters
                      </span>
                    </div>
                  </div>
                )}

                {transcriptInputMethod === "document" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Upload Document
                    </label>

                    {uploadedDocument && (
                      <div className="mb-4 p-4 bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-lg shadow-sm">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-white rounded-lg border border-slate-200 flex items-center justify-center shadow-sm">
                                <i
                                  className={`fa-solid ${getFileIcon(uploadedDocument.type)} text-xl`}
                                ></i>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-slate-900 mb-1 truncate">
                                {uploadedDocument.name}
                              </h4>
                              <div className="text-xs text-slate-600 space-y-1">
                                <div className="flex items-center space-x-4">
                                  <span>
                                    {formatFileSize(uploadedDocument.size)}
                                  </span>
                                  <span>{uploadedDocument.uploadTime}</span>
                                </div>
                                {uploadedDocument.wordCount && (
                                  <div className="flex items-center space-x-4">
                                    <span>
                                      {uploadedDocument.wordCount.toLocaleString()}{" "}
                                      words
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={removeUploadedDocument}
                            className="flex-shrink-0 w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all duration-200"
                          >
                            <i className="fa-solid fa-trash text-sm"></i>
                          </button>
                        </div>
                      </div>
                    )}

                    {!uploadedDocument && (
                      <div
                        onDragEnter={handleTranscriptDragEnter}
                        onDragOver={handleTranscriptDragOver}
                        onDragLeave={handleTranscriptDragLeave}
                        onDrop={handleTranscriptDrop}
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors mb-4 ${
                          isDraggingTranscript
                            ? "border-teal-500 bg-teal-50"
                            : "border-slate-200 hover:border-teal-500"
                        }`}
                      >
                        <i className="fa-solid fa-file-text text-3xl text-slate-400 mb-2"></i>
                        <p className="text-sm text-slate-600 mb-2">
                          {isDraggingTranscript
                            ? "Drop document here to extract text"
                            : "Drag & drop or click to upload document"}
                        </p>
                        <p className="text-xs text-slate-500 mb-3">
                          PDF, Word (DOC/DOCX), TXT • Max 50MB
                        </p>
                        <label className="inline-block px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors cursor-pointer">
                          <i className="fa-solid fa-upload mr-2"></i>
                          {processingDocument
                            ? "Processing..."
                            : "Choose Document"}
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt"
                            onChange={handleTranscriptDocumentUpload}
                            disabled={processingDocument}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    {processingDocument && (
                      <div className="flex items-center justify-center p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                        <i className="fa-solid fa-spinner fa-spin text-blue-600 mr-3"></i>
                        <span className="text-sm text-blue-700">
                          Extracting text from document...
                        </span>
                      </div>
                    )}

                    {formData.interviewTranscript && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Extracted Text (You can edit this)
                        </label>
                        <textarea
                          name="interviewTranscript"
                          value={formData.interviewTranscript}
                          onChange={handleInputChange}
                          rows="8"
                          className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-vertical"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Section D: Documents Upload */}
              <div
                ref={pdfDocumentsRef}
                className={`p-6 ${
                  fieldErrors.transcriptOrPdf
                    ? "border-2 border-red-300 bg-red-50 rounded-lg"
                    : ""
                }`}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  <i className="fa-solid fa-file-pdf text-red-500 mr-2"></i>
                  PDF Documents Upload
                </h2>
                <p className="text-sm text-slate-500 mb-4">
                  {isEditMode
                    ? "Upload additional PDF documents to update the winner's report with new information"
                    : "Upload PDF documents - AI will analyze text, images, tables, and all content to generate the winner's report"}
                </p>

                {/* Upload Area */}
                <div
                  onDragEnter={handlePdfDragEnter}
                  onDragOver={handlePdfDragOver}
                  onDragLeave={handlePdfDragLeave}
                  onDrop={handlePdfDrop}
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors mb-4 ${
                    isDraggingPdf
                      ? "border-teal-500 bg-teal-50"
                      : "border-slate-200 hover:border-teal-500"
                  }`}
                >
                  <i className="fa-solid fa-file-arrow-up text-4xl text-slate-400 mb-3"></i>
                  <p className="text-sm text-slate-600 mb-2">
                    Drag & drop PDF files here or click to browse
                  </p>
                  <p className="text-xs text-slate-400 mb-4">
                    PDF files only • Up to 10 files • Max 512MB per file
                  </p>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,application/pdf"
                    onChange={handleDocumentUpload}
                    className="hidden"
                    id="documents"
                  />
                  <label
                    htmlFor="documents"
                    className="inline-block px-6 py-2 bg-[#009689] text-white rounded-lg hover:bg-[#00796b] cursor-pointer text-sm font-medium"
                  >
                    <i className="fa-solid fa-upload mr-2"></i>
                    Choose PDF Files
                  </label>
                </div>

                {/* Documents List */}
                {formData.documents.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-slate-700">
                        <i className="fa-solid fa-check-circle text-green-500 mr-1"></i>
                        Uploaded PDFs ({formData.documents.length})
                      </h3>
                      {/* Test Readability Button - Commented out */}
                      {/* <button
                        onClick={handleTestReadability}
                        disabled={testingReadability || formData.documents.filter(d => d.file).length === 0}
                        className="px-3 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {testingReadability ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin mr-1"></i>
                            Testing...
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-flask mr-1"></i>
                            Test Readability
                          </>
                        )}
                      </button> */}
                    </div>
                    {formData.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-teal-300 transition-colors"
                      >
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <i className="fa-solid fa-file-pdf text-red-500 text-xl"></i>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {doc.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {doc.fileId ? (
                                <>
                                  {doc.size > 0 ? formatFileSize(doc.size) : ""}
                                  {doc.size > 0 && " • "}
                                  <i className="fa-solid fa-cloud-arrow-up mr-1"></i>
                                  Uploaded to OpenAI
                                </>
                              ) : (
                                formatFileSize(doc.size)
                              )}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeDocument(doc.id)}
                          className="ml-3 px-3 py-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title={
                            doc.fileId
                              ? "Remove from list (will be removed on save)"
                              : "Remove"
                          }
                        >
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Readability Test Results */}
                {readabilityResults && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
                      <i className="fa-solid fa-flask mr-2"></i>
                      Document Readability Test Results
                    </h3>
                    <div className="space-y-3">
                      {readabilityResults.map((result, index) => (
                        <div
                          key={index}
                          className="bg-white p-3 rounded border border-blue-100"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-900">
                                {result.fileName}
                              </p>
                              <p className="text-xs text-slate-500">
                                File ID: {result.fileId} •{" "}
                                {formatFileSize(result.fileSize)}
                              </p>
                            </div>
                            {result.success ? (
                              <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded">
                                <i className="fa-solid fa-check mr-1"></i>
                                Readable
                              </span>
                            ) : (
                              <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded">
                                <i className="fa-solid fa-times mr-1"></i>
                                Error
                              </span>
                            )}
                          </div>
                          {result.success ? (
                            <div className="mt-2 p-2 bg-slate-50 rounded text-xs text-slate-700 whitespace-pre-wrap">
                              {result.analysis}
                            </div>
                          ) : (
                            <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
                              <i className="fa-solid fa-exclamation-triangle mr-1"></i>
                              {result.error}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => setReadabilityResults(null)}
                      className="mt-3 text-xs text-blue-600 hover:text-blue-700"
                    >
                      <i className="fa-solid fa-times mr-1"></i>
                      Close Results
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate("/winners")}
                className="px-6 py-2 text-slate-600 hover:text-slate-900 font-medium"
                disabled={loading || regeneratingAI}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAndGenerate}
                disabled={
                  loading ||
                  uploadingImages ||
                  regeneratingAI ||
                  !templateSelected
                }
                className="px-6 py-2 bg-[#009689] text-white rounded-lg hover:bg-[#00796b] font-medium disabled:opacity-50 min-w-[200px]"
                style={{ minHeight: "40px" }}
              >
                {regeneratingAI ? (
                  <>
                    <i className="fa-solid fa-wand-magic-sparkles fa-spin mr-2"></i>
                    Regenerating AI Content...
                  </>
                ) : loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                    {isEditMode
                      ? "Updating..."
                      : "Creating & Generating AI Content..."}
                  </>
                ) : isEditMode ? (
                  <>
                    <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                    Update & Regenerate AI Content
                  </>
                ) : (
                  "Create Winner & Generate PDF"
                )}
              </button>
            </div>
          </div>
        </main>
      </div>

      <ImageCropModal
        isOpen={isWinnerCropModalOpen}
        imageSrc={winnerCropImageSrc}
        onCancel={handleWinnerCropCancel}
        onConfirm={handleWinnerCropConfirm}
        title="Adjust Winner Photo"
        cropShape="circle"
      />

      {/* Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={showTemplateModal}
        onClose={() => {
          setShowTemplateModal(false);
          // Don't navigate - let user stay on current page
        }}
        onSelectTemplate={handleTemplateSelect}
      />

      {/* Standard Modal */}
      <Modal
        isOpen={isOpen}
        onClose={hideModal}
        onConfirm={modalConfig.onConfirm}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        confirmText={modalConfig.confirmText}
        cancelText={modalConfig.cancelText}
        showCancel={modalConfig.showCancel}
      />

      {/* Unsaved changes handling removed */}
    </div>
  );
};

export default AddWinner;
