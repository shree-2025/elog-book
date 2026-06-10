import { User, UserRole } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const UserService = {
    getUsers: async (filters: { roles?: string; excludeRoles?: string; search?: string; department?: string; batch?: string; status?: string; page?: number; limit?: number } = {}): Promise<any> => {
        const token = localStorage.getItem('token');
        const queryParams = new URLSearchParams();
        Object.entries(filters).forEach(([key, val]) => {
            if (val !== undefined && val !== null && val !== '') {
                queryParams.append(key, val.toString());
            }
        });
        const queryStr = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const response = await fetch(`${API_URL}/users${queryStr}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }

        return response.json();
    },

    createUser: async (userData: { name: string; email: string; role: UserRole; department: string; academicYear?: string; mentorId?: string; batch?: string; designation?: string }): Promise<{ message: string; defaultPassword: string }> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to create user' }));
            throw new Error(error.message || 'Failed to create user');
        }

        return response.json();
    },

    getFacultyByDepartment: async (deptId: number): Promise<User[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/departments/${deptId}/faculty`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch faculty');
        }

        return response.json();
    },

    getProfile: async (): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch profile');
        }

        return response.json();
    },

    updateProfile: async (data: any): Promise<{ message: string }> => {
        const token = localStorage.getItem('token');
        let formData: FormData;

        if (data instanceof FormData) {
            formData = data;
        } else {
            formData = new FormData();
            if (typeof data === 'string') {
                formData.append('name', data);
            } else {
                Object.keys(data).forEach(key => {
                    if (data[key] !== undefined && data[key] !== null) {
                        formData.append(key, data[key]);
                    }
                });
            }
        }
        
        const response = await fetch(`${API_URL}/users/profile`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to update profile' }));
            throw new Error(error.message || 'Failed to update profile');
        }

        return response.json();
    },

    updatePassword: async (passwordData: any): Promise<{ message: string }> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/profile/password`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(passwordData)
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to update password' }));
            throw new Error(error.message || 'Failed to update password');
        }

        return response.json();
    },

    getAllFaculty: async (): Promise<User[]> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/faculty/all`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch faculty list');
        }

        return response.json();
    },

    assignMentor: async (studentId: string, facultyId: string, role: 'guide' | 'coguide' | 'coguide1' | 'coguide2' | 'coguide3' = 'guide'): Promise<void> => {
        const token = localStorage.getItem('token');
        const payload: any = {};
        if (role === 'guide') {
            payload.guideId = facultyId;
        } else if (role === 'coguide' || role === 'coguide1') {
            payload.coGuideId = facultyId;
        } else if (role === 'coguide2') {
            payload.coGuideId2 = facultyId;
        } else if (role === 'coguide3') {
            payload.coGuideId3 = facultyId;
        }

        const response = await fetch(`${API_URL}/users/${studentId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: `Failed to assign ${role}` }));
            throw new Error(error.message || `Failed to assign ${role}`);
        }
    },
    getStudentStats: async (studentId: string): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/${studentId}/stats`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to fetch student statistics');
        }

        return response.json();
    },

    deleteUser: async (userId: string): Promise<{ message: string }> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to delete user' }));
            throw new Error(error.message || 'Failed to delete user');
        }

        return response.json();
    }
};
