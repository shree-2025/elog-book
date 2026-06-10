import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Layout, ChevronDown, ChevronRight, FileText, Lock, Settings } from 'lucide-react';
import { LogbookStructureService, LogSection, LogActivity } from '../../services/logbookStructureService';
import { Modal } from '../../components/common/Modal';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { User } from '../../types';

interface LogbookConfigProps {
  user: User;
}

const LogbookConfig: React.FC<LogbookConfigProps> = ({ user }) => {
    const [structure, setStructure] = useState<LogSection[]>([]);
    const [loading, setLoading] = useState(false);
    const [expandedSections, setExpandedSections] = useState<number[]>([]);
    
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [editingActivity, setEditingActivity] = useState<Partial<LogActivity> | null>(null);


    const { addNotification } = useNotification();
    const departmentId = user.departmentId || (user as any).department_id;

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
            setExpandedSections(data.map(s => s.id)); // Expand all by default
        } catch (err: any) {
            addNotification('Failed to load logbook structure', 'error');
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (id: number) => {
        setExpandedSections(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };



    const handleSaveActivity = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingActivity?.name || !editingActivity?.section_id) return;

        try {
            await LogbookStructureService.upsertActivity(editingActivity);
            addNotification('Activity saved successfully', 'success');
            setShowActivityModal(false);
            fetchStructure();
        } catch (err: any) {
            addNotification('Error saving activity', 'error');
        }
    };

    return (
        <div className="max-w-full mx-auto p-4 md:p-6 animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                        <Settings size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Logbook Configuration</h1>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{user.department || 'Department'} Settings</p>
                    </div>
                </div>
                

            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Structure...</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {structure
                        .map((section) => (
                        <div key={section.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden transition-all">
                            {/* Section Header */}
                            <div className="p-6 flex items-center justify-between bg-slate-50/30 border-b border-slate-50 group">
                                <button
                                    onClick={() => toggleSection(section.id)}
                                    className="flex items-center gap-4 flex-1 text-left"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                                        {expandedSections.includes(section.id) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                    </div>
                                    <span className="font-black text-slate-800 text-[15px] flex items-center gap-2 uppercase tracking-wide">
                                        {section.name}
                                        {section.is_fixed && <Lock size={14} className="text-blue-400" />}
                                    </span>
                                    <span className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">
                                        {section.activities.length} ACTIVITIES
                                    </span>
                                </button>
                                
                                {/* <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => {
                                            setEditingActivity({ section_id: section.id, name: '', requires_evidence: false, max_entries: 0, status: 'ACTIVE', syllabus_items: '[]', category: 'GENERIC' });
                                            setShowActivityModal(true);
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all font-bold text-[11px] uppercase tracking-wider"
                                    >
                                        <Plus size={16} /> Add Activity
                                    </button>
                                </div> */}


                            </div>

                            {/* Activities List */}
                            {expandedSections.includes(section.id) && (
                                <div className="p-4 space-y-2">
                                    {section.activities.length > 0 ? (
                                        section.activities.map(activity => (
                                            <div key={activity.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 rounded-2xl border border-transparent hover:border-slate-100 transition-all group/item">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-inner">
                                                        <FileText size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-700 text-[14px] flex items-center gap-2">
                                                            {activity.name}
                                                            {activity.is_fixed && <Lock size={12} className="text-blue-400" />}
                                                        </p>
                                                        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">{activity.category || 'GENERIC'}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                                    <button onClick={() => { setEditingActivity(activity); setShowActivityModal(true); }} className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Pencil size={18} /></button>
                                                    {!activity.is_fixed && (
                                                        <button className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={18} /></button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-center py-10 text-[11px] font-bold text-slate-400 uppercase tracking-widest italic">No activities added yet</p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Activity Modal */}
            <Modal
                isOpen={showActivityModal}
                onClose={() => setShowActivityModal(false)}
                title={editingActivity?.id ? 'Edit Activity' : 'Add New Activity'}
                maxWidth="max-w-2xl"
            >
                <form onSubmit={handleSaveActivity} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Activity Name</label>
                            <input
                                type="text"
                                required
                                value={editingActivity?.name || ''}
                                onChange={(e) => setEditingActivity(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="e.g. Clinical Case Discussion"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Display Order</label>
                            <input
                                type="number"
                                value={editingActivity?.display_order || 0}
                                onChange={(e) => setEditingActivity(prev => ({ ...prev, display_order: parseInt(e.target.value) }))}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                <Layout size={14} className="text-blue-600" />
                                Student Form Fields
                            </h3>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                        const newField = { id: Date.now().toString(), type: 'text', label: '', required: true };
                                        setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify([...fields, newField]) }));
                                    }}
                                    className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all"
                                >
                                    + Add Input
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                        const newField = { id: Date.now().toString(), type: 'dropdown', label: '', options: ['Option 1'], required: true };
                                        setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify([...fields, newField]) }));
                                    }}
                                    className="px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-purple-100 transition-all"
                                >
                                    + Add Dropdown
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                        const newField = { id: Date.now().toString(), type: 'image', label: 'Upload Evidence', required: false };
                                        setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify([...fields, newField]) }));
                                    }}
                                    className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all"
                                >
                                    + Add Image
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3 p-4 bg-slate-50 rounded-[2rem] border border-slate-100 min-h-[100px]">
                            {JSON.parse(editingActivity?.syllabus_items || '[]').length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 opacity-40">
                                    <Plus size={32} className="text-slate-300 mb-2" />
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No fields defined yet</p>
                                </div>
                            ) : (
                                JSON.parse(editingActivity?.syllabus_items || '[]').map((field: any, idx: number) => (
                                    <div key={field.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 group/field relative">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-100">
                                                {idx + 1}
                                            </div>
                                            <div className="flex-1 space-y-2">
                                                <input
                                                    type="text"
                                                    placeholder="Column Heading / Field Name"
                                                    value={field.label}
                                                    onChange={(e) => {
                                                        const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                        fields[idx].label = e.target.value;
                                                        setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify(fields) }));
                                                    }}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-transparent rounded-xl text-[13px] font-bold focus:bg-white focus:border-blue-200 outline-none transition-all"
                                                />
                                                <div className="flex items-center gap-4">
                                                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${
                                                        field.type === 'text' ? 'bg-blue-100 text-blue-600' :
                                                        field.type === 'dropdown' ? 'bg-purple-100 text-purple-600' : 'bg-emerald-100 text-emerald-600'
                                                    }`}>
                                                        {field.type}
                                                    </span>
                                                    <label className="flex items-center gap-2 cursor-pointer">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={field.required}
                                                            onChange={(e) => {
                                                                const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                                fields[idx].required = e.target.checked;
                                                                setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify(fields) }));
                                                            }}
                                                            className="w-3 h-3 rounded text-blue-600" 
                                                        />
                                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Required</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                    const filtered = fields.filter((_: any, i: number) => i !== idx);
                                                    setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify(filtered) }));
                                                }}
                                                className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>

                                        {field.type === 'dropdown' && (
                                            <div className="pl-12 space-y-2">
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dropdown Options (comma separated)</p>
                                                <textarea
                                                    value={field.options?.join(', ') || ''}
                                                    onChange={(e) => {
                                                        const fields = JSON.parse(editingActivity?.syllabus_items || '[]');
                                                        fields[idx].options = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                                                        setEditingActivity(prev => ({ ...prev, syllabus_items: JSON.stringify(fields) }));
                                                    }}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[12px] font-medium min-h-[60px] outline-none"
                                                    placeholder="Option 1, Option 2, Option 3..."
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setShowActivityModal(false)}
                            className="px-6 py-2.5 text-slate-400 font-bold text-[11px] uppercase tracking-widest hover:text-slate-600 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-[11px] uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                        >
                            Save Activity Configuration
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default LogbookConfig;

