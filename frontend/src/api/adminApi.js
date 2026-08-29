import axiosClient from './axiosClient';

export const fetchDashboardMetrics = () => axiosClient.get('/admin/dashboard');
export const createUserAsAdmin = (payload) => axiosClient.post('/admin/users', payload);
export const fetchUsers = (params) => axiosClient.get('/users', { params });
export const fetchUserById = (id) => axiosClient.get(`/users/${id}`);
