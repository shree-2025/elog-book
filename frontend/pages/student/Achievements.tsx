import React, { useState, useEffect } from 'react';
import { User, LogEntry, LogStatus } from '../../types';
import { LogService } from '../../services/logService';
import { LogbookStructureService, LogSection, LogActivity } from '../../services/logbookStructureService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import {
    Search, Plus, FileText,
    Trash2, Eye, Loader2, Save, X, BookOpen, ChevronRight, Pencil, ChevronLeft,
    Trophy, Check
} from 'lucide-react';

import { ActivityCard, getActivityDisplayName } from '../../components/common/ActivityCard';
import { StatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { TablePagination } from '../../components/common/TablePagination';
import { CustomSelect } from '../../components/common/CustomSelect';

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

.expandable-textarea:focus {
  transform: scale(1.02);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-color: #3b82f6 !important;
  min-width: 250px;
  min-height: 80px;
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

interface AchievementsProps {
    user: User;
    sectionId: number;
}

const Achievements: React.FC<AchievementsProps> = ({ user, sectionId }) => {
    // Inject CSS styles
    useEffect(() => {
        const styleId = 'expandable-input-styles-achievements';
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
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [allLogs, setAllLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addNotification } = useNotification();

    const [selectedActivityId, setSelectedActivityId] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;
    const [view, setView] = useState<'GRID' | 'DETAIL'>('GRID');

    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        achievementType: '',
        forum: '', // Event Name
        topic: '', // Title of Poster/Paper
        caseDescription: '', // Details
        otherType: ''
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState({
        date: '',
        achievementType: '',
        forum: '',
        topic: '',
        caseDescription: '',
        certificate: null as File | null,
        otherType: ''
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [logToDelete, setLogToDelete] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const deptId = user.departmentId || (user as any).department_id;
            const structure = await LogbookStructureService.getStructure(deptId);
            const section = structure.find(s => s.id === sectionId);
            if (section) {
                setActivities(section.activities);
                if (section.activities.length > 0 && !selectedActivityId) {
                    setSelectedActivityId(section.activities[0].id);
                }
            }

            // Fetch all logs once to show counts
            const logsData = await LogService.getAchievementLogs();
            setAllLogs(logsData);
        } catch (error) {
            addNotification('Failed to load achievements data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const logsData = await LogService.getAchievementLogs();
            setAllLogs(logsData);
            setLogs(logsData.filter(l => Number(l.activityId) === Number(selectedActivityId)));
        } catch (error) {
            addNotification('Failed to load achievement logs', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [sectionId]);

    useEffect(() => {
        if (selectedActivityId) {
            setCurrentPage(1);
            fetchLogs();
        }
    }, [selectedActivityId]);

    const handleSubmit = async () => {
        const isExtracurricular = currentActivity?.name?.toLowerCase().includes('extracurricular') ||
            currentActivity?.name?.toLowerCase().includes('extacurricular') ||
            currentActivity?.name?.toLowerCase().includes('extracuricular') ||
            currentActivity?.name?.toLowerCase().includes('extacuricular') ||
            currentActivity?.name?.toLowerCase().includes('extra-curricular');

        if (!formData.date) {
            addNotification('Date is required', 'warning');
            return;
        }

        // Description is optional for Achievements; removed mandatory validation
        if (!formData.achievementType) {
            addNotification('Achievement Type is required', 'warning');
            return;
        }
        if (formData.achievementType === 'Others' && !formData.otherType) {
            addNotification('Please enter the custom Achievement Type', 'warning');
            return;
        }
        if (!isExtracurricular && !formData.forum) {
            addNotification('Forum is required', 'warning');
            return;
        }
        if (!formData.topic) {
            addNotification('Topic / Detail is required', 'warning');
            return;
        }
        // Description is optional for Achievements; removed mandatory validation
        const fileInput = document.getElementById('certificate-upload') as HTMLInputElement;
        if (!fileInput?.files?.[0]) {
            addNotification('Certificate / Evidence upload is required', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            const fd = new FormData();
            fd.append('date', formData.date);
            fd.append('type', formData.achievementType === 'Others' ? formData.otherType : formData.achievementType);
            fd.append('forum', formData.forum);
            fd.append('topic', formData.topic);
            fd.append('caseDescription', formData.caseDescription);
            fd.append('sectionId', sectionId.toString());
            fd.append('activityId', selectedActivityId.toString());
            fd.append('status', LogStatus.PENDING_FACULTY);
            fd.append('logType', 'LOG');
            fd.append('department', user.department || '');
            fd.append('title', currentActivity?.name || 'Achievement');

            const fileInput = document.getElementById('certificate-upload') as HTMLInputElement;
            if (fileInput?.files?.[0]) {
                fd.append('evidence', fileInput.files[0]);
            }

            await LogService.createLog(fd, user);
            addNotification('Achievement entry submitted successfully', 'success');
            if (fileInput) fileInput.value = ''; // Reset file input
            setFormData({
                date: new Date().toISOString().split('T')[0],
                achievementType: '',
                forum: '',
                topic: '',
                caseDescription: '',
                otherType: ''
            });
            fetchLogs();
        } catch (error) {
            addNotification('Failed to submit entry', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

        const startEditing = (log: LogEntry) => {
    setEditingId(log.id);
    setEditFormData({
        date: log.date,
        achievementType: log.achievementType,
        forum: log.forum || '',
        topic: log.topic || '',
        caseDescription: log.caseDescription || '',
        certificate: null,
        otherType: ''
    });
};
    const handleUpdate = async () => {
        if (!editingId) return;

        const isExtracurricular = currentActivity?.name?.toLowerCase().includes('extracurricular') ||
            currentActivity?.name?.toLowerCase().includes('extacurricular') ||
            currentActivity?.name?.toLowerCase().includes('extracuricular') ||
            currentActivity?.name?.toLowerCase().includes('extacuricular') ||
            currentActivity?.name?.toLowerCase().includes('extra-curricular');

        if (!editFormData.date) {
            addNotification('Date is required', 'warning');
            return;
        }
        if (!editFormData.achievementType) {
            addNotification('Achievement Type is required', 'warning');
            return;
        }
        if (editFormData.achievementType === 'Others' && !editFormData.otherType) {
            addNotification('Please enter the custom Achievement Type', 'warning');
            return;
        }
        if (!isExtracurricular && !editFormData.forum) {
            addNotification('Forum is required', 'warning');
            return;
        }
        if (!editFormData.topic) {
            addNotification('Topic / Detail is required', 'warning');
            return;
        }
        if (!editFormData.caseDescription) {
            // Description is optional for Achievements; skip validation
        }
        try {
            if (editFormData.certificate) {
                const fd = new FormData();
                fd.append('date', editFormData.date);
                fd.append('type', editFormData.achievementType === 'Others' ? editFormData.otherType : editFormData.achievementType);
                fd.append('forum', editFormData.forum);
                fd.append('topic', editFormData.topic);
                fd.append('caseDescription', editFormData.caseDescription);
                fd.append('evidence', editFormData.certificate);
                fd.append('title', 'Achievement');
                await LogService.updateLog(editingId, fd);
            } else {
                const payload = {
                    ...editFormData,
                    type: editFormData.achievementType === 'Others' ? editFormData.otherType : editFormData.achievementType,
                    title: 'Achievement'
                };
                await LogService.updateLog(editingId, payload);
            }
            addNotification('Entry updated successfully', 'success');
            setEditingId(null);
            fetchLogs();
        } catch (error) {
            addNotification('Failed to update entry', 'error');
        }
    };

    const handleDelete = async () => {
        if (!logToDelete) return;
        try {
            await LogService.deleteLog(logToDelete);
            addNotification('Entry deleted', 'success');
            setShowDeleteModal(false);
            setLogToDelete(null);
            fetchLogs();
        } catch (error) {
            addNotification('Failed to delete entry', 'error');
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'REJECTED': return 'bg-rose-50 text-rose-600 border-rose-100';
            case 'PENDING_FACULTY': return 'bg-amber-50 text-amber-600 border-amber-100';
            default: return 'bg-slate-50 text-slate-400 border-slate-100';
        }
    };

    const getEntryCount = (activityId: number) => {
        return allLogs.filter(l => Number(l.activityId) === Number(activityId)).length;
    };

    const currentActivity = activities.find(a => a.id === selectedActivityId);
    const isExtracurricular = currentActivity?.name?.toLowerCase().includes('extracurricular') ||
        currentActivity?.name?.toLowerCase().includes('extacurricular') ||
        currentActivity?.name?.toLowerCase().includes('extracuricular') ||
        currentActivity?.name?.toLowerCase().includes('extacuricular') ||
        currentActivity?.name?.toLowerCase().includes('extra-curricular'); // Handle DB typos

    if (view === 'GRID') {
        return (
            <div className="max-w-7xl mx-auto pb-20 p-4 md:p-6 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-normal text-slate-800 tracking-tight">Achievements</h1>
                    </div>


                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
                        <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading activities...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activities.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                name={activity.name}
                                entryCount={getEntryCount(activity.id)}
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

    return (
        <div className="max-w-7xl mx-auto pb-20 p-4 md:p-6 animate-fade-in">
            {/* Breadcrumb / Header Area */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[28px] font-normal text-slate-800 tracking-tight">
                    {getActivityDisplayName(currentActivity?.name || 'Achievement')}
                </h1>

                <div className="flex items-center gap-3 text-xs font-normal">
                    <button
                        onClick={() => setView('GRID')}
                        className="text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        Achievements
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">{getActivityDisplayName(currentActivity?.name || 'Achievement')}</span>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
                        <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading entries...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 text-[10px] font-normal uppercase tracking-widest text-slate-500 border-b border-slate-200">
                                    <th className="px-6 py-4 text-center w-20">Sr.No.</th>
                                    <th className="px-6 py-4 w-40 text-center">Date</th>
                                    {!isExtracurricular && <th className="px-6 py-4">Forum</th>}
                                    <th className="px-6 py-4">Topic</th>
                                    <th className="px-6 py-4 w-40">Type</th>
                                    <th className="px-6 py-4 w-40 text-center">Certificate</th>
                                    <th className="px-6 py-4 text-center">Feedback</th>
                                    <th className="px-6 py-4 w-40 text-center">Status</th>
                                    <th className="px-6 py-4 w-32 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {(() => {
                                    const filteredLogs = logs.filter(l => Number(l.activityId) === Number(selectedActivityId));
                                    const indexOfLastEntry = currentPage * entriesPerPage;
                                    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
                                    const currentLogs = filteredLogs.slice(indexOfFirstEntry, indexOfLastEntry);

                                    return currentLogs.map((log, idx) => (
                                        <tr key={log.id} className="hover:bg-slate-50/30 transition-all group">
                                            <td className="px-6 py-4 text-center font-normal text-slate-400">{indexOfFirstEntry + idx + 1}</td>
                                            <td className="px-6 py-4 text-center font-normal text-slate-900 text-[13px]">
                                                {editingId === log.id ? (
                                                    <input
                                                        type="date"
                                                        value={editFormData.date}
                                                        max={new Date().toISOString().split('T')[0]}
                                                        onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                                                        className="w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                                    />
                                                ) : (
                                                    new Date(log.date).toLocaleDateString('en-GB')
                                                )}
                                            </td>
                                            {!isExtracurricular && (
                                                <td className="px-6 py-4">
                                                    {editingId === log.id ? (
                                                        <input
                                                            value={editFormData.forum}
                                                            onChange={(e) => setEditFormData({ ...editFormData, forum: e.target.value })}
                                                            className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                                        />
                                                    ) : (
                                                        <div className="font-normal text-slate-700 text-[13px]">{log.forum || log.title}</div>
                                                    )}
                                                </td>
                                            )}
                                            <td className="px-6 py-4 table-cell-wrap">
                                                {editingId === log.id ? (
                                                    <input
                                                        value={editFormData.topic}
                                                        onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                        className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                                    />
                                                ) : (
                                                    <div className="text-slate-600 text-[12px] break-words">{log.topic}</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                {editingId === log.id ? (
                                                    <div className="flex flex-col gap-2">
                                                        <CustomSelect
                                                            options={isExtracurricular ? [
                                                                { value: 'Cultural', label: 'Cultural' },
                                                                { value: 'Sports', label: 'Sports' },
                                                                { value: 'Others', label: 'Others' }
                                                            ] : [
                                                                { value: 'Poster Presentation', label: 'Poster' },
                                                                { value: 'Paper Presentation', label: 'Paper' },
                                                                { value: 'Publication', label: 'Publication' },
                                                                { value: 'Award / Prize', label: 'Award / Prize' },
                                                                { value: 'Conferences', label: 'Conferences' },
                                                                { value: 'Others', label: 'Others' }
                                                            ]}
                                                            value={editFormData.achievementType}
                                                            onChange={val => setEditFormData({ ...editFormData, achievementType: val })}
                                                            placeholder="Select type..."
                                                            className="w-full shadow-sm"
                                                            searchable={false}
                                                        />
                                                        {editFormData.achievementType === 'Others' && (
                                                            <input
                                                                placeholder="Specify type..."
                                                                value={editFormData.otherType}
                                                                onChange={(e) => setEditFormData({ ...editFormData, otherType: e.target.value })}
                                                                className="w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                                            />
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[9px] font-normal uppercase rounded-lg border border-blue-100">
                                                        {log.achievementType || 'N/A'}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {editingId === log.id ? (
                                                    <div className="flex flex-col items-center gap-1">
                                                        <input
                                                            type="file"
                                                            id={`edit-cert-${log.id}`}
                                                            className="hidden"
                                                            accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,image/*"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'];
                                                                    const fileExt = file.name.split('.').pop()?.toLowerCase();
                                                                    if (!fileExt || !allowedExtensions.includes(fileExt)) {
                                                                        addNotification('Only PDF and image files are allowed.', 'error');
                                                                        e.target.value = '';
                                                                        return;
                                                                    }
                                                                    setEditFormData({ ...editFormData, certificate: file });
                                                                } else {
                                                                    setEditFormData({ ...editFormData, certificate: null });
                                                                }
                                                            }}
                                                        />
                                                        <label
                                                            htmlFor={`edit-cert-${log.id}`}
                                                            className={`px-2 py-1 rounded text-[9px] font-normal border transition-all cursor-pointer ${editFormData.certificate ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-blue-500 hover:text-blue-600'}`}
                                                        >
                                                            {editFormData.certificate ? (editFormData.certificate.name.length > 10 ? editFormData.certificate.name.substring(0, 8) + '...' : editFormData.certificate.name) : 'Update...'}
                                                        </label>
                                                    </div>
                                                ) : log.evidence ? (
                                                    <div className="flex flex-col items-center gap-1">
                                                        {(log.evidence.toLowerCase().endsWith('.jpg') ||
                                                            log.evidence.toLowerCase().endsWith('.jpeg') ||
                                                            log.evidence.toLowerCase().endsWith('.png')) ? (
                                                            <img
                                                                src={`${LogService.API_URL.replace('/api', '')}/uploads/${log.evidence}`}
                                                                alt="Certificate"
                                                                className="table-img-preview mx-auto"
                                                                onClick={() => window.open(`${LogService.API_URL.replace('/api', '')}/uploads/${log.evidence}`, '_blank')}
                                                            />
                                                        ) : (
                                                            <FileText size={20} className="text-blue-500 mx-auto" />
                                                        )}
                                                        <a
                                                            href={`${LogService.API_URL.replace('/api', '')}/uploads/${log.evidence}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                                                        >
                                                            <Eye size={12} />
                                                            <span className="text-[10px] font-normal uppercase">View</span>
                                                        </a>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] font-normal text-slate-300 uppercase tracking-widest">No File</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center table-cell-wrap">
                                                <div className="max-w-[150px] mx-auto text-[11px] font-normal text-slate-500 break-words">
                                                    {log.facultyRemarks || log.faculty_remarks || log.faculty_remark || log.feedback || '-'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <StatusBadge status={log.status as LogStatus} />
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-4">
                                                    {editingId === log.id ? (
                                                        <>
                                                            <Check size={18} className="text-green-500 hover:text-green-700 cursor-pointer transition-colors" onClick={handleUpdate} />
                                                            <X size={18} className="text-rose-500 hover:text-rose-700 cursor-pointer transition-colors" onClick={() => setEditingId(null)} />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Pencil
                                                                size={18}
                                                                className={`transition-all ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed' : 'text-slate-300 hover:text-orange-500 cursor-pointer'}`}
                                                                onClick={() => log.status !== 'APPROVED' && startEditing(log)}
                                                            />
                                                            <Trash2
                                                                size={18}
                                                                className={`transition-all ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed' : 'text-slate-300 hover:text-rose-500 cursor-pointer'}`}
                                                                onClick={() => {
                                                                    if (log.status !== 'APPROVED') {
                                                                        setLogToDelete(log.id);
                                                                        setShowDeleteModal(true);
                                                                    }
                                                                }}
                                                            />
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ));
                                })()}

                                {/* Inline Add Row */}
                                <tr className="bg-blue-50/5 border-t border-blue-100/50">
                                    <td className="px-6 py-6 text-center min-w-[80px]">
                                        <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm">NEW</span>
                                    </td>
                                    <td className="px-6 py-6">
                                        <input
                                            type="date"
                                            max={new Date().toISOString().split('T')[0]}
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                            className="w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                        />
                                    </td>
                                    {!isExtracurricular && (
                                        <td className="px-6 py-6">
                                            <input
                                                placeholder="Forum / Event Name..."
                                                value={formData.forum}
                                                onChange={(e) => setFormData({ ...formData, forum: e.target.value })}
                                                className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                            />
                                        </td>
                                    )}
                                    <td className="px-6 py-6">
                                        <input
                                            placeholder="Topic of Presentation..."
                                            value={formData.topic}
                                            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                            className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                        />
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex flex-col gap-2">
                                            <CustomSelect
                                                options={isExtracurricular ? [
                                                    { value: 'Cultural', label: 'Cultural' },
                                                    { value: 'Sports', label: 'Sports' },
                                                    { value: 'Others', label: 'Others' }
                                                ] : [
                                                    { value: 'Poster Presentation', label: 'Poster' },
                                                    { value: 'Paper Presentation', label: 'Paper' },
                                                    { value: 'Publication', label: 'Publication' },
                                                    { value: 'Award / Prize', label: 'Award / Prize' },
                                                    { value: 'Conferences', label: 'Conferences' },
                                                    { value: 'Others', label: 'Others' }
                                                ]}
                                                value={formData.achievementType}
                                                onChange={val => setFormData({ ...formData, achievementType: val })}
                                                placeholder="Select type..."
                                                className="w-full shadow-sm"
                                                searchable={false}
                                            />
                                            {formData.achievementType === 'Others' && (
                                                <input
                                                    placeholder="Specify type..."
                                                    value={formData.otherType}
                                                    onChange={(e) => setFormData({ ...formData, otherType: e.target.value })}
                                                    className="w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm expandable-input"
                                                />
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <input
                                                type="file"
                                                id="certificate-upload"
                                                className="hidden"
                                                accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,image/*"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp'];
                                                        const fileExt = file.name.split('.').pop()?.toLowerCase();
                                                        if (!fileExt || !allowedExtensions.includes(fileExt)) {
                                                            addNotification('Only PDF and image files are allowed.', 'error');
                                                            e.target.value = '';
                                                            const label = document.getElementById('file-label');
                                                            if (label) label.innerText = 'Upload Certificate';
                                                            return;
                                                        }
                                                        const label = document.getElementById('file-label');
                                                        if (label) label.innerText = file.name.length > 15 ? file.name.substring(0, 12) + '...' : file.name;
                                                    }
                                                }}
                                            />
                                            <label
                                                htmlFor="certificate-upload"
                                                className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[10px] font-normal text-slate-500 hover:border-blue-500 hover:text-blue-600 transition-all cursor-pointer text-center shadow-sm"
                                            >
                                                <span id="file-label">Upload Certificate</span>
                                            </label>
                                            <span className="text-[8px] text-slate-400 font-normal tracking-tighter opacity-60">(Optional)</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <span className="text-slate-400 text-[11px]"> - </span>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <span className="text-[10px] font-normal text-slate-400 uppercase tracking-widest">PENDING</span>
                                    </td>
                                    <td className="px-6 py-6 text-center min-w-[120px]">
                                        <button
                                            onClick={handleSubmit}
                                            disabled={isSubmitting}
                                            className="bg-blue-600 text-white px-8 py-2 rounded-md font-normal text-xs flex items-center justify-center mx-auto hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                        >
                                            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Add'}
                                        </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                )}

                <TablePagination
                    currentPage={currentPage}
                    totalEntries={logs.filter(l => Number(l.activityId) === Number(selectedActivityId)).length}
                    entriesPerPage={entriesPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete Achievement Record"
            >
                <div className="p-6">
                    <div className="flex items-center gap-4 mb-6 bg-rose-50 p-5 rounded-2xl border border-rose-100">
                        <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 shrink-0">
                            <Trash2 size={24} />
                        </div>
                        <div>
                            <h3 className="font-normal text-slate-900">Confirm Deletion</h3>
                            <p className="text-sm text-slate-500">Are you sure you want to delete this achievement? This action cannot be undone.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 justify-end">
                        <button
                            onClick={() => setShowDeleteModal(false)}
                            className="px-6 py-2.5 rounded-xl font-normal text-[11px] uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            className="px-6 py-2.5 bg-rose-600 text-white rounded-xl font-normal text-[11px] uppercase tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-200"
                        >
                            Delete Record
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Achievements;
