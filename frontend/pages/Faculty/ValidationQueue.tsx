import React, { useEffect, useState } from 'react';
import {
    Search,
    CheckCircle2,
    XCircle,
    Clock,
    Filter,
    ChevronRight,
    ArrowLeft,
    Check,
    X,
    MessageSquare,
    User,
    Calendar,
    FileText,
    Users,
    ExternalLink
} from 'lucide-react';
import { LogService } from '../../services/logService';
import { ThesisService, ThesisDiscussionEntry, ThesisTopic } from '../../services/thesisService';
import { User as UserType, LogEntry, LogStatus } from '../../types';

interface ValidationQueueProps {
    user: UserType;
    mode?: 'DEPARTMENT' | 'FACULTY';
}

export const ValidationQueue: React.FC<ValidationQueueProps> = ({ user, mode }) => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [thesisTopics, setThesisTopics] = useState<ThesisTopic[]>([]);
    const [thesisEntries, setThesisEntries] = useState<ThesisDiscussionEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
    const [selectedLogIds, setSelectedLogIds] = useState<Set<string>>(new Set());
    const [selectedLogForReview, setSelectedLogForReview] = useState<LogEntry | null>(null);
    const [selectedThesisForReview, setSelectedThesisForReview] = useState<ThesisTopic | null>(null);
    const [selectedThesisEntryForReview, setSelectedThesisEntryForReview] = useState<ThesisDiscussionEntry | null>(null);
    const [remarks, setRemarks] = useState('');

    useEffect(() => {
        fetchLogs();
    }, [user, mode, statusFilter]);

    const fetchLogs = async () => {
        if (isFetching) return; // Prevent multiple simultaneous calls
        setIsFetching(true);
        setLoading(true);
        try {
            // Fetch regular logs
            const logData = await LogService.getLogs(user, undefined, mode?.toLowerCase());
            // Filter out thesis entries as they are handled separately by ThesisService calls below
            setLogs(logData.filter((l: any) => l.entry_source !== 'THESIS'));

            const thesisStatus = statusFilter === 'PENDING'
                ? 'PENDING_FACULTY'
                : statusFilter === 'APPROVED' || statusFilter === 'REJECTED'
                    ? statusFilter
                    : undefined;

            // Fetch thesis topics for selected tab
            try {
                const thesisData = thesisStatus
                    ? await ThesisService.getThesisTopics(thesisStatus as any)
                    : await ThesisService.getThesisTopics();
                console.log('Raw thesis TOPICS from backend:', thesisData);
                const uniqueThesisTopics = Array.from(new Map(thesisData.map(t => [t.id, t])).values());
                console.log('Unique thesis TOPICS after deduplication:', uniqueThesisTopics);
                setThesisTopics(uniqueThesisTopics);
            } catch (thesisError) {
                console.log('Failed to fetch thesis topics:', thesisError);
                setThesisTopics([]);
            }

            // Fetch thesis discussion entries for selected tab
            try {
                const entriesData = thesisStatus
                    ? await ThesisService.getThesisEntriesForReview(thesisStatus as any)
                    : await ThesisService.getThesisEntriesForReview();
                console.log('Raw thesis ENTRIES from backend:', entriesData);
                // Stronger deduplication using composite key to ensure uniqueness
                const uniqueEntries = Array.from(
                    new Map(
                        entriesData.map(e => [
                            `${e.id}-${e.thesis_topic_id}-${e.start_date}-${e.detail_of_discussion?.slice(0, 50)}`,
                            e
                        ])
                    ).values()
                );
                console.log('Unique thesis ENTRIES after deduplication:', uniqueEntries);
                setThesisEntries(uniqueEntries);
                console.log('Setting thesis entries to:', uniqueEntries.length, 'items');
            } catch (entriesError) {
                console.log('Failed to fetch thesis entries:', entriesError);
                setThesisEntries([]);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
            setIsFetching(false);
        }
    };

    const handleApproveThesis = async (thesisId: number) => {
        try {
            await ThesisService.approveThesisTopic(thesisId, remarks);
            fetchLogs();
        } catch (error) {
            console.error('Error approving thesis:', error);
        }
    };

    const handleRejectThesis = async (thesisId: number) => {
        try {
            await ThesisService.rejectThesisTopic(thesisId, remarks);
            fetchLogs();
        } catch (error) {
            console.error('Error rejecting thesis:', error);
        }
    };

    const handleApproveThesisEntry = async (entryId: number) => {
        try {
            await ThesisService.approveThesisEntry(entryId, remarks);
            fetchLogs();
        } catch (error) {
            console.error('Error approving thesis entry:', error);
        }
    };

    const handleRejectThesisEntry = async (entryId: number) => {
        try {
            await ThesisService.rejectThesisEntry(entryId, remarks);
            fetchLogs();
        } catch (error) {
            console.error('Error rejecting thesis entry:', error);
        }
    };

    const handleApprove = async (logId: string, remarks?: string) => {
        try {
            await LogService.updateLogStatus(logId, LogStatus.APPROVED, remarks || 'Approved via dashboard');
            fetchLogs();
            if (selectedLogIds.has(logId)) {
                const next = new Set(selectedLogIds);
                next.delete(logId);
                setSelectedLogIds(next);
            }
        } catch (error) {
            console.error('Error approving log:', error);
        }
    };

    const handleReject = async (logId: string, remarks?: string) => {
        try {
            await LogService.updateLogStatus(logId, LogStatus.REJECTED, remarks || 'Rejected via dashboard');
            fetchLogs();
            if (selectedLogIds.has(logId)) {
                const next = new Set(selectedLogIds);
                next.delete(logId);
                setSelectedLogIds(next);
            }
        } catch (error) {
            console.error('Error rejecting log:', error);
        }
    };

    const toggleLogSelection = (id: string) => {
        const next = new Set(selectedLogIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedLogIds(next);
    };

    const toggleAllSelection = () => {
        const allVisibleIds = [
            ...filteredLogs.map(l => l.id),
            ...filteredThesisTopics.map(t => `TT_${t.id}`),
            ...filteredThesisEntries.map(e => `TH_${e.id}`)
        ];

        if (selectedLogIds.size === allVisibleIds.length && allVisibleIds.length > 0) {
            setSelectedLogIds(new Set());
        } else {
            setSelectedLogIds(new Set(allVisibleIds));
        }
    };

    const handleBulkApprove = async (logIds: string[]) => {
        try {
            await Promise.all(logIds.map(id => LogService.updateLogStatus(id, LogStatus.APPROVED, 'Bulk approved')));
            fetchLogs();
            setSelectedLogIds(new Set());
        } catch (error) {
            console.error('Error bulk approving logs:', error);
        }
    };

    const handleBulkReject = async (logIds: string[]) => {
        try {
            await Promise.all(logIds.map(id => LogService.updateLogStatus(id, LogStatus.REJECTED, 'Bulk rejected')));
            fetchLogs();
            setSelectedLogIds(new Set());
        } catch (error) {
            console.error('Error bulk rejecting logs:', error);
        }
    };

    const studentMap = new Map<string, {
        name: string;
        email: string;
        pending: number;
        approved: number;
        rejected: number;
        total: number;
        department: string;
    }>();

    // Process regular logs
    logs.forEach(log => {
        const studentId = String(log.studentId);
        if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
                name: log.studentName,
                email: log.studentEmail || '',
                pending: 0,
                approved: 0,
                rejected: 0,
                total: 0,
                department: log.studentDepartment || log.department || 'General'
            });
        }
        const stats = studentMap.get(studentId)!;
        stats.total++;
        if (log.status.includes('PENDING')) stats.pending++;
        else if (log.status === 'APPROVED') stats.approved++;
        else if (log.status === 'REJECTED') stats.rejected++;
    });

    // Process thesis topics
    thesisTopics.forEach(thesis => {
        const studentId = String(thesis.student_id);
        if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
                name: thesis.student_name || `Student ${thesis.student_id}`,
                email: '',
                pending: 0,
                approved: 0,
                rejected: 0,
                total: 0,
                department: thesis.department_name || 'General'
            });
        }
        const stats = studentMap.get(studentId)!;
        stats.total++;
        if (thesis.status === 'PENDING_FACULTY') stats.pending++;
        else if (thesis.status === 'APPROVED') stats.approved++;
        else if (thesis.status === 'REJECTED') stats.rejected++;
    });

    // Process thesis discussion entries
    thesisEntries.forEach(entry => {
        // Skip entries without valid IDs to prevent processing duplicates
        if (!entry.id) {
            console.warn('Skipping thesis entry without ID:', entry);
            return;
        }
        const studentId = String(entry.student_id || '');
        if (!studentId) return;
        if (!studentMap.has(studentId)) {
            studentMap.set(studentId, {
                name: entry.student_name || `Student ${studentId}`,
                email: '',
                pending: 0,
                approved: 0,
                rejected: 0,
                total: 0,
                department: entry.department_name || 'General'
            });
        }
        const stats = studentMap.get(studentId)!;
        stats.total++;
        if (String(entry.status).includes('PENDING')) stats.pending++;
        else if (entry.status === 'APPROVED') stats.approved++;
        else if (entry.status === 'REJECTED') stats.rejected++;
    });

    const filteredLogs = logs.filter(log => {
        // NOTE: Backend now handles Moderator/Guide exclusive visibility logic.
        // We only need to apply local filters (student selection, status, search).
        const matchesStudent = !selectedStudent || String(log.studentId) === selectedStudent;
        const matchesStatus = statusFilter === 'ALL' ||
            (statusFilter === 'PENDING' && log.status.includes('PENDING')) ||
            log.status === statusFilter;
        const matchesSearch = (log.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (log.studentName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (log.topic || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStudent && matchesStatus && matchesSearch;
    });

    const filteredThesisEntries = thesisEntries.filter(entry => {
        // Additional filter to prevent processing invalid entries
        if (!entry.id) return false;
        const studentId = String(entry.student_id || '');
        const matchesStudent = !selectedStudent || studentId === selectedStudent;
        const matchesStatus = statusFilter === 'ALL' ||
            (statusFilter === 'PENDING' && String(entry.status).includes('PENDING')) ||
            entry.status === statusFilter;
        const matchesSearch = (entry.main_topic || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (entry.student_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (entry.detail_of_discussion || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStudent && matchesStatus && matchesSearch;
    });

    const filteredThesisTopics = thesisTopics.filter(thesis => {
        const studentId = String(thesis.student_id);
        const matchesStudent = !selectedStudent || studentId === selectedStudent;
        const matchesStatus = statusFilter === 'ALL' ||
            (statusFilter === 'PENDING' && thesis.status === 'PENDING_FACULTY') ||
            thesis.status === statusFilter;
        const matchesSearch = (thesis.main_topic || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (thesis.student_name || `Student ${thesis.student_id}`).toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStudent && matchesStatus && matchesSearch;
    });

    function StatusBadge({ status }: { status: string }) {
        const colors = status.includes('PENDING') ? 'bg-amber-100 text-amber-700 border-amber-200' :
                       status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                       'bg-rose-100 text-rose-700 border-rose-200';
        return <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border ${colors} uppercase tracking-wider`}>{status}</span>;
    }

    return (
        <div className="p-4 md:p-5 space-y-4 animate-fade-in bg-slate-50 min-h-screen pb-32">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                {/* Name/Title */}
                <div className="flex items-center gap-3 shrink-0">
                    {selectedStudent ? (
                        <button
                            onClick={() => {
                                setSelectedStudent(null);
                                setSelectedLogIds(new Set());
                            }}
                            className="p-1.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all shadow-sm"
                        >
                            <ArrowLeft size={18} />
                        </button>
                    ) : (
                        <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 shadow-sm border border-brand-100">
                            <FileText size={20} />
                        </div>
                    )}
                    <div>
                        <h1 className="text-xl font-black text-slate-950 tracking-tight leading-tight">
                            Logbook Entries
                            {selectedStudent && (
                                <span className="text-slate-400 font-medium ml-2">/ {studentMap.get(selectedStudent)?.name}</span>
                            )}
                        </h1>
                        <p className="text-[11px] text-slate-500 font-medium">
                            {selectedStudent ? 'View and validate log entries' : 'Manage student logbook submissions'}
                        </p>
                    </div>
                </div>

                {/* Search Bar (Hidden when student selected to match image) */}
                {!selectedStudent && (
                    <div className="flex-1 max-w-xl">
                        <div className="bg-white p-2 px-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3 group focus-within:border-brand-500 transition-all">
                            <Search size={18} className="text-slate-400 group-focus-within:text-brand-600 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by title or student name..."
                                className="w-full bg-transparent border-none text-xs font-medium focus:ring-0 p-0"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Filter */}
                <div className={`p-1 rounded-xl border border-slate-200 flex shadow-sm shrink-0 ${selectedStudent ? 'bg-slate-100/50' : 'bg-white'}`}>
                    {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setStatusFilter(f as any)}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${statusFilter === f ? 'bg-white text-brand-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            {!selectedStudent ? (
                /* Student Selection Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {Array.from(studentMap.entries()).map(([id, stats]) => (
                        <div
                            key={id}
                            onClick={() => setSelectedStudent(id)}
                            className="bg-white p-5 rounded-[1.5rem] border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-brand-100/20 transition-all cursor-pointer group relative overflow-hidden"
                        >
                            {/* Shadow background icons */}
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                                <Users size={80} className="text-slate-900" />
                            </div>

                            {/* Header: Avatar + Info */}
                            <div className="flex items-center gap-3 mb-5">
                                <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 font-black text-xl border border-brand-100 shadow-inner group-hover:scale-105 transition-transform">
                                    {stats.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-[15px] font-black text-slate-900 truncate leading-tight group-hover:text-brand-600 transition-colors">{stats.name}</h4>
                                    <p className="text-[11px] font-bold text-slate-400 truncate">{stats.email}</p>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-3 gap-2 mb-6">
                                <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-2 text-center">
                                    <p className="text-sm font-black text-amber-600 leading-none mb-1">{stats.pending}</p>
                                    <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Pend</p>
                                </div>
                                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-2 text-center">
                                    <p className="text-sm font-black text-emerald-600 leading-none mb-1">{stats.approved}</p>
                                    <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Appr</p>
                                </div>
                                <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-2 text-center">
                                    <p className="text-sm font-black text-rose-600 leading-none mb-1">{stats.rejected}</p>
                                    <p className="text-[8px] font-black text-rose-500 uppercase tracking-widest">Rej</p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                <span className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-lg text-[9px] font-black uppercase tracking-widest border border-slate-200">
                                    {stats.department}
                                </span>
                                <ChevronRight size={16} className="text-slate-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                /* Individual Log Review List (Table View) */
                <div className="space-y-4 w-full">
                    {selectedLogIds.size > 0 && (
                        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-fade-in-up flex justify-center w-full px-4">
                            <div className="bg-slate-900/95 backdrop-blur-md text-white px-8 py-4 rounded-[2.5rem] flex items-center justify-between shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-slate-700/50 min-w-[500px] max-w-4xl">
                                <div className="flex items-center gap-5">
                                    <div className="w-10 h-10 bg-brand-500 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg shadow-brand-500/20">
                                        {selectedLogIds.size}
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-black uppercase tracking-[0.2em] leading-none mb-1 text-brand-400">Selection Active</p>
                                        <p className="text-[13px] text-white font-bold">{selectedLogIds.size} entries ready for action</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => handleBulkApprove(Array.from(selectedLogIds))}
                                        className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95"
                                    >
                                        <CheckCircle2 size={16} />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleBulkReject(Array.from(selectedLogIds))}
                                        className="px-6 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg shadow-rose-500/20 active:scale-95"
                                    >
                                        <XCircle size={16} />
                                        Reject
                                    </button>
                                    <div className="w-px h-6 bg-slate-700 mx-3"></div>
                                    <button
                                        onClick={() => setSelectedLogIds(new Set())}
                                        className="text-xs font-black text-slate-400 hover:text-white uppercase tracking-widest px-3 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-fade-in-up w-full">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="p-4 w-12 text-center">
                                            <input
                                                type="checkbox"
                                                checked={selectedLogIds.size === (filteredLogs.length + filteredThesisTopics.length + filteredThesisEntries.length) && (filteredLogs.length + filteredThesisTopics.length + filteredThesisEntries.length) > 0}
                                                onChange={toggleAllSelection}
                                                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                                            />
                                        </th>
                                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Section Name</th>
                                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Activity Name</th>
                                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredLogs.length > 0 || filteredThesisTopics.length > 0 || filteredThesisEntries.length > 0 ? (
                                        <>
                                            {filteredLogs.map((log) => (
                                                <tr key={log.id} className={`hover:bg-slate-50/50 transition-colors group ${selectedLogIds.has(log.id) ? 'bg-brand-50/30' : ''}`}>
                                                    <td className="p-4 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedLogIds.has(log.id)}
                                                            onChange={() => toggleLogSelection(log.id)}
                                                            className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold border border-slate-200 shadow-sm">
                                                            {log.sectionName || 'Academic'}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="space-y-0.5">
                                                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight truncate max-w-[200px]">{log.activityName || 'Theory Lectures Attended'}</p>
                                                            <p className="text-[13px] font-black text-slate-900 leading-tight">{log.title || log.topic}</p>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="text-[11px] font-bold text-slate-600">{new Date(log.date).toLocaleDateString()}</p>
                                                    </td>
                                                    <td className="p-4">
                                                        <StatusBadge status={log.status} />
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            onClick={() => setSelectedLogForReview(log)}
                                                            className="px-4 py-1.5 bg-white border border-brand-200 text-brand-600 rounded-lg text-[11px] font-black hover:bg-brand-50 transition-all shadow-sm"
                                                        >
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {filteredThesisTopics.map((thesis) => (
                                                <tr key={`thesis-${thesis.id}`} className="hover:bg-slate-50/50 transition-colors group">
                                                    <td className="p-4 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedLogIds.has(`TT_${thesis.id}`)}
                                                            onChange={() => toggleLogSelection(`TT_${thesis.id}`)}
                                                            className="w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <span className="px-2.5 py-1 bg-purple-100 text-purple-600 rounded-lg text-[10px] font-bold border border-purple-200 shadow-sm">
                                                            Thesis
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="space-y-0.5">
                                                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight truncate max-w-[200px]">{thesis.student_name || `Student ${thesis.student_id}`}</p>
                                                            <p className="text-[13px] font-black text-slate-900 leading-tight">{thesis.main_topic}</p>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="text-[11px] font-bold text-slate-600">{new Date(thesis.submitted_at || '').toLocaleDateString()}</p>
                                                    </td>
                                                    <td className="p-4">
                                                        <StatusBadge status={thesis.status === 'PENDING_FACULTY' ? 'PENDING_FACULTY' : thesis.status} />
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedLogForReview(null);
                                                                setSelectedThesisForReview(thesis);
                                                                setRemarks('');
                                                            }}
                                                            className="px-4 py-1.5 bg-white border border-purple-200 text-purple-600 rounded-lg text-[11px] font-black hover:bg-purple-50 transition-all shadow-sm"
                                                        >
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredThesisEntries.map((entry) => (
                                                <tr key={`thesis-entry-${entry.id}`} className="hover:bg-slate-50/50 transition-colors group">
                                                    <td className="p-4 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedLogIds.has(`TH_${entry.id}`)}
                                                            onChange={() => toggleLogSelection(`TH_${entry.id}`)}
                                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10px] font-bold border border-indigo-100 shadow-sm">
                                                            Research
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="space-y-0.5">
                                                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-tight truncate max-w-[240px]">THESIS DISCUSSION</p>
                                                            <p className="text-[13px] font-black text-slate-900 leading-tight truncate max-w-[320px]">{entry.main_topic || '-'}</p>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="text-[11px] font-bold text-slate-600">{new Date(entry.start_date).toLocaleDateString()}</p>
                                                    </td>
                                                    <td className="p-4">
                                                        <StatusBadge status={entry.status} />
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedLogForReview(null);
                                                                setSelectedThesisForReview(null);
                                                                setSelectedThesisEntryForReview(entry);
                                                                setRemarks('');
                                                            }}
                                                            className="px-4 py-1.5 bg-white border border-indigo-200 text-indigo-700 rounded-lg text-[11px] font-black hover:bg-indigo-50 transition-all shadow-sm"
                                                        >
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </>
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="p-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-slate-400 space-y-3">
                                                    <CheckCircle2 size={40} className="text-slate-200" />
                                                    <p className="text-base font-black text-slate-900">No logs found</p>
                                                    <p className="text-xs font-medium text-slate-500">Try adjusting your filters or search query</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Entry Detail Modal */}
            {selectedLogForReview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                        onClick={() => {
                            setSelectedLogForReview(null);
                            setRemarks('');
                        }}
                    />
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden relative animate-scale-in">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-950">Entry Details</h3>
                                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">{selectedLogForReview.sectionName} / {selectedLogForReview.activityName}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setSelectedLogForReview(null);
                                    setRemarks('');
                                }}
                                className="p-2 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            {/* Top Info Grid */}
                            <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Student Name</p>
                                    <p className="text-sm font-bold text-slate-900">{selectedLogForReview.studentName}</p>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Submission Date</p>
                                    <p className="text-sm font-bold text-slate-900">{new Date(selectedLogForReview.submissionDate).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {/* Main Title Section */}
                            <div className="space-y-1 border-b border-slate-100 pb-4">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    {selectedLogForReview.activityName?.toLowerCase().includes('lecture') ? 'Lectures Attended' : 
                                     selectedLogForReview.activityName?.toLowerCase().includes('workshop') ? 'Workshop Details' : 
                                     selectedLogForReview.activityName?.toLowerCase().includes('teaching activity') ? 'Teaching Activity' : 
                                     'Topic / Title'}
                                </p>
                                <p className="text-base font-black text-slate-950 leading-tight">{selectedLogForReview.title || selectedLogForReview.topic}</p>
                            </div>

                            {selectedLogForReview.meetingType && (
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Meeting Type</p>
                                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-black border border-blue-100 uppercase tracking-wider inline-block">
                                        {selectedLogForReview.meetingType}
                                    </span>
                                </div>
                            )}

                            {/* Description if available */}
                            {selectedLogForReview.caseDescription && (
                                <div className="space-y-2">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Description</p>
                                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 italic text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                                        "{selectedLogForReview.caseDescription}"
                                    </div>
                                </div>
                            )}

                            {/* Dynamic Activity Details Grid */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                                {selectedLogForReview.guestName && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Guest Name</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.guestName}</p>
                                    </div>
                                )}
                                {selectedLogForReview.guestDetails && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Guest Details</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.guestDetails}</p>
                                    </div>
                                )}
                                {selectedLogForReview.attendedBy && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Attended By</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.attendedBy}</p>
                                    </div>
                                )}
                                {selectedLogForReview.workshopType && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Workshop Type</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.workshopType}</p>
                                    </div>
                                )}
                                {selectedLogForReview.patient_id && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Patient ID</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.patient_id}</p>
                                    </div>
                                )}
                                {selectedLogForReview.presented_attended && (
                                    <div className="space-y-1">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Role</p>
                                        <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[9px] font-black border ${selectedLogForReview.presented_attended === 'Presented' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                            {selectedLogForReview.presented_attended}
                                        </span>
                                    </div>
                                )}
                                {selectedLogForReview.moderatorName && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Moderator</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.moderatorName}</p>
                                    </div>
                                )}
                                {selectedLogForReview.hospital_name && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Hospital</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.hospital_name}</p>
                                    </div>
                                )}
                                {selectedLogForReview.rotation_department && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rotation Dept.</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.rotation_department}</p>
                                    </div>
                                )}
                                {selectedLogForReview.achievement_type && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Achievement Type</p>
                                        <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded-lg text-[9px] font-black border border-amber-100 uppercase tracking-wider inline-block">
                                            {selectedLogForReview.achievement_type}
                                        </span>
                                    </div>
                                )}
                                {selectedLogForReview.patient_name && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Patient Name</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.patient_name}</p>
                                    </div>
                                )}
                                {selectedLogForReview.patient_age_gender && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Age / Gender</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.patient_age_gender}</p>
                                    </div>
                                )}
                                {selectedLogForReview.procedure_investigation && (
                                    <div className="col-span-2 space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Procedure / Investigation</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.procedure_investigation}</p>
                                    </div>
                                )}
                                {selectedLogForReview.duration && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.duration}</p>
                                    </div>
                                )}
                                {selectedLogForReview.location && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                                        <p className="text-sm font-bold text-slate-900">{selectedLogForReview.location}</p>
                                    </div>
                                )}
                                {(selectedLogForReview as any).category && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Category</p>
                                        <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-lg text-[9px] font-black border border-purple-100 uppercase tracking-wider inline-block">
                                            {(selectedLogForReview as any).category}
                                        </span>
                                    </div>
                                )}
                                {(selectedLogForReview as any).score && (
                                    <div className="space-y-0.5">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Score</p>
                                        <p className="text-sm font-bold text-slate-900">{(selectedLogForReview as any).score} / 10</p>
                                    </div>
                                )}
                            </div>

                            {/* Certificate In-Modal Preview */}
                            {selectedLogForReview.certificate_path && (
                                <div className="space-y-3 pt-4 border-t border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Evidence / Certificate Preview</p>
                                        <a 
                                            href={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${selectedLogForReview.certificate_path}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-[10px] font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                                        >
                                            <ExternalLink size={12} />
                                            Open in new tab
                                        </a>
                                    </div>
                                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center min-h-[200px]">
                                        {selectedLogForReview.certificate_path.toLowerCase().endsWith('.pdf') ? (
                                            <iframe 
                                                src={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${selectedLogForReview.certificate_path}#toolbar=0`}
                                                className="w-full h-[500px]"
                                                title="Certificate Preview"
                                            />
                                        ) : (
                                            <img 
                                                src={`${import.meta.env.VITE_API_URL?.replace('/api', '')}${selectedLogForReview.certificate_path}`}
                                                alt="Certificate"
                                                className="max-w-full h-auto max-h-[600px] object-contain shadow-2xl"
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                    const parent = target.parentElement;
                                                    if (parent) {
                                                        parent.innerHTML = '<div class="p-8 text-slate-400 text-xs font-bold">Failed to load preview</div>';
                                                    }
                                                }}
                                            />
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Remarks Input Field */}
                            <div className="space-y-2 pt-4 border-t border-slate-100">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Faculty Remarks</p>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Enter your remarks here..."
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none transition-all"
                                    rows={2}
                                />
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                            {selectedLogForReview.status.includes('PENDING') && (
                                <>
                                    <button
                                        onClick={() => {
                                            handleReject(selectedLogForReview.id, remarks);
                                            setSelectedLogForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-white border border-rose-200 text-rose-600 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-rose-50 transition-all shadow-sm"
                                    >
                                        Reject Entry
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleApprove(selectedLogForReview.id, remarks);
                                            setSelectedLogForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-brand-600 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-brand-700 transition-all shadow-lg shadow-brand-200"
                                    >
                                        Approve Entry
                                    </button>
                                </>
                            )}
                            {!selectedLogForReview.status.includes('PENDING') && (
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={selectedLogForReview.status} />
                                    <button
                                        onClick={() => {
                                            setSelectedLogForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg"
                                    >
                                        Close Details
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Thesis Detail Modal */}
            {selectedThesisForReview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                        onClick={() => {
                            setSelectedThesisForReview(null);
                            setRemarks('');
                        }}
                    />
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden relative animate-scale-in">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-950">Thesis Topic</h3>
                                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Research / Thesis</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setSelectedThesisForReview(null);
                                    setRemarks('');
                                }}
                                className="p-2 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Name</p>
                                    <p className="text-sm font-bold text-slate-900">{selectedThesisForReview.student_name || `Student ${selectedThesisForReview.student_id}`}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submission Date</p>
                                    <p className="text-sm font-bold text-slate-900">{new Date(selectedThesisForReview.submitted_at || '').toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Main Topic</p>
                                <p className="text-lg font-black text-slate-950 leading-tight">{selectedThesisForReview.main_topic}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</p>
                                    <p className="text-sm font-bold text-slate-900">{selectedThesisForReview.department_name || 'General'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                                    <StatusBadge status={selectedThesisForReview.status} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remarks</p>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Enter your remarks here..."
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none transition-all"
                                    rows={3}
                                />
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                            {selectedThesisForReview.status === 'PENDING_FACULTY' && (
                                <>
                                    <button
                                        onClick={() => {
                                            handleRejectThesis(selectedThesisForReview.id);
                                            setSelectedThesisForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-white border border-rose-200 text-rose-600 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-rose-50 transition-all shadow-sm"
                                    >
                                        Reject Topic
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleApproveThesis(selectedThesisForReview.id);
                                            setSelectedThesisForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-purple-600 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
                                    >
                                        Approve Topic
                                    </button>
                                </>
                            )}

                            {selectedThesisForReview.status !== 'PENDING_FACULTY' && (
                                <button
                                    onClick={() => {
                                        setSelectedThesisForReview(null);
                                        setRemarks('');
                                    }}
                                    className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg"
                                >
                                    Close Details
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Thesis Discussion Entry Modal */}
            {selectedThesisEntryForReview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
                        onClick={() => {
                            setSelectedThesisEntryForReview(null);
                            setRemarks('');
                        }}
                    />
                    <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden relative animate-scale-in">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-700">
                                    <FileText size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-950">Thesis Discussion</h3>
                                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Research / Thesis</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setSelectedThesisEntryForReview(null);
                                    setRemarks('');
                                }}
                                className="p-2 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Student Name</p>
                                    <p className="text-sm font-bold text-slate-900">{selectedThesisEntryForReview.student_name || '-'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</p>
                                    <p className="text-sm font-bold text-slate-900">{selectedThesisEntryForReview.department_name || 'General'}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Main Topic</p>
                                <p className="text-lg font-black text-slate-950 leading-tight">{selectedThesisEntryForReview.main_topic || '-'}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Start Date</p>
                                    <p className="text-sm font-bold text-slate-900">{new Date(selectedThesisEntryForReview.start_date).toLocaleDateString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">End Date</p>
                                    <p className="text-sm font-bold text-slate-900">{new Date(selectedThesisEntryForReview.end_date).toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Details Of Discussion</p>
                                <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                                    {selectedThesisEntryForReview.detail_of_discussion || '-'}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Remarks</p>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Enter your remarks here..."
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none transition-all"
                                    rows={3}
                                />
                            </div>
                        </div>

                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                            {String(selectedThesisEntryForReview.status).includes('PENDING') && (
                                <>
                                    <button
                                        onClick={() => {
                                            handleRejectThesisEntry(selectedThesisEntryForReview.id);
                                            setSelectedThesisEntryForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-white border border-rose-200 text-rose-600 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-rose-50 transition-all shadow-sm"
                                    >
                                        Reject Entry
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleApproveThesisEntry(selectedThesisEntryForReview.id);
                                            setSelectedThesisEntryForReview(null);
                                            setRemarks('');
                                        }}
                                        className="px-6 py-2.5 bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-indigo-800 transition-all shadow-lg shadow-indigo-200"
                                    >
                                        Approve Entry
                                    </button>
                                </>
                            )}

                            {!String(selectedThesisEntryForReview.status).includes('PENDING') && (
                                <button
                                    onClick={() => {
                                        setSelectedThesisEntryForReview(null);
                                        setRemarks('');
                                    }}
                                    className="px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg"
                                >
                                    Close Details
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StatusBadge = ({ status }: { status: string }) => {
    const isApproved = status === LogStatus.APPROVED;
    const isRejected = status === LogStatus.REJECTED;
    const isPending = status.includes('PENDING');

    return (
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 border w-fit ${isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                isRejected ? 'bg-rose-50 text-rose-700 border-rose-100' :
                    'bg-amber-50 text-amber-700 border-amber-100'
            }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isApproved ? 'bg-emerald-500' :
                    isRejected ? 'bg-rose-500' :
                        'bg-amber-500'
                }`} />
            {isApproved ? 'Approved' : isRejected ? 'Rejected' : status === 'PENDING_FACULTY' ? 'Review Pending' : 'Pending'}
        </div>
    );
};

export default ValidationQueue;
