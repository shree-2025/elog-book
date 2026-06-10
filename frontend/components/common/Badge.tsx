import React from 'react';
import { LogStatus } from '../../types';

export const StatusBadge = ({ status }: { status: LogStatus }) => {
  const styles = {
    [LogStatus.DRAFT]: 'bg-slate-100 text-slate-700 border-slate-200',
    [LogStatus.PENDING_FACULTY]: 'bg-amber-50 text-amber-700 border-amber-200',
    [LogStatus.PENDING_HOD]: 'bg-amber-50 text-amber-700 border-amber-200',
    [LogStatus.APPROVED]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    [LogStatus.REJECTED]: 'bg-red-50 text-red-700 border-red-200'
  };

  const labels = {
    [LogStatus.DRAFT]: 'Draft',
    [LogStatus.PENDING_FACULTY]: 'Review Pending',
    [LogStatus.PENDING_HOD]: 'Escalated to HOD',
    [LogStatus.APPROVED]: 'Approved',
    [LogStatus.REJECTED]: 'Rejected'
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all duration-300 ${styles[status]} shadow-sm inline-flex items-center gap-1.5 whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
        status === LogStatus.APPROVED ? 'bg-emerald-500' :
        status === LogStatus.REJECTED ? 'bg-rose-500' :
        status === LogStatus.DRAFT ? 'bg-slate-400' : 'bg-amber-500'
      }`}></span>
      {labels[status] || status}
    </span>
  );
};