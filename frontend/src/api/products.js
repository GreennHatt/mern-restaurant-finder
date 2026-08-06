import api from './axios';

export const getProducts = (params) => api.get('/products', { params });
export const createProduct = (payload) => api.post('/products', payload);
export const uploadProductImage = (id, file) => {
  const formData = new FormData();
  formData.append('image', file);
  return api.post(`/products/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
