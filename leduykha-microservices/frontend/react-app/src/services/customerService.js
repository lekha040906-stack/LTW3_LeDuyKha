import { customerApi } from './api';

export const customerService = {
  getAll: async (keyword) =>
    (await customerApi.get('/customers', keyword ? { params: { keyword } } : undefined)).data,
  getById: async (id) => (await customerApi.get(`/customers/${id}`)).data,
  create: async (data) => (await customerApi.post('/customers', data)).data,
  update: async (id, data) => (await customerApi.put(`/customers/${id}`, data)).data,
  delete: async (id) => (await customerApi.delete(`/customers/${id}`)).data,
};
