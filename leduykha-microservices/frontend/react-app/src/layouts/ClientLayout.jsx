import { Link, NavLink, Outlet } from 'react-router-dom';
import OrderPanel from '../components/OrderPanel';

export default function ClientLayout() {
  return (
    <div className="pos-app">
      <aside className="pos-sidebar">
        <Link to="/" className="pos-brand">
          <div className="pos-brand-mark">🧋</div>
          <div>
            <div className="pos-brand-name">Mộc Tea</div>
            <small>MILK TEA &amp; MORE</small>
          </div>
        </Link>

        <div className="pos-nav-label">MENU CHÍNH</div>
        <nav className="pos-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>▦</span> Bán hàng POS
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>♧</span> Thực đơn
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>▤</span> Giỏ hàng
          </NavLink>
          <NavLink to="/order-success" className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>🔎</span> Tra cứu đơn
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>⚙️</span> Quản trị Admin
          </NavLink>
        </nav>

        <div className="pos-sidebar-bottom">
          <strong>☘ Mộc Tea xin chào!</strong>
          <p>Chúc bạn một ngày làm việc thật nhiều năng lượng và đơn hàng nhé.</p>
          <Link to="/admin" className="help-btn">
            Trang quản trị ↗
          </Link>
        </div>
      </aside>

      <main className="pos-main">
        <Outlet />
      </main>

      <OrderPanel />
    </div>
  );
}
