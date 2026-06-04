import { useMemo } from 'react';

const Pagination = ({
    currentPage,
    totalPages,
    onPageChange,
    className = ""
}) => {
    // Don't show pagination if there's only 1 page or no pages
    if (!totalPages || totalPages <= 1) return null;

    // Ensure we have at least 1 page for UI purposes if data exists but totalPages is suspicious
    const safeTotalPages = Math.max(1, Number(totalPages) || 1);

    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (safeTotalPages <= maxVisiblePages) {
            for (let i = 1; i <= safeTotalPages; i++) {
                pages.push(i);
            }
        } else {
            // Always show first, last, and current range
            let startPage = Math.max(1, currentPage - 1);
            let endPage = Math.min(safeTotalPages, currentPage + 1);

            // Adjust range if at edges
            if (currentPage <= 2) {
                endPage = Math.min(safeTotalPages, 4); // show 1, 2, 3, 4 ... last
            } else if (currentPage >= safeTotalPages - 1) {
                startPage = Math.max(1, safeTotalPages - 3); // show 1 ... last-3, last-2, last-1, last
            }

            if (startPage > 1) {
                pages.push(1);
                if (startPage > 2) pages.push('...');
            }

            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }

            if (endPage < safeTotalPages) {
                if (endPage < safeTotalPages - 1) pages.push('...');
                pages.push(safeTotalPages);
            }
        }
        return pages;
    };

    const pages = getPageNumbers();

    return (
        <div className={`flex items-center justify-between px-4 py-3 bg-white border-t border-slate-200 sm:px-6 ${className}`}>
            {/* Mobile View */}
            <div className="flex justify-between flex-1 sm:hidden">
                <button
                    onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Previous
                </button>
                <button
                    onClick={() => onPageChange(Math.min(safeTotalPages, currentPage + 1))}
                    disabled={currentPage === safeTotalPages}
                    className="relative inline-flex items-center ml-3 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Next
                </button>
            </div>

            {/* Desktop View */}
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-slate-700">
                        Showing page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{safeTotalPages}</span>
                    </p>
                </div>
                <div>
                    <nav className="inline-flex -space-x-px rounded-md shadow-sm isolate" aria-label="Pagination">
                        <button
                            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="relative inline-flex items-center rounded-l-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <span className="sr-only">Previous</span>
                            <i className="fas fa-chevron-left h-5 w-5 flex items-center justify-center p-1"></i>
                        </button>

                        {pages.map((page, index) => (
                            page === '...' ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-300 focus:outline-offset-0"
                                >
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={page}
                                    onClick={() => onPageChange(page)}
                                    aria-current={currentPage === page ? 'page' : undefined}
                                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${currentPage === page
                                        ? 'z-10 bg-teal-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600'
                                        : 'text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 transition-colors'
                                        }`}
                                >
                                    {page}
                                </button>
                            )
                        ))}

                        <button
                            onClick={() => onPageChange(Math.min(safeTotalPages, currentPage + 1))}
                            disabled={currentPage === safeTotalPages}
                            className="relative inline-flex items-center rounded-r-md px-2 py-2 text-slate-400 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <span className="sr-only">Next</span>
                            <i className="fas fa-chevron-right h-5 w-5 flex items-center justify-center p-1"></i>
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Pagination;
