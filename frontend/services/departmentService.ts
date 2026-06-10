import { UserRole } from '../types';
import { BaseService } from './baseService';

export interface Department {
    id: number;
    name: string;
    organization_id: number;
    hod_id: number | null;
    code?: string;
    description?: string;
}

export const DepartmentService = {
    getDepartments: async (filters: { search?: string; page?: number; limit?: number } = {}): Promise<any> => {
        const queryString = BaseService.buildQueryParams(filters);
        return BaseService.get<any>(`/departments${queryString}`);
    },

    createDepartment: async (data: Partial<Department>): Promise<Department> => {
        return BaseService.post<Department>('/departments', data);
    },

    updateDepartment: async (deptId: number, data: Partial<Department>): Promise<void> => {
        return BaseService.patch<void>(`/departments/${deptId}`, data);
    }
};
