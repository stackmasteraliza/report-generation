import { useState } from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';

const FormField = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  placeholder,
  helpText,
  icon,
  className = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const showError = error && isTouched;

  const handleBlur = () => {
    setIsFocused(false);
    setIsTouched(true);
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <i className={`fa-solid ${icon} text-slate-400 dark:text-slate-500`}></i>
          </div>
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
          className={`
            w-full px-4 py-2 border rounded-lg
            focus:outline-none focus:ring-2 transition-all
            dark:bg-slate-800 dark:text-white
            ${icon ? 'pl-10' : ''}
            ${showError
              ? 'border-red-300 dark:border-red-700 focus:ring-red-500/20 focus:border-red-500'
              : isFocused
              ? 'border-teal-500 dark:border-teal-600 focus:ring-teal-500/20'
              : 'border-slate-200 dark:border-slate-700 focus:ring-teal-500/20 focus:border-teal-500'
            }
          `}
          {...props}
        />
        {showError && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <i className="fa-solid fa-exclamation-circle text-red-500"></i>
          </div>
        )}
      </div>
      {showError && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center">
          <i className="fa-solid fa-exclamation-circle mr-1"></i>
          {error}
        </p>
      )}
      {helpText && !showError && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p>
      )}
    </div>
  );
};

export default FormField;
