import React, { useEffect, useState } from 'react';
import { User } from '../../types';
import { ReportService, DashboardStats } from '../../services/reportService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  Building, Users, UserCheck, FileText, BarChart3
} from 'lucide-react';
import { useError } from '../../components/common/GlobalErrorHandler';

interface AdminDashboardProps {
  user: User;
}

const LINE_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#64748b'
];

const AdminDashboardPage: React.FC<AdminDashboardProps> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [timeRange, setTimeRange] = useState<'today' | 'month' | '6months' | 'year'>('6months');
  const [loading, setLoading] = useState(false);
  const { showError } = useError();

  const rangeOptions = [
    { label: 'Today', value: 'today' },
    { label: 'Month', value: 'month' },
    { label: '6 Months', value: '6months' },
    { label: 'Year', value: 'year' },
  ];

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const statsData = await ReportService.getStats(timeRange);
        setStats(statsData);
      } catch (e: any) {
        showError(e.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [timeRange, showError]);

  if (!stats && loading) return <div className="p-8 text-center text-gray-500 text-sm">Loading admin dashboard...</div>;
  if (!stats) return null;

  return (
    <div className="max-w-full mx-auto p-4 md:p-5 animate-fade-in space-y-4 min-h-full overflow-hidden">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Departments"
          value={stats.totalDepartments || 0}
          icon={<Building size={20} />}
          bgColor="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatCard
          label="Total Faculty"
          value={stats.totalFaculty || 0}
          icon={<UserCheck size={20} />}
          bgColor="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          label="Total Students"
          value={stats.activeStudents || 0}
          icon={<Users size={20} />}
          bgColor="bg-purple-50"
          iconColor="text-purple-600"
        />
        <StatCard
          label="Total Logbooks"
          value={stats.totalLogs || 0}
          icon={<FileText size={20} />}
          bgColor="bg-blue-50"
          iconColor="text-blue-600"
        />
      </div>

      {/* Department Progress Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/30">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 size={18} className="text-brand-500" />
              Department-wise Progress
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Summary of log entries per department</p>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            {rangeOptions.map((opt) => (
              <button
                 key={opt.value}
                 onClick={() => setTimeRange(opt.value as any)}
                 className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                   timeRange === opt.value 
                     ? 'bg-white text-brand-600 shadow-sm' 
                     : 'text-gray-500 hover:text-gray-700'
                 }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-6">
          <div className={`h-[600px] w-full transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
            {stats.allDepartments && stats.allDepartments.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={(stats.allDepartments || []).map(name => ({
                    name,
                    count: stats.progressData.reduce((acc, curr) => acc + (curr[name] || 0), 0)
                  }))}
                  layout="vertical"
                  margin={{ left: 20, right: 30, top: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    type="number"
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category"
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#1e293b', fontSize: 10, fontWeight: 600 }}
                    width={150}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: 'none', 
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                      fontSize: '12px'
                    }} 
                  />
                  <Bar 
                    dataKey="count" 
                    name="Log Entries"
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                    animationDuration={1500}
                    fill="#10b981"
                  >
                    {(stats.allDepartments || []).map((name, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index % 2 === 0 ? '#10b981' : '#06b6d4'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm italic">
                {loading ? 'Fetching fresh data...' : 'No data available for this range'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, value, label, bgColor, iconColor }: any) => (
  <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-lg shadow-slate-200/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
    <div className="flex items-center justify-between mb-3">
      <div className={`p-2.5 rounded-xl ${bgColor} ${iconColor} relative z-10 flex items-center justify-center`}>
        {React.cloneElement(icon as React.ReactElement, { size: 20 })}
      </div>
      <div className={`w-2 h-2 rounded-full ${bgColor} opacity-50`}></div>
    </div>
    <div>
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
      <h4 className="text-2xl font-black text-slate-900 leading-none tracking-tight">{value}</h4>
    </div>
  </div>
);

export default AdminDashboardPage;
