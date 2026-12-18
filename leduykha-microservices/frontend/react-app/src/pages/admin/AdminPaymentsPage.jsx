import { useEffect, useState } from 'react';
import { paymentService } from '../../services/paymentService';
import { extractApiError, formatVND } from '../../services/api';

export default function AdminPaymentsPage() {
  const [items, setItems] = useState([]);
  const [orderCode, setOrderCode] = useState('');
  const [method, setMethod] = useState('Tiền mặt');
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const load = async () => {
    try {
      setItems(await paymentService.getAll());
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg('');
    try {
      const res = await paymentService.payOrder({ orderCode, method });
      setSuccessMsg(`Đã thanh toán ${res.paymentCode} cho đơn ${res.orderCode} (${formatVND(res.amount)}) & gửi tích điểm qua RabbitMQ!`);
      setOrderCode('');
      load();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleRefund = async (id) => {
    if (!window.confirm('Xác nhận hoàn tiền giao dịch này?')) return;
    try {
      await paymentService.refund(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div>
      <div className="card" style={{ marginTop: 0 }}>
        <h3>💳 Thanh toán Đơn hàng liên Service (Payment Service - 8085)</h3>
        <p className="muted">
          Quy trình: Payment Service gọi RestClient sang Order Service (8082) để xác nhận đơn → Lưu giao dịch → Gửi RabbitMQ sang Customer Service (8083) tích điểm.
        </p>

        {successMsg && <div className="alert-success">{successMsg}</div>}
        {error && <div className="alert-error">⚠️ {error.message}</div>}

        <form onSubmit={handlePay} className="form-row" style={{ alignItems: 'flex-end', marginTop: 12 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Mã đơn hàng (Order Code) *</label>
            <input
              required
              placeholder="VD: ORDER-..."
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Phương thức</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="Tiền mặt">Tiền mặt</option>
              <option value="Chuyển khoản VietQR">Chuyển khoản VietQR</option>
              <option value="MoMo">MoMo</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Xác nhận thanh toán</button>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Lịch sử Giao dịch</h3>
          <button className="btn-secondary" onClick={load}>🔄 Làm mới</button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã GD</th>
                <th>Mã đơn</th>
                <th>SĐT khách</th>
                <th>Số tiền</th>
                <th>Phương thức</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.paymentCode}</strong></td>
                  <td>{p.orderCode}</td>
                  <td>{p.customerPhone || '—'}</td>
                  <td><strong>{formatVND(p.amount)}</strong></td>
                  <td>{p.method}</td>
                  <td>
                    <span className={`pill ${p.status === 'PAID' ? 'ok' : 'err'}`}>{p.status}</span>
                  </td>
                  <td>
                    {p.status === 'PAID' && (
                      <button className="btn-sm btn-danger" onClick={() => handleRefund(p.id)}>
                        Hoàn tiền
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
