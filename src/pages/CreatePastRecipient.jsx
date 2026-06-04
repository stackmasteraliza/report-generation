import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Dropdown from "../components/Dropdown";
import {
  pastRecipientsService,
  getCategoryRequirements,
  apiToDisplayFormat,
  displayToApiFormat,
} from "../services/pastRecipientsService";
import { getAwardCategories } from "../services/winnersService";

// Helper function to get field visibility based on category requirements
const getFieldVisibility = (category) => {
  const requirements = getCategoryRequirements(category);
  return {
    showPersonName: requirements?.type === "INDIVIDUAL",
    showTitle: requirements?.type === "INDIVIDUAL",
    primaryLabel: requirements?.primaryLabel || "Name",
    secondaryLabel: requirements?.secondaryLabel || "Company Name",
    isCompanyRequired: requirements?.requiredFields?.includes("company"),
    isPersonRequired: requirements?.requiredFields?.includes("name"),
    placeholder: requirements?.placeholder || {},
  };
};

const CreatePastRecipient = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    category: "",
    year: "",
    title: "",
    description: "",
  });

  const [categories, setCategories] = useState([]);
  const [categoryRequirements, setCategoryRequirements] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetchCategories();
    if (isEditMode) {
      fetchRecipient();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await getAwardCategories();
      // API returns { categories: [...], total: ... }
      if (response && Array.isArray(response.categories)) {
        // Convert API format to display format for dropdown
        const displayCategories = response.categories.map((cat) => {
          if (typeof cat === "string") {
            return {
              value: apiToDisplayFormat(cat), // Display format for form
              label: apiToDisplayFormat(cat), // Display format for user
            };
          } else if (cat.value) {
            return {
              value: apiToDisplayFormat(cat.value),
              label: apiToDisplayFormat(cat.label || cat.value),
            };
          }
          return cat;
        });
        setCategories(displayCategories);
      } else if (Array.isArray(response)) {
        // Fallback if it is just an array
        const displayCategories = response.map((cat) => {
          if (typeof cat === "string") {
            return {
              value: apiToDisplayFormat(cat),
              label: apiToDisplayFormat(cat),
            };
          }
          return cat;
        });
        setCategories(displayCategories);
      } else {
        setCategories([]);
      }
    } catch (err) {
      // Failed to fetch categories
    }
  };

  const fetchRecipient = async () => {
    setPageLoading(true);
    try {
      const data = await pastRecipientsService.getPastRecipientById(id);
      if (data) {
        // Handle data mapping for company categories
        const displayCategory = apiToDisplayFormat(data.category);
        const requirements = getCategoryRequirements(displayCategory);
        const isCompanyCategory =
          requirements?.type === "COMPANY" ||
          requirements?.type === "ORGANIZATION";

        console.log("Fetched data:", data);
        console.log("Display category:", displayCategory);
        console.log("Is company category:", isCompanyCategory);
        console.log("Requirements:", requirements);

        // For company categories, ensure company field is populated
        let companyValue = data.company || "";
        let nameValue = data.name || "";

        // If this is a company category but company field is empty,
        // check if the name field contains the company name
        if (isCompanyCategory && !companyValue && nameValue) {
          console.log(
            "Company category with empty company field, using name field as company",
          );
          companyValue = nameValue;
          // For company categories, we don't need individual name
          nameValue = "";
        }

        setFormData({
          name: nameValue,
          company: companyValue,
          category: displayCategory,
          year: data.year || "",
          title: data.title || data.awardName || "", // Support both for transition
          description: data.description || "",
        });

        // Set category requirements if category exists - use display format
        if (data.category) {
          setCategoryRequirements(requirements);
          console.log("Edit mode - API category:", data.category);
          console.log("Edit mode - Display category:", displayCategory);
          console.log("Edit mode - Requirements:", requirements);
        }
      }
    } catch (err) {
      setError("Failed to fetch recipient details");
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Clear general error when user starts typing
    if (error) {
      setError("");
    }

    // Year validation: only allow 4-digit numbers
    if (name === "year") {
      const currentYear = new Date().getFullYear();
      // Allow empty or up to 4 digits while typing, but block more than 4
      if (value === "" || (/^\d+$/.test(value) && value.length <= 4)) {
        // If 4 digits entered, check if it's within valid range
        if (value.length === 4) {
          const yearNum = parseInt(value, 10);
          if (yearNum < 1900 || yearNum > currentYear) {
            return; // Don't update if out of range
          }
        }
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Update category requirements when category changes
    if (name === "category") {
      const requirements = getCategoryRequirements(value);
      setCategoryRequirements(requirements);

      // Clear all field errors when category changes to prevent stale validation
      setFieldErrors({});

      // Clear hidden fields when category changes
      const fieldVisibility = getFieldVisibility(value);
      if (!fieldVisibility.showPersonName) {
        setFormData((prev) => ({
          ...prev,
          name: "", // Clear person name for non-individual categories
        }));
      }
      if (!fieldVisibility.showTitle) {
        setFormData((prev) => ({
          ...prev,
          title: "", // Clear title for non-individual categories
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Smart validation based on category requirements
    const requirements =
      categoryRequirements || getCategoryRequirements(formData.category);
    const fieldVisibility = getFieldVisibility(formData.category);

    console.log(
      "CreatePastRecipient Validation - Category:",
      formData.category,
    );
    console.log("CreatePastRecipient Validation - Requirements:", requirements);
    console.log(
      "CreatePastRecipient Validation - Field visibility:",
      fieldVisibility,
    );
    console.log("CreatePastRecipient Validation - Form data:", formData);

    const errors = {};
    let hasErrors = false;

    // Check required fields based on category type and visibility
    if (
      fieldVisibility.showPersonName &&
      requirements.requiredFields.includes("name") &&
      (!formData.name || formData.name.trim() === "")
    ) {
      errors.name = `${requirements.primaryLabel || "Name"} is required`;
      hasErrors = true;
    }

    if (
      requirements.requiredFields.includes("company") &&
      (!formData.company || formData.company.trim() === "")
    ) {
      errors.company = `${requirements.primaryLabel === "Company Name" ? "Company Name" : requirements.primaryLabel || "Organization Name"} is required`;
      hasErrors = true;
    }

    if (!formData.category || formData.category.trim() === "") {
      errors.category = "Category is required";
      hasErrors = true;
    }

    if (!formData.year || formData.year === "") {
      errors.year = "Year is required";
      hasErrors = true;
    } else if (formData.year.toString().length !== 4) {
      errors.year = "Please enter a proper year (4 digits required)";
      hasErrors = true;
    } else {
      const yearNum = Number(formData.year);
      const currentYear = new Date().getFullYear();
      if (yearNum < 1900 || yearNum > currentYear) {
        errors.year = `Year must be between 1900 and ${currentYear}`;
        hasErrors = true;
      }
    }

    if (hasErrors) {
      setFieldErrors(errors);
      return;
    }

    setIsLoading(true);
    setError("");
    setFieldErrors({});

    try {
      // Convert category to API format (display format to API format)
      const apiCategory = displayToApiFormat(formData.category);

      const payload = {
        ...formData,
        category: apiCategory, // Use API format
        year: Number(formData.year),
      };

      console.log(
        "CreatePastRecipient - Original category:",
        formData.category,
      );
      console.log("CreatePastRecipient - API category:", apiCategory);
      console.log("CreatePastRecipient - Final payload:", payload);

      if (isEditMode) {
        await pastRecipientsService.updatePastRecipient(id, payload);
      } else {
        await pastRecipientsService.createPastRecipient(payload);
      }
      navigate("/past-recipients");
    } catch (err) {
      // Helper function to convert enum values to readable text
      const formatEnumToReadable = (text) => {
        if (!text) return text;
        return text
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase());
      };

      // Extract error message from response
      let serverErrors = {};

      // Handle different error response structures
      if (err.response?.data) {
        const errorData = err.response.data;

        // Check for field-specific validation errors
        if (errorData.errors && typeof errorData.errors === "object") {
          serverErrors = errorData.errors;
        }
        // Check for array of errors
        else if (Array.isArray(errorData.errors)) {
          errorData.errors.forEach((error) => {
            if (error.field) {
              serverErrors[error.field] = error.message;
            }
          });
        }
        // Fallback to general error message
        else if (errorData.message) {
          setError(formatEnumToReadable(errorData.message));
        }
      } else if (err.message) {
        setError(formatEnumToReadable(err.message));
      } else {
        setError(`Failed to ${isEditMode ? "update" : "create"} recipient`);
      }

      if (Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">
        <i className="fas fa-spinner fa-spin text-3xl mb-4"></i>
      </div>
    );
  }

  return (
    <div className="flex h-screen text-slate-700 bg-slate-50">
      <Sidebar sidebarOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate("/past-recipients")}
                className="text-sm text-slate-500 hover:text-primary-600 mb-2 flex items-center transition-colors"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Back to List
              </button>
              <h1 className="text-2xl font-bold text-slate-900">
                {isEditMode ? "Edit Recipient" : "Add New Recipient"}
              </h1>
              <p className="text-slate-500 mt-1">
                {isEditMode
                  ? "Update the details of the past award recipient."
                  : "Enter the details of the past award recipient."}
              </p>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-white">
                <h2 className="text-lg font-semibold text-slate-800">
                  Recipient Details
                </h2>
              </div>

              <div className="p-6">
                {error && (
                  <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded text-red-700 text-sm flex items-center">
                    <i className="fas fa-exclamation-circle text-red-500 mr-3"></i>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Category Selection First - This determines field requirements */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      value={formData.category}
                      onChange={(value) =>
                        handleChange({ target: { name: "category", value } })
                      }
                      options={categories.map((cat) => ({
                        label: cat.label,
                        value: cat.value,
                      }))}
                      placeholder="Select a category first"
                      className="block w-full"
                    />
                    {fieldErrors.category && (
                      <p className="mt-2 text-xs text-red-600 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                        <span>{fieldErrors.category}</span>
                      </p>
                    )}
                    {categoryRequirements && (
                      <p className="mt-2 text-sm text-slate-600">
                        <i className="fas fa-info-circle mr-1"></i>
                        {categoryRequirements.type === "INDIVIDUAL" &&
                          "Individual award - person name is required"}
                        {categoryRequirements.type === "COMPANY" &&
                          "Company award - company name is required, individual name is optional"}
                        {categoryRequirements.type === "ORGANIZATION" &&
                          "Organization award - organization name is required"}
                      </p>
                    )}
                  </div>

                  {/* Determine if all fields should be shown based on category */}
                  {(() => {
                    // Get field visibility configuration from service
                    const fieldVisibility = getFieldVisibility(
                      formData.category,
                    );

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Dynamic Name Field - Conditionally shown */}
                        {fieldVisibility.showPersonName && (
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Person Name{" "}
                              <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              className={`block w-full px-4 py-2 border ${fieldErrors.name ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-primary-500 focus:border-primary-500"} rounded-lg focus:ring-2 outline-none transition-all`}
                              placeholder={
                                fieldVisibility.placeholder?.name ||
                                "Enter recipient name"
                              }
                              required
                            />
                            {fieldErrors.name && (
                              <p className="mt-2 text-xs text-red-600 flex items-center">
                                <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                                <span>{fieldErrors.name}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Dynamic Company/Organization Field */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            {categoryRequirements?.primaryLabel ||
                              "Company Name"}
                            {categoryRequirements?.requiredFields.includes(
                              "company",
                            ) ? (
                              <span className="text-red-500"> *</span>
                            ) : (
                              <span className="text-slate-400">
                                {" "}
                                (optional)
                              </span>
                            )}
                          </label>
                          <input
                            type="text"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            className={`block w-full px-4 py-2 border ${fieldErrors.company ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-primary-500 focus:border-primary-500"} rounded-lg focus:ring-2 outline-none transition-all`}
                            placeholder={
                              categoryRequirements?.placeholder?.company ||
                              "Enter company/organization name"
                            }
                            required={categoryRequirements?.requiredFields.includes(
                              "company",
                            )}
                          />
                          {fieldErrors.company && (
                            <p className="mt-2 text-xs text-red-600 flex items-center">
                              <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                              <span>{fieldErrors.company}</span>
                            </p>
                          )}
                        </div>

                        {/* Year */}
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Year <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            name="year"
                            value={formData.year}
                            onChange={handleChange}
                            onWheel={(e) => e.target.blur()}
                            min="1900"
                            max={new Date().getFullYear()}
                            pattern="\d{4}"
                            title="Please enter a 4-digit year"
                            placeholder="e.g. 2026"
                            className={`block w-full px-4 py-2 border ${fieldErrors.year ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-primary-500 focus:border-primary-500"} rounded-lg focus:ring-2 outline-none transition-all`}
                            required
                          />
                          {fieldErrors.year && (
                            <p className="mt-2 text-xs text-red-600 flex items-center">
                              <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                              <span>{fieldErrors.year}</span>
                            </p>
                          )}
                        </div>

                        {/* Title - Conditionally shown */}
                        {fieldVisibility.showTitle && (
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                              Title{" "}
                              <span className="text-slate-400">(optional)</span>
                            </label>
                            <input
                              type="text"
                              name="title"
                              value={formData.title}
                              onChange={handleChange}
                              className={`block w-full px-4 py-2 border ${fieldErrors.title ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-primary-500 focus:border-primary-500"} rounded-lg focus:ring-2 outline-none transition-all`}
                              placeholder={
                                fieldVisibility.placeholder?.title ||
                                "Enter designation or role"
                              }
                            />
                            {fieldErrors.title && (
                              <p className="mt-2 text-xs text-red-600 flex items-center">
                                <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                                <span>{fieldErrors.title}</span>
                              </p>
                            )}
                          </div>
                        )}

                        {/* Description - Full width */}
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Description{" "}
                            <span className="text-slate-400">(optional)</span>
                          </label>
                          <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            className={`block w-full px-4 py-2 border ${fieldErrors.description ? "border-red-300 focus:ring-red-500 focus:border-red-500" : "border-slate-300 focus:ring-primary-500 focus:border-primary-500"} rounded-lg focus:ring-2 outline-none transition-all resize-none`}
                            placeholder="Short description about the recipient"
                          ></textarea>
                          {fieldErrors.description && (
                            <p className="mt-2 text-xs text-red-600 flex items-center">
                              <i className="fas fa-exclamation-circle mr-1 flex-shrink-0"></i>
                              <span>{fieldErrors.description}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Actions */}
                  <div className="pt-6 border-t border-slate-100 flex items-center justify-end space-x-4">
                    <button
                      type="button"
                      onClick={() => navigate("/past-recipients")}
                      className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                    >
                      {isLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-check mr-2"></i>
                          {isEditMode ? "Update Recipient" : "Save Recipient"}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreatePastRecipient;
