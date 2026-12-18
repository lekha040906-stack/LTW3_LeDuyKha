import { paymentApi } from './api';

export const paymentService = {
  getAll: async () => (await paymentApi.get('/payments')).data,
  payOrder: async (data) => (await paymentApi.post('/payments/pay', data)).data,
  refund: async (id) => (await paymentApi.patch(`/payments/${id}/refund`)).data,
};
