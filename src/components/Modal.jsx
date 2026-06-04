import { useEffect } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";

/**
 * Professional Modal Component.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Controls modal visibility
 * @param {function} props.onClose - Called when modal is closed
 * @param {function} props.onConfirm - Called when confirm button is clicked (optional for confirm modals)
 * @param {string} props.title - Modal title
 * @param {string} props.message - Modal message content
 * @param {string} props.type - Modal type: 'success', 'error', 'warning', 'info', 'confirm'
 * @param {string} props.confirmText - Text for confirm button (default: 'OK' or 'Confirm')
 * @param {string} props.cancelText - Text for cancel button (default: 'Cancel')
 * @param {boolean} props.showCancel - Show cancel button (default: false for alerts, true for confirms)
 */
const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = "info",
  confirmText,
  cancelText = "Cancel",
  showCancel = false,
  children,
  isLoading = false,
  preventCloseOnConfirm = false,
  disableConfirm = false,
}) => {
  // Close modal on ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // Get icon, color, and default text based on type
  const getTypeConfig = () => {
    switch (type) {
      case "success":
        return {
          icon: "fa-circle-check",
          iconColor: "text-[#0D9488]",
          bgColor: "bg-teal-50",
          borderColor: "border-teal-200",
          buttonColor: "bg-[#0D9488] hover:bg-teal-700",
          defaultTitle: "Success",
          defaultConfirmText: "OK",
        };
      case "error":
        return {
          icon: "fa-circle-exclamation",
          iconColor: "text-red-500",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
          buttonColor: "bg-red-600 hover:bg-red-700",
          defaultTitle: "Error",
          defaultConfirmText: "OK",
        };
      case "warning":
        return {
          icon: "fa-triangle-exclamation",
          iconColor: "text-yellow-500",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
          buttonColor: "bg-yellow-600 hover:bg-yellow-700",
          defaultTitle: "Warning",
          defaultConfirmText: "Confirm",
        };
      case "confirm":
        return {
          icon: "fa-question-circle",
          iconColor: "text-teal-500",
          bgColor: "bg-teal-50",
          borderColor: "border-teal-200",
          buttonColor: "bg-teal-600 hover:bg-teal-700",
          defaultTitle: "Confirm Action",
          defaultConfirmText: "Confirm",
        };
      default: // info
        return {
          icon: "fa-circle-info",
          iconColor: "text-teal-500",
          bgColor: "bg-teal-50",
          borderColor: "border-teal-200",
          buttonColor: "bg-teal-600 hover:bg-teal-700",
          defaultTitle: "Information",
          defaultConfirmText: "OK",
        };
    }
  };

  const config = getTypeConfig();
  const displayTitle = title || config.defaultTitle;
  const displayConfirmText = confirmText || config.defaultConfirmText;
  const displayShowCancel = type === "confirm" ? true : showCancel;

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
    if (!preventCloseOnConfirm) {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Use compact design for delete confirmations
  const isDeleteModal = type === "error" && displayShowCancel;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`relative bg-white shadow-xl transform transition-all duration-300 scale-100 animate-modalSlideIn ${
          isDeleteModal 
            ? "max-w-md rounded-2xl p-6 text-center" 
            : "rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto sm:max-w-lg md:max-w-xl lg:max-w-2xl"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button - only show for non-delete modals */}
        {!isDeleteModal && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        )}

        {/* Modal Content */}
        <div className={isDeleteModal ? "" : "p-4 sm:p-6"}>
          {/* Icon */}
          <div
            className={`flex items-center justify-center mx-auto mb-4 ${
              isDeleteModal 
                ? "w-16 h-16" 
                : "w-12 h-12 sm:w-16 sm:h-16 rounded-full border-2"
            } ${!isDeleteModal ? `${config.bgColor} ${config.borderColor}` : ""}`}
          >
            <i
              className={`fa-solid ${config.icon} ${config.iconColor} ${
                isDeleteModal ? "text-4xl" : "text-2xl sm:text-3xl"
              }`}
            ></i>
          </div>

          {/* Title/Message - compact layout for delete modals */}
          {isDeleteModal ? (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                {displayTitle}
              </h3>
              {children || (
                <p className="text-sm text-slate-600">
                  {message}
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Title */}
              <h3
                id="modal-title"
                className="text-lg sm:text-xl font-bold text-slate-900 text-center mb-3"
              >
                {displayTitle}
              </h3>

              {/* Message */}
              {children || (
                <p className="text-sm sm:text-base text-slate-600 text-center leading-relaxed">
                  {message}
                </p>
              )}
            </>
          )}

          {/* Buttons */}
          <div
            className={`flex gap-4 ${
              isDeleteModal 
                ? "justify-center mt-6" 
                : `flex-col sm:flex-row gap-3 mt-6 ${displayShowCancel ? "sm:justify-end" : "sm:justify-center"}`
            }`}
          >
            {displayShowCancel && (
              <button
                onClick={onClose}
                disabled={isLoading}
                className={`${
                  isDeleteModal
                    ? "px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                    : "w-full sm:w-auto px-4 sm:px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {cancelText}
              </button>
            )}
            <button
              onClick={handleConfirm}
              disabled={isLoading || disableConfirm}
              className={`${
                isDeleteModal
                  ? "px-6 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  : `w-full sm:w-auto px-4 sm:px-6 py-2.5 text-sm font-medium text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${config.buttonColor}`
              } disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]`}
              autoFocus
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Processing...
                </>
              ) : (
                displayConfirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
