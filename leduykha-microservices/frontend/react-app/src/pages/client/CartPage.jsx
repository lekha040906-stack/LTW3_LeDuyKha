import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { extractApiError, formatVND } from '../../services/api';
import Cart from '../../components/Cart';

export default function CartPage() {
  const {
    cartItems,
    clearCart,
    totalAmount,
    promoCode,
    setPromoCode,
    isPromoValid,
    discountAmount,
    finalAmount,
  } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState('Mang đi');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
  const [payNow, setPayNow] = useState(true);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setLoading(true);
    setApiError(null);
    try {
      const orderData = {
        customerName,
        phone,
        orderType,
        paymentMethod,
        promoCode: isPromoValid ? 'MOC10' : '',
        note,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          size: item.size,
          sugar: item.sugar,
          ice: item.ice,
          toppings: item.toppings,
          note: item.note,
        })),
      };

      let result = await orderService.create(orderData);
      if (payNow && result?.orderCode) {
        try {
          await paymentService.payOrder({ orderCode: result.orderCode, method: paymentMethod });
          result = { ...result, status: 'Hoàn thành (Completed)' };
        } catch (payErr) {
          console.warn('Payment deferred:', payErr);
        }
      }

      clearCart();
      window.dispatchEvent(new CustomEvent('moctea:order-created'));
      navigate('/order-success', { state: { order: result } });
    } catch (error) {
      setApiError(extractApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="section-head">
        <h2>🧾 Giỏ hàng &amp; Xác nhận Đặt món</h2>
        <Link to="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
          ← Thêm món
        </Link>
      </div>

      {cartItems.length === 0 ? (
        <div className="card">
          <p className="muted">Giỏ hàng đang trống. Hãy chọn vài ly trà sữa thơm ngon nhé!</p>
          <Link to="/" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block', marginTop: 8 }}>
            Quay lại thực đơn POS
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 18, alignItems: 'start' }}>
          <form className="card" style={{ marginTop: 0 }} onSubmit={handleCreateOrder}>
            <h3 style={{ marginTop: 0 }}>Thông tin khách hàng</h3>

            {apiError && (
              <div className="alert-error">
                <strong>{apiError.message}</strong>
                {apiError.errors && (
                  <ul>
                    {Object.entries(apiError.errors).map(([field, msg]) => (
                      <li key={field}>
                        {field}: {msg}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Tên khách hàng *</label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Số điện thoại * (10 số VN)</label>
                <input
                  type="text"
                  required
                  placeholder="0901234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Hình thức nhận hàng</label>
                <select value={orderType} onChange={(e) => setOrderType(e.target.value)}>
                  <option value="Mang đi">Mang đi</option>
                  <option value="Tại bàn">Tại bàn</option>
                  <option value="Giao hàng">Giao hàng</option>
                </select>
              </div>
              <div className="form-group">
                <label>Phương thức thanh toán</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="Tiền mặt">Tiền mặt</option>
                  <option value="Chuyển khoản VietQR">Chuyển khoản VietQR</option>
                  <option value="MoMo">MoMo</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Mã khuyến mãi (MOC10)</label>
                <input
                  type="text"
                  placeholder="MOC10"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
              </div>
              <div className="form-group">
                <label>Ghi chú đơn hàng</label>
                <input
                  type="text"
                  placeholder="Giao trước 15h..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginTop: 4 }}>
              <input type="checkbox" checked={payNow} onChange={(e) => setPayNow(e.target.checked)} />
              Thanh toán &amp; tích điểm ngay khi đặt hàng
            </label>

            <div className="sum-line" style={{ marginTop: 14 }}>
              <span>Tạm tính</span>
              <strong>{formatVND(totalAmount)}</strong>
            </div>
            <div className="sum-line">
              <span>Giảm giá {isPromoValid ? '(MOC10 - 10%)' : ''}</span>
              <strong>-{formatVND(discountAmount)}</strong>
            </div>
            <div className="sum-line total">
              <span>Tổng thanh toán</span>
              <strong>{formatVND(finalAmount)}</strong>
            </div>

            <button
              type="submit"
              className="btn-primary full-width"
              style={{ marginTop: 12, padding: 13 }}
              disabled={loading}
            >
              {loading ? 'Đang gửi đơn hàng...' : `Xác nhận đặt hàng (${formatVND(finalAmount)})`}
            </button>
          </form>

          <Cart />
        </div>
      )}
    </div>
  );
}
