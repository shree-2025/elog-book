import React, { useEffect, useState } from 'react';
import {
    Users,
    Clock,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    Search,
    Filter,
    ChevronRight,
    ArrowUpRight,
    FileText,
    Calendar
} from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';
import { LogService } from '../../services/logService';
import { User, LogEntry, LogStatus } from '../../types';

interface FacultyDashboardProps {
    user: User;
    mode?: 'DEPARTMENT' | 'FACULTY';
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({ user, mode }) => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                // Fetch logs for the faculty's department or assigned students
                const data = await LogService.getLogs(user, undefined, mode?.toLowerCase());
                setLogs(data);
            } catch (error) {
                console.error('Error fetching logs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [user, mode]);

    const stats = {
        pending: logs.filter(l => l.status.includes('PENDING')).length,
        approved: logs.filter(l => l.status === LogStatus.APPROVED).length,
        totalStudents: new Set(logs.map(l => l.studentId)).size,
        avgResponseTime: "1.2 Days" // Placeholder
    };

    const chartData = [
        { name: 'Mon', count: 12 },
        { name: 'Tue', count: 19 },
        { name: 'Wed', count: 15 },
        { name: 'Thu', count: 22 },
        { name: 'Fri', count: 30 },
        { name: 'Sat', count: 10 },
        { name: 'Sun', count: 8 },
    ];

    const pendingLogs = logs
        .filter(l => l.status.includes('PENDING'))
        .slice(0, 5);

    return (
        <div className="p-4 md:p-5 space-y-4 animate-fade-in bg-slate-50 min-h-screen overflow-hidden">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="PENDING REVIEWS"
                    value={stats.pending}
                    icon={<Clock size={24} className="text-amber-600" />}
                    bgColor="bg-amber-50"
                    trend="+12% from last week"
                    isTrendUp={true}
                />
                <StatCard
                    title="APPROVED TODAY"
                    value={stats.approved}
                    icon={<CheckCircle2 size={24} className="text-emerald-600" />}
                    bgColor="bg-emerald-50"
                    trend="+5% from yesterday"
                    isTrendUp={true}
                />
                <StatCard
                    title="ACTIVE STUDENTS"
                    value={stats.totalStudents}
                    icon={<Users size={24} className="text-blue-600" />}
                    bgColor="bg-blue-50"
                    trend="Steady"
                    isTrendUp={null}
                />
                <StatCard
                    title="AVG. REVIEW TIME"
                    value={stats.avgResponseTime}
                    icon={<AlertCircle size={24} className="text-rose-600" />}
                    bgColor="bg-rose-50"
                    trend="-2h from last month"
                    isTrendUp={true}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Activity Chart */}
                <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/30 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <TrendingUp size={16} className="text-brand-600" />
                            <h2 className="text-base font-black text-slate-800 tracking-tight">Review Activity</h2>
                        </div>
                        <select className="bg-slate-50 border-none text-[10px] font-bold text-slate-600 rounded-lg px-2 py-1 focus:ring-0">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>

                    <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '16px',
                                        border: 'none',
                                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                        padding: '12px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Pending Logs */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/30 p-5 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-black text-slate-800 tracking-tight">Pending Approval</h2>
                        <button className="text-[10px] font-bold text-brand-600 hover:text-brand-700 transition-colors">View All</button>
                    </div>

                    <div className="space-y-2 flex-1 overflow-y-auto pr-2 h-[220px] custom-scrollbar">
                        {pendingLogs.length > 0 ? pendingLogs.map((log) => (
                            <div key={log.id} className="group p-3 rounded-xl border border-slate-100 hover:border-brand-100 hover:bg-brand-50/30 transition-all cursor-pointer">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-0.5">
                                        <p className="text-[13px] font-bold text-slate-900 group-hover:text-brand-700 transition-colors leading-tight">{log.title}</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{log.studentName}</span>
                                            <span className="w-0.5 h-0.5 rounded-full bg-slate-300"></span>
                                            <span className="text-[9px] font-bold text-slate-400">{new Date(log.submissionDate || '').toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-100 group-hover:border-brand-200 transition-all">
                                        <ChevronRight size={12} className="text-slate-400 group-hover:text-brand-600" />
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-1">
                                <CheckCircle2 size={32} className="text-slate-200" />
                                <p className="text-xs font-medium">All caught up!</p>
                            </div>
                        )}
                    </div>

                    <button className="mt-4 w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 flex items-center justify-center gap-2 group">
                        Review All Pending
                        <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>
            </div>


        </div>
    );
};

const StatCard: React.FC<{ title: string, value: string | number, icon: React.ReactNode, bgColor: string, trend: string, isTrendUp: boolean | null }> = ({ title, value, icon, bgColor, trend, isTrendUp }) => (
    <div className="bg-white p-4 rounded-3xl shadow-lg shadow-slate-200/30 border border-slate-200 flex flex-col justify-between group hover:-translate-y-0.5 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${bgColor} relative z-10 flex items-center justify-center`}>
                {React.cloneElement(icon as React.ReactElement, { size: 20 })}
            </div>
            {isTrendUp !== null && (
                <div className={`flex items-center gap-1 text-[9px] font-black ${isTrendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {trend}
                </div>
            )}
        </div>
        <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{title}</p>
            <p className="text-2xl font-black text-slate-900 leading-none tracking-tight">{value}</p>
        </div>
    </div>
);

const QuickActionCard: React.FC<{ title: string, description: string, icon: React.ReactNode, bgColor: string }> = ({ title, description, icon, bgColor }) => (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-brand-200 hover:shadow-xl hover:shadow-slate-200/50 transition-all cursor-pointer group">
        <div className={`w-12 h-12 rounded-2xl ${bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            {icon}
        </div>
        <h3 className="text-base font-black text-slate-900 mb-1">{title}</h3>
        <p className="text-xs text-slate-500 font-medium leading-relaxed">{description}</p>
    </div>
);

export default FacultyDashboard;
