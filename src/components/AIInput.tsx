import React from 'react';

interface AIInputProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onRefine: () => void;
    isTextArea?: boolean;
    rows?: number;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

const AIInput: React.FC<AIInputProps> = ({
    label,
    value,
    onChange,
    onRefine,
    isTextArea = false,
    rows = 3,
    placeholder,
    className = '',
    disabled = false,
}) => {
    return (
        <div className={`mb-4 ${className}`}>
            <div className="flex flex-col gap-2 mb-2">
                {/* AI Badge & Refine Button */}
                <div className="flex items-center gap-2 flex-shrink-0 self-end">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                        <i className="fa-solid fa-robot mr-1"></i>
                        AI Generated
                    </span>
                    <button
                        type="button"
                        onClick={onRefine}
                        disabled={disabled}
                        className="inline-flex items-center px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-medium hover:bg-indigo-100 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 whitespace-nowrap"
                        title="Refine this content with AI"
                    >
                        <i className="fa-solid fa-wand-magic-sparkles mr-1.5 text-indigo-500"></i>
                        Refine
                    </button>
                </div>

                <label className="block text-sm font-medium text-slate-700">
                    {label}
                </label>
            </div>

            {isTextArea ? (
                <textarea
                    value={value}
                    onChange={onChange}
                    rows={rows}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-400 disabled:bg-slate-50 disabled:text-slate-500"
                />
            ) : (
                <input
                    type="text"
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder:text-slate-400 disabled:bg-slate-50 disabled:text-slate-500"
                />
            )}
        </div>
    );
};

export default AIInput;
