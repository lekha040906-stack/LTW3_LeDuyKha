import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { extractApiError, formatVND } from '../../services/api';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lookupCode, setLookupCode] = useState('');
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadRecent = async () => {
    try {
      const list = await orderService.getAll();
      setRecentOrders([...(list || [])].reverse().slice(0, 6));
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    loadRecent();
  }, []);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setError('');
    setActionMsg('');
    try {
      const res = await orderService.getByCode(lookupCode.trim());
      setOrder(res);
    } catch (err) {
      setError(extractApiError(err).message);
      setOrder(null);
    }
  };

  const handleSelectOrder = async (code) => {
    setLookupCode(code);
    setError('');
    setActionMsg('');
    try {
      setOrder(await orderService.getByCode(code));
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  const handleCancelOrder = async () => {
    if (!order || !window.confirm(`Hủy đơn hàng "${order.orderCode}" và hoàn lại tồn kho?`)) return;
    setError('');
    try {
      const updated = await orderService.cancel(order.id);
      setOrder(updated);
      setActionMsg(`Đã hủy đơn ${updated.orderCode} và gửi sự kiện hoàn tồn kho qua RabbitMQ.`);
      loadRecent();
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  const handlePayNow = async () => {
    if (!order) return;
    setError('');
    try {
      const pay = await paymentService.payOrder({
        orderCode: order.orderCode,
        method: order.paymentMethod || 'Tiền mặt',
      });
      const refreshed = await orderService.getByCode(order.orderCode);
      setOrder(refreshed);
      setActionMsg(`Đã thanh toán ${pay.paymentCode} và cộng điểm tích lũy qua RabbitMQ!`);
      loadRecent();
    } catch (err) {
      setError(extractApiError(err).message);
    }
  };

  const isFinal =
    order && ((order.status || '').includes('Đã hủy') || (order.status || '').includes('Hoàn thành'));

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="card" style={{ marginTop: 0 }}>
        <h3 style={{ marginTop: 0 }}>🔎 Tra cứu &amp; Theo dõi đơn hàng</h3>
        <form onSubmit={handleLookup} className="lookup-form">
          <input
            type="text"
            placeholder="Nhập mã đơn hàng (VD: ORDER-TRA-SUA-001)"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
          />
          <button type="submit" className="btn-primary">Tra cứu</button>
        </form>

        {recentOrders.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
            <span className="muted" style={{ alignSelf: 'center' }}>Đơn gần đây:</span>
            {recentOrders.map((o) => (
              <button
                type="button"
                key={o.id}
                className="btn-sm"
                onClick={() => handleSelectOrder(o.orderCode)}
              >
                {o.orderCode}
              </button>
            ))}
          </div>
        )}

        {error && <div className="alert-error" style={{ marginTop: 12 }}>⚠️ {error}</div>}
        {actionMsg && <div className="alert-success" style={{ marginTop: 12 }}>{actionMsg}</div>}
      </div>

      {order && (
        <div className="card">
          <div className="alert-success">
            <div>
              <strong>🎉 Chi tiết đơn hàng: {order.orderCode}</strong>
              <div className="muted" style={{ marginTop: 4 }}>
                Trạng thái hiện tại: <strong>{order.status}</strong>
              </div>
            </div>
          </div>

          <p>Khách hàng: <strong>{order.customerName}</strong> ({order.phone})</p>
          <p>Hình thức: {order.orderType} • Phương thức: {order.paymentMethod}</p>

          <h4 style={{ marginTop: 14 }}>Danh sách món</h4>
          <ul>
            {(order.items || []).map((it) => (
              <li key={it.id} style={{ marginBottom: 6 }}>
                <strong>{it.quantity}x {it.productName}</strong> (Size {it.size}, {it.sugar} đường, {it.ice}
                {it.toppings ? `, ${it.toppings}` : ''}) — <strong>{formatVND(it.subtotal)}</strong>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
            <p className="price" style={{ fontSize: 20, margin: 0 }}>
              Tổng thanh toán: {formatVND(order.totalAmount)}
            </p>
            {!isFinal && (
              <div className="actions-cell">
                <button type="button" className="btn-primary" onClick={handlePayNow}>
                  💳 Thanh toán ngay
                </button>
                <button type="button" className="btn-sm btn-danger" onClick={handleCancelOrder}>
                  Hủy đơn
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Link to="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
          ← Quay lại Bán hàng POS
        </Link>
      </div>
    </div>
  );
}
