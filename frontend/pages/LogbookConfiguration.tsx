import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X, Check, AlertCircle, Layout, BookOpen, ChevronDown, ChevronRight, Save, Settings, FileText, Lock } from 'lucide-react';
import { LogbookStructureService, LogSection, LogActivity } from '../services/logbookStructureService';
import { BatchService, Batch } from '../services/batchService';
import { Modal } from '../components/common/Modal';

export const LogbookConfiguration: React.FC = () => {
    const [structure, setStructure] = useState<LogSection[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Modal states
    const [showSectionModal, setShowSectionModal] = useState(false);
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [editingSection, setEditingSection] = useState<Partial<LogSection> | null>(null);
    const [editingActivity, setEditingActivity] = useState<Partial<LogActivity> | null>(null);
    const [expandedSections, setExpandedSections] = useState<number[]>([]);

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const departmentId = currentUser.departmentId;

    useEffect(() => {
        if (departmentId) {
            fetchStructure();
        }
    }, [departmentId]);


    const fetchStructure = async () => {
        if (!departmentId) return;
        setLoading(true);
        try {
            const data = await LogbookStructureService.getStructure(departmentId);
            setStructure(data);
            // Expand all by default
            setExpandedSections(data.map(s => s.id));
        } catch (err: any) {
            setError('Failed to load logbook structure');
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (id: number) => {
        setExpandedSections(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const handleSaveSection = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSection?.name) return;

        try {
            await LogbookStructureService.upsertSection({
                ...editingSection,
                department_id: departmentId
            });
            setSuccess('Section saved successfully');
            setShowSectionModal(false);
            fetchStructure();
        } catch (err: any) {
            setError('Error saving section');
        }
    };

    const handleSaveActivity = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingActivity?.name || !editingActivity?.section_id) return;

        try {
            await LogbookStructureService.upsertActivity(editingActivity);
            setSuccess('Activity saved successfully');
            setShowActivityModal(false);
            fetchStructure();
        } catch (err: any) {
            setError('Error saving activity');
        }
    };

    const handleDeleteSection = async (id: number) => {
        if (!window.confirm('Disable this section? Existing logs will not be affected.')) return;
        try {
            await LogbookStructureService.deleteSection(id);
            fetchStructure();
        } catch (err) { setError('Error disabling section'); }
    };

    const handleDeleteActivity = async (id: number) => {
        if (!window.confirm('Disable this activity?')) return;
        try {
            await LogbookStructureService.deleteActivity(id);
            fetchStructure();
        } catch (err) { setError('Error disabling activity'); }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Layout className="text-brand-600" size={24} />
                        Logbook Structure Management
                    </h2>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => {
                            setEditingSection({ name: '', display_order: structure.length, status: 'ACTIVE' });
                            setShowSectionModal(true);
                        }}
                        className="flex items-center gap-2 px-5 py-2 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-all shadow-lg shadow-brand-200"
                    >
                        <Plus size={20} /> Add Section
                    </button>
                </div>
            </div>

            {error && <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-2"><AlertCircle size={20} />{error}</div>}
            {success && <div className="p-4 bg-emerald-50 text-emerald-700 rounded-xl flex items-center gap-2"><Check size={20} />{success}</div>}

            {loading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4 text-gray-400">
                    <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
                    <p className="font-medium">Loading structure...</p>
                </div>
            ) : structure.length > 0 ? (
                <div className="space-y-4">
                    {structure
                        .filter(s => s.name.toUpperCase() !== 'AETCOM')
                        .map((section) => (
                        <div key={section.id} className="bg-white rounded-2xl shadow-sm border border-surface-200 overflow-hidden transform transition-all">
                            {/* Section Header */}
                            <div className="p-4 flex items-center justify-between bg-surface-50/50 border-b border-surface-100 group">
                                <button
                                    onClick={() => toggleSection(section.id)}
                                    className="flex items-center gap-3 flex-1 text-left"
                                >
                                    {expandedSections.includes(section.id) ? <ChevronDown size={20} className="text-gray-400" /> : <ChevronRight size={20} className="text-gray-400" />}
                                    <span className="font-bold text-gray-900 flex items-center gap-2">
                                        {section.name}
                                        {section.is_fixed && <Lock size={14} className="text-brand-400" title="Fixed Section" />}
                                    </span>
                                    <span className="text-xs font-bold text-gray-400 bg-white px-2 py-0.5 rounded-full border border-surface-200">
                                        {section.activities.length} Activities
                                    </span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${(section.status || 'ACTIVE') === 'ACTIVE'
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                        : 'bg-gray-100 text-gray-500 border-gray-200'
                                        }`}>
                                        {section.status || 'ACTIVE'}
                                    </span>
                                </button>
                                <div className="flex items-center gap-2 transition-all">
                                    <button
                                        onClick={() => {
                                            setEditingActivity({ section_id: section.id, name: '', requires_evidence: false, max_entries: 0, status: 'ACTIVE', syllabus_items: '[]', category: 'GENERIC' });
                                            setShowActivityModal(true);
                                        }}
                                        className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg" title="Add Activity"
                                    >
                                        <Plus size={18} />
                                    </button>
                                    <button
                                        onClick={() => { setEditingSection(section); setShowSectionModal(true); }}
                                        className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg"
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    {!section.is_fixed && (
                                        <button
                                            onClick={() => handleDeleteSection(section.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Activities List */}
                            {expandedSections.includes(section.id) && (
                                <div className="p-2 space-y-1">
                                    {section.activities.length > 0 ? (
                                        section.activities.map(activity => (
                                            <div key={activity.id} className="flex items-center justify-between p-3 hover:bg-surface-50 rounded-xl border border-transparent hover:border-surface-100 transition-all group/item">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-8 h-8 rounded-lg bg-surface-100 flex items-center justify-center text-gray-400">
                                                        <FileText size={16} />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-800 text-sm flex items-center gap-2">
                                                            {activity.name}
                                                            {activity.is_fixed && <Lock size={12} className="text-brand-400" title="Fixed Activity" />}
                                                        </p>
                                                        <p className="text-xs text-gray-500">{activity.description || 'No description'}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activity.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-500 border-gray-100'}`}>
                                                            {activity.status}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 transition-all">
                                                    <button onClick={() => { setEditingActivity(activity); setShowActivityModal(true); }} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg"><Pencil size={16} /></button>
                                                    {!activity.is_fixed && (
                                                        <button onClick={() => handleDeleteActivity(activity.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center py-6 text-sm text-gray-400 italic">No activities added to this section yet.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-dashed border-gray-300 gap-4">
                    <BookOpen size={64} className="text-gray-200" />
                    <div className="text-center">
                        <p className="font-bold text-gray-600">No Structure Defined</p>
                        <p className="text-sm text-gray-400 max-w-xs mx-auto mt-1">
                            Use the "Add Section" button to start building the logbook structure for your department.
                        </p>
                    </div>
                </div>
            )}

            {/* Section Modal */}
            <Modal isOpen={showSectionModal} onClose={() => setShowSectionModal(false)} title={editingSection?.id ? "Edit Section" : "Add Section"}>
                <form onSubmit={handleSaveSection} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Section Name</label>
                        <input
                            type="text" required value={editingSection?.name || ''}
                            onChange={e => setEditingSection({ ...editingSection, name: e.target.value })}
                            className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                            placeholder="e.g. Clinical Posting"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Display Order</label>
                            <input
                                type="number" value={editingSection?.display_order || 0}
                                onChange={e => setEditingSection({ ...editingSection, display_order: parseInt(e.target.value) })}
                                className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                            <select
                                value={editingSection?.status || 'ACTIVE'}
                                onChange={e => setEditingSection({ ...editingSection, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                                className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            >
                                <option value="ACTIVE">ACTIVE</option>
                                <option value="INACTIVE">INACTIVE</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex gap-2 pt-4">
                        <button type="button" onClick={() => setShowSectionModal(false)} className="flex-1 px-4 py-2 text-gray-500 font-bold hover:bg-surface-100 rounded-xl">Cancel</button>
                        <button type="submit" className="flex-1 px-4 py-2 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 shadow-md">Save Changes</button>
                    </div>
                </form>
            </Modal>

            {/* Activity Modal */}
            <Modal isOpen={showActivityModal} onClose={() => setShowActivityModal(false)} title={editingActivity?.id ? "Edit Activity" : "Add Activity"}>
                <form onSubmit={handleSaveActivity} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Activity Name</label>
                        <input
                            type="text" required value={editingActivity?.name || ''}
                            onChange={e => setEditingActivity({ ...editingActivity, name: e.target.value })}
                            className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            placeholder="e.g. Minor OT - Suturing"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Display Order</label>
                            <input
                                type="number" value={editingActivity?.display_order || 0}
                                onChange={e => setEditingActivity({ ...editingActivity, display_order: parseInt(e.target.value) })}
                                className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Category</label>
                            <select
                                value={editingActivity?.category || 'GENERIC'}
                                onChange={e => setEditingActivity({ ...editingActivity, category: e.target.value as any })}
                                className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-bold text-brand-600"
                            >
                                <option value="GENERIC">GENERIC</option>
                                <option value="ACADEMIC">ACADEMIC</option>
                                <option value="POSTER">POSTER/PAPER</option>
                                <option value="THESIS">THESIS</option>
                                <option value="SYLLABUS">SYLLABUS</option>
                                <option value="ROTATION">ROTATION</option>
                                <option value="APPRAISAL">APPRAISAL</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                        <select
                            value={editingActivity?.status || 'ACTIVE'}
                            onChange={e => setEditingActivity({ ...editingActivity, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
                            className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                        >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                        </select>
                    </div>
                    {/* Syllabus Items / Roles Editor - Conditionally shown */}
                    {(() => {
                        const currentSection = structure.find(s => s.id === editingActivity?.section_id);
                        const activityName = editingActivity?.name?.toLowerCase() || '';

                        const isSyllabusType = currentSection?.name === 'Orientation Phase' ||
                            activityName.includes('syllabus') ||
                            activityName.includes('curriculum') ||
                            activityName.includes('roles') ||
                            activityName.includes('responsibilities') ||
                            activityName.includes('appraisal') ||
                            activityName.includes('skills');

                        const isAppraisal = editingActivity?.category === 'APPRAISAL' ||
                            activityName.includes('appraisal') ||
                            currentSection?.name?.toUpperCase().includes('AETCOM');
                        if (!isSyllabusType || isAppraisal) return null;

                        // Dynamic label based on activity name
                        let label = 'Syllabus Items / Checklist';
                        if (activityName.includes('roles') || activityName.includes('responsibilities')) {
                            label = 'Rules and Responsibilities Checklist';
                        }

                        return (
                            <div className="space-y-2 border-t border-surface-100 pt-4">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-bold text-gray-700">{label}</label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const current = JSON.parse(editingActivity?.syllabus_items || '[]');
                                            const next = [...current, { sr: (current.length + 1).toString(), text: '' }];
                                            setEditingActivity({ ...editingActivity, syllabus_items: JSON.stringify(next) });
                                        }}
                                        className="text-xs font-bold text-brand-600 hover:bg-brand-50 px-2 py-1 rounded"
                                    >
                                        + Add Item
                                    </button>
                                </div>
                                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                    {JSON.parse(editingActivity?.syllabus_items || '[]').map((item: any, idx: number) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                type="text"
                                                placeholder="No."
                                                value={item.sr}
                                                onChange={(e) => {
                                                    const items = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                    items[idx].sr = e.target.value;
                                                    setEditingActivity({ ...editingActivity, syllabus_items: JSON.stringify(items) });
                                                }}
                                                className="w-12 px-2 py-1 bg-surface-50 border border-surface-200 rounded text-xs outline-none focus:ring-1 focus:ring-brand-500"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Syllabus Topic"
                                                value={item.text}
                                                onChange={(e) => {
                                                    const items = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                    items[idx].text = e.target.value;
                                                    setEditingActivity({ ...editingActivity, syllabus_items: JSON.stringify(items) });
                                                }}
                                                className="flex-1 px-2 py-1 bg-surface-50 border border-surface-200 rounded text-xs outline-none focus:ring-1 focus:ring-brand-500"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const items = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                    const next = items.filter((_: any, i: number) => i !== idx);
                                                    setEditingActivity({ ...editingActivity, syllabus_items: JSON.stringify(next) });
                                                }}
                                                className="text-red-500 hover:bg-red-50 p-1 rounded"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                {editingActivity?.syllabus_items && JSON.parse(editingActivity.syllabus_items).length === 0 && (
                                    <p className="text-[10px] text-gray-400 italic">No items added. Use '+ Add Item' to create a checklist.</p>
                                )}
                            </div>
                        );
                    })()}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                        <textarea
                            value={editingActivity?.description || ''}
                            onChange={e => setEditingActivity({ ...editingActivity, description: e.target.value })}
                            className="w-full px-4 py-2 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-20 resize-none font-medium text-gray-800"
                        />
                    </div>
                    {/* Hidden as per user request: requires_evidence and max_entries */}
                    <div className="flex gap-2 pt-4">
                        <button type="button" onClick={() => setShowActivityModal(false)} className="flex-1 px-4 py-2 text-gray-500 font-bold hover:bg-surface-100 rounded-xl">Cancel</button>
                        <button type="submit" className="flex-1 px-4 py-2 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 shadow-md">Save Activity</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
