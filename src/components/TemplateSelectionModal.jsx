import { useEffect } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";

/**
 * Template Selection Modal Component
 * Shows template options when creating a new winner
 */
const TemplateSelectionModal = ({ isOpen, onClose, onSelectTemplate }) => {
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

  const templates = [
    {
      type: "LEADERSHIP",
      name: "Leadership",
      subtitle: "Individual Awards",
      description:
        "For recognizing outstanding individual leaders and executives",
      icon: "fa-user-tie",
      pages: 17,
      bgColor: "bg-white",
      borderColor: "border-slate-200",
      iconColor: "text-teal-600",
      hoverBorder: "hover:border-teal-400",
      hoverBg: "hover:bg-slate-50",
    },
    {
      type: "ENTERPRISE",
      name: "Enterprise",
      subtitle: "Company Awards",
      description: "For recognizing exceptional companies and organizations",
      icon: "fa-building",
      pages: 17,
      bgColor: "bg-white",
      borderColor: "border-slate-200",
      iconColor: "text-teal-600",
      hoverBorder: "hover:border-teal-400",
      hoverBg: "hover:bg-slate-50",
    },
    {
      type: "SUSTAINABILITY",
      name: "Sustainability",
      subtitle: "Environmental/Social Awards",
      description:
        "For recognizing environmental and social impact initiatives",
      icon: "fa-leaf",
      pages: "Dynamic",
      bgColor: "bg-white",
      borderColor: "border-slate-200",
      iconColor: "text-teal-600",
      hoverBorder: "hover:border-teal-400",
      hoverBg: "hover:bg-slate-50",
    },
    {
      type: "NON_WINNER",
      name: "Non-Winner",
      subtitle: "Participation Certificate",
      description: "For nominees who participated but did not win",
      icon: "fa-certificate",
      pages: 7,
      bgColor: "bg-white",
      borderColor: "border-slate-200",
      iconColor: "text-teal-600",
      hoverBorder: "hover:border-teal-400",
      hoverBg: "hover:bg-slate-50",
    },
  ];

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleTemplateSelect = (templateType) => {
    onSelectTemplate(templateType);
    // Don't call onClose() here - parent's onSelectTemplate already handles closing
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/20 backdrop-blur-sm transition-opacity duration-300"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[95vh] overflow-y-auto transform transition-all duration-300 scale-100 animate-modalSlideIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="sticky top-3 sm:top-4 right-3 sm:right-4 float-right text-slate-400 hover:text-slate-600 transition-colors z-10 bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-sm"
          aria-label="Close modal"
        >
          <i className="fa-solid fa-xmark text-lg"></i>
        </button>

        {/* Modal Content */}
        <div className="p-4 sm:p-6">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-teal-100 rounded-full mb-3">
              <i className="fa-solid fa-file-invoice text-teal-600 text-xl sm:text-2xl"></i>
            </div>
            <h2
              id="template-modal-title"
              className="text-lg sm:text-xl font-bold text-slate-900 mb-2 px-8"
            >
              Select Report Template
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 px-4">
              Choose the template type that best fits your winner
            </p>
          </div>

          {/* Template Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            {templates.map((template) => (
              <button
                key={template.type}
                onClick={() => handleTemplateSelect(template.type)}
                className={`relative p-3 sm:p-4 pb-10 sm:pb-12 border-2 rounded-lg text-left transition-all duration-200 ${template.borderColor} ${template.bgColor} ${template.hoverBorder} ${template.hoverBg} hover:shadow-lg active:scale-95 sm:hover:-translate-y-1`}
              >
                {/* Icon */}
                <div className="flex items-start justify-between mb-2 sm:mb-3">
                  <div
                    className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white border ${template.borderColor}`}
                  >
                    <i
                      className={`fa-solid ${template.icon} ${template.iconColor} text-base sm:text-lg`}
                    ></i>
                  </div>
                  <span
                    className={`px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold rounded-full bg-white ${template.iconColor} border ${template.borderColor}`}
                  >
                    {typeof template.pages === 'number' ? `${template.pages} pages` : template.pages}
                  </span>
                </div>

                {/* Content */}
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                  {template.name}
                </h3>
                <p
                  className={`text-[11px] sm:text-xs font-medium mb-1.5 sm:mb-2 ${template.iconColor}`}
                >
                  {template.subtitle}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed pr-6 sm:pr-8">
                  {template.description}
                </p>

                {/* Arrow indicator */}
                <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 opacity-70 group-hover:opacity-100 transition-opacity">
                  <i
                    className={`fa-solid fa-arrow-right ${template.iconColor} text-sm sm:text-base`}
                  ></i>
                </div>
              </button>
            ))}
          </div>

          {/* Footer Note */}
          <div className="text-center space-y-2 sm:space-y-3 pt-2">
            <p className="text-[11px] sm:text-xs text-slate-500">
              <i className="fa-solid fa-info-circle mr-1"></i>
              You can change the template type later if needed
            </p>
            <button
              onClick={onClose}
              className="px-5 sm:px-6 py-2 text-xs sm:text-sm text-slate-600 hover:text-slate-800 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateSelectionModal;
