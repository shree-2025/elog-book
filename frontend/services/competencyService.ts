const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export interface CompetencyData {
    id: number;
    department_id: number;
    competency_name: string;
    created_at: string;
    department_name?: string;
}

export const CompetencyService = {
    getCompetencies: async (departmentId?: number): Promise<CompetencyData[]> => {
        const token = localStorage.getItem('token');
        const url = departmentId ? `${API_URL}/competencies?departmentId=${departmentId}` : `${API_URL}/competencies`;
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Failed to fetch competencies');
        }
        return response.json();
    },

    createCompetency: async (departmentId: number, competencyName: string): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/competencies`, {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ departmentId, competencyName })
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to create competency' }));
            throw new Error(error.message || 'Failed to create competency');
        }
        return response.json();
    },

    updateCompetency: async (id: number, competencyName: string): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/competencies/${id}`, {
            method: 'PATCH',
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ competencyName })
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to update competency' }));
            throw new Error(error.message || 'Failed to update competency');
        }
        return response.json();
    },

    deleteCompetency: async (id: number): Promise<any> => {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/competencies/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Failed to delete competency' }));
            throw new Error(error.message || 'Failed to delete competency');
        }
        return response.json();
    }
};
