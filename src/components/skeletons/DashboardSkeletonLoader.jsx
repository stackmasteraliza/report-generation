import React from "react";
import Skeleton from "./Skeleton";

const DashboardSkeletonLoader = () => {
  return (
    <div className="animate-pulse space-y-8">
      {/* Stats Section Skeleton */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="relative p-6">
              <div className="absolute top-4 right-4">
                <Skeleton className="h-4 w-4 rounded-full" />
              </div>
              <Skeleton className="h-3 w-24 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions Skeleton */}
      <div>
        <Skeleton className="h-6 w-32 mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="bg-white border border-slate-200 rounded-lg p-4"
            >
              <div className="flex items-center space-x-3">
                <Skeleton className="h-8 w-8 rounded-full" />{" "}
                {/* Changed to h-8 w-8 for icon size */}
                <div className="flex-1">
                  <Skeleton className="h-4 w-24 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Reports Table Skeleton */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white">
              <tr className="border-b border-slate-200">
                {[...Array(4)].map((_, index) => (
                  <th key={index} className="px-6 py-3 text-left">
                    <Skeleton className="h-3 w-20" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {[...Array(5)].map((_, rowIndex) => (
                <tr key={rowIndex} className="border-b border-slate-100">
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-48" />
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center space-x-2">
                      <Skeleton className="h-2 w-2 rounded-full" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-4 w-8" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeletonLoader;
