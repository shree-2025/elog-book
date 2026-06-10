import React, { useState, useEffect } from 'react';
import { User, LogEntry, LogStatus } from '../../types';
import { LogService } from '../../services/logService';
import { DepartmentService } from '../../services/departmentService';
import { LogbookStructureService, LogSection, LogActivity } from '../../services/logbookStructureService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import {
    Search, Plus, FileText,
    Trash2, Eye, Loader2, Save, X, BookOpen, ChevronRight, Pencil, ChevronLeft,
    Stethoscope, Check, AlertCircle, Upload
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
  z-index: 50;
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1), 0 8px 10px -6px rgba(59, 130, 246, 0.1);
  border-color: #3b82f6 !important;
  background-color: #ffffff !important;
  min-width: 200px;
}

.expandable-input:focus-within {
  transform: scale(1.02);
  z-index: 50;
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1), 0 8px 10px -6px rgba(59, 130, 246, 0.1);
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
  border-color: #3b82f6 !important;
  background-color: #ffffff !important;
  min-width: 250px;
}

.expandable-select {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 10;
}

.expandable-select:focus {
  transform: scale(1.02);
  z-index: 50;
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1), 0 8px 10px -6px rgba(59, 130, 246, 0.1);
  border-color: #3b82f6 !important;
  background-color: #ffffff !important;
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

interface ClinicalExperienceProps {
    user: User;
    sectionId: number;
}

