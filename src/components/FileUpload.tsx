import React, { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';

interface FileUploadProps {
    label?: string;
    onFileSelect: (file: File) => void;
    onRemove?: () => void;
    accept?: string;
    maxSize?: number; // MB
    currentPreview?: string;
    forcePreview?: string;
    onRevert?: () => void; // New prop for reverting local preview
}

export interface FileUploadRef {
    revertLocalPreview: () => void;
}

const FileUpload = forwardRef<FileUploadRef, FileUploadProps>(({
    label,
    onFileSelect,
    onRemove,
    accept = "image/png, image/jpeg, image/jpg",
    maxSize = 5,
    currentPreview,
    forcePreview,
    onRevert
}, ref) => {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string>("");
    const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const previewSrc = useMemo(() => {
        return forcePreview || localPreviewUrl || currentPreview || null;
    }, [currentPreview, forcePreview, localPreviewUrl]);

    // Expose revert method to parent components
    useImperativeHandle(ref, () => ({
        revertLocalPreview: () => {
            if (localPreviewUrl) {
                URL.revokeObjectURL(localPreviewUrl);
            }
            setLocalPreviewUrl(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            if (onRevert) {
                onRevert();
            }
        }
    }), [localPreviewUrl, onRevert]);

    useEffect(() => {
        return () => {
            if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
        };
    }, [localPreviewUrl]);

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isDragging) setIsDragging(true);
    };

    const validateAndSelectFile = (file: File) => {
        setError("");
        // Check file type
        const fileType = file.type.toLowerCase();
        const validTypes = accept.split(',').map(t => t.trim().replace('*', ''));

        // Simple check: if accept has specific types, check them
        // For now, assume images
        if (!fileType.startsWith('image/')) {
            setError("Only image files are allowed.");
            return;
        }

        // Check size
        if (file.size > maxSize * 1024 * 1024) {
            setError(`File size exceeds ${maxSize}MB limit.`);
            return;
        }

        // Create an immediate preview for the UI (parent may still read/upload separately).
        if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(URL.createObjectURL(file));
        onFileSelect(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSelectFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            validateAndSelectFile(e.target.files[0]);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const clearSelected = () => {
        if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        // Notify parent component about removal
        if (onRemove) onRemove();
    };

    return (
        <div className="w-full">
            {label && <label className="block text-sm text-slate-600 mb-2">{label}</label>}

            <div
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
          relative w-full rounded-xl border-2 border-dashed p-8 text-center transition-all bg-white
          ${isDragging ? 'border-teal-500 bg-teal-50' : 'border-teal-400'}
        `}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInputChange}
                    accept={accept}
                    className="hidden"
                />

                {previewSrc ? (
                    <div className="flex flex-col items-center justify-center gap-3">
                        <img
                            src={previewSrc}
                            alt={label ? `${label} preview` : 'Upload preview'}
                            className="h-24 w-24 rounded-lg object-contain bg-white"
                        />

                        {label && (
                            <div className="text-center">
                                <p className="text-sm text-slate-500">Current image</p>
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={triggerFileInput}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg text-sm transition-colors"
                            >
                                Replace
                            </button>
                            {(localPreviewUrl || currentPreview) && (
                                <button
                                    type="button"
                                    onClick={clearSelected}
                                    className="px-4 py-2 bg-white hover:bg-slate-50 text-red-600 font-medium rounded-lg text-sm transition-colors border border-slate-200"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 mb-1">
                            <i className="fa-solid fa-cloud-arrow-up text-xl"></i>
                        </div>

                        <div className="space-y-1">
                            <p className="text-base text-slate-700 font-medium">
                                Drag & drop or click to upload
                            </p>
                            <p className="text-sm text-slate-400">
                                Max {maxSize}MB • JPG, PNG
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={triggerFileInput}
                            className="mt-2 px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg text-sm transition-colors"
                        >
                            Choose File
                        </button>
                    </div>
                )}
            </div>

            {error && (
                <p className="mt-2 text-sm text-red-500">{error}</p>
            )}
        </div>
    );
});

FileUpload.displayName = 'FileUpload';

export default FileUpload;
