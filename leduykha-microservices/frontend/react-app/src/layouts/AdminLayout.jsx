import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { getAvailableRoles, getCurrentUser, switchMockRole } from '../services/authService';
import {
  IconChart,
  IconCreditCard,
  IconCup,
  IconFolder,
  IconReceipt,
  IconTag,
  IconUser,
} from '../components/Icons';

export default function AdminLayout() {
  const [user, setUser] = useState(getCurrentUser());

  const handleRoleChange = (e) => {
    setUser(switchMockRole(e.target.value));
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="sidebar-title">
          <div className="sidebar-title-mark">
            <IconCup size={20} />
          </div>
          <div>
            <strong>Admin Panel</strong>
            <small>{user.fullName}</small>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: 12, marginBottom: 4 }}>
          <label style={{ fontSize: 10, color: '#76857f' }}>Vai trò giả lập (Mock Auth)</label>
          <select value={user.role} onChange={handleRoleChange}>
            {getAvailableRoles().map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconChart /> Dashboard
          </NavLink>
          <NavLink to="/admin/categories" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconFolder /> Loại sản phẩm
          </NavLink>
          <NavLink to="/admin/brands" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconTag /> Thương hiệu
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconCup /> Đồ uống (8081)
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconReceipt /> Đơn hàng (8082)
          </NavLink>
          <NavLink to="/admin/customers" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconUser /> Khách hàng (8083)
          </NavLink>
          <NavLink to="/admin/payments" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <IconCreditCard /> Thanh toán (8085)
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <Link to="/" className="btn-secondary full-width" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
            ← Về trang POS Khách hàng
          </Link>
        </div>
      </aside>

      <main className="admin-main">
        {user.role === 'Client' ? (
          <div className="card" style={{ marginTop: 0 }}>
            <h3>Không có quyền truy cập trang Quản trị</h3>
            <p className="muted">
              Bạn đang ở vai trò giả lập <strong>Client (Khách hàng)</strong>. Vui lòng chuyển vai trò sang{' '}
              <strong>Admin</strong> hoặc <strong>Staff</strong> ở thanh bên trái để tiếp tục, hoặc quay về trang POS.
            </p>
            <div className="actions-cell" style={{ marginTop: 12 }}>
              <button className="btn-primary" onClick={() => setUser(switchMockRole('Admin'))}>
                Chuyển sang Admin
              </button>
              <Link to="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
                Về trang POS
              </Link>
            </div>
          </div>
        ) : (
          <Outlet context={{ user }} />
        )}
      </main>
    </div>
  );
}
