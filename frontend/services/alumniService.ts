import { BaseService } from './baseService';

export const AlumniService = {
  getAlumni: async (filters: { search?: string; batch?: string; page?: number; limit?: number } = {}) => {
    const queryString = BaseService.buildQueryParams(filters);
    return BaseService.get<any>(`/alumni${queryString}`);
  },

  createAlumni: async (alumniData: any) => {
    return BaseService.post<any>('/alumni/create', alumniData);
  },

  bulkCreateAlumni: async (alumniData: any[]) => {
    return BaseService.post<any>('/alumni/bulk', { alumniData });
  },

  updateAlumni: async (id: string | number, alumniData: any) => {
    return BaseService.patch<any>(`/alumni/${id}`, alumniData);
  },

  deleteAlumni: async (id: string | number) => {
    return BaseService.delete<any>(`/alumni/${id}`);
  }
};
