import React from 'react';
import Skeleton from './Skeleton';

const AddWinnerSkeleton = () => {
    return (
        <div className="max-w-5xl mx-auto">
            {/* Header Skeleton */}
            <div className="mb-6">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-8 w-64 mb-2" />
                <Skeleton className="h-4 w-96" />
            </div>

            {/* Template Badge Skeleton */}
            <div className="mb-6 p-4 rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Skeleton variant="rectangle" className="w-10 h-10" />
                        <div>
                            <Skeleton className="h-5 w-48 mb-1" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                    </div>
                    <Skeleton className="h-9 w-32" />
                </div>
            </div>

            {/* Form Skeleton */}
            <div className="bg-white rounded-lg border border-slate-200">
                <div className="p-6 border-b border-slate-200">
                    <Skeleton className="h-6 w-48 mb-4" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                </div>

                <div className="p-6 border-b border-slate-200">
                    <Skeleton className="h-6 w-48 mb-4" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-40 w-full rounded-lg" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-40 w-full rounded-lg" />
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <Skeleton className="h-6 w-48 mb-4" />
                    <Skeleton className="h-32 w-full rounded-lg" />
                </div>
            </div>
        </div>
    );
};

export default AddWinnerSkeleton;
