import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
    currentPage: number;
    totalEntries: number;
    entriesPerPage: number;
    onPageChange: (page: number) => void;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
    currentPage,
    totalEntries,
    entriesPerPage,
    onPageChange
}) => {
    const totalPages = Math.ceil(totalEntries / entriesPerPage);
    const indexOfLastEntry = currentPage * entriesPerPage;
    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
    const displayStart = totalEntries > 0 ? indexOfFirstEntry + 1 : 0;
    const displayEnd = Math.min(indexOfLastEntry, totalEntries);

    if (totalPages <= 1 && totalEntries <= entriesPerPage) {
        return (
            <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                    SHOWING {totalEntries} ENTRIES
                </p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                SHOWING {displayStart} TO {displayEnd} OF {totalEntries} ENTRIES
            </p>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 text-slate-300 hover:text-slate-600 border border-slate-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={18} />
                </button>
                <div className="flex items-center gap-1">
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i + 1}
                            onClick={() => onPageChange(i + 1)}
                            className={`w-9 h-9 flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                                currentPage === i + 1
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-400 hover:bg-slate-50 border border-slate-100'
                            }`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
                <button
                    onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="p-2 text-slate-300 hover:text-slate-600 border border-slate-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
};
