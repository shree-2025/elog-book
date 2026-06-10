import React, { useState, useEffect } from 'react';
import { Book, Award, Plus, Pencil, Trash2, X, Package } from 'lucide-react';
import { CompetencyService, CompetencyData } from '../../services/competencyService';
import { DepartmentService, Department } from '../../services/departmentService';
import { User, UserRole } from '../../types';

interface CompetencyProps {
    user: User;
}

export const CompetencyMatrix: React.FC<CompetencyProps> = ({ user }) => {
    const [competencies, setCompetencies] = useState<CompetencyData[]>([]);
    const [loading, setLoading] = useState(true);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editMode, setEditMode] = useState<CompetencyData | null>(null);
    const [formData, setFormData] = useState({ departmentId: 0, name: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const isAuthorized = user.role === UserRole.HOD || user.role === UserRole.ADMIN;

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const [compData, deptData] = await Promise.all([
                CompetencyService.getCompetencies().catch(err => {
                    const msg = err.message.toLowerCase();
                    if (msg.includes('not found') || msg.includes('404')) return [];
                    throw err;
                }),
                DepartmentService.getDepartments().catch(err => {
                    const msg = err.message.toLowerCase();
                    if (msg.includes('not found') || msg.includes('404')) return [];
                    throw err;
                })
            ]);
            setCompetencies(Array.isArray(compData) ? compData : []);
            setDepartments(Array.isArray(deptData) ? deptData : []);

            if (user.role === UserRole.HOD && user.departmentId) {
                setFormData(prev => ({ ...prev, departmentId: user.departmentId || 0 }));
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            if (editMode) {
                await CompetencyService.updateCompetency(editMode.id, formData.name);
                setSuccess('Competency updated successfully');
            } else {
                await CompetencyService.createCompetency(formData.departmentId, formData.name);
                setSuccess('Competency created successfully');
            }
            setShowForm(false);
            setEditMode(null);
            setFormData({ ...formData, name: '' });
            fetchData();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this competency?')) return;
        try {
            await CompetencyService.deleteCompetency(id);
            setSuccess('Competency deleted');
            fetchData();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const grouped: Record<string, CompetencyData[]> = {};
    competencies.forEach(c => {
        const dept = c.department_name || 'Unassigned';
        if (!grouped[dept]) grouped[dept] = [];
        grouped[dept].push(c);
    });

    return (
        <div className="space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <Book size={24} className="text-brand-600" />
                        Competency
                    </h2>
                </div>
                {isAuthorized && (
                    <button
                        onClick={() => { setShowForm(true); setEditMode(null); setFormData({ ...formData, name: '' }); }}
                        className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 font-semibold text-sm shadow-sm transition-all"
                    >
                        <Plus size={18} /> Add Competency
                    </button>
                )}
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex justify-between items-center">
                    <span>{error}</span>
                    <button onClick={() => setError('')}><X size={16} /></button>
                </div>
            )}
            {success && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex justify-between items-center">
                    <span>{success}</span>
                    <button onClick={() => setSuccess('')}><X size={16} /></button>
                </div>
            )}

            {showForm && (
                <div className="bg-white p-6 rounded-2xl shadow-lg border border-surface-200">
                    <h3 className="text-base font-bold text-gray-900 mb-4">{editMode ? 'Edit Competency' : 'Add New Competency'}</h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Competency Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                                    placeholder="Enter competency name..."
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button type="submit" className="px-5 py-2 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 shadow-sm">Save Competency</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-surface-200 overflow-hidden">
                <div className="divide-y divide-surface-100">
                    {Object.entries(grouped).map(([dept, deptCompetencies]) => (
                        <div key={dept} className="bg-white">
                            <div className="px-6 py-4 bg-surface-50/50 border-b border-surface-100 flex items-center gap-3">
                                <div className="p-2 bg-brand-100 text-brand-600 rounded-lg">
                                    <Award size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900">{dept}</h3>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">{deptCompetencies.length} Competencies</p>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left border-collapse">
                                    <thead className="bg-surface-50 border-b border-surface-100">
                                        <tr>
                                            <th className="px-6 py-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-16">Sr.No</th>
                                            <th className="px-6 py-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Competency Name</th>
                                            {isAuthorized && (
                                                <th className="px-6 py-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider text-right w-24">Actions</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 bg-white">
                                        {deptCompetencies.map((c, index) => (
                                            <tr key={c.id} className="hover:bg-surface-50 transition-colors group">
                                                <td className="px-6 py-4 text-gray-500 font-medium">
                                                    {index + 1}
                                                </td>
                                                <td className="px-6 py-4 text-gray-700 text-sm leading-relaxed">
                                                    {c.competency_name}
                                                </td>
                                                {isAuthorized && (
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <button
                                                                onClick={() => { setEditMode(c); setFormData({ departmentId: c.department_id, name: c.competency_name }); setShowForm(true); }}
                                                                className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                                                title="Edit"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(c.id)}
                                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                    {Object.keys(grouped).length === 0 && !loading && (
                        <div className="p-12 text-center text-gray-400">
                            <Package size={40} className="mx-auto mb-3 opacity-20" />
                            <p>No competencies found.</p>
                        </div>
                    )}
                    {loading && (
                        <div className="p-12 text-center text-gray-400">Loading data...</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CompetencyMatrix;