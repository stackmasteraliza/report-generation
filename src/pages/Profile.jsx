import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { authService } from "../services/authService";
import { setCredentials } from "../store/slices/authSlice";
import { uploadImage } from "../services/uploadService";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import UnsavedChangesModal from "../components/UnsavedChangesModal";
import ImageCropModal from "../components/ImageCropModal";
import { toast } from "sonner";
import "@fortawesome/fontawesome-free/css/all.min.css";

const Profile = () => {
  const { user, accessToken } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    profilePicture: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeTab, setActiveTab] = useState("profile");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState("");

  // Track if form has been modified
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [initialFormData, setInitialFormData] = useState(null);
  const [initialPasswordData, setInitialPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Unsaved changes hook
  const { showWarning, confirmNavigation, cancelNavigation, handleNavigation } =
    useUnsavedChanges(hasUnsavedChanges);

  useEffect(() => {
    if (user) {
      const userData = {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        profilePicture: user.profilePicture || "",
      };
      setFormData(userData);
      setInitialFormData(userData);
    }
  }, [user]);

  // Check if form has been modified
  useEffect(() => {
    if (!initialFormData) return;

    const profileChanged =
      formData.name !== initialFormData.name ||
      formData.email !== initialFormData.email ||
      formData.phone !== initialFormData.phone ||
      formData.profilePicture !== initialFormData.profilePicture;

    const passwordChanged =
      passwordData.currentPassword !== initialPasswordData.currentPassword ||
      passwordData.newPassword !== initialPasswordData.newPassword ||
      passwordData.confirmPassword !== initialPasswordData.confirmPassword;

    setHasUnsavedChanges(profileChanged || passwordChanged);
  }, [formData, passwordData, initialFormData, initialPasswordData]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await authService.updateProfile(formData);
      dispatch(setCredentials({ user: response, accessToken }));
      setMessage({ type: "success", text: "Profile updated successfully!" });

      // Update initial form data after successful save
      setInitialFormData({
        name: response.name || "",
        email: response.email || "",
        phone: response.phone || "",
        profilePicture: response.profilePicture || "",
      });
      setHasUnsavedChanges(false);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update profile",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      setLoading(false);
      return;
    }

    try {
      const updateData = {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      };

      await authService.updateProfile(updateData);
      setMessage({ type: "success", text: "Password updated successfully!" });

      // Reset password fields after successful update
      const resetPasswordData = {
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      };
      setPasswordData(resetPasswordData);
      setInitialPasswordData(resetPasswordData);
      setHasUnsavedChanges(false);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update password",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Please select a valid image file" });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Image size should be less than 5MB" });
      return;
    }

    try {
      const imageSrc = await fileToDataUrl(file);
      setCropImageSrc(imageSrc);
      setIsCropModalOpen(true);
      setMessage({ type: "", text: "" });
    } catch (error) {
      setMessage({
        type: "error",
        text: "Failed to load image for cropping. Please try again.",
      });
    }
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () =>
        reject(new Error("Failed to read selected image."));
      reader.readAsDataURL(file);
    });

  const handleCropCancel = () => {
    setIsCropModalOpen(false);
    setCropImageSrc("");
  };

  const handleCropConfirm = async (croppedFile, previewUrl) => {
    setIsCropModalOpen(false);
    setUploadingImage(true);
    setMessage({ type: "", text: "" });

    try {
      const uploadResult = await uploadImage(
        croppedFile,
        "aces-awards/profiles",
      );

      setFormData((prev) => ({
        ...prev,
        profilePicture: uploadResult.url,
      }));

      setMessage({
        type: "success",
        text: "Profile picture uploaded successfully! Remember to save changes.",
      });

      toast.success("Profile picture uploaded successfully!", {
        description:
          "Remember to save changes to apply the new profile picture.",
        duration: 3000,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to upload image. Please try again.",
      });
    } finally {
      setUploadingImage(false);
      setCropImageSrc("");
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    setFormData({
      ...formData,
      profilePicture: "",
    });
    setMessage({
      type: "success",
      text: "Profile picture removed! Remember to save changes.",
    });

    // Show toast notification
    toast.success("Profile picture removed!", {
      description: "Remember to save changes to apply this change.",
      duration: 3000,
    });
  };

  return (
    <div className="flex h-screen text-slate-700 bg-slate-50">
      <Sidebar sidebarOpen={sidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} sidebarOpen={sidebarOpen} />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-900">
                Profile Settings
              </h1>
              <p className="text-slate-600 mt-2">
                Manage your account settings and preferences
              </p>
            </div>

            {/* Message Alert */}
            {message.text && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  message.type === "success"
                    ? "bg-green-50 border border-green-200 text-green-800"
                    : "bg-red-50 border border-red-200 text-red-800"
                }`}
              >
                <div className="flex items-center">
                  <i
                    className={`fa-solid ${
                      message.type === "success"
                        ? "fa-check-circle"
                        : "fa-exclamation-circle"
                    } mr-3`}
                  ></i>
                  <p>{message.text}</p>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="border-b border-slate-200">
                <nav className="flex">
                  <button
                    onClick={() => setActiveTab("profile")}
                    className={`px-6 py-4 text-sm font-medium transition-colors ${
                      activeTab === "profile"
                        ? "border-b-2 border-primary-600 text-primary-600"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <i className="fa-solid fa-user mr-2"></i>
                    Profile Information
                  </button>
                  <button
                    onClick={() => setActiveTab("password")}
                    className={`px-6 py-4 text-sm font-medium transition-colors ${
                      activeTab === "password"
                        ? "border-b-2 border-primary-600 text-primary-600"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <i className="fa-solid fa-lock mr-2"></i>
                    Change Password
                  </button>
                </nav>
              </div>

              <div className="p-6">
                {/* Profile Tab */}
                {activeTab === "profile" && (
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    {/* Profile Picture */}
                    <div className="flex items-center space-x-6">
                      <div className="relative">
                        <img
                          src={formData.profilePicture || "/default-avatar.jpg"}
                          alt="Profile"
                          className="w-24 h-24 rounded-full object-cover border-4 border-slate-100"
                        />
                        <label
                          htmlFor="profile-upload"
                          className={`absolute bottom-0 right-0 w-8 h-8 ${
                            uploadingImage
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-primary-600 hover:bg-primary-700 cursor-pointer"
                          } rounded-full flex items-center justify-center transition-colors shadow-lg`}
                        >
                          {uploadingImage ? (
                            <i className="fa-solid fa-spinner fa-spin text-white text-xs"></i>
                          ) : (
                            <i className="fa-solid fa-camera text-white text-xs"></i>
                          )}
                        </label>
                        <input
                          id="profile-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {user?.name}
                        </h3>
                        <p className="text-sm text-slate-500">{user?.email}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {uploadingImage
                            ? "Uploading image..."
                            : "Click the camera icon to upload a new photo"}
                        </p>
                        {formData.profilePicture && (
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            disabled={uploadingImage}
                            className="mt-3 px-4 py-1.5 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <i className="fa-solid fa-trash mr-2"></i>
                            Remove Photo
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="your.email@example.com"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+1 (555) 000-0000"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Role
                        </label>
                        <input
                          type="text"
                          value={user?.role}
                          disabled
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <button
                        type="submit"
                        disabled={loading || uploadingImage}
                        className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {loading ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-save mr-2"></i>
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* Password Tab */}
                {activeTab === "password" && (
                  <form
                    onSubmit={handlePasswordUpdate}
                    className="space-y-6 max-w-md"
                  >
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          name="currentPassword"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter your current password"
                          className="w-full px-4 py-2 pr-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowCurrentPassword(!showCurrentPassword)
                          }
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          <i
                            className={`fa-solid ${showCurrentPassword ? "fa-eye-slash" : "fa-eye"}`}
                          ></i>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          name="newPassword"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                          placeholder="Enter your new password"
                          className="w-full px-4 py-2 pr-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                          required
                          minLength={6}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          <i
                            className={`fa-solid ${showNewPassword ? "fa-eye-slash" : "fa-eye"}`}
                          ></i>
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Must be at least 6 characters
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={passwordData.confirmPassword}
                          onChange={handlePasswordChange}
                          placeholder="Confirm your new password"
                          className="w-full px-4 py-2 pr-12 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                        >
                          <i
                            className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}
                          ></i>
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {loading ? (
                          <>
                            <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                            Updating...
                          </>
                        ) : (
                          <>
                            <i className="fa-solid fa-key mr-2"></i>
                            Update Password
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Unsaved Changes Modal */}
      <UnsavedChangesModal
        isOpen={showWarning}
        onConfirm={confirmNavigation}
        onCancel={cancelNavigation}
      />

      <ImageCropModal
        isOpen={isCropModalOpen}
        imageSrc={cropImageSrc}
        onCancel={handleCropCancel}
        onConfirm={handleCropConfirm}
        title="Adjust Profile Photo"
      />
    </div>
  );
};

export default Profile;
