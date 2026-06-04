import '@fortawesome/fontawesome-free/css/all.min.css';

const ProgressBar = ({ progress, status, variant = 'default', showPercentage = true }) => {
  const variants = {
    default: 'bg-teal-500',
    success: 'bg-green-500',
    warning: 'bg-amber-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };

  const bgVariants = {
    default: 'bg-teal-100 dark:bg-teal-900/30',
    success: 'bg-green-100 dark:bg-green-900/30',
    warning: 'bg-amber-100 dark:bg-amber-900/30',
    error: 'bg-red-100 dark:bg-red-900/30',
    info: 'bg-blue-100 dark:bg-blue-900/30',
  };

  const icons = {
    default: 'fa-spinner fa-spin',
    success: 'fa-check-circle',
    warning: 'fa-exclamation-circle',
    error: 'fa-times-circle',
    info: 'fa-info-circle',
  };

  return (
    <div className="w-full">
      {status && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <i className={`fa-solid ${icons[variant]} text-${variant === 'default' ? 'teal' : variant}-600 dark:text-${variant === 'default' ? 'teal' : variant}-400`}></i>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{status}</span>
          </div>
          {showPercentage && progress < 100 && (
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {Math.round(progress)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full ${bgVariants[variant]} rounded-full h-2 overflow-hidden`}>
        <div
          className={`${variants[variant]} h-2 rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
