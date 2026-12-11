import { Link, NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="sidebar-title">
          <span>🧋</span>
          <div>
            <strong>Admin Panel</strong>
            <small>Quản trị Microservices</small>
          </div>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/admin/categories" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            📂 Loại sản phẩm
          </NavLink>
          <NavLink to="/admin/brands" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            🏷️ Thương hiệu
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            🧋 Đồ uống (Products)
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            📋 Đơn hàng (Orders)
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <Link to="/" className="btn-secondary full-width" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
            ← Về trang Khách hàng
          </Link>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
