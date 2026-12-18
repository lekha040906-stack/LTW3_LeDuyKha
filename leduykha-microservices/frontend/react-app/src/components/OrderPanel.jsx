import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { extractApiError, formatVND } from '../services/api';
import { getDrinkPhoto } from '../utils/productImages';

export default function OrderPanel() {
  const {
    cartItems,
    updateQuantity,
    removeItem,
    clearCart,
    totalCount,
    totalAmount,
    promoCode,
    setPromoCode,
    isPromoValid,
    discountAmount,
    finalAmount,
  } = useCart();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('Tại bàn');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
  const [payImmediately, setPayImmediately] = useState(true);
  const [showCustomerEdit, setShowCustomerEdit] = useState(false);
  const [customerName, setCustomerName] = useState('Khách lẻ');
  const [phone, setPhone] = useState('0901234567');
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoCode(code);
    if (code === 'MOC10' && totalAmount > 0) {
      setPromoFeedback('Đã áp dụng mã MOC10 (giảm 10%).');
    } else if (!code) {
      setPromoFeedback('');
    } else {
      setPromoFeedback('Mã không hợp lệ. Dùng mã MOC10 để giảm 10%.');
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    if (!cleanName) {
      setApiError({ message: 'Vui lòng nhập tên khách hàng.' });
      setShowCustomerEdit(true);
      return;
    }
    if (!/^(0|\+84)[35789][0-9]{8}$/.test(cleanPhone)) {
      setApiError({ message: 'Số điện thoại phải đúng định dạng Việt Nam (10 số).' });
      setShowCustomerEdit(true);
      return;
    }

    setSubmitting(true);
    setApiError(null);
    try {
      const payload = {
        customerName: cleanName,
        phone: cleanPhone,
        orderType,
        paymentMethod,
        promoCode: isPromoValid ? 'MOC10' : '',
        note: isPromoValid ? 'Áp dụng mã MOC10 (-10%)' : '',
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          size: item.size || 'M',
          sugar: item.sugar || '70%',
          ice: item.ice || 'Bình thường',
          toppings: item.toppings || '',
          note: item.note || '',
        })),
      };

      let orderRes = await orderService.create(payload);

      if (payImmediately && orderRes?.orderCode) {
        try {
          await paymentService.payOrder({
            orderCode: orderRes.orderCode,
            method: paymentMethod,
          });
          orderRes = { ...orderRes, status: 'Hoàn thành (Completed)' };
        } catch (payErr) {
          // Order already created; surface payment warning on success page
          console.warn('Payment skipped:', payErr);
        }
      }

      clearCart();
      setPromoInput('');
      setPromoFeedback('');
      window.dispatchEvent(new CustomEvent('moctea:order-created'));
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
        <div className="promo" style={{ marginBottom: promoFeedback ? 6 : 14 }}>
          <input
            placeholder="Nhập mã giảm giá (MOC10)"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
          />
          <button type="button" onClick={applyPromo}>
            ÁP DỤNG
          </button>
        </div>
        {promoFeedback && (
          <div className="muted" style={{ marginBottom: 10, color: isPromoValid ? 'var(--green)' : '#b45309' }}>
            {promoFeedback}
          </div>
        )}

        <div className="form-row" style={{ marginBottom: 10, alignItems: 'center' }}>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--line)', fontSize: 11 }}
          >
            <option value="Tiền mặt">💵 Tiền mặt</option>
            <option value="Chuyển khoản VietQR">🏦 VietQR</option>
            <option value="MoMo">📱 Ví MoMo</option>
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={payImmediately}
              onChange={(e) => setPayImmediately(e.target.checked)}
            />
            Thu tiền ngay
          </label>
        </div>

        <div className="sum-line">
          <span>Tạm tính</span>
          <strong>{formatVND(totalAmount)}</strong>
        </div>
        <div className="sum-line">
          <span>Giảm giá {isPromoValid ? '(MOC10)' : ''}</span>
          <strong>-{formatVND(discountAmount)}</strong>
        </div>
        <div className="sum-line total">
          <span>Tổng thanh toán</span>
          <strong>{formatVND(finalAmount)}</strong>
        </div>

        <button
          type="button"
          className="checkout"
          disabled={submitting || cartItems.length === 0}
          onClick={handleCheckout}
        >
          {submitting
            ? 'Đang xử lý đơn...'
            : payImmediately
              ? 'Thanh toán & Tạo đơn  →'
              : 'Gửi đơn pha chế  →'}
        </button>
        <div className="payment-note">🔒 Giao dịch an toàn · Mộc Tea POS</div>
      </div>
    </aside>
  );
}
