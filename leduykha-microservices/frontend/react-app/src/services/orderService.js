import { orderApi } from './api';

export const orderService = {
  getAll: async () => (await orderApi.get('/orders')).data,
  getById: async (id) => (await orderApi.get(`/orders/${id}`)).data,
  getByCode: async (code) => (await orderApi.get(`/orders/code/${encodeURIComponent(code)}`)).data,
  create: async (data) => (await orderApi.post('/orders', data)).data,
  updateStatus: async (id, status) =>
    (await orderApi.patch(`/orders/${id}/status`, null, { params: { status } })).data,
  cancel: async (id) => (await orderApi.post(`/orders/${id}/cancel`)).data,
  delete: async (id) => (await orderApi.delete(`/orders/${id}`)).data,
  verifyProduct: async (productId) =>
    (await orderApi.get(`/orders/product/${productId}`)).data,
};
