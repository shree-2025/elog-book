import React, { useState, useEffect } from 'react';
import { User, LogEntry, LogStatus } from '../../types';
import { LogService } from '../../services/logService';
import { LogbookStructureService, LogActivity } from '../../services/logbookStructureService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import {
    Plus, Trash2, Eye, Loader2, Pencil, Check, X, AlertCircle, ChevronLeft, Upload, FileText
} from 'lucide-react';

import { ActivityCard, getActivityDisplayName } from '../../components/common/ActivityCard';
import { StatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { SearchableModeratorSelector } from '../../components/common/SearchableModeratorSelector';
import { CustomSelect } from '../../components/common/CustomSelect';
import { TablePagination } from '../../components/common/TablePagination';

// Add CSS for expandable input fields
const expandableInputStyles = `
.expandable-input {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
}

.expandable-input:focus {
  transform: scale(1.02);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-color: #3b82f6 !important;
  min-width: 200px;
}

.expandable-input:focus-within {
  transform: scale(1.02);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-color: #3b82f6 !important;
  min-width: 200px;
}

.expandable-textarea {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
  min-height: 2.5rem;
}

.expandable-textarea:focus {
  transform: scale(1.01);
  z-index: 50;
  min-height: 8rem;
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1), 0 8px 10px -6px rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
  background-color: #ffffff !important;
}

.expandable-select {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
}

.expandable-select:focus {
  transform: scale(1.02);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-color: #3b82f6 !important;
  min-width: 180px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .expandable-input:focus,
  .expandable-input:focus-within,
  .expandable-select:focus {
    min-width: 150px;
    transform: scale(1.01);
  }
  
  .expandable-textarea:focus {
    min-width: 200px;
    min-height: 60px;
    transform: scale(1.01);
  }
}

@media (max-width: 480px) {
  .expandable-input:focus,
  .expandable-input:focus-within,
  .expandable-select:focus {
    min-width: 120px;
    transform: none;
  }
  
  .expandable-textarea:focus {
    min-width: 150px;
    min-height: 50px;
    transform: none;
  }
}

/* Ensure table cells don't break layout */
.expandable-cell {
  position: relative;
  overflow: visible;
}

.expandable-cell .expandable-input:focus,
.expandable-cell .expandable-input:focus-within,
.expandable-cell .expandable-textarea:focus,
.expandable-cell .expandable-select:focus {
  z-index: 20;
}
`;

interface FormativeProps {
    user: User;
    sectionId: number;
}

const Formative: React.FC<FormativeProps> = ({ user, sectionId }) => {
    // Inject CSS styles
    useEffect(() => {
        const styleId = 'expandable-input-styles-formative';
        if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = expandableInputStyles;
            document.head.appendChild(style);
        }

        return () => {
            const existingStyle = document.getElementById(styleId);
            if (existingStyle) {
                existingStyle.remove();
            }
        };
    }, []);

    const [activities, setActivities] = useState<LogActivity[]>([]);
    const [formativeLogs, setFormativeLogs] = useState<LogEntry[]>([]);
    const [terminalLogs, setTerminalLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addNotification } = useNotification();
    const [moderators, setModerators] = useState<any[]>([]);

    const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;
    const [view, setView] = useState<'GRID' | 'DETAIL'>('GRID');
    const displayActivities = [
        { name: 'Formative Assessments', id: activities.find(a => a.name.toLowerCase().includes('formative'))?.id || 25 },
        { name: 'Terminal Exam', id: activities.find(a => a.name.toLowerCase().includes('terminal'))?.id || 1053 }
    ];
    const selectedActivity = displayActivities.find(a => a.id === selectedActivityId) || activities.find(a => a.id === selectedActivityId);

    const isFormativeSelected = selectedActivity?.name.toLowerCase().includes('formative');
    const isTerminalSelected = selectedActivity?.name.toLowerCase().includes('terminal');

    const [formData, setFormData] = useState({
        date: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 10),
        topic: '', // Short Case / Long Case / Procedure
        category: '',
        moderatorId: '',
        otherModeratorName: '',
        otherModeratorEmail: '',
        score: '',
        examNumber: '',
        file: null as File | null,
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState({
        topic: '',
        date: '',
        category: '',
        moderatorId: '',
        otherModeratorName: '',
        otherModeratorEmail: '',
        score: '',
        examNumber: '',
        file: null as File | null,
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [logToDelete, setLogToDelete] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, [sectionId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const deptId = user.departmentId || (user as any).department_id;
            const structure = await LogbookStructureService.getStructure(deptId);
            const section = structure.find(s => s.id === sectionId);
            if (section) {
                setActivities(section.activities);
            }

            const fLogs = await LogService.getFormativeLogs();
            setFormativeLogs(fLogs);

            const tLogs = await LogService.getTerminalExamLogs();
            setTerminalLogs(tLogs);

            const mods = await LogService.getModerators();
            setModerators(mods);
        } catch {
            addNotification('Failed to load formative data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const allCurrentLogs = isFormativeSelected ? formativeLogs : isTerminalSelected ? terminalLogs : [];
    const indexOfLastEntry = currentPage * entriesPerPage;
const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
    const paginatedLogs = allCurrentLogs.slice(indexOfFirstEntry, indexOfLastEntry);

    const handleSubmit = async () => {
        if (!formData.date) {
            addNotification('Date is required', 'warning');
            return;
        }
        const selectedDate = new Date(formData.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate > today) {
            addNotification('Date cannot be in the future', 'warning');
            return;
        }

        if (isTerminalSelected) {
            if (!formData.examNumber) {
                addNotification('Exam Number is required', 'warning');
                return;
            }
            if (!formData.file) {
                addNotification('Exam result file upload is required', 'warning');
                return;
            }
        } else {
            // Formative Assessment
            
            if (!formData.category) {
                addNotification('Category is required', 'warning');
                return;
            }
            if (!formData.score) {
                addNotification('Score is required', 'warning');
                return;
            }
            if (!formData.moderatorId) {
                addNotification('Please select an Assessor', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Assessor Name and Email', 'warning');
                return;
            }
        }

        setIsSubmitting(true);
        try {
            if (isTerminalSelected) {
                const fd = new FormData();
                fd.append('date', formData.date);
                fd.append('examNumber', formData.examNumber);
                fd.append('activityId', String(selectedActivityId));
                fd.append('title', selectedActivity?.name || 'Terminal Exam');
                if (formData.file) fd.append('file', formData.file);

                await LogService.createLog(fd, user);
            } else {
                await LogService.createLog({
                    ...formData,
                    title: selectedActivity?.name || 'Formative Assessment',
                    sectionId,
                    activityId: selectedActivityId!,
                    status: LogStatus.PENDING_FACULTY,
                    logType: 'LOG',
                    department: user.department
                }, user);
            }

            addNotification('Entry added successfully', 'success');
            setFormData({
                date: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 10),
                topic: '',
                category: '',
                moderatorId: '',
                otherModeratorName: '',
                otherModeratorEmail: '',
                score: '',
                examNumber: '',
                file: null,
            });
            fetchData();
        } catch {
            addNotification('Failed to submit entry', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate = async () => {
        if (!editingId || !selectedActivityId) return;

        if (!editFormData.date) {
            addNotification('Date is required', 'warning');
            return;
        }

            // Prevent future dates
            const selectedDate = new Date(editFormData.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (selectedDate > today) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }

            if (isTerminalSelected) {
                if (!editFormData.examNumber) {
                    addNotification('Exam Number is required', 'warning');
                    return;
                }
            } else {
                // Formative Assessment
                // Topic is optional, no validation
                if (!editFormData.category) {
                    addNotification('Category is required', 'warning');
                    return;
                }
                if (!editFormData.score) {
                    addNotification('Score is required', 'warning');
                    return;
                }
                if (!editFormData.moderatorId) {
                    addNotification('Please select an Assessor', 'warning');
                    return;
                }
            }

        setIsSubmitting(true);
        try {
            if (isTerminalSelected) {
                const fd = new FormData();
                fd.append('date', editFormData.date);
                fd.append('examNumber', editFormData.examNumber);
                if (editFormData.file) fd.append('file', editFormData.file);
                await LogService.updateLog(editingId, fd);
            } else {
                await LogService.updateLog(editingId, {
                    ...editFormData,
                    title: selectedActivity?.name || 'Formative Assessment',
                    sectionId,
                    activityId: selectedActivityId
                });
            }
            addNotification('Entry updated successfully', 'success');
            setEditingId(null);
            fetchData();
        } catch {
            addNotification('Failed to update entry', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!logToDelete) return;
        try {
            await LogService.deleteLog(logToDelete);
            addNotification('Entry deleted', 'success');
            setShowDeleteModal(false);
            setLogToDelete(null);
            fetchData();
        } catch {
            addNotification('Failed to delete entry', 'error');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin text-brand-600" size={32} />
            </div>
        );
    }

    if (view === 'GRID') {
        return (
            <div className="max-w-7xl mx-auto pb-20 p-6 md:p-10 animate-fade-in">
                <div className="flex items-center justify-between mb-12">
                    <h1 className="text-2xl font-normal text-slate-800 tracking-tight">Formative</h1>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 size={40} className="text-brand-500 animate-spin mb-4" />
                        <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading activities...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {displayActivities.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                name={activity.name}
                                entryCount={
                                    activity.name.toLowerCase().includes('formative')
                                        ? formativeLogs.filter(l => Number(l.activityId) === Number(activity.id)).length
                                        : terminalLogs.filter(l => Number(l.activityId) === Number(activity.id)).length
                                }
                                onClick={() => {
                                    setSelectedActivityId(activity.id);
                                    setView('DETAIL');
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    const currentActivityName = selectedActivity?.name || 'Formative';

    return (
        <div className="max-w-full mx-auto p-6 animate-fade-in font-sans">
            {/* Breadcrumb / Header Area */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[28px] font-normal text-slate-800 tracking-tight">
                    {getActivityDisplayName(currentActivityName)}
                </h1>

                <div className="flex items-center gap-3 text-xs font-normal">
                    <button
                        onClick={() => setView('GRID')}
                        className="text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        Formative
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">{getActivityDisplayName(currentActivityName)}</span>
                </div>
            </div>

            {/* Main Content Card */}
            {selectedActivityId && (
                <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
                            <p className="text-xs font-normal text-slate-400 uppercase tracking-widest">Loading entries...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F8FAFC] text-xs font-normal uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                        <th className="px-4 py-4 text-center w-16">SR.NO.</th>
                                        <th className="px-4 py-4 w-44">DATE</th>
                                        {isFormativeSelected ? (
                                            <>
                                                <th className="px-6 py-4">CASE / PROCEDURE</th>
                                                <th className="px-6 py-4">CATEGORY</th>
                                                <th className="px-6 py-4 w-24 text-center">SCORE</th>
                                                <th className="px-6 py-4">ASSESSOR</th>
                                                <th className="px-6 py-4">FEEDBACK</th>
                                            </>
                                        ) : isTerminalSelected ? (
                                            <>
                                                <th className="px-6 py-4">TERMINAL EXAM NUMBER</th>
                                                <th className="px-6 py-4">UPLOAD FILE</th>
                                            </>
                                        ) : (
                                            <th className="px-6 py-4">TOPIC / DETAILS</th>
                                        )}
                                        <th className="px-4 py-4 w-32 text-center">STATUS</th>
                                        <th className="px-4 py-4 w-28 text-center">ACTION</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {/* Existing Logs */}
                                    {paginatedLogs.map((log, idx) => (
                                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-6 text-center font-normal text-slate-400 text-[13px]">{indexOfFirstEntry + idx + 1}</td>
                                            <td className="px-6 py-6">
                                                {editingId === log.id ? (
                                                    <input
                                                        type="date"
                                                        className="w-full bg-white border border-brand-100 rounded-xl px-3 py-2 text-[12px] text-slate-600 font-normal outline-none focus:border-brand-400 transition-all shadow-sm"
                                                        value={editFormData.date}
                                                        max={new Date().toISOString().split('T')[0]}
                                                        onChange={e => setEditFormData({ ...editFormData, date: e.target.value })}
                                                    />
                                                ) : (
                                                    <span className="text-[13px] text-slate-600 font-normal whitespace-nowrap">
                                                        {new Date(log.date).toLocaleDateString('en-GB')}
                                                    </span>
                                                )}
                                            </td>
                                            {isFormativeSelected ? (
                                                <>
                                                    <td className="px-6 py-6">
                                                        {editingId === log.id ? (
                                                            <input
                                                                type="text"
                                                                className="w-full bg-white border border-brand-100 rounded-xl px-3 py-2 text-[12px] text-slate-600 font-normal outline-none focus:border-brand-400 transition-all shadow-sm"
                                                                value={editFormData.topic}
                                                                onChange={e => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                            />
                                                        ) : (
                                                            <span className="text-[14px] text-slate-800 font-normal tracking-tight">{log.topic}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-6">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={[
                                                                    { value: 'MiniCEX', label: 'MiniCEX' },
                                                                    { value: 'DOPS', label: 'DOPS' },
                                                                    { value: 'case presentation', label: 'case presentation' }
                                                                ]}
                                                                value={editFormData.category}
                                                                onChange={val => setEditFormData({ ...editFormData, category: val })}
                                                                placeholder="Select Option"
                                                                className="w-full shadow-sm rounded-xl"
                                                                searchable={false}
                                                            />
                                                        ) : (
                                                            <span className="text-[13px] text-slate-600 font-normal">{(log as any).category || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-6 text-center">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={[...Array(10)].map((_, i) => ({
                                                                    value: String(i + 1),
                                                                    label: String(i + 1)
                                                                }))}
                                                                value={editFormData.score ? String(editFormData.score) : ''}
                                                                onChange={val => setEditFormData({ ...editFormData, score: val })}
                                                                placeholder="-"
                                                                className="w-full shadow-sm rounded-xl text-center"
                                                                searchable={false}
                                                            />
                                                        ) : (
                                                            <span className="text-[13px] text-slate-600 font-normal">{(log as any).score || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-6">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <SearchableModeratorSelector
                                                                    moderators={moderators}
                                                                    value={editFormData.moderatorId}
                                                                    onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                                    className="w-full shadow-sm rounded-xl"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <span className="text-[13px] text-slate-600 font-normal">
                                                                {log.moderatorName || '-'}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-6 table-cell-wrap">
                                                        <div className="max-w-[200px] text-[11px] font-normal text-slate-500 break-words">
                                                            {log.facultyRemarks || log.faculty_remarks || (log as any).faculty_feedback || (log as any).moderator_remarks || '-'}
                                                        </div>
                                                    </td>
                                                </>
                                            ) : isTerminalSelected ? (
                                                <>
                                                    <td className="px-6 py-6">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={[1, 2, 3, 4, 5, 6].map(num => ({
                                                                    value: String(num),
                                                                    label: `Terminal Exam ${num}`
                                                                }))}
                                                                value={editFormData.examNumber ? String(editFormData.examNumber) : ''}
                                                                onChange={val => setEditFormData({ ...editFormData, examNumber: val })}
                                                                placeholder="Select Terminal Exam"
                                                                className="w-full shadow-sm rounded-xl"
                                                                searchable={false}
                                                            />
                                                        ) : (
                                                            <span className="text-[14px] text-slate-800 font-normal tracking-tight">Terminal Exam {(log as any).examNumber}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-6">
                                                        {editingId === log.id ? (
                                                            <div className="relative">
                                                                <input
                                                                    type="file"
                                                                    id={`te-edit-${log.id}`}
                                                                    className="hidden"
                                                                    accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,image/*"
                                                                    onChange={e => {
                                                                        const file = e.target.files?.[0];
                                                                        if (file) {
                                                                            const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'];
                                                                            const fileExt = file.name.split('.').pop()?.toLowerCase();
                                                                            if (!fileExt || !allowedExtensions.includes(fileExt)) {
                                                                                addNotification('Only PDF and image files are allowed.', 'error');
                                                                                e.target.value = '';
                                                                                return;
                                                                            }
                                                                            setEditFormData({ ...editFormData, file });
                                                                        } else {
                                                                            setEditFormData({ ...editFormData, file: null });
                                                                        }
                                                                    }}
                                                                />
                                                                <label
                                                                    htmlFor={`te-edit-${log.id}`}
                                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-dashed cursor-pointer transition-all ${editFormData.file ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-slate-200 bg-slate-50 text-slate-500'}`}
                                                                >
                                                                    <Upload size={12} />
                                                                    <span className="text-[11px] font-normal truncate max-w-[100px]">
                                                                        {editFormData.file ? editFormData.file.name : 'Change File'}
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        ) : (log as any).filePath ? (
                                                            <div className="flex flex-col items-center gap-2">
                                                                {((log as any).filePath.toLowerCase().endsWith('.jpg') ||
                                                                    (log as any).filePath.toLowerCase().endsWith('.jpeg') ||
                                                                    (log as any).filePath.toLowerCase().endsWith('.png')) ? (
                                                                    <img
                                                                        src={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${(log as any).filePath}`}
                                                                        alt="Exam File"
                                                                        className="table-img-preview mx-auto"
                                                                        onClick={() => window.open(`${import.meta.env.VITE_API_URL?.replace('/api', '')}${(log as any).filePath}`, '_blank')}
                                                                    />
                                                                ) : (
                                                                    <FileText size={20} className="text-blue-500 mx-auto" />
                                                                )}
                                                                <a
                                                                    href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${(log as any).filePath}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-brand-600 hover:text-brand-700 font-normal text-[10px] flex items-center gap-1.5 bg-brand-50 px-2 py-1 rounded-lg border border-brand-100 w-fit"
                                                                >
                                                                    View File
                                                                </a>
                                                            </div>
                                                        ) : (
                                                            <span className="text-[12px] text-slate-400">No file</span>
                                                        )}
                                                    </td>
                                                </>
                                            ) : (
                                                <td className="px-6 py-6 table-cell-wrap">
                                                    {editingId === log.id ? (
                                                        <input
                                                            type="text"
                                                            className="w-full bg-white border border-brand-100 rounded-xl px-3 py-2 text-[12px] text-slate-600 font-normal outline-none focus:border-brand-400 transition-all shadow-sm"
                                                            value={editFormData.topic}
                                                            onChange={e => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                        />
                                                    ) : (
                                                        <span className="text-[14px] text-slate-800 font-normal tracking-tight break-words">{log.topic}</span>
                                                    )}
                                                </td>
                                            )}
                                            <td className="px-6 py-6 text-center">
                                                <StatusBadge status={log.status} />
                                            </td>
                                            <td className="px-6 py-6 text-center">
                                                <div className="flex items-center justify-center gap-2 transition-all">
                                                    {editingId === log.id ? (
                                                        <>
                                                            <button onClick={handleUpdate} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all">
                                                                <Check size={18} strokeWidth={3} />
                                                            </button>
                                                            <button onClick={() => setEditingId(null)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                                                <X size={18} strokeWidth={3} />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <div className="flex items-center gap-2">
                                                            <Pencil
                                                                size={30}
                                                                strokeWidth={2.5}
                                                                className={`transition-all p-2 rounded-xl ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed bg-slate-50' : 'text-slate-500 hover:text-orange-600 hover:bg-orange-50 cursor-pointer'}`}
                                                                onClick={() => {
                                                                    if (log.status !== 'APPROVED') {
                                                                        setEditingId(log.id);
                                                                        setEditFormData({
                                                                            topic: log.topic || '',
                                                                            date: log.date.slice(0, 10),
                                                                            category: (log as any).category || '',
                                                                            moderatorId: (log as any).moderator_id || '',
                                                                            otherModeratorName: '',
                                                                            otherModeratorEmail: '',
                                                                            score: (log as any).score || '',
                                                                            examNumber: (log as any).examNumber || '',
                                                                            file: null,
                                                                        });
                                                                    }
                                                                }}
                                                            />
                                                            <Trash2
                                                                size={30}
                                                                strokeWidth={2.5}
                                                                className={`transition-all p-2 rounded-xl ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed bg-slate-50' : 'text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer'}`}
                                                                onClick={() => {
                                                                    if (log.status !== 'APPROVED') {
                                                                        setLogToDelete(log.id);
                                                                        setShowDeleteModal(true);
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {/* New Entry Row */}
                                    <tr className="bg-blue-50/5 border-t border-blue-100/50">
                                        <td className="px-6 py-8 text-center min-w-[80px]">
                                            <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm">NEW</span>
                                        </td>
                                        <td className="px-6 py-8">
                                            <input
    type="date"
    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
    value={formData.date}
    max={new Date().toISOString().split('T')[0]}
    onChange={e => setFormData({ ...formData, date: e.target.value })}
/>
                                        </td>
                                        {isFormativeSelected ? (
                                            <>
                                                <td className="px-6 py-8">
                                                    <input
                                                        type="text"
                                                        placeholder="Short/Long Case/Proc..."
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                        value={formData.topic}
                                                        onChange={e => setFormData({ ...formData, topic: e.target.value })}
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'MiniCEX', label: 'MiniCEX' },
                                                            { value: 'DOPS', label: 'DOPS' },
                                                            { value: 'case presentation', label: 'case presentation' }
                                                        ]}
                                                        value={formData.category}
                                                        onChange={val => setFormData({ ...formData, category: val })}
                                                        placeholder="Select Option"
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <CustomSelect
                                                        options={[...Array(10)].map((_, i) => ({
                                                            value: String(i + 1),
                                                            label: String(i + 1)
                                                        }))}
                                                        value={formData.score ? String(formData.score) : ''}
                                                        onChange={val => setFormData({ ...formData, score: val })}
                                                        placeholder="-"
                                                        className="expandable-select text-center"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <div className="flex flex-col gap-2">
                                                        <SearchableModeratorSelector
                                                            moderators={moderators}
                                                            value={formData.moderatorId}
                                                            onChange={(value) => setFormData({ ...formData, moderatorId: value })}
                                                            className="expandable-select"
                                                        />
                                                        {formData.moderatorId === 'OTHERS' && (
                                                            <div className="flex flex-col gap-2 animate-in slide-in-from-top-1">
                                                                <input
                                                                    placeholder="Assessor Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                                <input
                                                                    placeholder="Assessor Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-8">
                                                    <span className="text-[11px] text-slate-400">-</span>
                                                </td>
                                            </>
                                        ) : isTerminalSelected ? (
                                            <>
                                                <td className="px-6 py-8">
                                                    <CustomSelect
                                                        options={[1, 2, 3, 4, 5, 6].map(num => ({
                                                            value: String(num),
                                                            label: `Terminal Exam ${num}`
                                                        }))}
                                                        value={formData.examNumber ? String(formData.examNumber) : ''}
                                                        onChange={val => setFormData({ ...formData, examNumber: val })}
                                                        placeholder="Select Terminal Exam"
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <div className="relative">
                                                        <input
                                                            type="file"
                                                            id="te-upload"
                                                            className="hidden"
                                                            accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,image/*"
                                                            onChange={e => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'];
                                                                    const fileExt = file.name.split('.').pop()?.toLowerCase();
                                                                    if (!fileExt || !allowedExtensions.includes(fileExt)) {
                                                                        addNotification('Only PDF and image files are allowed.', 'error');
                                                                        e.target.value = '';
                                                                        return;
                                                                    }
                                                                    setFormData({ ...formData, file });
                                                                } else {
                                                                    setFormData({ ...formData, file: null });
                                                                }
                                                            }}
                                                        />
                                                        <label
                                                            htmlFor="te-upload"
                                                            className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed cursor-pointer transition-all ${formData.file ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300'}`}
                                                        >
                                                            <Upload size={14} />
                                                            <span className="text-[11px] font-normal truncate max-w-[120px]">
                                                                {formData.file ? formData.file.name : 'Upload File'}
                                                            </span>
                                                        </label>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <td className="px-6 py-8">
                                                <input
                                                    type="text"
                                                    placeholder="Enter details..."
                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    value={formData.topic}
                                                    onChange={e => setFormData({ ...formData, topic: e.target.value })}
                                                />
                                            </td>
                                        )}
                                        <td className="px-6 py-8 text-center">
                                            <span className="text-[10px] font-normal text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">Pending</span>
                                        </td>
                                        <td className="px-6 py-8 text-center min-w-[120px]">
                                            <button
                                                onClick={handleSubmit}
                                                disabled={isSubmitting}
                                                className="bg-blue-600 text-white px-8 py-2 rounded-md font-normal text-xs flex items-center justify-center mx-auto hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-50 whitespace-nowrap"
                                            >
                                                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Add'}
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    )}
                    <TablePagination
                        currentPage={currentPage}
                        totalEntries={allCurrentLogs.length}
                        entriesPerPage={entriesPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            )}

            {showDeleteModal && (
                <Modal
                    isOpen={showDeleteModal}
                    onClose={() => setShowDeleteModal(false)}
                    title="Delete Entry"
                >
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-6 bg-rose-50 p-4 rounded-2xl border border-rose-100">
                            <div className="w-12 h-12 bg-rose-100 rounded-md flex items-center justify-center text-rose-600 shrink-0">
                                <AlertCircle size={24} />
                            </div>
                            <div>
                                <h3 className="font-normal text-slate-900">Are you sure?</h3>
                                <p className="text-sm text-slate-500">This action cannot be undone. This entry will be permanently removed from your logbook.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 justify-end">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="px-6 py-1.5 rounded-md font-normal text-xs text-slate-500 hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-6 py-1.5 bg-rose-600 text-white rounded-md font-normal text-xs hover:bg-rose-700 transition-all shadow-md shadow-rose-200"
                            >
                                Delete Permanently
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Formative;
