import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, UserRole } from '../../types';
import { UserService } from '../../services/userService';
import { ReportService } from '../../services/reportService';
import { toastService } from '../../services/toastService';
import ToastContainer from '../../components/common/Toast';
import { 
  ArrowLeft, Download, FileText, Database, Shield, Layout, 
  ChevronRight, ExternalLink, HardDrive, FileSpreadsheet, FileCode,
  Search, Eye, AlertCircle, CheckCircle, Clock
} from 'lucide-react';

interface ReportData {
    totalUsers: number;
    activeUsers: number;
    totalLogs: number;
    pendingLogs: number;
    completedLogs: number;
    departments: any[];
    recentActivity: any[];
}

const AdminReports: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [reportData, setReportData] = useState<ReportData | null>(null);
    
    // UI Selection States
    const [selectedDept, setSelectedDept] = useState<string>('all');
    const [reportType, setReportType] = useState<string>('all_data');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            if (parsedUser.role === UserRole.ADMIN) {
                fetchReportData();
            } else {
                navigate('/login');
            }
        } else {
            navigate('/login');
        }
    }, []);

    const fetchReportData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [stats, auditTrail, users] = await Promise.all([
                ReportService.getStats('365'),
                ReportService.getAuditTrail(),
                UserService.getUsers()
            ]);

            setReportData({
                totalUsers: users.length,
                activeUsers: users.filter(u => u.status === 'ACTIVE').length,
                totalLogs: stats.totalLogs || 0,
                pendingLogs: stats.statsByStatus?.PENDING || 0,
                completedLogs: stats.statsByStatus?.APPROVED || 0,
                departments: stats.allDepartments || [],
                recentActivity: auditTrail.slice(0, 10)
            });
        } catch (err: any) {
            console.error('Failed to fetch report data:', err);
            setError('Failed to load report data');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadReport = async (format: 'excel' | 'csv' | 'full') => {
        setIsLoading(true);
        try {
            let data;
            let filename;
            
            if (format === 'full') {
                data = await ReportService.getBackupData();
                filename = `full_system_backup_${new Date().toISOString().split('T')[0]}.json`;
                downloadFile(data, filename, 'application/json');
            } else {
                data = await ReportService.getDepartmentReport(selectedDept, reportType);
                filename = `${selectedDept}_report_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'csv'}`;
                // For demonstration, we're using JSON download. In production, this would be a proper binary blob for Excel.
                downloadFile(data, filename, format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv');
            }
            
            toastService.success('Export Started', `Your ${format.toUpperCase()} file is being generated.`);
        } catch (err: any) {
            toastService.error('Export Failed', err.message || 'Unable to generate report.');
        } finally {
            setIsLoading(false);
        }
    };

    const downloadFile = (data: any, filename: string, mimeType: string) => {
        const blob = new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type: mimeType });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    };

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20 animate-fade-in">
            {/* Header Section */}
            <div className="bg-white border-b border-slate-200 mb-6 sticky top-0 z-10 backdrop-blur-md bg-white/80">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-brand-50 text-brand-600 rounded-xl">
                            <FileSpreadsheet size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-slate-900 tracking-tight">Reports & Backup</h1>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Download department-wise reports and backup data</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-xl transition-all border border-slate-200"
                    >
                        <ArrowLeft size={16} />
                        Back
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6">
                {/* Coming Soon Message */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-12 text-center space-y-6">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto border border-blue-200">
                            <FileSpreadsheet size={40} className="text-blue-600" />
                        </div>
                        
                        <div className="space-y-3">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Coming Soon</h2>
                            <p className="text-lg font-bold text-slate-600 max-w-md mx-auto leading-relaxed">
                                Advanced reports and backup features are currently under development.
                            </p>
                            <p className="text-sm font-medium text-slate-400 max-w-lg mx-auto">
                                We're working on powerful analytics, department-wise reports, and comprehensive backup solutions to help you manage your institution's data more effectively.
                            </p>
                        </div>
                        
                        <div className="flex items-center justify-center gap-4 pt-4">
                            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl">
                                <AlertCircle size={18} />
                                <span className="text-sm font-bold">Under Development</span>
                            </div>
                            <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-xl">
                                <Clock size={18} />
                                <span className="text-sm font-bold">Expected Soon</span>
                            </div>
                        </div>
                        
                        <div className="pt-6 border-t border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                For immediate data needs, please contact your system administrator
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            
            <ToastContainer />
        </div>
    );
};

export default AdminReports;
