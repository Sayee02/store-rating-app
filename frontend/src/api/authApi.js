import axiosClient from './axiosClient';

export const signup = (payload) => axiosClient.post('/auth/signup', payload);
export const login = (payload) => axiosClient.post('/auth/login', payload);
export const getProfile = () => axiosClient.get('/auth/me');
export const updatePassword = (payload) => axiosClient.put('/auth/password', payload);
