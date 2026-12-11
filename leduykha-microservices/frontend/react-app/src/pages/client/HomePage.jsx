import { useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { extractApiError, formatVND } from '../../services/api';
import { useCart } from '../../context/CartContext';
import CustomizeModal from '../../components/CustomizeModal';
import { getDrinkPhoto } from '../../utils/productImages';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalProduct, setModalProduct] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productService.getAll(),
      categoryService.getAll().catch(() => []),
    ])
      .then(([p, c]) => {
        setProducts(p || []);
        setCategories(c || []);
      })
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchCat = activeCat === 'all' || String(p.categoryId) === String(activeCat);
    const q = search.trim().toLowerCase();
    const matchKey =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q);
    return matchCat && matchKey;
  });

  return (
    <>
      <header className="pos-topbar">
        <div className="greeting">
          <h1>Xin chào, Thu ngân! 👋</h1>
          <p>Mộc Tea POS · Kết nối đồng bộ Product Service (8081) &amp; Order Service (8082).</p>
        </div>
        <div className="top-actions">
          <button type="button" className="icon-btn" title="Thông báo">
            ♧<i className="dot" />
          </button>
          <div className="avatar">NV</div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-text">
          <div className="eyebrow">MỘC TEA · FRESH EVERY DAY</div>
          <h2>
            Một chút ngọt ngào,
            <br />
            cho ngày thêm vui!
          </h2>
          <p>Ưu đãi đặc biệt dành cho đơn hàng hôm nay (Mã giảm 10%: MOC10).</p>
          <button type="button" onClick={() => document.getElementById('pos-search')?.focus()}>
            Khám phá menu →
          </button>
        </div>
        <div className="hero-art">🧋</div>
      </section>

      <div className="section-head">
        <h3>Thực đơn hôm nay</h3>
        <small>{filtered.length} món</small>
      </div>

      <div className="search-row">
        <div className="search">
          <span>⌕</span>
          <input
            id="pos-search"
            placeholder="Tìm tên món, danh mục..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="filter-btn" onClick={() => setActiveCat('all')}>
          ☷ Tất cả
        </button>
      </div>

      <div className="categories">
        <button
          type="button"
          className={`cat ${activeCat === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCat('all')}
        >
          Tất cả món
        </button>
        {categories.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`cat ${String(activeCat) === String(c.id) ? 'active' : ''}`}
            onClick={() => setActiveCat(String(c.id))}
          >
            {c.icon || '🧋'} {c.name}
          </button>
        ))}
      </div>

      {error && <div className="alert-error">⚠️ {error}</div>}

      {loading ? (
        <p className="muted">Đang tải thực đơn từ Product Service...</p>
      ) : (
        <div className="products">
          {filtered.map((p, idx) => (
            <article
              key={p.id}
              className="product"
              onClick={() => setModalProduct(p)}
            >
              <div className="product-img">
                <img
                  src={getDrinkPhoto(p)}
                  alt={p.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                {idx === 0 && <span className="tag">🔥 BÁN CHẠY</span>}
                {idx === 1 && <span className="tag tag-fav">⭐ YÊU THÍCH</span>}
                {idx === 2 && <span className="tag tag-new">✨ MỚI</span>}
                <span className="stock-pill">Còn {p.quantity}</span>
              </div>
              <div className="product-info">
                <h4>{p.name}</h4>
                <p>{p.description || p.category}</p>
                <div className="product-foot">
                  <span className="price">{formatVND(p.price)}</span>
                  <button
                    type="button"
                    className="add"
                    aria-label="Thêm"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(p, { quantity: 1, size: 'M', sugar: '70%', ice: 'Bình thường' });
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <CustomizeModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onConfirm={addToCart}
      />
    </>
  );
}
