import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { extractApiError, formatVND } from '../../services/api';
import { useCart } from '../../context/CartContext';

const TOPPINGS = [
  'Trân châu đường đen',
  'Kem phô mai (Macchiato)',
  'Thạch phô mai viên',
  'Trân châu trắng',
];

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('50%');
  const [ice, setIce] = useState('50% đá');
  const [toppings, setToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    setLoading(true);
    productService
      .getById(id)
      .then((data) => setProduct(data))
      .catch((err) => setError(extractApiError(err).message))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleTopping = (t) => {
    setToppings((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  if (loading) return <p className="muted">Đang tải chi tiết sản phẩm...</p>;
  if (error) return <div className="alert-error">⚠️ {error}</div>;
  if (!product) return null;

  const unitPrice = Number(product.price) + (size === 'L' ? 5000 : 0);

  const handleAdd = () => {
    addToCart(product, {
      quantity,
      size,
      sugar,
      ice,
      toppings: toppings.join(', '),
      note,
    });
    navigate('/cart');
  };

  return (
    <div>
      <Link to="/products" className="btn-secondary" style={{ textDecoration: 'none' }}>
        ← Quay lại thực đơn
      </Link>

      <div className="card detail-card" style={{ marginTop: 16 }}>
        <div className="detail-thumb">{product.image || '🧋'}</div>
        <div className="detail-info">
          <span className="badge-cat">{product.category}</span>
          <h2 style={{ margin: '8px 0' }}>{product.name}</h2>
          <p className="muted">{product.description}</p>
          <p className="price" style={{ fontSize: 22 }}>
            {formatVND(unitPrice)}
          </p>
          <p className="muted">Tồn kho: {product.quantity} ly</p>

          <div className="form-group">
            <label>Chọn Size:</label>
            <div className="opt-row">
              <button
                type="button"
                className={`opt-btn ${size === 'M' ? 'selected' : ''}`}
                onClick={() => setSize('M')}
              >
                Size M (Chuẩn)
              </button>
              <button
                type="button"
                className={`opt-btn ${size === 'L' ? 'selected' : ''}`}
                onClick={() => setSize('L')}
              >
                Size L (+5.000đ)
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 10 }}>
            <label>Mức đường:</label>
            <div className="opt-row">
              {['0%', '30%', '50%', '70%', '100%'].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`opt-btn ${sugar === s ? 'selected' : ''}`}
                  onClick={() => setSugar(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 10 }}>
            <label>Mức đá:</label>
            <div className="opt-row">
              {['Không đá', '50% đá', '100% đá'].map((i) => (
                <button
                  type="button"
                  key={i}
                  className={`opt-btn ${ice === i ? 'selected' : ''}`}
                  onClick={() => setIce(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 10 }}>
            <label>Topping:</label>
            <div className="topping-list">
              {TOPPINGS.map((t) => (
                <label key={t} className="topping-item">
                  <input
                    type="checkbox"
                    checked={toppings.includes(t)}
                    onChange={() => toggleTopping(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 12 }}>
            <div className="form-group">
              <label>Số lượng</label>
              <input
                type="number"
                min={1}
                max={product.quantity || 99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div className="form-group" style={{ flex: 2 }}>
              <label>Ghi chú</label>
              <input
                type="text"
                placeholder="Ít đá, riêng trân châu..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <button
            className="btn-primary"
            style={{ marginTop: 14 }}
            disabled={!product.isAvailable || product.quantity <= 0}
            onClick={handleAdd}
          >
            Thêm vào giỏ & Thanh toán ({formatVND(unitPrice * quantity)})
          </button>
        </div>
      </div>
    </div>
  );
}
