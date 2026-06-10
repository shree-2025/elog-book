import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { ThesisService, ThesisDiscussionEntry, ThesisTopic } from '../../services/thesisService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { ActivityCard, getActivityDisplayName } from '../../components/common/ActivityCard';
import { Eye, Loader2, Pencil, Trash2, Plus, X, Check } from 'lucide-react';
import { TablePagination } from '../../components/common/TablePagination';
import { CustomSelect } from '../../components/common/CustomSelect';

interface ResearchProps {
    user: User;
}

const THESIS_STAGES = [
    "Topic Selection and Submission",
    "Protocol Submission",
    "Ethical Committee Approval",
    "Data Collection",
    "Data Analysis",
    "Under Research",
    "Thesis Writing",
    "Thesis Submission",
    "Thesis Defense",
    "Others"
];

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

const Research: React.FC<ResearchProps> = ({ user: _user }) => {
    // Inject CSS styles
    useEffect(() => {
        const styleId = 'expandable-input-styles-research';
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

    const { showSuccess, showError } = useNotification();
    const [view, setView] = useState<'DASHBOARD' | 'THESIS'>('DASHBOARD');
    const [topic, setTopic] = useState<ThesisTopic | null>(null);
    const [entries, setEntries] = useState<ThesisDiscussionEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [topicText, setTopicText] = useState('');
    const [isEditingTopic, setIsEditingTopic] = useState(false);
    const [editingEntry, setEditingEntry] = useState<ThesisDiscussionEntry | null>(null);
    const [isEditingEntry, setIsEditingEntry] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 10;

    const [formData, setFormData] = useState<Partial<ThesisDiscussionEntry & { custom_detail?: string }>>({
        start_date: '',
        end_date: '',
        detail_of_discussion: '',
        custom_detail: ''
    });

    useEffect(() => {
        fetchThesisData();
    }, []);

    const fetchThesisData = async () => {
        try {
            setLoading(true);
            const t = await ThesisService.getMyTopic();
            setTopic(t);
            setTopicText(t?.main_topic || '');

            const e = await ThesisService.getMyEntries();
            setEntries(e);
        } catch (err: any) {
            showError('Failed to fetch thesis data');
        } finally {
            setLoading(false);
        }
    };

    const handleTopicSubmit = async () => {
        if (!topicText.trim()) return;
        try {
            setIsSubmitting(true);
            await ThesisService.createOrUpdateMyTopic(topicText);
            const updatedTopic = await ThesisService.getMyTopic();
            setTopic(updatedTopic);
            setIsEditingTopic(false);
            showSuccess('Topic updated successfully');
        } catch (error: any) {
            showError(error?.message || 'Failed to update topic');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setIsSubmitting(true);
        try {
            const finalDetail = formData.detail_of_discussion === 'Others'
                ? formData.custom_detail
                : formData.detail_of_discussion;

            if (!finalDetail || !formData.start_date || !formData.end_date) {
                showError('Please fill all required fields');
                return;
            }

            const startDate = new Date(formData.start_date);
            const endDate = new Date(formData.end_date);
            if (endDate < startDate) {
                showError('End date cannot be earlier than start date');
                return;
            }

            if (isEditingEntry && editingEntry) {
                // Since there is no updateMyEntry in ThesisService yet, we'll need to add it or use delete+create.
                // Looking at thesisService.ts, there's no update entry method.
                // I'll add it to thesisService.ts first.
                await ThesisService.updateMyEntry(editingEntry.id, {
                    start_date: formData.start_date,
                    end_date: formData.end_date,
                    detail_of_discussion: finalDetail
                });
                showSuccess('Entry updated successfully');
            } else {
                await ThesisService.createMyEntry({
                    start_date: formData.start_date,
                    end_date: formData.end_date,
                    detail_of_discussion: finalDetail
                });
                showSuccess('Entry submitted successfully');
            }
            fetchThesisData();
            // Reset form
            setFormData({
                start_date: '',
                end_date: '',
                detail_of_discussion: '',
                custom_detail: ''
            });
            setIsEditingEntry(false);
            setEditingEntry(null);
        } catch (err: any) {
            showError(err?.message || 'Failed to submit entry');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditEntry = (entry: ThesisDiscussionEntry) => {
        setEditingEntry(entry);
        setIsEditingEntry(true);
        setFormData({
            start_date: entry.start_date.split('T')[0],
            end_date: entry.end_date.split('T')[0],
            detail_of_discussion: THESIS_STAGES.includes(entry.detail_of_discussion) ? entry.detail_of_discussion : 'Others',
            custom_detail: THESIS_STAGES.includes(entry.detail_of_discussion) ? '' : entry.detail_of_discussion
        });
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this entry?')) return;
        try {
            await ThesisService.deleteMyEntry(id);
            showSuccess('Entry deleted successfully');
            fetchThesisData();
        } catch (err: any) {
            showError('Failed to delete entry');
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'bg-green-50 text-green-600 border-green-200';
            case 'PENDING_FACULTY': return 'bg-amber-50 text-amber-600 border-amber-200';
            case 'REJECTED': return 'bg-rose-50 text-rose-600 border-rose-200';
            default: return 'bg-slate-50 text-slate-600 border-slate-200';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'Approved';
            case 'PENDING_FACULTY': return 'Pending';
            case 'REJECTED': return 'Rejected';
            default: return status;
        }
    };

    if (view === 'DASHBOARD') {
        return (
            <div className="max-w-[1200px] mx-auto p-8 animate-in fade-in duration-500">
                <div className="flex items-center mb-8">
                    <h1 className="text-2xl font-normal text-slate-800">Research</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div
                        onClick={() => setView('THESIS')}
                        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 cursor-pointer hover:shadow-md transition-shadow relative min-h-[160px]"
                    >
                        <div className="absolute top-6 right-6 px-3 py-1 bg-blue-50 text-blue-600 text-xs font-normal rounded-md tracking-wider">
                            {entries.length} ENTRIES
                        </div>
                        <h2 className="text-xl font-normal text-slate-800 mt-10">Thesis</h2>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-[1200px] mx-auto p-8 animate-in fade-in duration-500">
            {/* Breadcrumb / Header Area */}
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-[28px] font-normal text-slate-800 tracking-tight">
                    {getActivityDisplayName('Research')}
                </h1>

                <div className="flex items-center gap-3 text-xs font-normal">
                    <button
                        onClick={() => setView('DASHBOARD')}
                        className="text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        Research
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200 font-normal">{getActivityDisplayName(view === 'THESIS' ? 'Thesis' : 'Research')}</span>
                </div>
            </div>

            {/* Main Content Container */}
            <div className="bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden mb-8">
                {/* Topic Section */}
                <div className="pt-10 pb-8 px-12 border-b border-slate-100 flex flex-col items-center">
                    <h3 className="text-slate-500 font-normal text-sm tracking-widest uppercase mb-4">Proposed Dissertation Topic:</h3>

                    {isEditingTopic ? (
                        <div className="w-full max-w-2xl flex gap-3 mt-2">
                            <input
                                type="text"
                                value={topicText}
                                onChange={(e) => setTopicText(e.target.value)}
                                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-normal text-sm"
                                placeholder="Enter your thesis topic..."
                                autoFocus
                            />
                            <button onClick={handleTopicSubmit} className="px-6 py-2 bg-blue-600 text-white font-normal rounded-lg hover:bg-blue-700 transition-colors text-sm">
                                Save
                            </button>
                            <button onClick={() => setIsEditingTopic(false)} className="px-6 py-2 bg-slate-100 text-slate-600 font-normal rounded-lg hover:bg-slate-200 transition-colors text-sm">
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <div className="w-full max-w-3xl border-b border-slate-300 pb-2 flex items-center justify-center gap-3 mt-2">
                            <span className="text-[#1e3a8a] text-2xl font-normal text-center tracking-wide">
                                {topic?.main_topic || 'No topic submitted yet'}
                            </span>
                            {(!topic || topic.status === 'REJECTED' || topic.status === 'PENDING_FACULTY') && (
                                <button
                                    onClick={() => setIsEditingTopic(true)}
                                    className="text-slate-400 hover:text-blue-600 p-1"
                                >
                                    <Pencil size={18} />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Table Section */}
                {(!topic || topic.status !== 'APPROVED') && (
                      <div className="my-6 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-md text-center">
                        Topic approval is required before adding new entries.
                      </div>
                    )}
                    <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">Sr.No.</th>
                                <th className="px-4 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">Start Date</th>
                                <th className="px-4 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">End Date</th>
                                <th className="px-4 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest">Details of Discussion Regarding Research Design & Proforma</th>
                                <th className="px-4 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">Feedback</th>
                                <th className="px-4 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                                <th className="px-6 py-4 text-xs font-normal text-slate-500 uppercase tracking-widest whitespace-nowrap">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-8 py-12 text-center">
                                        <Loader2 size={32} className="text-blue-600 animate-spin mx-auto mb-4" />
                                        <p className="text-slate-500 font-normal">Loading entries...</p>
                                    </td>
                                </tr>
                            ) : (
                                (() => {
                                    const indexOfLastEntry = currentPage * entriesPerPage;
                                    const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
                                    const currentEntries = entries.slice(indexOfFirstEntry, indexOfLastEntry);

                                    return currentEntries.map((entry, idx) => {
                                        const isThisEditing = isEditingEntry && editingEntry?.id === entry.id;
                                        const isApproved = entry.status === 'APPROVED';

                                        return (
                                            <tr key={entry.id} className={`hover:bg-slate-50/50 transition-colors ${isThisEditing ? 'bg-blue-50/30' : ''}`}>
                                                <td className="px-6 py-4 text-xs font-normal text-slate-400">{indexOfFirstEntry + idx + 1}</td>

                                                {isThisEditing ? (
                                                    <>
                                                        <td className="px-4 py-4">
                                                            <input
                                                                type="date"
                                                                value={formData.start_date}
                                                                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                                                className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <input
                                                                type="date"
                                                                value={formData.end_date}
                                                                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                                                className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <div className="space-y-2">
                                                                <CustomSelect
                                                                    options={THESIS_STAGES.map(stage => ({
                                                                        value: stage,
                                                                        label: stage
                                                                    }))}
                                                                    value={formData.detail_of_discussion || ''}
                                                                    onChange={val => setFormData({ ...formData, detail_of_discussion: val })}
                                                                    placeholder="Select thesis topic..."
                                                                    className="w-full"
                                                                />
                                                                {formData.detail_of_discussion === 'Others' && (
                                                                    <input
                                                                        type="text"
                                                                        value={formData.custom_detail}
                                                                        onChange={(e) => setFormData({ ...formData, custom_detail: e.target.value })}
                                                                        placeholder="Specify discussion detail..."
                                                                        className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white mt-1"
                                                                    />
                                                                )}
                                                            </div>
                                                        </td>
                                                    </>
                                                ) : (
                                                    <>
                                                        <td className="px-4 py-4 text-xs font-normal text-slate-900">
                                                            {new Date(entry.start_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                        </td>
                                                        <td className="px-4 py-4 text-xs font-normal text-slate-900">
                                                            {new Date(entry.end_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                        </td>
                                                        <td className="px-4 py-4 text-xs font-normal text-slate-700 table-cell-wrap break-words">{entry.detail_of_discussion}</td>
                                                    </>
                                                )}

                                                <td className="px-4 py-4 text-xs font-normal text-slate-500 table-cell-wrap break-words">{entry.faculty_remarks || '-'}</td>
                                                <td className="px-4 py-4 min-w-[110px]">
                                                    {isThisEditing ? (
                                                        <span className="text-blue-600 text-[10px] font-normal uppercase tracking-widest whitespace-nowrap">Editing...</span>
                                                    ) : (
                                                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-normal border flex items-center gap-1.5 w-fit whitespace-nowrap ${getStatusStyle(entry.status)}`}>
                                                            <div className={`w-1.5 h-1.5 rounded-full ${entry.status === 'APPROVED' ? 'bg-green-500' : entry.status === 'REJECTED' ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                                                            {getStatusLabel(entry.status)}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-4">
                                                        {isThisEditing ? (
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={handleSubmit}
                                                                    disabled={isSubmitting}
                                                                    className="p-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors shadow-sm"
                                                                    title="Save Changes"
                                                                >
                                                                    <Check size={14} strokeWidth={3} />
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        setIsEditingEntry(false);
                                                                        setEditingEntry(null);
                                                                        setFormData({ start_date: '', end_date: '', detail_of_discussion: '', custom_detail: '' });
                                                                    }}
                                                                    className="p-1.5 bg-slate-100 text-slate-500 rounded-md hover:bg-slate-200 transition-colors"
                                                                    title="Cancel"
                                                                >
                                                                    <X size={14} />
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    onClick={() => handleEditEntry(entry)}
                                                                    disabled={isApproved}
                                                                    className={`transition-colors ${isApproved ? 'text-slate-200 cursor-not-allowed' : 'text-slate-400 hover:text-blue-600'}`}
                                                                    title={isApproved ? "Approved entries cannot be edited" : "Edit entry"}
                                                                >
                                                                    <Pencil size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(entry.id)}
                                                                    disabled={isApproved}
                                                                    className={`transition-colors ${isApproved ? 'text-slate-200 cursor-not-allowed' : 'text-slate-400 hover:text-red-600'}`}
                                                                    title={isApproved ? "Approved entries cannot be deleted" : "Delete entry"}
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                })()
                            )}

                            {/* Add New Entry Row - Only show if not editing any entry */}
                            {!isEditingEntry && (
                                <tr className="bg-slate-50/30">
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-[10px] font-normal tracking-wider">NEW</span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <input
                                            type="date"
                                            value={formData.start_date}
                                            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                            className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <input
                                            type="date"
                                            value={formData.end_date}
                                            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                            className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="space-y-2">
                                            <CustomSelect
                                                options={THESIS_STAGES.map(stage => ({
                                                    value: stage,
                                                    label: stage
                                                }))}
                                                value={formData.detail_of_discussion || ''}
                                                onChange={val => setFormData({ ...formData, detail_of_discussion: val })}
                                                placeholder="Select thesis topic..."
                                                className="w-full"
                                            />
                                            {formData.detail_of_discussion === 'Others' && (
                                                <input
                                                    type="text"
                                                    value={formData.custom_detail}
                                                    onChange={(e) => setFormData({ ...formData, custom_detail: e.target.value })}
                                                    placeholder="Specify discussion detail..."
                                                    className="expandable-input w-full px-2 py-1.5 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-xs font-normal text-slate-700 bg-white mt-1"
                                                />
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className="text-slate-400 text-xs font-normal">-</span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className="text-blue-600 text-[11px] font-normal tracking-widest uppercase whitespace-nowrap">New Entry</span>
                                    </td>
                                    <td className="px-6 py-4 min-w-[120px]">
                                        <button
                                            onClick={handleSubmit}
                                            disabled={isSubmitting || !topic || topic.status !== 'APPROVED'}
                                            className="flex items-center justify-center px-8 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs font-normal disabled:opacity-50 disabled:cursor-not-allowed shadow-md transition-all whitespace-nowrap"
                                            title={(!topic || topic.status !== 'APPROVED') ? 'Topic approval required' : 'Add Entry'}
                                        >
                                            {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : 'Add'}
                                        </button>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <TablePagination
                currentPage={currentPage}
                totalEntries={entries.length}
                entriesPerPage={entriesPerPage}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default Research;

