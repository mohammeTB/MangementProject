import api from './api';

const adminService = {
    // Approve/Reject Actions
    handleRequestAction: async (id, type, action, extraData = {}) => {
        // action: 'approve' or 'reject'
        // type: 'hiring', 'leave', 'update', 'termination', 'negotiate-project'
        const endpoint = `/admin/requests/${id}/${action}-${type}`;
        const response = await api.post(endpoint, extraData);
        return response.data;
    },
    getAllEmployees: () => api.get('/admin/employees'),
    getAllChefs: () => api.get('/admin/chefs'),
    // Special case for Negotiation (Admin sends a price)
    negotiateClient: async (id, price, reason) => {
        const response = await api.post(`/admin/requests/${id}/negotiate-client`, {
            reason: reason,
            payload: { suggested_price: price }
        });
        return response.data;
    },

    // Fetching Lists (الطلبات لي كايجيو فـ الجدول)
    getHireRequests: () => api.get('/admin/hire-requests'),
    getLeaveRequests: () => api.get('/admin/leave-requests'),
    getNegotiateRequests: () => api.get('/admin/negotiate-requests'),
    getTerminateRequests: () => api.get('/admin/terminate-requests'),
};

export default adminService;