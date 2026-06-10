const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const OrganizationService = {
  getOrganization: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/organization`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!response.ok) {
        throw new Error('Failed to fetch organization details');
    }
    return response.json();
  },

  updateOrganization: async (formData: FormData) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/organization`, {
      method: 'PUT',
      headers: { 
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update organization');
    }
    return response.json();
  }
};
