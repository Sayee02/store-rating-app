import axiosClient from './axiosClient';

export const fetchStores = (params) => axiosClient.get('/stores', { params });
export const fetchStoreById = (id) => axiosClient.get(`/stores/${id}`);
export const fetchStoreRaters = (id) => axiosClient.get(`/stores/${id}/raters`);
export const fetchMyStore = () => axiosClient.get('/stores/mine');
export const createStore = (payload) => axiosClient.post('/stores', payload);
