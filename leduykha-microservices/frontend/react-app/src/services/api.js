import axios from 'axios';

export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8081/api',
  timeout: 10000,
});

export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_API_URL || 'http://localhost:8082/api',
  timeout: 10000,
});

export const customerApi = axios.create({
  baseURL: import.meta.env.VITE_CUSTOMER_API_URL || 'http://localhost:8083/api',
  timeout: 10000,
});

export const paymentApi = axios.create({
  baseURL: import.meta.env.VITE_PAYMENT_API_URL || 'http://localhost:8085/api',
  timeout: 10000,
});

export function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + 'đ';
}

export function extractApiError(error) {
  const data = error?.response?.data;
  return {
    message: data?.message || error?.message || 'Có lỗi xảy ra khi kết nối máy chủ',
    errors: data?.errors || null,
  };
}
