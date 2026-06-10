import { BaseService } from './baseService';

export interface Batch {
    id: number;
    name: string;
    status: 'ACTIVE' | 'INACTIVE';
    created_at?: string;
}

export const BatchService = {
    getBatches: async (filters: { search?: string; page?: number; limit?: number } = {}): Promise<any> => {
        const queryString = BaseService.buildQueryParams(filters);
        return BaseService.get<any>(`/batches${queryString}`);
    },

    createBatch: async (name: string): Promise<Batch> => {
        return BaseService.post<Batch>('/batches', { name });
    },

    updateBatch: async (id: number, data: { name?: string; status?: 'ACTIVE' | 'INACTIVE' }): Promise<void> => {
        return BaseService.patch<void>(`/batches/${id}`, data);
    },

    deleteBatch: async (id: number): Promise<void> => {
        return BaseService.delete<void>(`/batches/${id}`);
    }
};
