export const PRODUCT_API = import.meta.env.VITE_PRODUCT_API || 'http://localhost:8081/api';
export const ORDER_API = import.meta.env.VITE_ORDER_API || 'http://localhost:8082/api';

export async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error(data?.message || `Lỗi HTTP ${res.status}`);
    err.status = res.status;
    err.errors = data?.errors || null;
    throw err;
  }

  return data;
}

export function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + 'đ';
}
