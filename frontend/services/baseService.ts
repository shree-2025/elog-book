const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export class BaseService {
  public static getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`
    };
  }

  public static async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }
    return response.json();
  }

  public static async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: this.getAuthHeaders(),
      cache: 'no-store'
    });
    return this.handleResponse<T>(response);
  }

  public static async post<T>(endpoint: string, data: any): Promise<T> {
    const isFormData = data instanceof FormData;
    const headers = {
      ...this.getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' })
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    return this.handleResponse<T>(response);
  }

  public static async patch<T>(endpoint: string, data: any): Promise<T> {
    const isFormData = data instanceof FormData;
    const headers = {
      ...this.getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' })
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PATCH',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    return this.handleResponse<T>(response);
  }

  public static async put<T>(endpoint: string, data: any): Promise<T> {
    const isFormData = data instanceof FormData;
    const headers = {
      ...this.getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' })
    };

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: isFormData ? data : JSON.stringify(data)
    });
    return this.handleResponse<T>(response);
  }

  public static async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<T>(response);
  }

  public static buildQueryParams(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
  }
}
