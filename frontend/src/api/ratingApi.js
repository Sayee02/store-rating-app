import axiosClient from './axiosClient';

export const submitRating = (storeId, rating) =>
  axiosClient.post(`/ratings/${storeId}`, { rating });
