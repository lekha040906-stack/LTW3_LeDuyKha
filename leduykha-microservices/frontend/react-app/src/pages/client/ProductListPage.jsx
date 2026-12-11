import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { extractApiError } from '../../services/api';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import Cart from '../../components/Cart';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: catId });
    }
  };

  const filtered = products.filter((p) => {
    const matchCat =
      selectedCategory === 'all' || String(p.categoryId) === String(selectedCategory);
    const matchKey =
      !keyword.trim() || p.name.toLowerCase().includes(keyword.trim().toLowerCase());
    return matchCat && matchKey;
  });

  return (
    <div className="client-two-col">
      <div>
        <div className="toolbar">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Tìm kiếm đồ uống..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        <div className="category-bar">
          <button
            className={`cat-chip ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectCategory('all')}
          >
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`cat-chip ${String(selectedCategory) === String(c.id) ? 'active' : ''}`}
              onClick={() => handleSelectCategory(String(c.id))}
            >
              {c.icon || '🧋'} {c.name}
            </button>
          ))}
        </div>

        {error && <div className="alert-error">⚠️ {error}</div>}

        {loading ? (
          <p className="muted">Đang tải danh sách sản phẩm từ Product Service...</p>
        ) : filtered.length === 0 ? (
          <p className="muted">Không tìm thấy món nào phù hợp.</p>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={addToCart} />
            ))}
          </div>
        )}
      </div>

      <aside className="side-cart">
        <Cart compact />
      </aside>
    </div>
  );
}
