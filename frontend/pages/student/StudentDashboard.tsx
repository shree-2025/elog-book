import React, { useEffect, useState } from 'react';
import {
    BookOpen,
    CheckCircle2,
    Clock,
    AlertCircle,
    BarChart3,
    ChevronRight,
    TrendingUp,
    LayoutDashboard
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';
import { LogService } from '../../services/logService';
import { User, LogEntry, LogStatus } from '../../types';

interface StudentDashboardProps {
    user: User;
    onSelectSection?: (sectionId: number) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onSelectSection }) => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await LogService.getLogs(user);
                setLogs(data);
            } catch (error) {
                console.error('Error fetching logs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [user]);

    const stats = {
        total: logs.length,
        approved: logs.filter(l => l.status === LogStatus.APPROVED).length,
        pending: logs.filter(l => l.status.includes('PENDING')).length,
        rejected: logs.filter(l => l.status === LogStatus.REJECTED).length,
    };

    const chartData = [
        { name: 'Approved', value: stats.approved, color: '#10B981' },
        { name: 'Pending', value: stats.pending, color: '#3B82F6' },
        { name: 'Rejected', value: stats.rejected, color: '#EF4444' },
    ];

    return (
        <div className="p-4 md:p-5 space-y-4 animate-fade-in bg-slate-50 min-h-full overflow-hidden">


            {/* Stats Grid - Matching the image style */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="TOTAL LOGS"
                    value={stats.total}
                    icon={<BookOpen size={24} className="text-blue-600" />}
                    bgColor="bg-blue-50"
                    circleColor="bg-blue-100/50"
                />
                <StatCard
                    title="APPROVED"
                    value={stats.approved}
                    icon={<CheckCircle2 size={24} className="text-emerald-600" />}
                    bgColor="bg-emerald-50"
                    circleColor="bg-emerald-100/50"
                />
                <StatCard
                    title="PENDING"
                    value={stats.pending}
                    icon={<Clock size={24} className="text-amber-500" />}
                    bgColor="bg-amber-50"
                    circleColor="bg-amber-100/50"
                />
                <StatCard
                    title="REJECTED"
                    value={stats.rejected}
                    icon={<AlertCircle size={24} className="text-rose-600" />}
                    bgColor="bg-rose-50"
                    circleColor="bg-rose-100/50"
                />
            </div>

            {/* Progress Overview - Matching the image chart */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/30 p-5">
                <div className="flex items-center gap-2 mb-6">
                    <TrendingUp size={16} className="text-brand-600" />
                    <h2 className="text-base font-normal text-slate-800 tracking-tight">Progress Overview</h2>
                </div>

                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#64748B', fontSize: 12, fontWeight: 400 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#64748B', fontSize: 12, fontWeight: 400 }}
                            />
                            <Tooltip
                                cursor={{ fill: '#F8FAFC' }}
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                    padding: '12px'
                                }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, bgColor, circleColor }: { title: string, value: number, icon: React.ReactNode, bgColor: string, circleColor: string }) => (
    <div className="bg-white p-4 rounded-3xl shadow-lg shadow-slate-200/30 border border-slate-200 flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${bgColor} relative z-10 flex items-center justify-center`}>
                {React.cloneElement(icon as React.ReactElement, { size: 20 })}
            </div>
            <div className={`w-2 h-2 rounded-full ${bgColor} opacity-50`}></div>
        </div>
        <div>
            <p className="text-[9px] font-normal text-slate-400 uppercase tracking-widest mb-0.5">{title}</p>
            <p className="text-2xl font-normal text-slate-900 leading-none tracking-tight">{value}</p>
        </div>
    </div>
);

export default StudentDashboard;
