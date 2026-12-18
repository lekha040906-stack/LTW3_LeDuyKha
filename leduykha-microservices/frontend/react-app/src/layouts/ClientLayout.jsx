import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import OrderPanel from '../components/OrderPanel';
import { useCart } from '../context/CartContext';

export default function ClientLayout() {
  const { pathname } = useLocation();
  const { totalCount } = useCart();
  const showOrderPanel = pathname === '/' || pathname.startsWith('/products');

  return (
    <div className={`pos-app ${showOrderPanel ? '' : 'pos-two-col'}`}>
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
            <span>▤</span> Giỏ hàng {totalCount > 0 ? `(${totalCount})` : ''}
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
          <p>Hệ thống Microservices bán trà sữa &amp; đặt món.</p>
          <Link to="/admin" className="help-btn">
            Trang quản trị ↗
          </Link>
        </div>
      </aside>

      <main className="pos-main">
        <Outlet />
      </main>

      {showOrderPanel && <OrderPanel />}
    </div>
  );
}
