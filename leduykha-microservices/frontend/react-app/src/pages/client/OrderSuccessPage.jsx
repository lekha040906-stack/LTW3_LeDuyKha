import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { extractApiError, formatVND } from '../../services/api';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [lookupCode, setLookupCode] = useState('');
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setError('');
    try {
      const res = await orderService.getByCode(lookupCode.trim());
      setOrder(res);
    } catch (err) {
      setError(extractApiError(err).message);
      setOrder(null);
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {order ? (
        <div className="card">
          <div className="alert-success">
            <div>
              <strong>🎉 Đặt hàng thành công!</strong>
              <p>Mã đơn hàng: <strong>{order.orderCode}</strong></p>
            </div>
          </div>
          <p>Khách hàng: <strong>{order.customerName}</strong> ({order.phone})</p>
          <p>Hình thức: {order.orderType} • Thanh toán: {order.paymentMethod}</p>
          <p>Trạng thái: <strong>{order.status}</strong></p>

          <h4 style={{ marginTop: 14 }}>Chi tiết món</h4>
          <ul>
            {(order.items || []).map((it) => (
              <li key={it.id}>
                {it.quantity}x {it.productName} (Size {it.size}, {it.sugar} đường, {it.ice}) —{' '}
                <strong>{formatVND(it.subtotal)}</strong>
              </li>
            ))}
          </ul>
          <p className="price" style={{ fontSize: 20 }}>
            Tổng thanh toán: {formatVND(order.totalAmount)}
          </p>
        </div>
      ) : (
        <div className="card">
          <h3>🔎 Tra cứu đơn hàng</h3>
          <form onSubmit={handleLookup} className="lookup-form">
            <input
              type="text"
              placeholder="Nhập mã đơn (VD: ORDER-...)"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
            />
            <button type="submit" className="btn-primary">Tra cứu</button>
          </form>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Link to="/products" className="btn-secondary" style={{ textDecoration: 'none' }}>
          ← Tiếp tục đặt món
        </Link>
      </div>
    </div>
  );
}
