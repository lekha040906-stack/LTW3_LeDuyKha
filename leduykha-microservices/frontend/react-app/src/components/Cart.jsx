import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatVND } from '../services/api';

export default function Cart({ compact = false }) {
  const { cartItems, updateQuantity, removeItem, totalCount, totalAmount } = useCart();

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <h3 style={{ marginTop: 0 }}>🛒 Giỏ hàng ({totalCount})</h3>
      {cartItems.length === 0 ? (
        <p className="muted">Chưa có món nào trong giỏ hàng.</p>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map((item, idx) => (
              <div key={idx} className="cart-row">
                <div>
                  <strong>{item.name}</strong> (Size {item.size})
                  <div className="muted">
                    {formatVND(item.unitPrice)} × {item.quantity}
                    {item.toppings ? ` • ${item.toppings}` : ''}
                  </div>
                </div>
                <div className="cart-right">
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn-sm"
                      onClick={() => updateQuantity(idx, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="btn-sm"
                      onClick={() => updateQuantity(idx, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <strong>{formatVND(item.subtotal)}</strong>
                  <button type="button" className="btn-link-danger" onClick={() => removeItem(idx)}>
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="modal-footer" style={{ padding: '12px 0 0', borderTop: 'none' }}>
            <strong>Tổng tiền:</strong>
            <strong className="price">{formatVND(totalAmount)}</strong>
          </div>

          {compact && (
            <Link
              to="/cart"
              className="btn-primary full-width"
              style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 10 }}
            >
              Tiến hành đặt hàng →
            </Link>
          )}
        </>
      )}
    </div>
  );
}
