import { useCallback, useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { extractApiError, formatVND } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { getCurrentUser } from '../../services/authService';
import CustomizeModal from '../../components/CustomizeModal';
import { getDrinkPhoto } from '../../utils/productImages';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modalProduct, setModalProduct] = useState(null);
  const { addToCart } = useCart();
  const currentUser = getCurrentUser();

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, c] = await Promise.all([
        productService.getAll(),
        categoryService.getAll().catch(() => []),
      ]);
      setProducts(p || []);
      setCategories(c || []);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
    const onOrderCreated = () => {
      setTimeout(loadMenu, 400);
    };
    window.addEventListener('moctea:order-created', onOrderCreated);
    return () => window.removeEventListener('moctea:order-created', onOrderCreated);
  }, [loadMenu]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleQuickAdd = (product) => {
    const res = addToCart(product, {
      quantity: 1,
      size: 'M',
      sugar: '70%',
      ice: 'Bình thường',
    });
    if (!res.ok) {
      showToast(`⚠️ ${res.message}`);
    }
  };

  const filtered = products.filter((p) => {
    const matchCat = activeCat === 'all' || String(p.categoryId) === String(activeCat);
    const q = search.trim().toLowerCase();
    const matchKey =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q);
    return matchCat && matchKey;
  });

  const todayLabel = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <header className="pos-topbar">
        <div className="greeting">
          <h1>Xin chào, {currentUser.fullName}! 👋</h1>
          <p>{todayLabel} · Đồng bộ 4 Microservices (8081 · 8082 · 8083 · 8085).</p>
        </div>
        <div className="top-actions">
          <button type="button" className="icon-btn" title="Làm mới thực đơn" onClick={loadMenu}>
            🔄
          </button>
          <div className="avatar" title={`${currentUser.fullName} (${currentUser.role})`}>
            {currentUser.role.slice(0, 2).toUpperCase()}
          </div>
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
        <button type="button" className="filter-btn" onClick={() => { setActiveCat('all'); setSearch(''); }}>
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

      {toast && <div className="alert-info">{toast}</div>}
      {error && <div className="alert-error">⚠️ {error}</div>}

      {loading ? (
        <p className="muted">Đang tải thực đơn từ Product Service...</p>
      ) : (
        <div className="products">
          {filtered.map((p, idx) => {
            const available = p.isAvailable !== false && (p.quantity ?? 0) > 0;
            return (
              <article
                key={p.id}
                className={`product ${!available ? 'out-of-stock' : ''}`}
                onClick={() => available && setModalProduct(p)}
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
                  <span className="stock-pill">
                    {available ? `Còn ${p.quantity}` : 'Hết hàng'}
                  </span>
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
                      disabled={!available}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAdd(p);
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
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
