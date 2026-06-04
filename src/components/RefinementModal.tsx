import React, { useState, useEffect } from 'react';

interface RefinementModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (instruction: string) => void;
    currentContent: string;
    fieldName: string;
    isLoading: boolean;
    error?: string;
}

const EXAMPLE_PROMPTS = [
    "Make it more formal",
    "Focus more on leadership",
    "Shorten this",
    "Add emphasis on innovation",
    "Make it more persuasive",
    "Simplify the language"
];

// Utility function to format field names into readable labels
const formatFieldName = (fieldName: string): string => {
    // Handle array notation like "pageFourHighlights[0].title" and convert to 1-based indexing
    let formatted = fieldName
        .replace(/\[(\d+)\]/g, (match, index) => ` ${parseInt(index) + 1}`) // Replace [0] with " 1", [1] with " 2", etc.
        .replace(/\./g, ' ') // Replace dots with spaces
        .replace(/([A-Z])/g, ' $1') // Add space before capital letters
        .trim();

    // Capitalize first letter of each word
    formatted = formatted
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');

    return formatted;
};

const RefinementModal: React.FC<RefinementModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    currentContent,
    fieldName,
    isLoading,
    error
}) => {
    const [instruction, setInstruction] = useState('');
    const [validationError, setValidationError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setInstruction('');
            setValidationError('');
        }
    }, [isOpen]);

    // Handle Enter key press anywhere in the modal
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Check if Enter is pressed, not in textarea, has instruction, and not loading
            if (
                e.key === 'Enter' &&
                !isLoading &&
                instruction.trim() &&
                (e.target as HTMLElement)?.tagName !== 'TEXTAREA'
            ) {
                e.preventDefault();
                onSubmit(instruction);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, instruction, isLoading, onSubmit]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!instruction.trim()) {
            setValidationError('Please provide an instruction for refinement.');
            return;
        }
        onSubmit(instruction);
    };

    const handleExampleClick = (prompt: string) => {
        setInstruction(prompt);
        setValidationError('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] border border-slate-200">

                {/* Header */}
                <div className="bg-white p-6 flex justify-between items-start border-b border-slate-200">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <i className="fa-solid fa-wand-magic-sparkles text-teal-600"></i>
                            Refine with AI
                        </h3>
                        <p className="text-slate-600 text-sm mt-1">
                            Refining field: <span className="font-semibold text-slate-900">{formatFieldName(fieldName)}</span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="text-slate-400 hover:text-slate-600 transition-colors hover:bg-slate-100 rounded-lg p-1.5"
                    >
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {/* Current Content Preview */}
                    <div className="mb-6">
                        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                            Current Content
                        </label>
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-700 max-h-32 overflow-y-auto italic">
                            "{currentContent || 'No content yet...'}"
                        </div>
                    </div>

                    {/* Instruction Input */}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label htmlFor="instruction" className="block text-sm font-semibold text-slate-700 mb-2">
                                How should AI improve this?
                            </label>
                            <textarea
                                id="instruction"
                                value={instruction}
                                onChange={(e) => {
                                    setInstruction(e.target.value);
                                    if (e.target.value.trim()) setValidationError('');
                                }}
                                disabled={isLoading}
                                placeholder="e.g., Make it more professional and highlight the sustainability achievements..."
                                className={`w-full p-3 rounded-xl border ${validationError ? 'border-red-300 ring-2 ring-red-200' : 'border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500'} text-sm shadow-sm transition-all resize-none`}
                                rows={3}
                            />
                            {validationError && (
                                <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                                    <i className="fa-solid fa-circle-exclamation"></i>
                                    {validationError}
                                </p>
                            )}
                        </div>

                        {/* Example Prompts */}
                        <div className="mb-6">
                            <p className="text-xs font-medium text-slate-600 mb-3">Quick Prompts:</p>
                            <div className="flex flex-wrap gap-2">
                                {EXAMPLE_PROMPTS.map((prompt, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={isLoading}
                                        onClick={() => handleExampleClick(prompt)}
                                        className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-full text-xs font-medium transition-all border border-slate-200 hover:border-teal-400"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Error Message from API */}
                        {error && (
                            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 shadow-sm">
                                <i className="fa-solid fa-triangle-exclamation text-red-500 mt-0.5"></i>
                                <p className="text-sm text-red-700 flex-1">{error}</p>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isLoading}
                                className="px-5 py-2.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg text-sm font-medium transition-all border border-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 hover:shadow-lg transition-all text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <i className="fa-solid fa-circle-notch fa-spin"></i>
                                        Refining...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa-solid fa-wand-magic-sparkles"></i>
                                        Refine Content
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RefinementModal;
