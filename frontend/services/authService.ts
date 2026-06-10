import { User, UserRole } from '../types';
import { BaseService } from './baseService';

export const AuthService = {
    login: async (email: string, password: string): Promise<{ user: User; token: string; requirePasswordReset: boolean }> => {
        return BaseService.post<{ user: User; token: string; requirePasswordReset: boolean }>('/auth/login', { email, password });
    },

    register: async (name: string, email: string, password: string, role: UserRole): Promise<{ message: string }> => {
        // Disabled self-registration
        throw new Error("Self-registration is disabled. Contact your administrator.");
    },

    resetPassword: async (userId: string, newPassword: string): Promise<void> => {
        return BaseService.post<void>('/auth/reset-password', { userId, newPassword });
    },

    forgotPassword: async (email: string): Promise<{ message: string; otpToken: string }> => {
        return BaseService.post<{ message: string; otpToken: string }>('/auth/forgot-password', { email });
    },

    verifyOtp: async (email: string, otp: string, otpToken: string): Promise<{ message: string; resetAuthToken: string }> => {
        return BaseService.post<{ message: string; resetAuthToken: string }>('/auth/verify-otp', { email, otp, otpToken });
    },

    resetPasswordOtp: async (email: string, resetAuthToken: string, newPassword: string): Promise<{ message: string }> => {
        return BaseService.post<{ message: string }>('/auth/reset-password-otp', { email, resetAuthToken, newPassword });
    }
};
