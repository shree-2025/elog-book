import React, { useState, useEffect } from 'react';
import { User, LogEntry, LogStatus, AppView } from '../../types';
import { LogService } from '../../services/logService';
import { LogbookStructureService, LogActivity } from '../../services/logbookStructureService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { Loader2, Save, Star, MessageSquare, ChevronLeft, Plus, Trash2 } from 'lucide-react';
import { TablePagination } from '../../components/common/TablePagination';
import { ActivityCard, getActivityDisplayName } from '../../components/common/ActivityCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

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

interface FeedbackProps {
    user: User;
    sectionId?: number;
}

interface TraineeFeedbackData {
    years_using: string;
    useful_score: number;
    user_friendly_score: number;
    problem_1: string;
    problem_2: string;
    problem_3: string;
    comments: string;
}

const Feedback: React.FC<FeedbackProps> = ({ user, sectionId }) => {
    const [view, setView] = useState<'GRID' | 'DETAIL' | 'TRAINEE_FEEDBACK'>(sectionId ? 'DETAIL' : 'GRID');
    const [activities, setActivities] = useState<LogActivity[]>([]);
    const [selectedActivityId, setSelectedActivityId] = useState<number>(0);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;
    const { addNotification } = useNotification();

    // Trainee Feedback Form State
    const [traineeData, setTraineeData] = useState<TraineeFeedbackData>({
        years_using: '',
        useful_score: 0,
        user_friendly_score: 0,
        problem_1: '',
        problem_2: '',
        problem_3: '',
        comments: ''
    });

    useEffect(() => {
        const styleId = 'expandable-input-styles-feedback';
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
    }, [sectionId, user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const deptId = user.departmentId || (user as any).department_id;
            const structure = await LogbookStructureService.getStructure(deptId);

            const section = sectionId
                ? structure.find(s => s.id === sectionId)
                : structure.find(s => s.name.toLowerCase().includes('feedback'));

            if (section) {
                setActivities(section.activities);
                if (section.activities.length > 0 && !selectedActivityId) {
                    setSelectedActivityId(section.activities[0].id);
                }
            }

            // Fetch standard logs
            const allLogs = await LogService.getLogs(user);
            setLogs(allLogs);

            // Fetch trainee feedback if needed
            if (view === 'TRAINEE_FEEDBACK' || !sectionId) {
                const token = localStorage.getItem('token');
                const traineeRes = await fetch(`${API_URL}/trainee-feedback`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (traineeRes.ok) {
                    const result = await traineeRes.json();
                    if (result) {
                        setTraineeData({
                            years_using: result.years_using || '',
                            useful_score: result.useful_score || 0,
                            user_friendly_score: result.user_friendly_score || 0,
                            problem_1: result.problem_1 || '',
                            problem_2: result.problem_2 || '',
                            problem_3: result.problem_3 || '',
                            comments: result.comments || ''
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching feedback data:', error);
            addNotification('Failed to load feedback data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleTraineeSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/trainee-feedback`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(traineeData)
            });

            if (response.ok) {
                addNotification('Trainees feedback submitted successfully', 'success');
            } else {
                throw new Error('Failed to submit feedback');
            }
        } catch (error) {
            addNotification('Error submitting feedback', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleAddRow = async () => {
        const activity = activities.find(a => a.id === selectedActivityId);
        if (!activity) return;

        const newLog: any = {
            title: activity.name,
            activityId: selectedActivityId,
            date: new Date().toISOString().split('T')[0],
            topic: '',
            caseDescription: '',
            durationMinutes: 60,
            status: LogStatus.DRAFT,
            department: user.department || '',
            departmentId: user.departmentId || (user as any).department_id
        };

        try {
            const created = await LogService.createLog(newLog, user);
            setLogs([created, ...logs]);
            addNotification('New row added', 'success');
        } catch (error) {
            addNotification('Failed to add row', 'error');
        }
    };

    const handleUpdateRow = async (id: string, updates: Partial<LogEntry>) => {
        try {
            await LogService.updateLog(id, updates);
            setLogs(logs.map(l => l.id === id ? { ...l, ...updates } : l));
        } catch (error) {
            addNotification('Failed to update log', 'error');
        }
    };

    const handleDeleteRow = async (id: string) => {
        if (!confirm('Are you sure you want to delete this log?')) return;
        try {
            await LogService.deleteLog(id);
            setLogs(logs.filter(l => l.id !== id));
            addNotification('Log deleted', 'success');
        } catch (error) {
            addNotification('Failed to delete log', 'error');
        }
    };

    const renderTraineeFeedback = () => (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden animate-fade-in">
            <div className="bg-slate-900 p-8 text-white relative">
                <h2 className="text-2xl font-normal mb-1">Trainees Feedback</h2>
            </div>

            <form onSubmit={handleTraineeSave} className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-normal text-slate-500 uppercase tracking-wider">Years of usage</label>
                            <input
                                type="text"
                                value={traineeData.years_using}
                                onChange={(e) => setTraineeData({ ...traineeData, years_using: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                        </div>
                        {renderStars('useful_score', 'How useful is the system?')}
                        {renderStars('user_friendly_score', 'How user-friendly is it?')}
                    </div>
                    <div className="space-y-4">
                        <label className="text-xs font-normal text-slate-500 uppercase tracking-wider">Major Problems Encountered</label>
                        {[1, 2, 3].map(n => (
                            <input
                                key={n}
                                type="text"
                                value={(traineeData as any)[`problem_${n}`]}
                                onChange={(e) => setTraineeData({ ...traineeData, [`problem_${n}`]: e.target.value } as any)}
                                placeholder={`Problem ${n}`}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                        ))}
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-normal text-slate-500 uppercase tracking-wider">Additional Comments</label>
                    <textarea
                        value={traineeData.comments}
                        onChange={(e) => setTraineeData({ ...traineeData, comments: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                        rows={3}
                    />
                </div>
                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl font-normal hover:bg-brand-600 transition-all disabled:opacity-50"
                    >
                        {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        Save Feedback
                    </button>
                </div>
            </form>
        </div>
    );

    const renderStars = (key: 'useful_score' | 'user_friendly_score', label: string) => (
        <div className="space-y-2">
            <label className="text-xs font-normal text-slate-500 uppercase tracking-wider">{label}</label>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(s => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => setTraineeData({ ...traineeData, [key]: s })}
                        className={`p-1 transition-all ${traineeData[key] >= s ? 'text-amber-500 scale-110' : 'text-slate-200'}`}
                    >
                        <Star size={24} fill={traineeData[key] >= s ? "currentColor" : "none"} />
                    </button>
                ))}
            </div>
        </div>
    );

    const renderDetailView = () => {
        const currentActivity = activities.find(a => a.id === selectedActivityId);
        const filteredLogs = logs.filter(l => Number(l.activityId) === Number(selectedActivityId));
        const indexOfLastEntry = currentPage * entriesPerPage;
        const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
        const paginatedLogs = filteredLogs.slice(indexOfFirstEntry, indexOfLastEntry);

        return (
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setView('GRID')}
                            className="p-2 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-all text-slate-500"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <h1 className="text-2xl font-normal text-slate-800">
                            {getActivityDisplayName(currentActivity?.name || 'Activity')}
                        </h1>
                    </div>
                    <button
                        onClick={handleAddRow}
                        className="flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-xl font-normal hover:bg-brand-700 transition-all shadow-lg shadow-brand-200"
                    >
                        <Plus size={18} /> Add Entry
                    </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-wider">Feedback / Topic</th>
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-wider">Remarks</th>
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-wider w-20">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {paginatedLogs.map((log, idx) => (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 expandable-cell">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-normal text-slate-400 w-4">{indexOfFirstEntry + idx + 1}</span>
                                            <input
                                                type="date"
                                                value={log.date}
                                                onChange={(e) => handleUpdateRow(log.id, { date: e.target.value })}
                                                className="expandable-input bg-transparent border border-transparent rounded-lg px-2 py-1.5 text-sm font-normal text-slate-700 outline-none"
                                            />
                                        </div>
                                    </td>
                                     <td className="px-6 py-4 table-cell-wrap expandable-cell">
                                         <input
                                             type="text"
                                             value={log.topic || ''}
                                             onChange={(e) => handleUpdateRow(log.id, { topic: e.target.value })}
                                             placeholder="Enter feedback topic..."
                                             className="expandable-input w-full bg-transparent border border-transparent rounded-lg px-3 py-1.5 text-sm font-normal text-slate-700 break-words outline-none"
                                         />
                                     </td>
                                     <td className="px-6 py-4 text-sm text-slate-500 table-cell-wrap break-words">
                                         {log.facultyRemarks || 'No remarks yet'}
                                     </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => handleDeleteRow(log.id)}
                                            className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredLogs.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-normal">
                                        No entries found. Click "Add Entry" to start.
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
        );
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-40">
                <Loader2 size={40} className="text-brand-500 animate-spin mb-4" />
                <p className="text-sm font-normal text-slate-400 uppercase tracking-widest">Loading Feedback...</p>
            </div>
        );
    }

    if (view === 'TRAINEE_FEEDBACK') return renderTraineeFeedback();
    if (view === 'DETAIL') return renderDetailView();

    return (
        <div className="max-w-7xl mx-auto pb-20 p-6 md:p-10 animate-fade-in">
            <div className="flex items-center justify-between mb-12">
                <h1 className="text-2xl font-normal text-slate-800 tracking-tight">Feedback Dashboard</h1>
            </div>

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
                <ActivityCard
                    name="Trainees Feedback"
                    entryCount={traineeData.useful_score > 0 ? 1 : 0}
                    onClick={() => setView('TRAINEE_FEEDBACK')}
                />
            </div>
        </div>
    );
};

export default Feedback;
