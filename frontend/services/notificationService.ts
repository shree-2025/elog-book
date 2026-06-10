import { Notification, NotificationType, User, UserRole } from '../types';

// Temporary local mock service until backend notification system is fully implemented.
// In the future, this should fetch from an endpoint like /api/notifications

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

export const NotificationService = {
    getNotifications: async (user: User): Promise<Notification[]> => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${API_URL}/notifications`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) throw new Error('Failed to fetch notifications');
            return await response.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    markNotificationRead: async (id: string): Promise<void> => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`${API_URL}/notifications/${id}/read`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
        } catch (error) {
            console.error(error);
        }
    }
};
