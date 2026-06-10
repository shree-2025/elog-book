import React, { useState, useEffect } from 'react';
import { User, LogEntry, LogStatus } from '../../types';
import { LogService } from '../../services/logService';
import { LogbookStructureService, LogActivity } from '../../services/logbookStructureService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import {
    Plus, Trash2, Eye, Loader2, Pencil, ChevronLeft, ChevronRight, Check, X, AlertCircle, FileText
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

interface AcademicProps {
    user: User;
    sectionId: number;
}

const Academic: React.FC<AcademicProps> = ({ user, sectionId }) => {
    // Inject CSS styles
    useEffect(() => {
        const styleId = 'expandable-input-styles';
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
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addNotification } = useNotification();

    const [selectedActivityId, setSelectedActivityId] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;

    const [formData, setFormData] = useState({
        date: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).replace(' ', 'T').slice(0, 16),
        topic: '',
        guestName: '',
        guestDetails: '',
        attendedBy: '',
        otherAttendedBy: '',
        moderatorId: '',
        otherModeratorName: '',
        otherModeratorEmail: '',
        presentedAttended: '',
        patientId: '',
        diagnosis: '',
        workshopType: '',
        otherWorkshopType: '',
        meetingType: '',
        otherMeetingType: '',
        certificate: null as File | null
    });

    const [moderators, setModerators] = useState<any[]>([]);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState({
        date: '',
        topic: '',
        guestName: '',
        guestDetails: '',
        attendedBy: '',
        moderatorId: '',
        presentedAttended: '',
        patientId: '',
        diagnosis: '',
        workshopType: '',
        otherWorkshopType: '',
        meetingType: '',
        otherMeetingType: '',
        certificate: null as File | null
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [logToDelete, setLogToDelete] = useState<string | null>(null);

    useEffect(() => {
        setCurrentPage(1);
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
                if (section.activities.length > 0 && !selectedActivityId) {
                    setSelectedActivityId(section.activities[0].id);
                }
            }

            const academicLogs = await LogService.getAcademicLogs(user);
            setLogs(academicLogs);

            // Fetch moderators
            const mods = await LogService.getModerators();
            setModerators(mods);
        } catch {
            addNotification('Failed to load academic data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.date) {
            addNotification('Date is required', 'warning');
            return;
        }

        const nameLower = currentActivityName.toLowerCase();
        
        if (nameLower.includes('bcbr')) {
            if (!formData.topic) {
                addNotification('Topic/Phase is required', 'warning');
                return;
            }
            if (!formData.certificate) {
                addNotification('Certificate file is required', 'warning');
                return;
            }
        } else if (nameLower.includes('workshop')) {
            if (!formData.workshopType) {
                addNotification('Workshop Type is required', 'warning');
                return;
            }
            if (formData.workshopType === 'Others (Specify)' && !formData.otherWorkshopType) {
                addNotification('Please specify the Workshop Type', 'warning');
                return;
            }
            if (!formData.topic) {
                addNotification('Workshop Details are required', 'warning');
                return;
            }
            if (!formData.certificate) {
                addNotification('Certificate file is required', 'warning');
                return;
            }
        } else if (nameLower.includes('meeting')) {
            if (!formData.meetingType) {
                addNotification('Meeting Type is required', 'warning');
                return;
            }
            if (formData.meetingType === 'Others' && !formData.otherMeetingType) {
                addNotification('Please specify the Meeting Type', 'warning');
                return;
            }
            if (!formData.topic) {
                addNotification('Meeting Details/Topic is required', 'warning');
                return;
            }
            if (!formData.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (nameLower.includes('guest')) {
            if (!formData.topic) {
                addNotification('Lectures / Topic is required', 'warning');
                return;
            }
            if (!formData.guestName) {
                addNotification('Guest Name is required', 'warning');
                return;
            }
            if (!formData.guestDetails) {
                addNotification('Guest Details are required', 'warning');
                return;
            }
        } else if (nameLower.includes('teaching activity')) {
            if (!formData.topic) {
                addNotification('Topic / Class details are required', 'warning');
                return;
            }
            if (!formData.attendedBy) {
                addNotification('Please select who it was attended by', 'warning');
                return;
            }
            if (formData.attendedBy === 'Others' && !formData.otherAttendedBy) {
                addNotification('Please enter details for Others in Class Attended By', 'warning');
                return;
            }
        } else if (nameLower.includes('case presentation')) {
            if (!formData.patientId) {
                addNotification('Patient ID is required', 'warning');
                return;
            }
            if (!formData.presentedAttended) {
                addNotification('Please select Presented or Attended', 'warning');
                return;
            }
            if (!formData.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (nameLower.includes('seminar') || nameLower.includes('journal club')) {
            if (!formData.topic) {
                addNotification('Topic is required', 'warning');
                return;
            }
            if (!formData.presentedAttended) {
                addNotification('Please select Presented or Attended', 'warning');
                return;
            }
            if (!formData.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (nameLower.includes('group discussion')) {
            if (!formData.topic) {
                addNotification('Topic is required', 'warning');
                return;
            }
            if (!formData.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (nameLower.includes('cme')) {
            if (!formData.topic) {
                addNotification('CME Topic is required', 'warning');
                return;
            }
        } else {
            // Default check
            if (!formData.topic) {
                addNotification('Topic/Details are required', 'warning');
                return;
            }
        }

        setIsSubmitting(true);
        const selectedActivity = activities.find(a => a.id === selectedActivityId);

        try {
            const finalAttendedBy = formData.attendedBy === 'Others' ? formData.otherAttendedBy : formData.attendedBy;
            const finalWorkshopType = formData.workshopType === 'Others (Specify)' ? formData.otherWorkshopType : formData.workshopType;
            const finalMeetingType = formData.meetingType === 'Others' ? formData.otherMeetingType : formData.meetingType;

            const isBCBR = selectedActivity?.name === 'BCBR';
            const isWorkshop = selectedActivity?.name === 'Workshop';

            if (isBCBR) {
                const fd = new FormData();
                fd.append('date', formData.date);
                fd.append('topic', formData.topic);
                fd.append('activityId', String(selectedActivityId));
                if (formData.certificate) fd.append('certificate', formData.certificate);
                await LogService.createBcbrLog(fd);
            } else if (isWorkshop) {
                const fd = new FormData();
                fd.append('date', formData.date);
                fd.append('workshopType', finalWorkshopType);
                fd.append('workshopDetails', formData.topic);
                fd.append('activityId', String(selectedActivityId));
                if (formData.certificate) fd.append('certificate', formData.certificate);
                await LogService.createWorkshopLog(fd);
            } else {
                await LogService.createLog({
                    ...formData,
                    attendedBy: finalAttendedBy,
                    workshopType: finalWorkshopType,
                    meetingType: finalMeetingType,
                    title: selectedActivity?.name || 'Activity',
                    sectionId,
                    activityId: selectedActivityId,
                    status: LogStatus.PENDING_FACULTY,
                    logType: 'LOG',
                    department: user.department
                }, user);
            }


            addNotification('Entry added successfully', 'success');
            setFormData({
                date: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).replace(' ', 'T').slice(0, 16),
                topic: '',
                guestName: '',
                guestDetails: '',
                attendedBy: '',
                otherAttendedBy: '',
                moderatorId: '',
                otherModeratorName: '',
                otherModeratorEmail: '',
                presentedAttended: '',
                patientId: '',
                diagnosis: '',
                workshopType: '',
                otherWorkshopType: '',
                meetingType: '',
                otherMeetingType: '',
                certificate: null as File | null
            });
            fetchData();
        } catch {
            addNotification('Failed to submit entry', 'error');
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

    const startEditing = (log: LogEntry) => {
        const isPredefinedWorkshop = ['BLS / ACLS (Basic Life Support, Advanced Cardiac Life Support)', 'BLS / ACLS', 'Ethics and Good Clinical and Lab practice'].includes(log.workshopType || '');
        const wt = log.workshopType || '';
        const isPredefinedMeeting = ['Mortality Meeting', 'Interdepartmental Meeting', 'Counseling Meeting'].includes((log as any).meetingType || (log as any).meeting_type || '');
        const mt = (log as any).meetingType || (log as any).meeting_type || '';

        setEditingId(log.id);
        setEditFormData({
            date: log.date ? new Date(log.date).toISOString().slice(0, 16) : '',
            attendedBy: log.attendedBy || '',
            moderatorId: log.moderatorId || log.moderator_id || '',
            patientId: log.patientId || log.patient_id || '',
            presentedAttended: log.presented_attended || 'Attended',
            activityId: log.activityId,
            feedback: log.feedback || log.facultyRemarks || '',
            startDate: log.startDate || '',
            certificate: null as File | null,
            workshopType: isPredefinedWorkshop ? wt : (wt ? 'Others (Specify)' : ''),
            otherWorkshopType: isPredefinedWorkshop ? '' : wt,
            topic: log.topic || log.title || '',
            diagnosis: log.topic || log.title || '',
            guestName: log.guestName || '',
            guestDetails: log.guestDetails || '',
            meetingType: isPredefinedMeeting ? mt : (mt ? 'Others' : ''),
            otherMeetingType: isPredefinedMeeting ? '' : mt
        });
    };

    const handleUpdate = async () => {
        if (!editingId) return;

        // Validate date is not in the future
        if (editFormData.date) {
            const selectedDate = new Date(editFormData.date);
            const now = new Date();
            if (selectedDate > now) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }
        }

        // Map the generic date field to the expected start_date for academic logs
        const payload = { ...editFormData };
        if (editFormData.date) {
            payload.start_date = editFormData.date;
            payload.date = editFormData.date;
        }

        const finalWorkshopType = editFormData.workshopType === 'Others (Specify)' ? editFormData.otherWorkshopType : editFormData.workshopType;
        const finalMeetingType = editFormData.meetingType === 'Others' ? editFormData.otherMeetingType : editFormData.meetingType;

        payload.workshopType = finalWorkshopType;
        (payload as any).meetingType = finalMeetingType;
        delete (payload as any).otherWorkshopType;
        delete (payload as any).otherMeetingType;

        const nameLower = currentActivityName.toLowerCase();
        
        if (nameLower.includes('bcbr')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Topic/Phase is required', 'warning');
                return;
            }
        } else if (nameLower.includes('workshop')) {
            if (!payload.workshopType) {
                addNotification('Workshop Type is required', 'warning');
                return;
            }
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Workshop Details are required', 'warning');
                return;
            }
        } else if (nameLower.includes('meeting')) {
            if (!payload.meetingType) {
                addNotification('Meeting Type is required', 'warning');
                return;
            }
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Meeting Details/Topic is required', 'warning');
                return;
            }
            if (!payload.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
        } else if (nameLower.includes('guest')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Lectures / Topic is required', 'warning');
                return;
            }
            if (!payload.guestName) {
                addNotification('Guest Name is required', 'warning');
                return;
            }
            if (!payload.guestDetails) {
                addNotification('Guest Details are required', 'warning');
                return;
            }
        } else if (nameLower.includes('teaching activity')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Topic / Class details are required', 'warning');
                return;
            }
            if (!payload.attendedBy) {
                addNotification('Please select who it was attended by', 'warning');
                return;
            }
        } else if (nameLower.includes('case presentation')) {
            if (!payload.patientId) {
                addNotification('Patient ID is required', 'warning');
                return;
            }
            if (!payload.presentedAttended) {
                addNotification('Please select Presented or Attended', 'warning');
                return;
            }
            if (!payload.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
        } else if (nameLower.includes('seminar') || nameLower.includes('journal club')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Topic is required', 'warning');
                return;
            }
            if (!payload.presentedAttended) {
                addNotification('Please select Presented or Attended', 'warning');
                return;
            }
            if (!payload.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
        } else if (nameLower.includes('group discussion')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Topic is required', 'warning');
                return;
            }
            if (!payload.moderatorId) {
                addNotification('Please select a Moderator', 'warning');
                return;
            }
        } else if (nameLower.includes('cme')) {
            if (!payload.topic && !payload.diagnosis) {
                addNotification('CME Topic is required', 'warning');
                return;
            }
        } else {
            // Default
            if (!payload.topic && !payload.diagnosis) {
                addNotification('Topic/Details are required', 'warning');
                return;
            }
        }

        try {
            // Handle certificate upload for BCBR and Workshop when applicable
            const isBCBR = editingId.startsWith('BCBR_');
            const isWorkshop = editingId.startsWith('W_');
            if ((isBCBR || isWorkshop) && payload.certificate) {
                const fd = new FormData();
                fd.append('topic', payload.topic || payload.diagnosis || '');
                if (isWorkshop) fd.append('workshopType', payload.workshopType || '');
                fd.append('certificate', payload.certificate);
                // Include date if present
                if (payload.start_date) fd.append('date', payload.start_date);
                await LogService.updateLog(editingId, fd);
            } else {
                await LogService.updateLog(editingId, payload);
            }
            addNotification('Entry updated', 'success');
            setEditingId(null);
            fetchData();
        } catch {
            addNotification('Failed to update entry', 'error');
        }
    };

    const [view, setView] = useState<'GRID' | 'DETAIL'>('GRID');

    if (view === 'GRID') {
        return (
            <div className="max-w-7xl mx-auto pb-20 p-6 md:p-10 animate-fade-in">
                <div className="flex items-center justify-between mb-12">
                    <h1 className="text-2xl font-normal text-slate-800 tracking-tight">Academic</h1>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 size={40} className="text-brand-500 animate-spin mb-4" />
                        <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading activities...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activities.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                name={activity.name}
                                entryCount={logs.filter(l => Number(l.activityId) === Number(activity.id)).length}
                                onClick={() => {
                                    setSelectedActivityId(activity.id);
                                    setView('DETAIL');
                                }}
                            />
                        ))}
                    </div>
                )}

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
            </div>
        );
    }

    const currentActivityName = activities.find(a => a.id === selectedActivityId)?.name || 'Activity';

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
                        Academic
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">{getActivityDisplayName(currentActivityName)}</span>
                </div>
            </div>

            {/* Main Content Card */}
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
                                    {currentActivityName.toLowerCase().includes('guest') ? (
                                        <>
                                            <th className="px-6 py-4">LECTURES</th>
                                            <th className="px-6 py-4">GUEST NAME</th>
                                            <th className="px-6 py-4">GUEST DETAILS</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('teaching activity') ? (
                                        <>
                                            <th className="px-6 py-4">ACTIVITY</th>
                                            <th className="px-6 py-4">ATTENDED BY</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('bcbr') ? (
                                        <>
                                            <th className="px-6 py-4">Course / Workshop</th>
                                            <th className="px-6 py-4">Certificate</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('workshop') ? (
                                        <>
                                            <th className="px-6 py-4">Workshop Type</th>
                                            <th className="px-6 py-4">Workshop Details</th>
                                            <th className="px-6 py-4">Certificate</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('case presentation') ? (
                                        <>
                                            <th className="px-6 py-4">Patient ID</th>
                                            <th className="px-6 py-4">Diagnosis Title</th>
                                            <th className="px-6 py-4">Presented/Attended</th>
                                            <th className="px-6 py-4">Moderator / Facilitator</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('journal club') ? (
                                        <>
                                            <th className="px-6 py-4">Journal Club Topic</th>
                                            <th className="px-6 py-4">Presented/Attended</th>
                                            <th className="px-6 py-4">Moderator / Facilitator</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('seminar') ? (
                                        <>
                                            <th className="px-6 py-4">Seminar Topic</th>
                                            <th className="px-6 py-4">Presented/Attended</th>
                                            <th className="px-6 py-4">Moderator / Facilitator</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('group discussion') ? (
                                        <>
                                            <th className="px-6 py-4">Topic / Discussion</th>
                                            <th className="px-6 py-4">MODERATOR / FACILITATOR</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('cme') ? (
                                        <>
                                            <th className="px-6 py-4">CME</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : currentActivityName.toLowerCase().includes('meeting') ? (
                                        <>
                                            <th className="px-6 py-4">Meeting Type</th>
                                            <th className="px-6 py-4">Description</th>
                                            <th className="px-6 py-4">Moderator / Facilitator</th>
                                            <th className="px-6 py-4">Feedback</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-6 py-4">{getActivityDisplayName(currentActivityName).toUpperCase()}</th>
                                            {/* {(currentActivityName.toLowerCase().includes('lectures attended') || currentActivityName.toLowerCase().includes('lecture')) && (
                                                <th className="px-6 py-4">Feedback</th>
                                            )} */}
                                        </>
                                    )}
                                    {!currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures') && (
                                        <th className="px-4 py-4 w-32 text-center">STATUS</th>
                                    )}
                                    <th className="px-4 py-4 w-28 text-center">ACTION</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {(() => {
                                    const filteredLogs = logs.filter(l => Number(l.activityId) === Number(selectedActivityId));
                                    const indexOfLastEntry = currentPage * entriesPerPage;
                                    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
                                    const currentLogs = filteredLogs.slice(indexOfFirstEntry, indexOfLastEntry);

                                    return currentLogs.map((log, idx) => (
                                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-4 py-4 text-center font-normal text-slate-700 text-xs">{indexOfFirstEntry + idx + 1}</td>
                                            <td className="px-4 py-4 font-normal text-slate-600 text-xs">
                                                {editingId === log.id ? (
                                                    <input
                                                        type="datetime-local"
                                                        value={editFormData.date}
                                                        onChange={(e) => {
                                                            const selectedDate = new Date(e.target.value);
                                                            const now = new Date();
                                                            if (selectedDate > now) {
                                                                // Prevent future date selection
                                                                return;
                                                            }
                                                            setEditFormData({ ...editFormData, date: e.target.value });
                                                        }}
                                                        max={new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).replace(' ', 'T').slice(0, 16)}
                                                        className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500"
                                                    />
                                                ) : (
                                                    new Date(log.date).toLocaleString('en-GB', {
                                                        day: '2-digit',
                                                        month: '2-digit',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    })
                                                )}
                                            </td>
                                            {!currentActivityName.toLowerCase().includes('workshop') && !currentActivityName.toLowerCase().includes('meeting') && (
                                                <td className="px-4 py-4 table-cell-wrap">
                                                    {editingId === log.id ? (
                                                        currentActivityName.toLowerCase().includes('case presentation') ? (
                                                            <input
                                                                placeholder="Patient ID..."
                                                                value={editFormData.patientId}
                                                                onChange={(e) => setEditFormData({ ...editFormData, patientId: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm transition-all duration-300"
                                                            />
                                                        ) : (
                                                            <input
                                                                value={editFormData.diagnosis || editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, diagnosis: e.target.value, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm transition-all duration-300"
                                                            />
                                                        )
                                                    ) : (
                                                        <div className="font-normal text-blue-900 text-sm leading-relaxed break-words">
                                                            {currentActivityName.toLowerCase().includes('case presentation') ? (log.patient_id || '-') : (log.diagnosis || log.topic)}
                                                        </div>
                                                    )}
                                                </td>
                                            )}
                                            {currentActivityName.toLowerCase().includes('guest') && (
                                                <>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.guestName}
                                                                onChange={(e) => setEditFormData({ ...editFormData, guestName: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <span className="font-normal text-slate-700 text-xs">{log.guestName || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 table-cell-wrap">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.guestDetails}
                                                                onChange={(e) => setEditFormData({ ...editFormData, guestDetails: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <span className="font-normal text-slate-700 text-xs max-w-xs truncate">{log.guestDetails || '-'}</span>
                                                        )}
                                                    </td>
                                                </>
                                            )}
                                            {currentActivityName.toLowerCase().includes('teaching activity') && (
                                                <td className="px-4 py-4">
                                                    {editingId === log.id ? (
                                                        <CustomSelect
                                                            options={[
                                                                { value: 'Nurses', label: 'Nurses' },
                                                                { value: 'Paramedical', label: 'Paramedical' },
                                                                { value: 'UG', label: 'UG' },
                                                                { value: 'PG student', label: 'PG student' },
                                                                { value: 'parents / Relatives', label: 'parents / Relatives' },
                                                                { value: 'Others', label: 'Others' }
                                                            ]}
                                                            value={editFormData.attendedBy}
                                                            onChange={val => setEditFormData({ ...editFormData, attendedBy: val })}
                                                            placeholder="Select..."
                                                            className="expandable-select w-full"
                                                            searchable={false}
                                                        />
                                                    ) : (
                                                        <span className="font-normal text-slate-700 text-xs">{log.attendedBy || '-'}</span>
                                                    )}
                                                </td>
                                            )}
                                            {currentActivityName.toLowerCase().includes('seminar') && (
                                                <td className="px-4 py-4">
                                                    {editingId === log.id ? (
                                                        <CustomSelect
                                                            options={[
                                                                { value: 'Presented', label: 'Presented' },
                                                                { value: 'Attended', label: 'Attended' }
                                                            ]}
                                                            value={editFormData.presentedAttended}
                                                            onChange={val => setEditFormData({ ...editFormData, presentedAttended: val })}
                                                            placeholder="Select..."
                                                            className="w-full"
                                                            searchable={false}
                                                        />
                                                    ) : (
                                                        <span className={`font-normal text-xs ${log.presented_attended === 'Presented' ? 'text-indigo-600' : 'text-blue-600'}`}>
                                                            {log.presented_attended}
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {currentActivityName.toLowerCase().includes('bcbr') && (
                                                <td className="px-4 py-4">
                                                    {editingId === log.id ? (
                                                        <div className="relative group">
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
                                                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-dashed cursor-pointer transition-all ${editFormData.certificate ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-400 hover:bg-blue-50'}`}
                                                            >
                                                                <Plus size={14} />
                                                                <span className="text-[11px] font-normal truncate max-w-[100px]">
                                                                    {editFormData.certificate ? editFormData.certificate.name : 'Change...'}
                                                                </span>
                                                            </label>
                                                        </div>
                                                    ) : log.certificate_path ? (
                                                        <div className="flex items-center gap-2">
                                                            {(log.certificate_path.toLowerCase().endsWith('.jpg') ||
                                                                log.certificate_path.toLowerCase().endsWith('.jpeg') ||
                                                                log.certificate_path.toLowerCase().endsWith('.png')) ? (
                                                                <img
                                                                    src={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`}
                                                                    alt="Certificate"
                                                                    className="table-img-preview"
                                                                    onClick={() => window.open(`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`, '_blank')}
                                                                />
                                                            ) : (
                                                                <FileText size={20} className="text-blue-500" />
                                                            )}
                                                            <a
                                                                href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-blue-600 hover:underline font-normal text-[10px] flex items-center gap-1"
                                                            >
                                                                <Eye size={12} /> View
                                                            </a>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 text-[10px]">No Cert</span>
                                                    )}
                                                </td>
                                            )}
                                            {currentActivityName.toLowerCase().includes('workshop') && (
                                                <>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <CustomSelect
                                                                    options={[
                                                                        { value: 'BLS / ACLS (Basic Life Support, Advanced Cardiac Life Support)', label: 'BLS / ACLS' },
                                                                        { value: 'Ethics and Good Clinical and Lab practice', label: 'Ethics and Good Clinical practice' },
                                                                        { value: 'Others (Specify)', label: 'Others (Specify)' }
                                                                    ]}
                                                                    value={editFormData.workshopType}
                                                                    onChange={val => setEditFormData({ ...editFormData, workshopType: val })}
                                                                    placeholder="Select type..."
                                                                    className="expandable-select w-full shadow-sm"
                                                                    searchable={false}
                                                                />
                                                                {editFormData.workshopType === 'Others (Specify)' && (
                                                                    <input
                                                                        placeholder="Specify workshop type..."
                                                                        value={editFormData.otherWorkshopType}
                                                                        onChange={(e) => setEditFormData({ ...editFormData, otherWorkshopType: e.target.value })}
                                                                        className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm transition-all"
                                                                    />
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="font-normal text-slate-700 text-xs">{log.workshopType || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 table-cell-wrap">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <span className="font-normal text-blue-900 text-sm leading-relaxed break-words">{log.topic || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <div className="relative group">
                                                                <input
                                                                    type="file"
                                                                    id={`edit-cert-w-${log.id}`}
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
                                                                    htmlFor={`edit-cert-w-${log.id}`}
                                                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 border-dashed cursor-pointer transition-all ${editFormData.certificate ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-400 hover:bg-blue-50'}`}
                                                                >
                                                                    <Plus size={14} />
                                                                    <span className="text-[11px] font-normal truncate max-w-[100px]">
                                                                        {editFormData.certificate ? editFormData.certificate.name : 'Change...'}
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        ) : log.certificate_path ? (
                                                            <div className="flex items-center gap-2">
                                                                {(log.certificate_path.toLowerCase().endsWith('.jpg') ||
                                                                    log.certificate_path.toLowerCase().endsWith('.jpeg') ||
                                                                    log.certificate_path.toLowerCase().endsWith('.png')) ? (
                                                                    <img
                                                                        src={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`}
                                                                        alt="Certificate"
                                                                        className="table-img-preview"
                                                                        onClick={() => window.open(`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`, '_blank')}
                                                                    />
                                                                ) : (
                                                                    <FileText size={20} className="text-blue-500" />
                                                                )}
                                                                <a
                                                                    href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${log.certificate_path}`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-blue-600 hover:underline font-normal text-[10px] flex items-center gap-1"
                                                                >
                                                                    <Eye size={12} /> View
                                                                </a>
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400 text-[10px]">No Cert</span>
                                                        )}
                                                    </td>
                                                </>
                                            )}
                                            {currentActivityName.toLowerCase().includes('meeting') && (
                                                <>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <CustomSelect
                                                                    options={[
                                                                        { value: 'Mortality Meeting', label: 'Mortality Meeting' },
                                                                        { value: 'Interdepartmental Meeting', label: 'Interdepartmental Meeting' },
                                                                        { value: 'Counseling Meeting', label: 'Counseling Meeting' },
                                                                        { value: 'Others', label: 'Others' }
                                                                    ]}
                                                                    value={editFormData.meetingType}
                                                                    onChange={val => setEditFormData({ ...editFormData, meetingType: val })}
                                                                    placeholder="Select Meeting Type..."
                                                                    className="expandable-select w-full shadow-sm"
                                                                    searchable={false}
                                                                />
                                                                {editFormData.meetingType === 'Others' && (
                                                                    <input
                                                                        placeholder="Specify meeting type..."
                                                                        value={editFormData.otherMeetingType}
                                                                        onChange={(e) => setEditFormData({ ...editFormData, otherMeetingType: e.target.value })}
                                                                        className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm transition-all"
                                                                    />
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="font-normal text-slate-700 text-xs">{log.meetingType || (log as any).meeting_type || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 table-cell-wrap">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <span className="font-normal text-slate-700 text-xs break-words">{log.topic || '-'}</span>
                                                        )}
                                                    </td>
                                                </>
                                            )}
                                            {currentActivityName.toLowerCase().includes('case presentation') && (
                                                <>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <input
                                                                placeholder="Diagnosis Title..."
                                                                value={editFormData.diagnosis}
                                                                onChange={(e) => setEditFormData({ ...editFormData, diagnosis: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <span className="font-normal text-blue-900 text-sm leading-relaxed break-words">{log.topic || '-'}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={[
                                                                    { value: 'Presented', label: 'Presented' },
                                                                    { value: 'Attended', label: 'Attended' }
                                                                ]}
                                                                value={editFormData.presentedAttended}
                                                                onChange={val => setEditFormData({ ...editFormData, presentedAttended: val })}
                                                                placeholder="Select..."
                                                                className="expandable-select w-full shadow-sm"
                                                                searchable={false}
                                                            />
                                                        ) : (
                                                            <span className={`font-normal text-xs ${log.presented_attended === 'Presented' ? 'text-indigo-600' : 'text-blue-600'}`}>
                                                                {log.presented_attended}
                                                            </span>
                                                        )}
                                                    </td>
                                                </>
                                            )}
                                            {currentActivityName.toLowerCase().includes('journal club') && (
                                                <td className="px-4 py-4">
                                                    {editingId === log.id ? (
                                                        <CustomSelect
                                                            options={[
                                                                { value: 'Presented', label: 'Presented' },
                                                                { value: 'Attended', label: 'Attended' }
                                                            ]}
                                                            value={editFormData.presentedAttended}
                                                            onChange={val => setEditFormData({ ...editFormData, presentedAttended: val })}
                                                            placeholder="Select..."
                                                            className="w-full"
                                                            searchable={false}
                                                        />
                                                    ) : (
                                                        <span className={`font-normal text-xs ${log.presented_attended === 'Presented' ? 'text-indigo-600' : 'text-blue-600'}`}>
                                                            {log.presented_attended}
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                            {(currentActivityName.toLowerCase().includes('group discussion') || currentActivityName.toLowerCase().includes('seminar') || currentActivityName.toLowerCase().includes('journal club') || currentActivityName.toLowerCase().includes('case presentation') || currentActivityName.toLowerCase().includes('meeting')) && (
                                                <td className="px-4 py-4">
                                                    {editingId === log.id ? (
                                                        <SearchableModeratorSelector
                                                            moderators={moderators}
                                                            value={editFormData.moderatorId}
                                                            onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                            className="expandable-select"
                                                        />
                                                    ) : (
                                                        <span className="font-normal text-slate-700 text-xs">{log.moderatorName || '-'}</span>
                                                    )}
                                                </td>
                                            )}
                                            {(currentActivityName.toLowerCase().includes('group discussion') ||
                                                currentActivityName.toLowerCase().includes('seminar') ||
                                                currentActivityName.toLowerCase().includes('journal club') ||
                                                currentActivityName.toLowerCase().includes('case presentation') ||
                                                currentActivityName.toLowerCase().includes('workshop') ||
                                                currentActivityName.toLowerCase().includes('bcbr') ||
                                                currentActivityName.toLowerCase().includes('teaching activity') ||
                                                currentActivityName.toLowerCase().includes('cme') ||
                                                currentActivityName.toLowerCase().includes('meeting') ||
                                                currentActivityName.toLowerCase().includes('guest')) && (
                                                    <td className="px-4 py-4 table-cell-wrap">
                                                        <span className="text-slate-600 text-xs break-words">{log.feedback || log.facultyRemarks || (log as any).faculty_remarks || '-'}</span>
                                                    </td>
                                                )}
                                            {!currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures') && (
                                                <td className="px-4 py-4 text-center">
                                                    <StatusBadge status={log.status as LogStatus} />
                                                </td>
                                            )}
                                            <td className="px-4 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    {editingId === log.id ? (
                                                        <>
                                                            <Check
                                                                size={18}
                                                                className="text-green-500 hover:text-green-700 cursor-pointer transition-colors"
                                                                onClick={handleUpdate}
                                                            />
                                                            <X
                                                                size={18}
                                                                className="text-rose-500 hover:text-rose-700 cursor-pointer transition-colors"
                                                                onClick={() => setEditingId(null)}
                                                            />
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => startEditing(log)}
                                                                disabled={log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')}
                                                                className={`p-2 rounded-xl transition-all ${(log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')) ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}
                                                                title={(log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')) ? "Approved entries cannot be edited" : "Edit entry"}
                                                            >
                                                                <Pencil size={18} strokeWidth={2.5} />
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setLogToDelete(log.id);
                                                                    setShowDeleteModal(true);
                                                                }}
                                                                disabled={log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')}
                                                                className={`p-2 rounded-xl transition-all ${(log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')) ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-red-700 hover:bg-red-50'}`}
                                                                title={(log.status === LogStatus.APPROVED && !currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures')) ? "Approved entries cannot be deleted" : "Delete entry"}
                                                            >
                                                                <Trash2 size={18} strokeWidth={2.5} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ));
                                })()}

                                {/* Inline Add Row - Fully Connected to Backend */}
                                {editingId === null && (
                                    <tr className="bg-white">
                                        <td className="px-4 py-6 text-center min-w-[80px]">
                                            <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm">NEW</span>
                                        </td>
                                        <td className="px-4 py-6">
                                            <input
                                                type="datetime-local"
                                                value={formData.date}
                                                onChange={(e) => {
                                                    const selectedDate = new Date(e.target.value);
                                                    const now = new Date();
                                                    if (selectedDate > now) {
                                                        // Prevent future date selection
                                                        return;
                                                    }
                                                    setFormData({ ...formData, date: e.target.value });
                                                }}
                                                max={new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).replace(' ', 'T').slice(0, 16)}
                                                className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                            />
                                        </td>
                                        {!currentActivityName.toLowerCase().includes('workshop') && !currentActivityName.toLowerCase().includes('meeting') && (
                                            <td className="px-4 py-6">
                                                <input
                                                    placeholder={
                                                        currentActivityName.toLowerCase().includes('case presentation') ? "Enter Patient ID..." :
                                                            currentActivityName.toLowerCase().includes('guest') ? "Enter lectures / topic..." :
                                                                currentActivityName.toLowerCase().includes('cme') ? "Enter CME topic / discussion details..." :
                                                                    "Enter topic or discussion details..."
                                                    }
                                                    value={currentActivityName.toLowerCase().includes('case presentation') ? formData.patientId : (formData.diagnosis || formData.topic)}
                                                    onChange={(e) => {
                                                        if (currentActivityName.toLowerCase().includes('case presentation')) {
                                                            setFormData({ ...formData, patientId: e.target.value });
                                                        } else {
                                                            setFormData({ ...formData, diagnosis: e.target.value, topic: e.target.value });
                                                        }
                                                    }}
                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                />
                                            </td>
                                        )}
                                        {currentActivityName.toLowerCase().includes('bcbr') && (
                                            <td className="px-4 py-6">
                                                <div className="relative group">
                                                    <input
                                                        type="file"
                                                        id="cert-upload"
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
                                                                setFormData({ ...formData, certificate: file });
                                                            } else {
                                                                setFormData({ ...formData, certificate: null });
                                                            }
                                                        }}
                                                    />
                                                    <label
                                                        htmlFor="cert-upload"
                                                        className={`flex items-center gap-2 px-4 py-1.5 rounded-md border-2 border-dashed cursor-pointer transition-all ${formData.certificate ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-400 hover:bg-blue-50'}`}
                                                    >
                                                        <Plus size={16} />
                                                        <span className="text-xs font-normal truncate max-w-[150px]">
                                                            {formData.certificate ? (formData.certificate as any).name : 'Upload cert...'}
                                                        </span>
                                                    </label>
                                                </div>
                                            </td>
                                        )}
                                        {currentActivityName.toLowerCase().includes('workshop') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <div className="flex flex-col gap-2">
                                                        <CustomSelect
                                                            options={[
                                                                { value: 'BLS / ACLS (Basic Life Support, Advanced Cardiac Life Support)', label: 'BLS / ACLS' },
                                                                { value: 'Ethics and Good Clinical and Lab practice', label: 'Ethics and Good Clinical practice' },
                                                                { value: 'Others (Specify)', label: 'Others (Specify)' }
                                                            ]}
                                                            value={formData.workshopType}
                                                            onChange={val => setFormData({ ...formData, workshopType: val })}
                                                            placeholder="Select type..."
                                                            className="expandable-select"
                                                            searchable={false}
                                                        />
                                                        {formData.workshopType === 'Others (Specify)' && (
                                                            <input
                                                                placeholder="Specify workshop type..."
                                                                value={formData.otherWorkshopType}
                                                                onChange={(e) => setFormData({ ...formData, otherWorkshopType: e.target.value })}
                                                                className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all animate-in slide-in-from-top-1"
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-6">
                                                    <input
                                                        placeholder="Workshop details..."
                                                        value={formData.topic}
                                                        onChange={(e) => setFormData({ ...formData, topic: e.target.value, diagnosis: e.target.value })}
                                                        className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
                                                    <div className="relative group">
                                                        <input
                                                            type="file"
                                                            id="w-cert-upload"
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
                                                                    setFormData({ ...formData, certificate: file });
                                                                } else {
                                                                    setFormData({ ...formData, certificate: null });
                                                                }
                                                            }}
                                                        />
                                                        <label
                                                            htmlFor="w-cert-upload"
                                                            className={`flex items-center gap-2 px-4 py-1.5 rounded-md border-2 border-dashed cursor-pointer transition-all ${formData.certificate ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-400 hover:bg-blue-50'}`}
                                                        >
                                                            <Plus size={16} />
                                                            <span className="text-xs font-normal truncate max-w-[150px]">
                                                                {formData.certificate ? (formData.certificate as any).name : 'Upload cert...'}
                                                            </span>
                                                        </label>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        {currentActivityName.toLowerCase().includes('guest') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <input
                                                        placeholder="Guest Name..."
                                                        value={formData.guestName}
                                                        onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                                                        className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
                                                    <input
                                                        placeholder="Guest Details..."
                                                        value={formData.guestDetails}
                                                        onChange={(e) => setFormData({ ...formData, guestDetails: e.target.value })}
                                                        className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                            </>
                                        )}
                                        {currentActivityName.toLowerCase().includes('teaching activity') && (
                                            <td className="px-4 py-6">
                                                <div className="flex flex-col gap-2">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'Nurses', label: 'Nurses' },
                                                            { value: 'Paramedical', label: 'Paramedical' },
                                                            { value: 'UG', label: 'UG' },
                                                            { value: 'PG student', label: 'PG student' },
                                                            { value: 'parents / Relatives', label: 'parents / Relatives' },
                                                            { value: 'Others', label: 'Others' }
                                                        ]}
                                                        value={formData.attendedBy}
                                                        onChange={val => setFormData({ ...formData, attendedBy: val })}
                                                        placeholder="Select..."
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                    {formData.attendedBy === 'Others' && (
                                                        <input
                                                            placeholder="Specify other..."
                                                            value={formData.otherAttendedBy}
                                                            onChange={(e) => setFormData({ ...formData, otherAttendedBy: e.target.value })}
                                                            className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all animate-in slide-in-from-top-1"
                                                        />
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                        {currentActivityName.toLowerCase().includes('case presentation') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <input
                                                        placeholder="Diagnosis Title..."
                                                        value={formData.diagnosis || formData.topic}
                                                        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value, topic: e.target.value })}
                                                        className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'Presented', label: 'Presented' },
                                                            { value: 'Attended', label: 'Attended' }
                                                        ]}
                                                        value={formData.presentedAttended}
                                                        onChange={val => setFormData({ ...formData, presentedAttended: val })}
                                                        placeholder="Select..."
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        {currentActivityName.toLowerCase().includes('journal club') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'Presented', label: 'Presented' },
                                                            { value: 'Attended', label: 'Attended' }
                                                        ]}
                                                        value={formData.presentedAttended}
                                                        onChange={val => setFormData({ ...formData, presentedAttended: val })}
                                                        placeholder="Select..."
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        {currentActivityName.toLowerCase().includes('seminar') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'Presented', label: 'Presented' },
                                                            { value: 'Attended', label: 'Attended' }
                                                        ]}
                                                        value={formData.presentedAttended}
                                                        onChange={val => setFormData({ ...formData, presentedAttended: val })}
                                                        placeholder="Select..."
                                                        className="expandable-select"
                                                        searchable={false}
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        {currentActivityName.toLowerCase().includes('group discussion') && (
                                            <td className="px-4 py-6">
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
                                                                placeholder="Moderator Name..."
                                                                value={formData.otherModeratorName}
                                                                onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                            />
                                                            <input
                                                                placeholder="Moderator Email..."
                                                                value={formData.otherModeratorEmail}
                                                                onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                        {currentActivityName.toLowerCase().includes('meeting') && (
                                            <>
                                                <td className="px-4 py-6">
                                                    <div className="flex flex-col gap-2">
                                                        <CustomSelect
                                                            options={[
                                                                { value: 'Mortality Meeting', label: 'Mortality Meeting' },
                                                                { value: 'Interdepartmental Meeting', label: 'Interdepartmental Meeting' },
                                                                { value: 'Counseling Meeting', label: 'Counseling Meeting' },
                                                                { value: 'Others', label: 'Others' }
                                                            ]}
                                                            value={formData.meetingType}
                                                            onChange={val => setFormData({ ...formData, meetingType: val })}
                                                            placeholder="Select Meeting Type..."
                                                            className="expandable-select"
                                                            searchable={false}
                                                        />
                                                        {formData.meetingType === 'Others' && (
                                                            <input
                                                                placeholder="Specify meeting type..."
                                                                value={formData.otherMeetingType}
                                                                onChange={(e) => setFormData({ ...formData, otherMeetingType: e.target.value })}
                                                                className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all animate-in slide-in-from-top-1"
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-6">
                                                    <input
                                                        placeholder="Meeting details..."
                                                        value={formData.topic}
                                                        onChange={(e) => setFormData({ ...formData, topic: e.target.value, diagnosis: e.target.value })}
                                                        className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-4 py-6">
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        {(currentActivityName.toLowerCase().includes('group discussion') ||
                                            currentActivityName.toLowerCase().includes('seminar') ||
                                            currentActivityName.toLowerCase().includes('journal club') ||
                                            currentActivityName.toLowerCase().includes('case presentation') ||
                                            currentActivityName.toLowerCase().includes('workshop') ||
                                            currentActivityName.toLowerCase().includes('bcbr') ||
                                            currentActivityName.toLowerCase().includes('teaching activity') ||
                                            currentActivityName.toLowerCase().includes('cme') ||
                                            currentActivityName.toLowerCase().includes('meeting') ||
                                            currentActivityName.toLowerCase().includes('guest')) && (
                                                <td className="px-4 py-6">
                                                    <span className="text-slate-400 text-xs"> - </span>
                                                </td>
                                            )}
                                        {!currentActivityName.toLowerCase().includes('lectures attended') && !currentActivityName.toLowerCase().includes('theory lectures') && (
                                            <td className="px-4 py-6 text-center min-w-[100px]">
                                                <span className="text-[10px] font-normal text-blue-600 uppercase tracking-wider whitespace-nowrap">NEW ENTRY</span>
                                            </td>
                                        )}
                                        <td className="px-4 py-6 text-center min-w-[120px]">
                                            <button
                                                onClick={handleSubmit}
                                                disabled={isSubmitting}
                                                className="bg-blue-600 text-white px-8 py-2 rounded-md font-normal text-xs flex items-center justify-center mx-auto hover:bg-blue-700 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                            >
                                                {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Add'}
                                            </button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Footer Pagination */}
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
        </div>
    );
};

export default Academic;