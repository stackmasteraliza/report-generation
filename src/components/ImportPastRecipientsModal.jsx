import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import Modal from './Modal';
import { pastRecipientsService } from '../services/pastRecipientsService';

const ImportPastRecipientsModal = ({ isOpen, onClose, onSuccess }) => {
    const [file, setFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showAllErrors, setShowAllErrors] = useState(false);
    const autoCloseTimerRef = useRef(null);

    // Clear timer on unmount or when modal closes
    useEffect(() => {
        return () => {
            if (autoCloseTimerRef.current) {
                clearTimeout(autoCloseTimerRef.current);
            }
        };
    }, []);

    const resetState = () => {
        setFile(null);
        setError('');
        setResult(null);
        setIsLoading(false);
        setShowAllErrors(false);
        if (autoCloseTimerRef.current) {
            clearTimeout(autoCloseTimerRef.current);
            autoCloseTimerRef.current = null;
        }
    };

    const handleClose = () => {
        if (isLoading) return;
        resetState();
        onClose();
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        validateAndSetFile(selectedFile);
    };

    const validateAndSetFile = (selectedFile) => {
        if (!selectedFile) return;

        // Check extension
        const fileName = selectedFile.name.toLowerCase();
        if (!fileName.endsWith('.csv')) {
            const errorMsg = 'Please upload a valid CSV file.';
            toast.error('Invalid file type', {
                description: 'Only .csv files are supported',
                duration: 4000,
            });
            setError(errorMsg);
            setFile(null);
            return;
        }

        // Check file size (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (selectedFile.size > maxSize) {
            const fileSize = (selectedFile.size / 1024 / 1024).toFixed(2);
            const errorMsg = `File size exceeds 5MB limit. Your file is ${fileSize}MB.`;
            toast.error('File too large', {
                description: `Maximum size is 5MB. Your file is ${fileSize}MB`,
                duration: 4000,
            });
            setError(errorMsg);
            setFile(null);
            return;
        }

        // Check if file is empty
        if (selectedFile.size === 0) {
            const errorMsg = 'The selected file is empty.';
            toast.error('Empty file', {
                description: 'Please select a file with content',
                duration: 4000,
            });
            setError(errorMsg);
            setFile(null);
            return;
        }

        // File is valid
        toast.success('File selected', {
            description: `${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`,
            duration: 2000,
        });
        
        setFile(selectedFile);
        setError('');
        setResult(null);
        setShowAllErrors(false);
    };

    const handleDownloadTemplate = () => {
        try {
            // Headers matching the backend requirement
            const headers = ["name", "title", "company", "category", "year", "description"];
            // Example row
            const example = ["John Doe", "CEO", "Tech Corp", "ENTREPRENEUR_OF_THE_YEAR", "2023", "Leading innovation"];

            const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), example.join(',')].join('\n');
            const encodedUri = encodeURI(csvContent);

            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", "recipients_template.csv");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.success('Template downloaded', {
                description: 'Check your downloads folder for recipients_template.csv',
                duration: 3000,
            });
        } catch (error) {
            toast.error('Download failed', {
                description: 'Unable to download template. Please try again.',
                duration: 4000,
            });
        }
    };

    const handleSubmit = async () => {
        if (!file) {
            toast.error('Please select a CSV file');
            setError('Please select a CSV file.');
            return;
        }

        // Prevent re-import if there's already a successful result
        if (result && result.imported > 0) {
            toast.warning('Import already completed', {
                description: 'Please close this dialog or select a new file to import',
                duration: 3000,
            });
            return;
        }

        setIsLoading(true);
        setError('');
        setResult(null);

        const reader = new FileReader();
        reader.onload = async (e) => {
            const text = e.target.result;
            try {
                const response = await pastRecipientsService.importPastRecipientsCsv({
                    csvContent: text,
                    skipHeader: true
                });

                // Helper function to convert enum values to readable text
                const formatEnumToReadable = (text) => {
                    if (!text) return text;
                    return text
                        .replace(/_/g, ' ')
                        .toLowerCase()
                        .replace(/\b\w/g, char => char.toUpperCase());
                };

                // Format warnings and errors in the response
                const formattedResponse = {
                    ...response,
                    warnings: response.warnings?.map(formatEnumToReadable) || [],
                    errors: response.errors?.map(err => 
                        typeof err === 'string' ? formatEnumToReadable(err) : {
                            ...err,
                            message: formatEnumToReadable(err.message)
                        }
                    ) || []
                };

                setResult(formattedResponse);

                // Show appropriate toast based on results
                if (response.imported > 0 && (!response.errors || response.errors.length === 0)) {
                    // Complete success
                    toast.success(`Successfully imported ${response.imported} recipient${response.imported !== 1 ? 's' : ''}!`, {
                        description: response.skippedDuplicates > 0 
                            ? `${response.skippedDuplicates} duplicate${response.skippedDuplicates !== 1 ? 's' : ''} skipped`
                            : undefined,
                        duration: 4000,
                    });
                } else if (response.imported > 0 && response.errors && response.errors.length > 0) {
                    // Partial success
                    toast.warning(`Imported ${response.imported} recipient${response.imported !== 1 ? 's' : ''} with ${response.errors.length} error${response.errors.length !== 1 ? 's' : ''}`, {
                        description: 'Check the details below for failed rows',
                        duration: 5000,
                    });
                } else if (response.imported === 0 && response.errors && response.errors.length > 0) {
                    // All failed
                    toast.error('Import failed - no recipients were imported', {
                        description: `${response.errors.length} error${response.errors.length !== 1 ? 's' : ''} found. Check details below.`,
                        duration: 5000,
                    });
                }

                // Show warnings if any
                if (response.warnings && response.warnings.length > 0) {
                    toast.info(`${response.warnings.length} warning${response.warnings.length !== 1 ? 's' : ''} found`, {
                        description: 'Some recipients are missing optional fields',
                        duration: 4000,
                    });
                }

                // If successful, wait and close
                if (response.imported > 0) {
                    // Clear the file to prevent re-import
                    setFile(null);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                    
                    autoCloseTimerRef.current = setTimeout(() => {
                        if (onSuccess) onSuccess();
                        handleClose();
                    }, 3000);
                }

            } catch (err) {
                // Helper function to convert enum values to readable text
                const formatEnumToReadable = (text) => {
                    if (!text) return text;
                    return text
                        .replace(/_/g, ' ')
                        .toLowerCase()
                        .replace(/\b\w/g, char => char.toUpperCase());
                };
                
                // Handle structured error response
                if (err.response?.data) {
                    const errorData = err.response.data;
                    
                    if (errorData.errors && Array.isArray(errorData.errors)) {
                        const errorCount = errorData.totalErrors || errorData.errors.length;
                        
                        // Format error messages
                        const formattedErrors = errorData.errors.map(error => ({
                            ...error,
                            message: formatEnumToReadable(error.message)
                        }));
                        
                        toast.error('CSV import failed', {
                            description: `Found ${errorCount} error${errorCount !== 1 ? 's' : ''} in ${errorData.totalRows || 'your'} row${errorData.totalRows !== 1 ? 's' : ''}`,
                            duration: 5000,
                        });
                        
                        setError({
                            message: formatEnumToReadable(errorData.message) || 'CSV import failed',
                            errors: formattedErrors,
                            totalErrors: errorCount,
                            totalRows: errorData.totalRows,
                        });
                    } else if (errorData.message) {
                        const formattedMessage = formatEnumToReadable(errorData.message);
                        toast.error('Import failed', {
                            description: formattedMessage,
                            duration: 5000,
                        });
                        setError(formattedMessage);
                    } else {
                        toast.error('Import failed', {
                            description: 'Please check the file format and try again',
                            duration: 5000,
                        });
                        setError('Failed to import CSV. Please check the file format.');
                    }
                } else {
                    const formattedMessage = formatEnumToReadable(err.message) || 'An unexpected error occurred';
                    toast.error('Import failed', {
                        description: formattedMessage,
                        duration: 5000,
                    });
                    setError(formattedMessage || 'Failed to import CSV. Please check the file format.');
                }
            } finally {
                setIsLoading(false);
            }
        };

        reader.onerror = () => {
            toast.error('Failed to read file', {
                description: 'Please try selecting the file again',
                duration: 4000,
            });
            setError('Failed to read file. Please try again.');
            setIsLoading(false);
        };

        reader.readAsText(file, 'UTF-8');
    };

    // Drag and Drop handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        setIsDragging(true);
    }

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            validateAndSetFile(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    // Trigger file input click
    const handleAreaClick = () => {
        fileInputRef.current?.click();
    };

    // Remove selected file
    const removeFile = (e) => {
        e.stopPropagation();
        setFile(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            onConfirm={handleSubmit}
            title="Import Past Recipients"
            confirmText="Import CSV"
            cancelText="Cancel"
            showCancel={true}
            type="info"
            isLoading={isLoading}
            preventCloseOnConfirm={true}
            disableConfirm={!file || (result && result.imported > 0)}
        >
            <div className="space-y-4">
                <p className="text-sm text-slate-500">
                    Upload a CSV file to bulk import recipients.
                    <button
                        onClick={handleDownloadTemplate}
                        className="text-teal-600 hover:text-teal-700 font-medium ml-1 underline focus:outline-none"
                        type="button"
                    >
                        Download Template
                    </button>
                </p>

                {/* Drop Zone */}
                <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-center min-h-[160px] ${isDragging
                        ? 'border-teal-500 bg-teal-50 scale-[1.02]'
                        : 'border-slate-300 hover:border-teal-400 hover:bg-slate-50'
                        }`}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleAreaClick}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".csv"
                        className="hidden"
                    />

                    {file ? (
                        <div className="w-full animate-fadeIn">
                            <i className="fas fa-file-csv text-4xl text-green-500 mb-3 block"></i>
                            <div className="text-slate-900 font-medium truncate max-w-[200px] mx-auto">{file.name}</div>
                            <div className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB</div>
                            <button
                                onClick={removeFile}
                                className="mt-3 text-red-500 text-sm hover:text-red-700 font-medium py-1 px-3 rounded hover:bg-red-50 transition-colors"
                            >
                                <i className="fas fa-trash-alt mr-1"></i> Remove
                            </button>
                        </div>
                    ) : (
                        <div className="text-slate-500">
                            <i className="fas fa-cloud-upload-alt text-4xl text-slate-400 mb-3 block"></i>
                            <span className="font-medium text-slate-700 block">Click to upload</span>
                            <span className="text-xs text-slate-400 block mt-1">or drag and drop CSV file here</span>
                        </div>
                    )}
                </div>

                {/* Messages */}
                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeIn">
                        <div className="flex items-start">
                            <i className="fas fa-exclamation-circle text-red-600 mr-3 mt-0.5 flex-shrink-0"></i>
                            <div className="flex-1">
                                {typeof error === 'string' ? (
                                    <p className="text-sm text-red-700">{error}</p>
                                ) : (
                                    <>
                                        <p className="text-sm font-semibold text-red-800 mb-2">
                                            {error.message}
                                        </p>
                                        {error.totalRows && (
                                            <p className="text-xs text-red-600 mb-2">
                                                Processed {error.totalRows} row{error.totalRows !== 1 ? 's' : ''}, 
                                                found {error.totalErrors} error{error.totalErrors !== 1 ? 's' : ''}
                                            </p>
                                        )}
                                        {error.errors && error.errors.length > 0 && (
                                            <div className="mt-2">
                                                <div className="max-h-32 overflow-y-auto bg-red-100 rounded p-2 text-xs text-red-800 font-mono">
                                                    {(showAllErrors ? error.errors : error.errors.slice(0, 5)).map((err, idx) => (
                                                        <div key={idx} className="mb-1">{err}</div>
                                                    ))}
                                                </div>
                                                {error.errors.length > 5 && (
                                                    <button
                                                        onClick={() => setShowAllErrors(!showAllErrors)}
                                                        className="mt-2 text-xs text-red-700 hover:text-red-900 font-medium underline"
                                                    >
                                                        {showAllErrors ? 'Show less' : `Show all ${error.errors.length} errors`}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {result && (
                    <div className={`p-4 border rounded-lg animate-fadeIn ${
                        result.imported > 0 ? 'bg-teal-50 border-teal-200' : 'bg-yellow-50 border-yellow-200'
                    }`}>
                        <div className="flex items-start">
                            <i className={`fas ${result.imported > 0 ? 'fa-check-circle text-teal-600' : 'fa-exclamation-triangle text-yellow-600'} mr-3 mt-0.5 flex-shrink-0`}></i>
                            <div className="flex-1">
                                <p className={`text-sm font-semibold mb-2 ${result.imported > 0 ? 'text-teal-800' : 'text-yellow-800'}`}>
                                    {result.message}
                                </p>
                                
                                {/* Statistics */}
                                <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                                    {result.imported > 0 && (
                                        <div className="bg-white rounded p-2">
                                            <span className="text-slate-600">Imported:</span>
                                            <span className="font-bold text-teal-700 ml-1">{result.imported}</span>
                                        </div>
                                    )}
                                    {result.failed > 0 && (
                                        <div className="bg-white rounded p-2">
                                            <span className="text-slate-600">Failed:</span>
                                            <span className="font-bold text-red-700 ml-1">{result.failed}</span>
                                        </div>
                                    )}
                                    {result.skippedDuplicates > 0 && (
                                        <div className="bg-white rounded p-2">
                                            <span className="text-slate-600">Duplicates:</span>
                                            <span className="font-bold text-yellow-700 ml-1">{result.skippedDuplicates}</span>
                                        </div>
                                    )}
                                    {result.totalRows > 0 && (
                                        <div className="bg-white rounded p-2">
                                            <span className="text-slate-600">Total Rows:</span>
                                            <span className="font-bold text-slate-700 ml-1">{result.totalRows}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Errors */}
                                {result.errors && result.errors.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-xs font-semibold text-red-700 mb-1">
                                            Errors ({result.errors.length}):
                                        </p>
                                        <div className="max-h-32 overflow-y-auto bg-red-100 rounded p-2 text-xs text-red-800 font-mono">
                                            {(showAllErrors ? result.errors : result.errors.slice(0, 5)).map((err, idx) => (
                                                <div key={idx} className="mb-1">{err}</div>
                                            ))}
                                        </div>
                                        {result.errors.length > 5 && (
                                            <button
                                                onClick={() => setShowAllErrors(!showAllErrors)}
                                                className="mt-2 text-xs text-red-700 hover:text-red-900 font-medium underline"
                                            >
                                                {showAllErrors ? 'Show less' : `Show all ${result.errors.length} errors`}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {/* Warnings */}
                                {result.warnings && result.warnings.length > 0 && (
                                    <div className="mt-2">
                                        <p className="text-xs font-semibold text-yellow-700 mb-1">
                                            Warnings ({result.warnings.length}):
                                        </p>
                                        <div className="max-h-24 overflow-y-auto bg-yellow-100 rounded p-2 text-xs text-yellow-800">
                                            {result.warnings.slice(0, 3).map((warn, idx) => (
                                                <div key={idx} className="mb-1">• {warn}</div>
                                            ))}
                                            {result.warnings.length > 3 && (
                                                <div className="text-yellow-600 italic">
                                                    ... and {result.warnings.length - 3} more
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default ImportPastRecipientsModal;
