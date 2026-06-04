import React from 'react';
import Skeleton from './Skeleton';

const PDFSkeletonLoader = () => {
    return (
        <div className="animate-pulse">
            {/* Mimic the layout of EnterpriseEditingInterface / LeadershipEditingInterface */}
            <div className="grid grid-cols-1 xl:grid-cols-[400px_1fr] 2xl:grid-cols-[450px_1fr] gap-8 items-start">

                {/* Left Sidebar Skeleton */}
                <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm sticky top-6">
                    <div className="flex items-center justify-between mb-4 border-b pb-2">
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-5 w-16 variant='rectangle'" />
                    </div>

                    <div className="space-y-6">
                        <div>
                            <Skeleton className="h-4 w-1/3 mb-2" />
                            <Skeleton className="h-10 w-full variant='rectangle'" />
                        </div>

                        <div>
                            <Skeleton className="h-4 w-1/4 mb-2" />
                            <Skeleton className="h-10 w-full variant='rectangle'" />
                        </div>

                        <div>
                            <Skeleton className="h-4 w-1/3 mb-2" />
                            <Skeleton className="h-24 w-full variant='rectangle'" />
                        </div>

                        <div className="border-t border-slate-100 pt-4 mt-2">
                            <Skeleton className="h-5 w-1/3 mb-3" />
                            <div className="mb-4 bg-slate-50 p-3 rounded-md border border-slate-200">
                                <Skeleton className="h-8 w-full mb-2" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Preview Skeleton */}
                <div className="w-full flex justify-center bg-slate-200/50 p-4 rounded-lg border border-slate-200 overflow-x-auto min-h-[600px]">
                    <div className="shadow-lg bg-white p-8 w-[595px] h-[842px] flex flex-col gap-6">
                        {/* Header */}
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-12 w-32" />
                            <Skeleton className="h-12 w-12 variant='circle'" />
                        </div>

                        {/* Content Body */}
                        <div className="flex-1 space-y-4 mt-8">
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-5/6" />

                            <div className="grid grid-cols-2 gap-4 mt-8">
                                <Skeleton className="h-32 w-full variant='rectangle'" />
                                <Skeleton className="h-32 w-full variant='rectangle'" />
                            </div>

                            <Skeleton className="h-40 w-full mt-4 variant='rectangle'" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PDFSkeletonLoader;
