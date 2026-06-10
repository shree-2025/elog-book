import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { Download, FileText, AlertCircle, RefreshCw } from 'lucide-react';
import { buildLogbookHtml, generateLogbookDynamic, generateLogbookBlob } from '../../utils/logbookGenerator';
import { OrganizationService } from '../../services/organizationService';
import { UserService } from '../../services/userService';
import { LogbookStructureService, LogSection } from '../../services/logbookStructureService';
import { AetcomSkillsService } from '../../services/aetcomSkillsService';
import { FeedbackService } from '../../services/feedbackService';
import { LogService } from '../../services/logService';

interface DownloadPageProps {
    user: User;
}

const DownloadPage: React.FC<DownloadPageProps> = ({ user }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [orgData, setOrgData] = useState<any>(null);
    const [logStructure, setLogStructure] = useState<LogSection[]>([]);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [freshUser, setFreshUser] = useState<User | null>(null);

    useEffect(() => {
        const fetchOrgAndStructure = async () => {
            try {
                const data = await OrganizationService.getOrganization();
                setOrgData(data);
            } catch (err) {
                console.error("Failed to fetch organization data:", err);
            }

            try {
                // Ensure we have the latest user bio-data
                const profile = await UserService.getProfile();
                if (profile) {
                    const hydrated = { ...user, ...profile };
                    setFreshUser(hydrated);
                }
            } catch (err) {
                console.error("Failed to fetch fresh profile:", err);
                setFreshUser(user);
            }

            try {
                const deptId = user.departmentId || (user as any).department_id || (user as any).departmentId;

                if (deptId) {
                    const structure = await LogbookStructureService.getStructure(Number(deptId));
                    setLogStructure(structure);
                }
            } catch (err) {
                console.error("Failed to fetch log structure:", err);
            }
        };
        fetchOrgAndStructure();
    }, [user]);

    const loadPdfPreview = async () => {
        if (!orgData || logStructure.length === 0) return;

        setIsGeneratingPdf(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${import.meta.env.VITE_API_URL}/logs`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            let approvedLogs = [];
            if (res.ok) {
                const data = await res.json();
                approvedLogs = (Array.isArray(data) ? data : []).filter((log: any) => {
                    const normalized = String(log?.status || '').trim().toUpperCase();
                    // Include APPROVED, PENDING_FACULTY, and potentially others for preview purposes
                    return normalized === 'APPROVED' || normalized === 'PENDING_FACULTY' || normalized === 'SUBMITTED' || normalized === 'PENDING';
                });
            }

            const currentUser = freshUser || user;
            const allLogs = approvedLogs;

            const combinedMap = await AetcomSkillsService.getStudentGrades(currentUser.id);

            const feedbackData = await FeedbackService.getFeedback();

            const pdfBlob = await generateLogbookBlob(currentUser, allLogs, currentUser.department, orgData, logStructure, combinedMap, feedbackData || undefined);

            if (pdfUrl) URL.revokeObjectURL(pdfUrl);
            const newUrl = URL.createObjectURL(pdfBlob);
            setPdfUrl(newUrl);
        } catch (err) {
            console.error("Failed to generate PDF preview:", err);
            setError("Failed to generate professional PDF preview.");
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    useEffect(() => {
        if (orgData && logStructure.length > 0) {
            loadPdfPreview();
        }
        return () => {
            if (pdfUrl) URL.revokeObjectURL(pdfUrl);
        };
    }, [user, orgData, logStructure]);

    const handleDownload = async () => {
        if (pdfUrl) {
            const link = document.createElement('a');
            link.href = pdfUrl;
            link.download = `Logbook_${user.name.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            await loadPdfPreview();
        }
    };

    return (
        <div className="relative h-[calc(100vh-100px)] animate-fade-in flex flex-col bg-slate-900 overflow-hidden">
            {/* Premium Header */}
            <div className="px-6 py-4 bg-slate-800/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between z-10 shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center border border-brand-500/20">
                        <FileText className="text-brand-400" size={20} />
                    </div>
                    <div>
                        <h2 className="text-white font-semibold text-base leading-tight">Logbook Digital Copy</h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-brand-400 bg-brand-400/10 px-1.5 py-0.5 rounded">Preview Mode</span>
                            <span className="text-[11px] text-slate-500">Official Departmental Format</span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button
                        onClick={loadPdfPreview}
                        disabled={isGeneratingPdf}
                        className="p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                        title="Refresh Preview"
                    >
                        <RefreshCw className={isGeneratingPdf ? 'animate-spin' : ''} size={20} />
                    </button>
                    
                    <button
                        onClick={handleDownload}
                        disabled={!pdfUrl || isGeneratingPdf}
                        className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all shadow-lg shadow-brand-900/40 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Download size={18} />
                        <span>Download PDF</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 relative bg-slate-800/50">
                {isGeneratingPdf ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-4 bg-slate-900/50 backdrop-blur-sm z-20">
                        <div className="relative">
                            <div className="absolute inset-0 blur-2xl bg-brand-500/20 animate-pulse rounded-full"></div>
                            <RefreshCw className="animate-spin text-brand-400 relative" size={48} strokeWidth={1.5} />
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <span className="font-bold text-lg text-slate-200 uppercase tracking-[0.2em] animate-pulse">Generating PDF</span>
                            <span className="text-xs text-slate-500 mt-1">Assembling logs and generating certificate signatures...</span>
                        </div>
                    </div>
                ) : pdfUrl ? (
                    <div className="w-full h-full flex justify-center bg-slate-900/30">
                        <div className="w-full h-full shadow-2xl shadow-black/50 overflow-hidden">
                            <iframe
                                src={`${pdfUrl}#toolbar=0&navpanes=0`}
                                className="w-full h-full bg-white"
                                title="Logbook PDF Preview"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                        <FileText size={64} strokeWidth={1} />
                        <div className="text-center">
                            <p className="font-bold text-slate-300">Initializing PDF Engine</p>
                            <p className="text-sm">Fetching your logbook structure...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DownloadPage;
