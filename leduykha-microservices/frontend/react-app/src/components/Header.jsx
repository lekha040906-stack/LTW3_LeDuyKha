import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatVND } from '../services/api';

export default function Header() {
  const { totalCount, totalAmount } = useCart();

  return (
    <header className="topbar">
      <Link to="/" className="brand" style={{ textDecoration: 'none' }}>
        <span>🧋</span>
        <div>
          <strong>Kha Milk Tea Store</strong>
          <small>Microservices Lab 03 • ReactJS + Spring Boot</small>
        </div>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Trang chủ
        </NavLink>
        <NavLink to="/products" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Thực đơn
        </NavLink>
        <NavLink to="/cart" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          🛒 Giỏ hàng ({totalCount}) • {formatVND(totalAmount)}
        </NavLink>
        <NavLink to="/admin" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          ⚙️ Quản trị Admin
        </NavLink>
      </nav>
    </header>
  );
}
