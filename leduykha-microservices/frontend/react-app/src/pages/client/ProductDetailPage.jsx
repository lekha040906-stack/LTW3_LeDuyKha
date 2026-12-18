import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import { extractApiError, formatVND } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { getDrinkPhoto } from '../../utils/productImages';
import { TOPPING_LIST, calculateUnitPrice } from '../../utils/pricing';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('70%');
  const [ice, setIce] = useState('Bình thường');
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

  const toppingsStr = toppings.join(', ');
  const unitPrice = calculateUnitPrice(product.price, size, toppingsStr);
  const maxStock = product.quantity ?? 0;
  const available = product.isAvailable !== false && maxStock > 0;

  const handleAdd = () => {
    const res = addToCart(product, {
      quantity,
      size,
      sugar,
      ice,
      toppings: toppingsStr,
      note,
    });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/cart');
  };

  return (
    <div>
      <Link to="/products" className="btn-secondary" style={{ textDecoration: 'none' }}>
        ← Quay lại thực đơn
      </Link>

      <div className="card detail-card" style={{ marginTop: 16 }}>
        <div className="detail-thumb" style={{ overflow: 'hidden', padding: 0 }}>
          <img
            src={getDrinkPhoto(product)}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div className="detail-info">
          <span className="pill ok">{product.category}</span>
          <h2 style={{ margin: '10px 0 6px' }}>{product.name}</h2>
          <p className="muted">{product.description}</p>
          <p className="price" style={{ fontSize: 22, margin: '8px 0' }}>
            {formatVND(unitPrice)}
          </p>
          <p className="muted">Tồn kho: {maxStock} ly</p>

          <div className="option">
            <label>Chọn Size</label>
            <div className="choices">
              <button
                type="button"
                className={`choice ${size === 'M' ? 'selected' : ''}`}
                onClick={() => setSize('M')}
              >
                Size M (Chuẩn)
              </button>
              <button
                type="button"
                className={`choice ${size === 'L' ? 'selected' : ''}`}
                onClick={() => setSize('L')}
              >
                Size L (+5.000đ)
              </button>
            </div>
          </div>

          <div className="option">
            <label>Mức đường</label>
            <div className="choices">
              {['0%', '30%', '50%', '70%', '100%'].map((s) => (
                <button
                  type="button"
                  key={s}
                  className={`choice ${sugar === s ? 'selected' : ''}`}
                  onClick={() => setSugar(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="option">
            <label>Mức đá</label>
            <div className="choices">
              {['Không đá', 'Ít đá', 'Bình thường', 'Nhiều đá'].map((i) => (
                <button
                  type="button"
                  key={i}
                  className={`choice ${ice === i ? 'selected' : ''}`}
                  onClick={() => setIce(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div className="option">
            <label>Topping thêm</label>
            <div className="choices">
              {TOPPING_LIST.map((t) => (
                <button
                  type="button"
                  key={t.name}
                  className={`choice ${toppings.includes(t.name) ? 'selected' : ''}`}
                  onClick={() => toggleTopping(t.name)}
                >
                  {t.name} +{t.extra / 1000}k
                </button>
              ))}
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 12 }}>
            <div className="form-group">
              <label>Số lượng</label>
              <input
                type="number"
                min={1}
                max={maxStock || 1}
                value={quantity}
                onChange={(e) => setQuantity(Math.min(maxStock || 1, Math.max(1, Number(e.target.value) || 1)))}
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
            disabled={!available}
            onClick={handleAdd}
          >
            {available ? `Thêm vào giỏ & Thanh toán (${formatVND(unitPrice * quantity)})` : 'Tạm hết hàng'}
          </button>
        </div>
      </div>
    </div>
  );
}
