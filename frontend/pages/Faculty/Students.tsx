import React, { useEffect, useState } from 'react';
import {
    Users,
    Search,
    Filter,
    GraduationCap,
    Eye,
    ChevronRight,
    ArrowUpRight,
    Mail,
    Phone,
    MapPin,
    BookOpen,
    CheckCircle2,
    Clock,
    MoreHorizontal
} from 'lucide-react';
import { UserService } from '../../services/userService';
import { LogService } from '../../services/logService';
import { User, UserRole, LogStatus } from '../../types';

interface FacultyStudentsProps {
    user: User;
}

export const FacultyStudents: React.FC<FacultyStudentsProps> = ({ user }) => {
    const [students, setStudents] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

    useEffect(() => {
        fetchStudents();
    }, [user]);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            // For now, fetch all users and filter by department and role
            // In a real app, this should be a dedicated API call for "My Students"
            const allUsers = await UserService.getUsers();
            const deptStudents = allUsers.filter(u =>
                u.role === UserRole.STUDENT &&
                u.department === user.department
            );
            setStudents(deptStudents);
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (s.student_id || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'ALL' || s.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="p-4 md:p-5 space-y-4 animate-fade-in bg-slate-50 min-h-screen">
            {/* Header Area */}
            <div className="bg-white p-4 md:p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Left: Title */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600 shadow-sm border border-brand-100">
                            <Users size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">My Students</h1>
                            <p className="text-[12px] text-slate-500 font-medium">Manage and monitor student logs</p>
                        </div>
                    </div>

                    {/* Middle: Search */}
                    <div className="flex-1 max-w-2xl relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search students by name, email or ID..."
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:bg-white focus:border-brand-500 transition-all shadow-inner"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* Right: Filters */}
                    <div className="flex items-center gap-3">
                        <div className="bg-slate-50 p-1.5 rounded-2xl border border-slate-100 flex shadow-inner">
                            <button
                                onClick={() => setFilterStatus('ALL')}
                                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filterStatus === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilterStatus('ACTIVE')}
                                className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${filterStatus === 'ACTIVE' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Active
                            </button>
                        </div>
                        <button className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm group">
                            <Filter size={20} className="group-hover:rotate-12 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Students List Table */}
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Batch</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Logs</th>
                                <th className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="h-10 bg-slate-100 rounded-xl w-32" /></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-slate-50 rounded w-48" /></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-slate-50 rounded w-32" /></td>
                                        <td className="px-6 py-4"><div className="h-4 bg-slate-50 rounded w-24" /></td>
                                        <td className="px-6 py-4"><div className="h-6 bg-slate-50 rounded-full w-20" /></td>
                                        <td className="px-6 py-4"><div className="h-6 bg-slate-50 rounded-full w-16" /></td>
                                    </tr>
                                ))
                            ) : filteredStudents.length > 0 ? (
                                filteredStudents.map((student) => (
                                    <StudentRow key={student.id} student={student} />
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20">
                                        <div className="flex flex-col items-center justify-center text-slate-400 space-y-4">
                                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                                                <Users size={40} className="text-slate-200" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-lg font-bold text-slate-900">No students found</p>
                                                <p className="text-sm font-medium">Try adjusting your search or filters</p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StudentRow: React.FC<{ student: User }> = ({ student }) => (
    <tr className="hover:bg-slate-50/50 transition-colors group">
        <td className="px-6 py-4">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 font-black text-sm border border-brand-100 shadow-sm group-hover:scale-105 transition-transform">
                    {student.name.charAt(0)}
                </div>
                <div>
                    <h3 className="text-sm font-black text-slate-900 leading-tight">{student.name}</h3>
                </div>
            </div>
        </td>
        <td className="px-6 py-4">
            <div className="flex items-center gap-2 text-slate-500">
                <Mail size={14} className="text-slate-400" />
                <span className="text-xs font-medium">{student.email}</span>
            </div>
        </td>
        <td className="px-6 py-4">
            <span className="text-xs font-bold text-slate-700">{student.department}</span>
        </td>
        <td className="px-6 py-4">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{student.batch || '2024 Batch'}</span>
        </td>
        <td className="px-6 py-4">
            <div className="flex items-center gap-2">
                <div className="flex flex-col items-center px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] font-black text-slate-900">42</span>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">Total</span>
                </div>
                <div className="flex flex-col items-center px-2 py-1 bg-amber-50 rounded-lg border border-amber-100">
                    <span className="text-[10px] font-black text-amber-700">5</span>
                    <span className="text-[8px] font-black text-amber-400 uppercase tracking-tighter">Pend</span>
                </div>
            </div>
        </td>
        <td className="px-6 py-4">
            <div className={`inline-flex items-center px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter ${student.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {student.status}
            </div>
        </td>
    </tr>
);

export default FacultyStudents;
