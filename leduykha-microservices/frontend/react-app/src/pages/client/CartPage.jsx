import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/orderService';
import { extractApiError, formatVND } from '../../services/api';
import Cart from '../../components/Cart';

export default function CartPage() {
  const { cartItems, clearCart, totalAmount } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState('Mang đi');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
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

      const result = await orderService.create(orderData);
      clearCart();
      navigate('/order-success', { state: { order: result } });
    } catch (error) {
      setApiError(extractApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="client-two-col">
      <div>
        <h2>🧾 Xác nhận Đặt hàng</h2>
        {cartItems.length === 0 ? (
          <div className="card">
            <p>Giỏ hàng đang trống.</p>
            <Link to="/products" className="btn-primary" style={{ textDecoration: 'none' }}>
              Chọn món ngay
            </Link>
          </div>
        ) : (
          <form className="card" onSubmit={handleCreateOrder}>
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

            <div className="form-row" style={{ marginTop: 12 }}>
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
                  <option value="VietQR">Chuyển khoản VietQR</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 12 }}>
              <label>Ghi chú đơn hàng</label>
              <input
                type="text"
                placeholder="Giao trước 15h..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-primary full-width"
              style={{ marginTop: 16 }}
              disabled={loading}
            >
              {loading ? 'Đang gửi đơn hàng...' : `Đặt hàng ngay (${formatVND(totalAmount)})`}
            </button>
          </form>
        )}
      </div>

      <aside className="side-cart">
        <Cart />
      </aside>
    </div>
  );
}
