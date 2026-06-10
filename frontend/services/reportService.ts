import { AuditLog } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export interface DashboardStats {
    totalLogs: number;
    totalDepartments: number;
    totalFaculty: number;
    statsByStatus: {
        APPROVED: number;
        PENDING: number;
        REJECTED: number;
    };
    logsByDept: Array<{ department: string; count: number }>;
    activeStudents: number;
    progressData: Array<Record<string, any>>;
    allDepartments?: string[];
}

export const ReportService = {
    getAuditTrail: async (): Promise<AuditLog[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/reports/audit`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch audit trail');
        }
        return response.json();
    },

    getStats: async (range?: string): Promise<DashboardStats> => {
        const token = localStorage.getItem('token');
        const url = new URL(`${API_URL}/reports/stats`);
        if (range) url.searchParams.append('range', range);

        const response = await fetch(url.toString(), {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch stats');
        }
        return response.json();
    },

    getDepartmentReport: async (dept: string, type: string): Promise<any> => {
        const token = localStorage.getItem('token');
        const url = new URL(`${API_URL}/reports/department`);
        url.searchParams.append('dept', dept);
        url.searchParams.append('type', type);

        const response = await fetch(url.toString(), {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch department report');
        }
        return response.json();
    },

    getBackupData: async (): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/reports/backup`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch backup data');
        }
        return response.json();
    }
};
