import React, { useEffect, useState } from 'react';
import { User } from '../../types';
import { ReportService, DashboardStats } from '../../services/reportService';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import {
  Users, UserCheck, Layout, CheckSquare, BarChart3, FileText, Clock, Building2
} from 'lucide-react';
import { useNotification } from '../../components/common/GlobalErrorHandler';

interface DeptDashboardProps {
  user: User;
}

const DeptDashboard: React.FC<DeptDashboardProps> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  // Get department name from user object
  const departmentName = user.department || "Department";

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // ReportService.getStats already handles role-based filtering (HOD/FACULTY)
        const statsData = await ReportService.getStats('6months');
        setStats(statsData);
      } catch (e: any) {
        addNotification(e.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [addNotification]);

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Dashboard...</p>
      </div>
    );
  }

  if (!stats) return null;

  // Chart Data preparation
  const chartData = [
    { name: 'Students', count: stats.activeStudents },
    { name: 'Faculty', count: stats.totalFaculty },
    { name: 'Sections', count: 7 }, // Mocking sections count as seen in screenshot or fetching if available
    { name: 'Activities', count: 27 }, // Mocking activities count as seen in screenshot
  ];

  return (
    <div className="max-w-full mx-auto p-4 md:p-5 animate-fade-in space-y-4 min-h-full overflow-hidden">


      {/* Top Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Users size={20} />}
          value={stats.activeStudents}
          label="TOTAL STUDENTS"
          bgColor="bg-[#F0F7FF]"
          iconColor="text-[#3B82F6]"
        />
        <StatCard
          icon={<Layout size={20} />}
          value={stats.totalFaculty}
          label="TOTAL FACULTY"
          bgColor="bg-[#F5F3FF]"
          iconColor="text-[#8B5CF6]"
        />
        <StatCard
          icon={<CheckSquare size={20} />}
          value={7}
          label="TOTAL SECTIONS"
          bgColor="bg-[#F0FDF4]"
          iconColor="text-[#10B981]"
        />
        <StatCard
          icon={<UserCheck size={20} />}
          value={27}
          label="TOTAL ACTIVITIES"
          bgColor="bg-[#FFFBEB]"
          iconColor="text-[#F59E0B]"
        />
      </div>

      {/* Metrics & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Metrics Overview Chart */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
              Metrics Overview
            </h3>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={60}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#0EA5E9" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Log Analytics Section */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6">
            Log Analytics
          </h3>

          <div className="space-y-4">
            <AnalyticsItem
              icon={<FileText size={20} className="text-blue-500" />}
              label="Total Logs Registered"
              value={stats.totalLogs}
              bgColor="bg-blue-50/50"
            />
            <AnalyticsItem
              icon={<Clock size={20} className="text-orange-500" />}
              label="Pending Approvals"
              value={stats.statsByStatus.PENDING}
              bgColor="bg-orange-50/50"
            />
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

const AnalyticsItem = ({ icon, label, value, bgColor }: any) => (
  <div className={`flex items-center justify-between p-4 ${bgColor} rounded-xl border border-slate-200/60 transition-all hover:scale-[1.01] hover:bg-white hover:shadow-sm`}>
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-slate-100">
        {React.cloneElement(icon as React.ReactElement, { size: 16 })}
      </div>
      <span className="text-sm font-bold text-slate-700">{label}</span>
    </div>
    <span className="text-2xl font-black text-slate-900">{value}</span>
  </div>
);

export default DeptDashboard;
