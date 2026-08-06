import api from './axios';

export const getRestaurants = (params) => api.get('/restaurants', { params });
export const getRestaurantById = (id) => api.get(`/restaurants/${id}`);
export const createRestaurant = (payload) => api.post('/restaurants', payload);
export const uploadRestaurantImage = (id, file) => {
  const formData = new FormData();
  formData.append('image', file);
  return api.post(`/restaurants/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
