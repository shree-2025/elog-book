const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const SubjectService = {
  getDepartmentSubjects: async (departmentId: number) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/subjects/department/${departmentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
        throw new Error('Failed to fetch subjects');
    }
    return response.json();
  },

  addSubject: async (subjectData: { department_id: number; name: string; code?: string }) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/subjects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(subjectData)
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Failed to add subject' }));
        throw new Error(error.message || 'Failed to add subject');
    }
    return response.json();
  },

  updateSubject: async (id: number, subjectData: { name: string; code?: string }) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/subjects/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(subjectData)
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Failed to update subject' }));
        throw new Error(error.message || 'Failed to update subject');
    }
    return response.json();
  },

  deleteSubject: async (id: number) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/subjects/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Failed to delete subject' }));
        throw new Error(error.message || 'Failed to delete subject');
    }
    return response.json();
  }
};
