import api from './api';

export const dashboardService = {
    getDashboardStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },
    getRecentActivity: async (limit = 5) => {
        const response = await api.get(`/dashboard/activity?limit=${limit}`);
        return response.data;
    },
};
