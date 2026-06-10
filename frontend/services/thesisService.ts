import { BaseService } from './baseService';

export interface ThesisTopic {
    id: number;
    student_id: number;
    main_topic: string;
    status: 'PENDING_FACULTY' | 'APPROVED' | 'REJECTED';
    faculty_remarks?: string;
    submitted_at?: string;
    approved_at?: string;
    student_name?: string;
    department_name?: string;
    created_at: string;
    updated_at: string;
}

export interface ThesisDiscussionEntry {
    id: number;
    thesis_topic_id: number;
    start_date: string;
    end_date: string;
    detail_of_discussion: string;
    status: 'DRAFT' | 'PENDING_FACULTY' | 'APPROVED' | 'REJECTED';
    faculty_remarks?: string;
    main_topic?: string;
    student_id?: number;
    student_name?: string;
    department_name?: string;
    created_at: string;
    updated_at: string;
}

export const ThesisService = {
    getMyTopic: async (): Promise<ThesisTopic | null> => {
        return BaseService.get<ThesisTopic | null>('/thesis/topic');
    },

    createOrUpdateMyTopic: async (main_topic: string): Promise<{ message: string; id?: number }> => {
        return BaseService.post<{ message: string; id?: number }>('/thesis/topic', { main_topic });
    },

    getMyEntries: async (): Promise<ThesisDiscussionEntry[]> => {
        return BaseService.get<ThesisDiscussionEntry[]>('/thesis/entries');
    },

    createMyEntry: async (data: Pick<ThesisDiscussionEntry, 'start_date' | 'end_date' | 'detail_of_discussion'>): Promise<{ message: string; id: number }> => {
        return BaseService.post<{ message: string; id: number }>('/thesis/entries', data);
    },
    updateMyEntry: async (id: number, data: Pick<ThesisDiscussionEntry, 'start_date' | 'end_date' | 'detail_of_discussion'>): Promise<{ message: string }> => {
        return BaseService.put<{ message: string }>(`/thesis/entries/${id}`, data);
    },

    deleteMyEntry: async (id: number): Promise<void> => {
        return BaseService.delete<void>(`/thesis/entries/${id}`);
    },

    // Faculty/Guide methods (as implemented in backend thesisRoutes.js)
    getPendingThesisTopics: async (): Promise<ThesisTopic[]> => {
        return BaseService.get<ThesisTopic[]>('/thesis/topics/pending');
    },

    getThesisTopics: async (status?: ThesisTopic['status']): Promise<ThesisTopic[]> => {
        const query = status ? `?status=${encodeURIComponent(status)}` : '';
        return BaseService.get<ThesisTopic[]>(`/thesis/topics${query}`);
    },

    getThesisEntriesForReview: async (status?: ThesisDiscussionEntry['status']): Promise<ThesisDiscussionEntry[]> => {
        const query = status ? `?status=${encodeURIComponent(status)}` : '';
        return BaseService.get<ThesisDiscussionEntry[]>(`/thesis/entries/review${query}`);
    },

    approveThesisTopic: async (id: number, faculty_remarks?: string): Promise<void> => {
        return BaseService.patch<void>(`/thesis/topic/${id}/approve`, { faculty_remarks });
    },

    rejectThesisTopic: async (id: number, faculty_remarks?: string): Promise<void> => {
        return BaseService.patch<void>(`/thesis/topic/${id}/reject`, { faculty_remarks });
    },

    approveThesisEntry: async (id: number, faculty_remarks?: string): Promise<void> => {
        return BaseService.patch<void>(`/thesis/entry/${id}/approve`, { faculty_remarks });
    },

    rejectThesisEntry: async (id: number, faculty_remarks?: string): Promise<void> => {
        return BaseService.patch<void>(`/thesis/entry/${id}/reject`, { faculty_remarks });
    }
};
