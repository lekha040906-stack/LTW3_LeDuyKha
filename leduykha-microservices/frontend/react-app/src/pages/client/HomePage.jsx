import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import { extractApiError } from '../../services/api';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    Promise.all([
      productService.getAll(),
      categoryService.getAll().catch(() => []),
    ])
      .then(([p, c]) => {
        setProducts((p || []).slice(0, 6));
        setCategories(c || []);
      })
      .catch((err) => setError(extractApiError(err).message));
  }, []);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <span className="badge-cat">Hệ thống Microservices • Spring Boot & ReactJS</span>
          <h1>🧋 Kha Milk Tea Store</h1>
          <p>
            Đặt trà sữa trực tuyến nhanh chóng — đồng bộ giá & tồn kho giữa Product Service (8081)
            và Order Service (8082) qua RestClient.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            <Link to="/products" className="btn-primary" style={{ textDecoration: 'none' }}>
              Xem toàn bộ thực đơn →
            </Link>
            <Link to="/admin" className="btn-secondary" style={{ textDecoration: 'none' }}>
              Vào trang Quản trị
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <div className="category-bar" style={{ marginTop: 20 }}>
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/products?category=${c.id}`}
              className="cat-chip"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {c.icon || '🧋'} {c.name}
            </Link>
          ))}
        </div>
      )}

      <h2 style={{ marginTop: 24 }}>Món nổi bật</h2>
      {error && <div className="alert-error">⚠️ {error}</div>}
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={addToCart} />
        ))}
      </div>
    </div>
  );
}
