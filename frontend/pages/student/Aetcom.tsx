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
import { TablePagination } from '../../components/common/TablePagination';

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

interface AetcomProps {
    user: User;
    sectionId: number;
}

const Aetcom: React.FC<AetcomProps> = ({ user, sectionId }) => {
    const [activities, setActivities] = useState<LogActivity[]>([]);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { addNotification } = useNotification();
    
    const [selectedActivityId, setSelectedActivityId] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;
    const [view, setView] = useState<'GRID' | 'DETAIL'>('GRID');

    const [moderators, setModerators] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        topic: '',
        moderatorId: '',
        status: LogStatus.PENDING_FACULTY
    });

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState({
        topic: '',
        moderatorId: '',
        date: ''
    });

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [logToDelete, setLogToDelete] = useState<string | null>(null);

    useEffect(() => {
        const styleId = 'expandable-input-styles-aetcom';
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

            const allLogs = await LogService.getLogs(user);
            const aetcomLogs = allLogs.filter(l => l.sectionId === sectionId);
            setLogs(aetcomLogs);

            const mods = await LogService.getModerators();
            setModerators(mods);
        } catch (error) {
            addNotification('Failed to load AETCOM data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleAddEntry = async () => {
        if (!formData.topic || !formData.date || !formData.moderatorId) {
            addNotification('Please fill all required fields', 'warning');
            return;
        }

        setIsSubmitting(true);
        try {
            await LogService.createLog({
                ...formData,
                title: currentActivityName,
                sectionId,
                activityId: selectedActivityId,
                logType: 'LOG',
                department: user.department
            }, user);
            addNotification('AETCOM entry added successfully', 'success');
            setFormData({
                date: new Date().toISOString().split('T')[0],
                topic: '',
                moderatorId: '',
                status: LogStatus.PENDING_FACULTY
            });
            fetchData();
        } catch (error) {
            addNotification('Failed to add entry', 'error');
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
        setEditingId(log.id);
        setEditFormData({
            topic: log.topic || '',
            moderatorId: log.moderatorId || log.moderator_id || '',
            date: log.date ? new Date(log.date).toISOString().split('T')[0] : ''
        });
    };

    const handleUpdate = async () => {
        if (!editingId) return;

        if (!editFormData.topic || !editFormData.date || !editFormData.moderatorId) {
            addNotification('Please fill in all required fields (Topic, Date, Moderator)', 'warning');
            return;
        }

        try {
            await LogService.updateLog(editingId, editFormData);
            addNotification('Entry updated', 'success');
            setEditingId(null);
            fetchData();
        } catch {
            addNotification('Failed to update entry', 'error');
        }
    };

    if (view === 'GRID') {
        return (
            <div className="max-w-7xl mx-auto pb-20 p-6 md:p-10 animate-fade-in">
                <div className="flex items-center justify-between mb-12">
                    <h1 className="text-2xl font-normal text-slate-800 tracking-tight">AETCOM</h1>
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
                                entryCount={logs.filter(l => Number(l.activityId) === Number(activity.id)).length}
                                onClick={() => {
                                    setSelectedActivityId(activity.id);
                                    setView('DETAIL');
                                    setCurrentPage(1);
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }

    const currentActivityName = activities.find(a => a.id === selectedActivityId)?.name || 'AETCOM Activity';
    const filteredLogs = logs.filter(l => Number(l.activityId) === Number(selectedActivityId));
    const indexOfLastEntry = currentPage * entriesPerPage;
    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
    const currentLogs = filteredLogs.slice(indexOfFirstEntry, indexOfLastEntry);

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
                        AETCOM
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">{getActivityDisplayName(currentActivityName)}</span>
                </div>
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#F8FAFC] text-xs font-normal uppercase tracking-wider text-slate-400 border-b border-slate-100">
                                <th className="px-4 py-4 text-center w-16">SR.NO.</th>
                                <th className="px-4 py-4 w-44">DATE</th>
                                <th className="px-6 py-4">TOPIC</th>
                                <th className="px-6 py-4">MODERATOR / FACILITATOR</th>
                                <th className="px-6 py-4">FEEDBACK</th>
                                <th className="px-4 py-4 w-32 text-center">STATUS</th>
                                <th className="px-4 py-4 w-36 text-center">ACTION</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {currentLogs.map((log, idx) => (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition-all group">
                                    <td className="px-4 py-4 text-center font-normal text-slate-400 text-xs">
                                        {indexOfFirstEntry + idx + 1}
                                    </td>
                                    <td className="px-4 py-4 expandable-cell">
                                        {editingId === log.id ? (
                                            <input 
                                                type="date"
                                                value={editFormData.date}
                                                max={new Date().toISOString().split('T')[0]}
                                                onChange={(e) => setEditFormData({...editFormData, date: e.target.value})}
                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-2 py-1.5 text-xs font-normal text-slate-700 outline-none"
                                            />
                                        ) : (
                                            <span className="text-xs font-normal text-slate-600">
                                                {new Date(log.date).toLocaleDateString('en-GB')}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 expandable-cell">
                                        {editingId === log.id ? (
                                            <input 
                                                type="text"
                                                value={editFormData.topic}
                                                onChange={(e) => setEditFormData({...editFormData, topic: e.target.value})}
                                                className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-1.5 text-xs font-normal text-slate-700 outline-none"
                                            />
                                        ) : (
                                            <span className="text-xs font-normal text-slate-800">
                                                {log.topic || log.title}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 expandable-cell">
                                        {editingId === log.id ? (
                                            <SearchableModeratorSelector 
                                                moderators={moderators}
                                                value={editFormData.moderatorId}
                                                onChange={(id) => setEditFormData({...editFormData, moderatorId: id})}
                                                className="expandable-select"
                                            />
                                        ) : (
                                            <span className="text-xs font-normal text-slate-700">
                                                {log.moderatorName || log.moderator_name || 'N/A'}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs text-slate-600">
                                            {log.facultyRemarks || log.feedback || '-'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <StatusBadge status={log.status} />
                                    </td>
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
                                                        disabled={log.status === LogStatus.APPROVED}
                                                        className={`p-2 rounded-xl transition-all ${log.status === LogStatus.APPROVED ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'}`}
                                                    >
                                                        <Pencil size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => {
                                                            setLogToDelete(log.id);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        disabled={log.status === LogStatus.APPROVED}
                                                        className={`p-2 rounded-xl transition-all ${log.status === LogStatus.APPROVED ? 'text-slate-200 cursor-not-allowed' : 'text-slate-600 hover:text-red-700 hover:bg-red-50'}`}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {/* Inline Add Row - at bottom after existing entries */}
                            {editingId === null && (
                                <tr className="bg-white">
                                    <td className="px-4 py-6 text-center min-w-[80px]">
                                        <span className="text-[10px] font-normal text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap shadow-sm">NEW</span>
                                    </td>
                                    <td className="px-4 py-6 expandable-cell">
                                        <input 
                                            type="date"
                                            value={formData.date}
                                            max={new Date().toISOString().split('T')[0]}
                                            onChange={(e) => setFormData({...formData, date: e.target.value})}
                                            className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                        />
                                    </td>
                                    <td className="px-4 py-6 expandable-cell">
                                        <input 
                                            type="text"
                                            placeholder="Enter topic..."
                                            value={formData.topic}
                                            onChange={(e) => setFormData({...formData, topic: e.target.value})}
                                            className="expandable-input w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-1.5 text-xs text-slate-600 font-normal outline-none focus:border-blue-400 transition-all"
                                        />
                                    </td>
                                    <td className="px-4 py-6 expandable-cell">
                                        <SearchableModeratorSelector 
                                            moderators={moderators}
                                            value={formData.moderatorId}
                                            onChange={(id) => setFormData({...formData, moderatorId: id})}
                                            className="expandable-select w-full"
                                        />
                                    </td>
                                    <td className="px-4 py-6">
                                        <span className="text-slate-400 text-xs"> - </span>
                                    </td>
                                    <td className="px-4 py-6 text-center">
                                        <span className="text-[10px] font-normal text-blue-600 uppercase tracking-wider whitespace-nowrap">NEW ENTRY</span>
                                    </td>
                                    <td className="px-4 py-6 text-center">
                                        <button 
                                            onClick={handleAddEntry}
                                            disabled={isSubmitting}
                                            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-normal text-xs hover:bg-blue-700 transition-all shadow-md shadow-blue-100 active:scale-95 disabled:opacity-50 flex items-center justify-center mx-auto whitespace-nowrap min-w-[80px]"
                                        >
                                            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Add Entry'}
                                        </button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <TablePagination 
                    currentPage={currentPage}
                    totalEntries={filteredLogs.length}
                    entriesPerPage={entriesPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            {/* Delete Modal */}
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
                            <p className="text-sm text-slate-500">This action cannot be undone. This entry will be permanently removed.</p>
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

export default Aetcom; 
