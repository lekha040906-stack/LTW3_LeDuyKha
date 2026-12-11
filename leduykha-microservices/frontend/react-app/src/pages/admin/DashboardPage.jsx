import { useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { orderService } from '../../services/orderService';
import { extractApiError, formatVND } from '../../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState({ products: 0, categories: 0, brands: 0, orders: 0, revenue: 0 });
  const [health, setHealth] = useState({ product: '...', order: '...' });
  const [restClientMsg, setRestClientMsg] = useState('');

  const load = async () => {
    try {
      const [p, c, b] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
        brandService.getAll(),
      ]);
      setHealth((h) => ({ ...h, product: 'ONLINE' }));
      setStats((s) => ({ ...s, products: p.length, categories: c.length, brands: b.length }));
    } catch {
      setHealth((h) => ({ ...h, product: 'OFFLINE' }));
    }

    try {
      const o = await orderService.getAll();
      const revenue = (o || []).reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
      setHealth((h) => ({ ...h, order: 'ONLINE' }));
      setStats((s) => ({ ...s, orders: o.length, revenue }));
    } catch {
      setHealth((h) => ({ ...h, order: 'OFFLINE' }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const testRestClient = async () => {
    try {
      const prod = await orderService.verifyProduct(1);
      setRestClientMsg(`✅ Order Service (8082) đã gọi Product Service (8081) qua RestClient: ${prod.name} (${formatVND(prod.price)})`);
    } catch (err) {
      setRestClientMsg(`❌ ${extractApiError(err).message}`);
    }
  };

  return (
    <div>
      <h2>📊 Tổng quan Hệ thống (Dashboard)</h2>

      <div className="health-bar">
        <span className={`pill ${health.product === 'ONLINE' ? 'ok' : 'err'}`}>
          Product Service (8081): {health.product}
        </span>
        <span className={`pill ${health.order === 'ONLINE' ? 'ok' : 'err'}`}>
          Order Service (8082): {health.order}
        </span>
        <button className="btn-secondary" onClick={testRestClient}>
          🔗 Kiểm tra RestClient (/api/orders/product/1)
        </button>
        <button className="btn-secondary" onClick={load}>
          🔄 Làm mới
        </button>
      </div>

      {restClientMsg && <div className="alert-info">{restClientMsg}</div>}

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="muted">Đồ uống</span>
          <strong>{stats.products}</strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Danh mục</span>
          <strong>{stats.categories}</strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Thương hiệu</span>
          <strong>{stats.brands}</strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Đơn hàng</span>
          <strong>{stats.orders}</strong>
        </div>
        <div className="card stat-card">
          <span className="muted">Doanh thu</span>
          <strong className="price">{formatVND(stats.revenue)}</strong>
        </div>
      </div>
    </div>
  );
}
