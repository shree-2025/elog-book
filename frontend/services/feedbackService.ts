import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api') + '/trainee-feedback';

export interface TraineeFeedbackData {
    years_using: string;
    useful_score: number;
    user_friendly_score: number;
    problem_1: string;
    problem_2: string;
    problem_3: string;
    comments: string;
}

export const FeedbackService = {
    getFeedback: async (): Promise<TraineeFeedbackData | null> => {
        const token = localStorage.getItem('token');
        const response = await axios.get(API_URL, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    updateFeedback: async (data: TraineeFeedbackData) => {
        const token = localStorage.getItem('token');
        await axios.post(API_URL, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
    }
};