const ClinicalExperience: React.FC<ClinicalExperienceProps> = ({ user, sectionId }) => {
    const todayDateStr = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' });

    // Inject CSS styles
    useEffect(() => {
        const styleId = 'expandable-input-styles-clinical';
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
    const [departments, setDepartments] = useState<any[]>([]);
    const [moderators, setModerators] = useState<any[]>([]);
    const { addNotification } = useNotification();

    const [selectedActivityId, setSelectedActivityId] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;
    const selectedActivity = activities.find(a => a.id === selectedActivityId);
    const [view, setView] = useState<'GRID' | 'DETAIL'>('GRID');

    const [formData, setFormData] = useState({
        date: todayDateStr,
        endDate: todayDateStr,
        startDate: todayDateStr,
        title: '', // Patient Name / Camp Title
        topic: '', // Case Details / Investigations
        caseDescription: '', // Procedure / Field Work Description
        setting: '', // Ward / OPD / Lab
        rotationDepartment: '',
        moderatorId: '',
        hospitalName: '',
        evidence: null as File | null,
        patientName: '',
        ageGender: '',
        procedureInvestigation: '',
        clinicalRole: '',
        feedback: '',
        otherModeratorName: '',
        otherModeratorEmail: '',
        // Health Camp specific fields
        duration: '',
        location: ''
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState({
        title: '',
        topic: '',
        caseDescription: '',
        setting: '',
        date: '',
        startDate: '',
        endDate: '',
        rotationDepartment: '',
        moderatorId: '',
        hospitalName: '',
        evidence: null as File | null,
        patientName: '',
        ageGender: '',
        procedureInvestigation: '',
        clinicalRole: '',
        feedback: '',
        otherModeratorName: '',
        otherModeratorEmail: '',
        // Health Camp specific fields
        duration: '',
        location: ''
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [logToDelete, setLogToDelete] = useState<string | null>(null);

    useEffect(() => {
        // Inject styles
        const styleSheet = document.createElement("style");
        styleSheet.innerText = expandableInputStyles;
        document.head.appendChild(styleSheet);
        return () => {
            document.head.removeChild(styleSheet);
        };
    }, []);

    useEffect(() => {
        if (sectionId) {
            fetchInitialData();
            fetchDepartments();
            fetchModerators();
        }
    }, [sectionId]);



    useEffect(() => {
        if (selectedActivityId) {
            setCurrentPage(1);
            fetchLogs();
        }
    }, [selectedActivityId]);

    const fetchAllLogsForSection = async (loadedActivities?: LogActivity[]) => {
        setLoading(true);
        try {
            // Fetch all logs for the section to get accurate counts
            const allLogsData = await LogService.getLogs(user);
            const sectionLogs = allLogsData.filter(l => l.sectionId === sectionId);
            const currentActivities = loadedActivities || activities;
            // Ensure activityId is set for all logs
            const logsWithActivityId = sectionLogs.map(log => {
                // Find matching activity by name
                const matchingActivity = currentActivities.find(activity => 
                    activity.name === log.activityName || 
                    getActivityDisplayName(activity.name) === log.activityName
                );
                return {
                    ...log,
                    activityId: log.activityId || matchingActivity?.id
                };
            });
            setAllLogs(logsWithActivityId);
        } catch (error) {
            addNotification('Failed to load logs', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchInitialData = async () => {
        try {
            const deptId = user.departmentId || (user as any).department_id;
            const structure = await LogbookStructureService.getStructure(deptId);
            const section = structure.find(s => s.id === sectionId);
            if (section) {
                setActivities(section.activities);
                if (section.activities.length > 0 && !selectedActivityId) {
                    setSelectedActivityId(section.activities[0].id);
                }
                await fetchAllLogsForSection(section.activities);
            }
        } catch (error) {
            addNotification('Failed to load clinical structure', 'error');
        }
    };

    const fetchLogs = async () => {
        setLoading(true);
        try {
            let data: LogEntry[] = [];
            if (isRotationPosting) {
                data = await LogService.getRotationLogs();
            } else if (isDrp) {
                data = await LogService.getDrpLogs();
            } else if (isClinicalActivity) {
                data = await LogService.getClinicalActivityLogs();
            } else if (isLabActivity) {
                data = await LogService.getLabActivityLogs();
            } else if (isFieldWork) {
                data = await LogService.getFieldWorkLogs();
            } else if (isHealthCamp) {
                data = await LogService.getHealthCampLogs();
            } else {
                data = await LogService.getLogs(user);
            }
            // Filter by sectionId and then map activityId if needed
            const filteredLogs = data.filter(l => l.sectionId === sectionId);
            // If activityId is not set but we have selectedActivityId, set it
            const logsWithActivityId = filteredLogs.map(log => ({
                ...log,
                activityId: log.activityId || selectedActivityId
            }));
            setLogs(logsWithActivityId);
        } catch (error) {
            addNotification('Failed to load clinical logs', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchData = async () => {
        await fetchInitialData();
        await fetchLogs();
        await fetchAllLogsForSection();
    };

    const fetchModerators = async () => {
        try {
            const mods = await LogService.getModerators();
            setModerators(mods);
        } catch (error) {
            console.error('Failed to fetch moderators:', error);
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await DepartmentService.getDepartments();
            setDepartments(data);
        } catch (error) {
            console.error('Failed to fetch departments:', error);
        }
    };

    const isRotationPosting = selectedActivity?.name?.toLowerCase().includes('rotation') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('rotation posting');

    const isDrp = selectedActivity?.name?.toLowerCase().includes('drp') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('drp');

    const isClinicalActivity = selectedActivity?.name?.toLowerCase().includes('clinical activity') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('clinical activity');

    const isLabActivity = selectedActivity?.name?.toLowerCase().includes('lab activity') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('lab activity');

    const isFieldWork = selectedActivity?.name?.toLowerCase().includes('field work') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('field work');

    const isHealthCamp = selectedActivity?.name?.toLowerCase().includes('health camp') ||
        getActivityDisplayName(selectedActivity?.name || '').toLowerCase().includes('health camp');

    const handleSubmit = async () => {
        if (isRotationPosting) {
            if (!formData.startDate || !formData.endDate || !formData.rotationDepartment || !formData.moderatorId) {
                addNotification('Please fill in all rotation details and select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isDrp) {
            if (!formData.startDate || !formData.endDate || !formData.hospitalName) {
                addNotification('Please fill in all DRP details', 'warning');
                return;
            }
            if (!formData.evidence) {
                addNotification('Evidence file is required', 'warning');
                return;
            }
        } else if (isClinicalActivity) {
            if (!formData.date || !formData.patientName || !formData.procedureInvestigation || !formData.clinicalRole || !formData.moderatorId) {
                addNotification('Please fill in all fields (Date, Patient Name, Procedure/Investigation, Role, Moderator)', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isLabActivity) {
            if (!formData.date || !formData.topic || !formData.moderatorId) {
                addNotification('Please fill in Date, Topic and select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isFieldWork) {
            if (!formData.date || !formData.topic || !formData.caseDescription || !formData.moderatorId) {
                addNotification('Please fill in Date, Topic, Description and select a Moderator', 'warning');
                return;
            }
            if (formData.moderatorId === 'OTHERS' && (!formData.otherModeratorName || !formData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isHealthCamp) {
            if (!formData.date || !formData.duration || !formData.title || !formData.caseDescription || !formData.location) {
                addNotification('Please fill in all Health Camp details (Date, Duration, Title, Description, Location)', 'warning');
                return;
            }
        } else {
            if (!formData.date || !formData.title || !formData.setting || !formData.topic || !formData.caseDescription) {
                addNotification('Please fill in all fields (Date, Title, Setting, Topic, Procedure Details)', 'warning');
                return;
            }
        }

        // Validate date is not in the future
        if (isRotationPosting || isDrp) {
            if (formData.startDate > todayDateStr) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            if (end < start) {
                addNotification('End date cannot be earlier than start date', 'warning');
                return;
            }
        } else {
            if (formData.date > todayDateStr) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }
        }

        setIsSubmitting(true);
        try {
            let payload: any;
            if (isDrp) {
                payload = new FormData();
                payload.append('startDate', formData.startDate);
                payload.append('endDate', formData.endDate);
                payload.append('hospitalName', formData.hospitalName);
                payload.append('sectionId', sectionId.toString());
                payload.append('activityId', selectedActivityId.toString());
                payload.append('title', 'DRP');
                if (formData.evidence) {
                    payload.append('evidence', formData.evidence);
                }
            } else if (isClinicalActivity) {
                payload = {
                    ...formData,
                    sectionId,
                    activityId: selectedActivityId,
                    status: LogStatus.PENDING_FACULTY,
                    logType: 'LOG',
                    department: user.department,
                    title: 'Clinical Activity'
                };
            } else {
                payload = {
                    ...formData,
                    sectionId,
                    activityId: selectedActivityId,
                    activityName: selectedActivity?.name,
                    status: LogStatus.PENDING_FACULTY,
                    logType: 'LOG',
                    department: user.department,
                    title: isRotationPosting ? 'Rotation Posting' : (isLabActivity ? 'Lab Activity' : (isFieldWork ? 'Field Work' : (isHealthCamp ? (formData.title || formData.topic || 'Health Camp') : formData.title))),
                    // Health Camp backend expects 'description' not 'caseDescription'
                    ...(isHealthCamp ? { description: formData.caseDescription } : {})
                };
            }

            await LogService.createLog(payload, user);
            addNotification('Entry submitted successfully', 'success');
            setFormData({
                date: todayDateStr,
                endDate: todayDateStr,
                startDate: todayDateStr,
                title: '',
                topic: '',
                caseDescription: '',
                setting: '',
                rotationDepartment: '',
                moderatorId: '',
                hospitalName: '',
                evidence: null,
                patientName: '',
                ageGender: '',
                procedureInvestigation: '',
                clinicalRole: '',
                otherModeratorName: '',
                otherModeratorEmail: '',
                duration: '',
                location: ''
            });
            fetchData();
        } catch (error) {
            addNotification('Failed to submit entry', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const startEditing = (log: LogEntry) => {
        setEditingId(log.id);
        setEditFormData({
            title: log.title || '',
            topic: log.topic || '',
            caseDescription: log.caseDescription || '',
            setting: log.setting || '',
            date: log.date ? new Date(log.date).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }) : '',
            startDate: log.startDate ? new Date(log.startDate).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }) : '',
            endDate: log.endDate ? new Date(log.endDate).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }) : '',
            rotationDepartment: log.rotationDepartment || log.rotation_department || '',
            moderatorId: log.moderatorId?.toString() || (log as any).moderator_id?.toString() || '',
            hospitalName: log.hospitalName || log.hospital_name || '',
            evidence: null,
            patientName: log.patientName || log.patient_name || '',
            ageGender: log.ageGender || log.patient_age_gender || '',
            procedureInvestigation: log.procedureInvestigation || log.procedure_investigation || '',
            clinicalRole: log.clinicalRole || log.role || '',
            feedback: log.facultyRemarks || '',
            otherModeratorName: '',
            otherModeratorEmail: '',
            duration: log.duration || '',
            location: log.location || ''
        });
    };

    const handleUpdate = async () => {
        if (!editingId) return;

        if (isRotationPosting) {
            if (!editFormData.startDate || !editFormData.endDate || !editFormData.rotationDepartment || !editFormData.moderatorId) {
                addNotification('Please fill in all rotation details and select a Moderator', 'warning');
                return;
            }
            if (editFormData.moderatorId === 'OTHERS' && (!editFormData.otherModeratorName || !editFormData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isDrp) {
            if (!editFormData.startDate || !editFormData.endDate || !editFormData.hospitalName) {
                addNotification('Please fill in all DRP details', 'warning');
                return;
            }
        } else if (isClinicalActivity) {
            if (!editFormData.date || !editFormData.patientName || !editFormData.procedureInvestigation || !editFormData.clinicalRole || !editFormData.moderatorId) {
                addNotification('Please fill in all fields (Date, Patient Name, Procedure/Investigation, Role, Moderator)', 'warning');
                return;
            }
            if (editFormData.moderatorId === 'OTHERS' && (!editFormData.otherModeratorName || !editFormData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isLabActivity) {
            if (!editFormData.date || !editFormData.topic || !editFormData.moderatorId) {
                addNotification('Please fill in Date, Topic and select a Moderator', 'warning');
                return;
            }
            if (editFormData.moderatorId === 'OTHERS' && (!editFormData.otherModeratorName || !editFormData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isFieldWork) {
            if (!editFormData.date || !editFormData.topic || !editFormData.caseDescription || !editFormData.moderatorId) {
                addNotification('Please fill in Date, Topic, Description and select a Moderator', 'warning');
                return;
            }
            if (editFormData.moderatorId === 'OTHERS' && (!editFormData.otherModeratorName || !editFormData.otherModeratorEmail)) {
                addNotification('Please enter Moderator Name and Email', 'warning');
                return;
            }
        } else if (isHealthCamp) {
            if (!editFormData.date || !editFormData.duration || !editFormData.title || !editFormData.caseDescription || !editFormData.location) {
                addNotification('Please fill in all Health Camp details (Date, Duration, Title, Description, Location)', 'warning');
                return;
            }
        } else {
            if (!editFormData.date || !editFormData.title || !editFormData.setting || !editFormData.topic || !editFormData.caseDescription) {
                addNotification('Please fill in all fields (Date, Title, Setting, Topic, Procedure Details)', 'warning');
                return;
            }
        }

        // Validate date is not in the future
        if (isRotationPosting || isDrp) {
            if (editFormData.startDate > todayDateStr) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }
            const start = new Date(editFormData.startDate);
            const end = new Date(editFormData.endDate);
            if (end < start) {
                addNotification('End date cannot be earlier than start date', 'warning');
                return;
            }
        } else {
            if (editFormData.date > todayDateStr) {
                addNotification('Date cannot be in the future', 'warning');
                return;
            }
        }

        try {
            let payload: any;
            if (isDrp) {
                payload = new FormData();
                payload.append('startDate', editFormData.startDate);
                payload.append('endDate', editFormData.endDate);
                payload.append('hospitalName', editFormData.hospitalName);
                if (editFormData.evidence) {
                    payload.append('evidence', editFormData.evidence);
                }
            } else {
                payload = {
                    ...editFormData,
                    activityName: selectedActivity?.name,
                    title: isRotationPosting ? 'Rotation Posting' : (isLabActivity ? 'Lab Activity' : (isFieldWork ? 'Field Work' : (isHealthCamp ? (editFormData.title || editFormData.topic || 'Health Camp') : editFormData.title))),
                    // Health Camp backend expects 'description' not 'caseDescription'
                    ...(isHealthCamp ? { description: editFormData.caseDescription } : {})
                };
            }
            await LogService.updateLog(editingId, payload);
            addNotification('Entry updated successfully', 'success');
            setEditingId(null);
            fetchData();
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
            fetchData();
        } catch (error) {
            addNotification('Failed to delete entry', 'error');
        }
    };

    const getEntryCount = (activityId: number) => {
        return allLogs.filter(l => Number(l.activityId) === Number(activityId)).length;
    };

    const currentActivity = activities.find(a => a.id === selectedActivityId);

    if (view === 'GRID') {
        return (
            <div className="max-w-7xl mx-auto pb-20 p-6 md:p-10 animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <h1 className="text-2xl font-normal text-slate-800 tracking-tight">Clinical & Practical Experience</h1>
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
        <>
            <div className="max-w-7xl mx-auto pb-20 p-4 md:p-6 animate-fade-in">
                {/* Breadcrumb / Header Area */}
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-[28px] font-normal text-slate-800 tracking-tight">
                        {getActivityDisplayName(currentActivity?.name || '')}
                    </h1>

                    <div className="flex items-center gap-3 text-xs font-normal">
                        <button
                            onClick={() => setView('GRID')}
                            className="text-slate-500 hover:text-slate-700 transition-colors"
                        >
                            Clinical Experience
                        </button>
                        <span className="text-slate-300">/</span>
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">
                            {getActivityDisplayName(currentActivity?.name || '')}
                        </span>
                    </div>
                </div>

                {/* Main Content Card */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <Loader2 size={40} className="text-blue-500 animate-spin mb-4" />
                            <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading entries...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F8FAFC] text-xs font-normal uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                        <th className="px-4 py-4 text-center w-16">SR.NO.</th>
                                        <th className="px-4 py-4 w-44 text-center">{isRotationPosting || isDrp ? 'Start Date' : 'Date'}</th>

                                        {isRotationPosting ? (
                                            <>
                                                <th className="px-4 py-4 w-40 text-center">End Date</th>
                                                <th className="px-6 py-4">Department</th>
                                                <th className="px-6 py-4">Moderator</th>
                                            </>
                                        ) : isDrp ? (
                                            <>
                                                <th className="px-4 py-4 w-40 text-center">End Date</th>
                                                <th className="px-6 py-4">Hospital Name</th>
                                                <th className="px-6 py-4">Evidence</th>
                                            </>
                                        ) : isClinicalActivity ? (
                                            <>
                                                <th className="px-6 py-4">Patient Details</th>
                                                <th className="px-6 py-4">Procedure</th>
                                                <th className="px-6 py-4 w-24 text-center">Role</th>
                                                <th className="px-6 py-4">Moderator</th>
                                            </>
                                        ) : isLabActivity ? (
                                            <>
                                                <th className="px-6 py-4">Topic</th>
                                                <th className="px-6 py-4">Moderator</th>
                                            </>
                                        ) : isFieldWork ? (
                                            <>
                                                <th className="px-6 py-4">Topic</th>
                                                <th className="px-6 py-4">Description</th>
                                                <th className="px-6 py-4">Moderator</th>
                                            </>
                                        ) : isHealthCamp ? (
                                            <>
                                                <th className="px-6 py-4">Duration</th>
                                                <th className="px-6 py-4">Title</th>
                                                <th className="px-6 py-4">Description</th>
                                                <th className="px-6 py-4">Location</th>
                                            </>
                                        ) : (
                                            <>
                                                <th className="px-6 py-4">Title / Setting</th>
                                                <th className="px-6 py-4">Topic / Description</th>
                                            </>
                                        )}

                                        <th className="px-6 py-4">Feedback</th>
                                        <th className="px-4 py-4 w-32 text-center">STATUS</th>
                                        <th className="px-4 py-4 w-28 text-center">ACTION</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(() => {
                                        const filteredLogs = logs.filter(l => Number(l.activityId) === Number(selectedActivityId));
                                        const indexOfLastEntry = currentPage * entriesPerPage;
                                        const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
                                        const currentLogs = filteredLogs.slice(indexOfFirstEntry, indexOfLastEntry);

                                        return currentLogs.map((log, idx) => (
                                            <tr key={log.id} className="hover:bg-slate-50/50 transition-all">
                                                <td className="px-4 py-4 text-center font-normal text-slate-700 text-xs">{indexOfFirstEntry + idx + 1}</td>
                                            <td className="px-4 py-4 text-center font-normal text-slate-900 text-[13px] expandable-cell">
                                                {editingId === log.id ? (
                                                    <input
                                                        type="date"
                                                        value={isRotationPosting || isDrp ? editFormData.startDate : editFormData.date}
                                                        onChange={(e) => setEditFormData({ ...editFormData, [isRotationPosting || isDrp ? 'startDate' : 'date']: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm"
                                                    />
                                                ) : (
                                                    new Date((isRotationPosting || isDrp) ? log.startDate : log.date).toLocaleDateString('en-GB')
                                                )}
                                            </td>

                                            {isRotationPosting ? (
                                                <>
                                                    <td className="px-6 py-5 text-center font-normal text-slate-900 text-[13px] expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                type="date"
                                                                value={editFormData.endDate}
                                                                onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            new Date(log.endDate).toLocaleDateString('en-GB')
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={departments.map((d) => ({
                                                                    value: d.name,
                                                                    label: d.name
                                                                }))}
                                                                value={editFormData.rotationDepartment}
                                                                onChange={val => setEditFormData({ ...editFormData, rotationDepartment: val })}
                                                                placeholder="Dept..."
                                                                className="w-full shadow-sm rounded-lg"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.rotationDepartment || log.rotation_department}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-[12px] text-slate-500 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <SearchableModeratorSelector
                                                                    moderators={moderators}
                                                                    value={editFormData.moderatorId}
                                                                    onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                                    className="expandable-select"
                                                                />
                                                                {editFormData.moderatorId === 'OTHERS' && (
                                                                    <div className="flex flex-col gap-2 animate-in slide-in-from-top-1">
                                                                        <input
                                                                            placeholder="Moderator Name..."
                                                                            value={editFormData.otherModeratorName}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorName: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                        <input
                                                                            placeholder="Moderator Email..."
                                                                            value={editFormData.otherModeratorEmail}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorEmail: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            log.moderatorName || log.moderator_name || '-'
                                                        )}
                                                    </td>
                                                </>
                                            ) : isDrp ? (
                                                <>
                                                    <td className="px-6 py-5 text-center font-normal text-slate-900 text-[13px] expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                type="date"
                                                                value={editFormData.endDate}
                                                                onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-[11px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            new Date(log.endDate).toLocaleDateString('en-GB')
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.hospitalName}
                                                                onChange={(e) => setEditFormData({ ...editFormData, hospitalName: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.hospitalName || log.hospital_name}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-center">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col items-center gap-2">
                                                                {log.evidenceUrl && !editFormData.evidence && (
                                                                    <div className="text-[10px] text-slate-500 mb-1">
                                                                        Current: <a href={`${LogService.API_URL.replace('/api', '')}${log.evidenceUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">File</a>
                                                                    </div>
                                                                )}
                                                                <input
                                                                    type="file"
                                                                    id={`drp-evidence-edit-${log.id}`}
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
                                                                            setEditFormData({ ...editFormData, evidence: file });
                                                                        } else {
                                                                            setEditFormData({ ...editFormData, evidence: null });
                                                                        }
                                                                    }}
                                                                />
                                                                <label
                                                                    htmlFor={`drp-evidence-edit-${log.id}`}
                                                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed cursor-pointer transition-all ${editFormData.evidence ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300'}`}
                                                                >
                                                                    <Upload size={12} />
                                                                    <span className="text-[10px] font-normal truncate max-w-[100px]">
                                                                        {editFormData.evidence ? editFormData.evidence.name : (log.evidenceUrl ? 'Change File' : 'Upload File')}
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        ) : (
                                                            log.evidenceUrl ? (
                                                                <div className="flex flex-col items-center gap-1">
                                                                    {(log.evidenceUrl.toLowerCase().endsWith('.jpg') || 
                                                                      log.evidenceUrl.toLowerCase().endsWith('.jpeg') || 
                                                                      log.evidenceUrl.toLowerCase().endsWith('.png')) ? (
                                                                        <img 
                                                                            src={`${LogService.API_URL.replace('/api', '')}${log.evidenceUrl}`} 
                                                                            alt="Evidence" 
                                                                            className="table-img-preview mx-auto"
                                                                            onClick={() => window.open(`${LogService.API_URL.replace('/api', '')}${log.evidenceUrl}`, '_blank')}
                                                                        />
                                                                    ) : (
                                                                        <FileText size={20} className="text-blue-500 mx-auto" />
                                                                    )}
                                                                    <a href={`${LogService.API_URL.replace('/api', '')}${log.evidenceUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-[10px] font-normal hover:underline">
                                                                        View
                                                                    </a>
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 text-[11px]">No Evidence</span>
                                                            )
                                                        )}
                                                    </td>
                                                </>
                                            ) : isClinicalActivity ? (
                                                <>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.patientName}
                                                                onChange={(e) => setEditFormData({ ...editFormData, patientName: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.patientName || log.patient_name}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.procedureInvestigation}
                                                                onChange={(e) => setEditFormData({ ...editFormData, procedureInvestigation: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-[12px] text-slate-600">
                                                                {log.procedureInvestigation || log.procedure_investigation}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-center expandable-cell">
                                                        {editingId === log.id ? (
                                                            <CustomSelect
                                                                options={[
                                                                    { value: 'Observed', label: 'Observed' },
                                                                    { value: 'Assisted', label: 'Assisted' },
                                                                    { value: 'Performed', label: 'Performed' }
                                                                ]}
                                                                value={editFormData.clinicalRole}
                                                                onChange={val => setEditFormData({ ...editFormData, clinicalRole: val })}
                                                                placeholder="Role..."
                                                                className="w-full shadow-sm"
                                                                searchable={false}
                                                            />
                                                        ) : (
                                                            <span className="text-[12px] font-normal text-blue-600 uppercase">
                                                                {log.clinicalRole || log.role}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-[12px] text-slate-500 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <SearchableModeratorSelector
                                                                    moderators={moderators}
                                                                    value={editFormData.moderatorId}
                                                                    onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                                    className="expandable-select"
                                                                />
                                                                {editFormData.moderatorId === 'OTHERS' && (
                                                                    <div className="flex flex-col gap-2 animate-in slide-in-from-top-1">
                                                                        <input
                                                                            placeholder="Moderator Name..."
                                                                            value={editFormData.otherModeratorName}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorName: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                        <input
                                                                            placeholder="Moderator Email..."
                                                                            value={editFormData.otherModeratorEmail}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorEmail: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            log.moderatorName || log.moderator_name || '-'
                                                        )}
                                                    </td>
                                                </>
                                            ) : isLabActivity ? (
                                                <>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.topic}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-[12px] text-slate-500 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <SearchableModeratorSelector
                                                                    moderators={moderators}
                                                                    value={editFormData.moderatorId}
                                                                    onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                                    className="expandable-select"
                                                                />
                                                                {editFormData.moderatorId === 'OTHERS' && (
                                                                    <div className="flex flex-col gap-2 animate-in slide-in-from-top-1">
                                                                        <input
                                                                            placeholder="Moderator Name..."
                                                                            value={editFormData.otherModeratorName}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorName: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                        <input
                                                                            placeholder="Moderator Email..."
                                                                            value={editFormData.otherModeratorEmail}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorEmail: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            log.moderatorName || log.moderator_name || '-'
                                                        )}
                                                    </td>
                                                </>
                                            ) : isFieldWork ? (
                                                <>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.topic}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 table-cell-wrap expandable-cell">
                                                        {editingId === log.id ? (
                                                            <textarea
                                                                value={editFormData.caseDescription}
                                                                onChange={(e) => setEditFormData({ ...editFormData, caseDescription: e.target.value })}
                                                                className="expandable-textarea w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-[12px] text-slate-500 break-words">
                                                                {log.description || log.case_description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 text-[12px] text-slate-500 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <div className="flex flex-col gap-2">
                                                                <SearchableModeratorSelector
                                                                    moderators={moderators}
                                                                    value={editFormData.moderatorId}
                                                                    onChange={(value) => setEditFormData({ ...editFormData, moderatorId: value })}
                                                                    className="expandable-select"
                                                                />
                                                                {editFormData.moderatorId === 'OTHERS' && (
                                                                    <div className="flex flex-col gap-2 animate-in slide-in-from-top-1">
                                                                        <input
                                                                            placeholder="Moderator Name..."
                                                                            value={editFormData.otherModeratorName}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorName: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                        <input
                                                                            placeholder="Moderator Email..."
                                                                            value={editFormData.otherModeratorEmail}
                                                                            onChange={(e) => setEditFormData({ ...editFormData, otherModeratorEmail: e.target.value })}
                                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            log.moderatorName || log.moderator_name || '-'
                                                        )}
                                                    </td>
                                                </>
                                            ) : isHealthCamp ? (
                                                <>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.duration}
                                                                onChange={(e) => setEditFormData({ ...editFormData, duration: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-slate-600 text-[12px] font-normal">
                                                                {log.duration}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.title}
                                                                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.title}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <textarea
                                                                value={editFormData.caseDescription}
                                                                onChange={(e) => setEditFormData({ ...editFormData, caseDescription: e.target.value })}
                                                                className="expandable-textarea w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-[11px] text-slate-500">
                                                                {log.description}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.location}
                                                                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-slate-600 text-[12px] font-normal">
                                                                {log.location}
                                                            </div>
                                                        )}
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.setting}
                                                                onChange={(e) => setEditFormData({ ...editFormData, setting: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="font-normal text-slate-700 text-[13px]">
                                                                {log.setting}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-4 expandable-cell">
                                                        {editingId === log.id ? (
                                                            <input
                                                                value={editFormData.topic}
                                                                onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                            />
                                                        ) : (
                                                            <div className="text-[12px] text-slate-500">
                                                                {log.topic}
                                                            </div>
                                                        )}
                                                    </td>
                                                </>
                                            )}

                                            <td className="px-4 py-4 table-cell-wrap">
                                                <span className="text-slate-600 text-xs break-words">
                                                    {log.feedback || log.facultyRemarks || (log as any).faculty_remarks || '-'}
                                                </span>
                                            </td>

                                            {(isHealthCamp || isDrp || isRotationPosting) && (
                                                <td className="px-4 py-4 text-center">
                                                    <StatusBadge status={(log.status?.toUpperCase() as LogStatus) || LogStatus.PENDING_FACULTY} />
                                                </td>
                                            )}

                                            {/* Status column for activities not handled above */}
                                            {!isHealthCamp && !isDrp && !isRotationPosting && (
                                                <td className="px-4 py-4 text-center">
                                                    <StatusBadge status={(log.status?.toUpperCase() as LogStatus) || LogStatus.PENDING_FACULTY} />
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
                                                                disabled={log.status === 'APPROVED'}
                                                                className={`p-2 rounded-xl transition-all ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}
                                                                title={log.status === 'APPROVED' ? "Approved entries cannot be edited" : "Edit entry"}
                                                            >
                                                                <Pencil size={18} strokeWidth={2.5} />
                                                            </button>
                                                            <button 
                                                                onClick={() => {
                                                                    setLogToDelete(log.id);
                                                                    setShowDeleteModal(true);
                                                                }}
                                                                disabled={log.status === 'APPROVED'}
                                                                className={`p-2 rounded-xl transition-all ${log.status === 'APPROVED' ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-red-700 hover:bg-red-50'}`}
                                                                title={log.status === 'APPROVED' ? "Approved entries cannot be deleted" : "Delete entry"}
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

                                    {/* Inline Add Row */}
                                    <tr className="bg-blue-50/5 border-t border-blue-100/50">
                                        <td className="px-6 py-8 text-center min-w-[100px]">
                                            <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm">NEW ENTRY</span>
                                        </td>
                                        {isRotationPosting ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.startDate}
                                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.endDate}
                                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <CustomSelect
                                                        options={departments.map(dept => ({
                                                            value: dept.name,
                                                            label: dept.name
                                                        }))}
                                                        value={formData.rotationDepartment}
                                                        onChange={val => setFormData({ ...formData, rotationDepartment: val })}
                                                        placeholder="Select Dept..."
                                                        className="expandable-select"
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        ) : isDrp ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.startDate}
                                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.endDate}
                                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Hospital/Clinic Name..."
                                                        value={formData.hospitalName}
                                                        onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        type="file"
                                                        id="drp-evidence-upload"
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
                                                                setFormData({ ...formData, evidence: file });
                                                            } else {
                                                                setFormData({ ...formData, evidence: null });
                                                            }
                                                        }}
                                                    />
                                                    <label
                                                        htmlFor="drp-evidence-upload"
                                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed cursor-pointer transition-all ${formData.evidence ? 'border-blue-400 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300'}`}
                                                    >
                                                        <Upload size={14} />
                                                        <span className="text-[11px] font-normal truncate max-w-[120px]">
                                                            {formData.evidence ? formData.evidence.name : 'Upload File'}
                                                        </span>
                                                    </label>
                                                </td>
                                            </>
                                        ) : isLabActivity ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.date}
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Topic..."
                                                        value={formData.topic}
                                                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>
                                        ) : isClinicalActivity ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.date}
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Patient Name..."
                                                        value={formData.patientName}
                                                        onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Procedure/Investigation..."
                                                        value={formData.procedureInvestigation}
                                                        onChange={(e) => setFormData({ ...formData, procedureInvestigation: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <CustomSelect
                                                        options={[
                                                            { value: 'Observed', label: 'Observed' },
                                                            { value: 'Assisted', label: 'Assisted' },
                                                            { value: 'Performed', label: 'Performed' }
                                                        ]}
                                                        value={formData.clinicalRole}
                                                        onChange={val => setFormData({ ...formData, clinicalRole: val })}
                                                        placeholder="Role..."
                                                        className="expandable-select text-blue-700 font-normal"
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>

                                        ) : isFieldWork ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.date}
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Field Work Topic..."
                                                        value={formData.topic}
                                                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <textarea
                                                        placeholder="Description..."
                                                        value={formData.caseDescription}
                                                        onChange={(e) => setFormData({ ...formData, caseDescription: e.target.value })}
                                                        rows={1}
                                                        className="expandable-textarea w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all resize-none"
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
                                                                    placeholder="Moderator Name..."
                                                                    value={formData.otherModeratorName}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorName: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                                <input
                                                                    placeholder="Moderator Email..."
                                                                    value={formData.otherModeratorEmail}
                                                                    onChange={(e) => setFormData({ ...formData, otherModeratorEmail: e.target.value })}
                                                                    className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-2 text-xs text-slate-600 outline-none focus:border-blue-400"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                            </>

                                        ) : isHealthCamp ? (
                                            <>
                                                <td className="px-6 py-8 text-center">
                                                    <input
                                                        type="date"
                                                        value={formData.date}
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        max={todayDateStr}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Duration..."
                                                        value={formData.duration}
                                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Title of Health Camp..."
                                                        value={formData.title}
                                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <textarea
                                                        placeholder="Description..."
                                                        value={formData.caseDescription}
                                                        onChange={(e) => setFormData({ ...formData, caseDescription: e.target.value })}
                                                        rows={2}
                                                        className="expandable-textarea w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 resize-none transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <input
                                                        placeholder="Location..."
                                                        value={formData.location}
                                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400"
                                                    />
                                                </td>
                                            </>

                                        ) : (
                                            <>
                                                <td className="px-6 py-8">
                                                    <input
                                                        type="date"
                                                        value={formData.date}
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                        className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                    />
                                                </td>
                                                <td className="px-6 py-8">
                                                    <div className="flex flex-col gap-3">
                                                        <input
                                                            placeholder="Patient Name / Camp..."
                                                            value={formData.title}
                                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                        />
                                                        <input
                                                            placeholder="Ward / OPD / Setting..."
                                                            value={formData.setting}
                                                            onChange={(e) => setFormData({ ...formData, setting: e.target.value })}
                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-[11px] text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-8">
                                                    <div className="flex flex-col gap-3">
                                                        <input
                                                            placeholder="Diagnosis / Investigation..."
                                                            value={formData.topic}
                                                            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                                            className="expandable-input w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-xs text-blue-700 font-normal outline-none focus:border-blue-400 transition-all"
                                                        />
                                                        <textarea
                                                            placeholder="Procedure details..."
                                                            value={formData.caseDescription}
                                                            onChange={(e) => setFormData({ ...formData, caseDescription: e.target.value })}
                                                            rows={1}
                                                            className="expandable-textarea w-full bg-white border border-blue-200 shadow-sm rounded-md px-4 py-1.5 text-[11px] text-slate-600 font-normal outline-none focus:border-blue-400 transition-all resize-none"
                                                        />
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                        <td className="px-6 py-8">
                                            <span className="text-slate-400 text-xs">-</span>
                                        </td>
                                        <td className="px-6 py-8 text-center">
                                            <span className="text-[10px] font-normal text-blue-600 uppercase tracking-widest whitespace-nowrap">NEW ENTRY</span>
                                        </td>
                                        <td className="px-6 py-8 text-center min-w-[120px]">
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
            </div>

            <Modal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                title="Delete Entry"
            >
                <div className="p-6">
                    <div className="flex items-center gap-4 mb-6 bg-rose-50 p-4 rounded-2xl border border-rose-100">
                        <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 shrink-0">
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
                            className="px-6 py-2.5 rounded-xl font-normal text-[13px] text-slate-500 hover:bg-slate-50 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            className="px-6 py-2.5 bg-rose-600 text-white rounded-xl font-normal text-[13px] hover:bg-rose-700 transition-all shadow-md shadow-rose-200"
                        >
                            Delete Permanently
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default ClinicalExperience;
