import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { extractApiError, formatVND } from '../services/api';
import { getDrinkPhoto } from '../utils/productImages';

export default function OrderPanel() {
  const { cartItems, updateQuantity, removeItem, clearCart, totalCount, totalAmount } = useCart();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('Tại bàn');
  const [showCustomerEdit, setShowCustomerEdit] = useState(false);
  const [customerName, setCustomerName] = useState('Khách lẻ');
  const [phone, setPhone] = useState('0901234567');
  const [promoCode, setPromoCode] = useState('');
  const [discountValue, setDiscountValue] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const finalTotal = Math.max(0, totalAmount - discountValue);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'MOC10' && totalAmount > 0) {
      setDiscountValue(Math.round(totalAmount * 0.1));
      alert('Đã áp dụng mã MOC10: giảm 10%!');
    } else {
      setDiscountValue(0);
      alert('Mã không hợp lệ. Thử mã MOC10 nhé!');
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert('Bạn chưa chọn món nào!');
      return;
    }
    setSubmitting(true);
    setApiError(null);
    try {
      const payload = {
        customerName: customerName.trim() || 'Khách lẻ',
        phone: phone.trim() || '0901234567',
        orderType,
        paymentMethod: 'Tiền mặt',
        note: discountValue > 0 ? `Áp dụng mã ${promoCode.toUpperCase()}` : '',
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          size: item.size || 'M',
          sugar: item.sugar || '70%',
          ice: item.ice || '50% đá',
          toppings: item.toppings || '',
          note: item.note || '',
        })),
      };

      const orderRes = await orderService.create(payload);
      clearCart();
      setDiscountValue(0);
      setPromoCode('');
      navigate('/order-success', { state: { order: orderRes } });
    } catch (err) {
      setApiError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="order-panel">
      <div className="order-top">
        <h2>Đơn hàng mới</h2>
        <span className="order-no">#MT-POS</span>
      </div>

      <div className="order-tabs">
        <button
          type="button"
          className={orderType === 'Tại bàn' ? 'active' : ''}
          onClick={() => setOrderType('Tại bàn')}
        >
          Tại quán
        </button>
        <button
          type="button"
          className={orderType === 'Mang đi' ? 'active' : ''}
          onClick={() => setOrderType('Mang đi')}
        >
          Mang đi
        </button>
        <button
          type="button"
          className={orderType === 'Giao hàng' ? 'active' : ''}
          onClick={() => setOrderType('Giao hàng')}
        >
          Giao hàng
        </button>
      </div>

      <div className="customer-box">
        <div className="customer-row">
          <div className="customer-icon">♙</div>
          <div>
            <strong>{customerName || 'Khách lẻ'}</strong>
            <small>{phone || 'Thêm thông tin khách hàng'}</small>
          </div>
          <button
            type="button"
            title="Sửa thông tin khách hàng"
            onClick={() => setShowCustomerEdit((v) => !v)}
          >
            {showCustomerEdit ? '✓' : '＋'}
          </button>
        </div>

        {showCustomerEdit && (
          <div className="customer-inputs">
            <input
              type="text"
              placeholder="Tên khách hàng"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Số điện thoại (10 số VN)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="cart-title">
        Danh sách món <span>{totalCount} sản phẩm</span>
      </div>

      <div className="cart-items">
        {cartItems.length === 0 ? (
          <div className="empty">
            <b>🛍️</b>
            Chưa có món nào trong đơn hàng.
            <br />
            Chọn món từ thực đơn để bắt đầu nhé!
          </div>
        ) : (
          cartItems.map((x, idx) => (
            <div key={idx} className="cart-item">
              <div className="cart-thumb">
                <img src={getDrinkPhoto({ name: x.name })} alt={x.name} />
              </div>
              <div className="cart-detail">
                <strong>{x.name}</strong>
                <small>
                  Size {x.size} · Đường {x.sugar} · {x.ice}
                  {x.toppings ? ` · ${x.toppings}` : ''}
                </small>
                <div className="cart-bottom">
                  <span className="cart-price">{formatVND(x.subtotal)}</span>
                  <div className="qty">
                    <button
                      type="button"
                      onClick={() =>
                        x.quantity <= 1 ? removeItem(idx) : updateQuantity(idx, x.quantity - 1)
                      }
                    >
                      −
                    </button>
                    <span>{x.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(idx, x.quantity + 1)}>
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {apiError && (
        <div className="alert-error" style={{ marginTop: 10 }}>
          <strong>{apiError.message}</strong>
          {apiError.errors && (
            <ul style={{ margin: '4px 0 0', paddingLeft: 16 }}>
              {Object.entries(apiError.errors).map(([k, v]) => (
                <li key={k}>
                  {k}: {v}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="summary">
        <div className="promo">
          <input
            placeholder="Nhập mã giảm giá (MOC10)"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
          />
          <button type="button" onClick={applyPromo}>
            ÁP DỤNG
          </button>
        </div>

        <div className="sum-line">
          <span>Tạm tính</span>
          <strong>{formatVND(totalAmount)}</strong>
        </div>
        <div className="sum-line">
          <span>Giảm giá</span>
          <strong>-{formatVND(discountValue)}</strong>
        </div>
        <div className="sum-line">
          <span>Thuế / phí</span>
          <strong>0đ</strong>
        </div>
        <div className="sum-line total">
          <span>Tổng thanh toán</span>
          <strong>{formatVND(finalTotal)}</strong>
        </div>

        <button
          type="button"
          className="checkout"
          disabled={submitting || cartItems.length === 0}
          onClick={handleCheckout}
        >
          {submitting ? 'Đang tạo đơn...' : 'Thanh toán  →'}
        </button>
        <div className="payment-note">🔒 Giao dịch an toàn · Mộc Tea POS</div>
      </div>
    </aside>
  );
}
