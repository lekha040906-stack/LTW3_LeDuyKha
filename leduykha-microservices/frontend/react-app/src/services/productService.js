import { productApi } from './api';

export const productService = {
  getAll: async () => (await productApi.get('/products')).data,
  getById: async (id) => (await productApi.get(`/products/${id}`)).data,
  search: async (keyword) => (await productApi.get('/products/search', { params: { keyword } })).data,
  getByCategory: async (categoryId) => (await productApi.get(`/products/category/${categoryId}`)).data,
  create: async (data) => (await productApi.post('/products', data)).data,
  update: async (id, data) => (await productApi.put(`/products/${id}`, data)).data,
  delete: async (id) => (await productApi.delete(`/products/${id}`)).data,
};
