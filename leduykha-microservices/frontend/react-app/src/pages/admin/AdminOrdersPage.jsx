import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { extractApiError, formatVND } from '../../services/api';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      setOrders(await orderService.getAll());
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await orderService.updateStatus(id, status);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  const handleCancelOrder = async (o) => {
    if (!window.confirm(`Hủy đơn hàng "${o.orderCode}" và hoàn lại tồn kho qua RabbitMQ?`)) return;
    try {
      await orderService.cancel(o.id);
      setNotice(`Đã hủy đơn ${o.orderCode} và gửi sự kiện hoàn tồn kho qua RabbitMQ.`);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  const handlePayOrder = async (o) => {
    try {
      const res = await paymentService.payOrder({
        orderCode: o.orderCode,
        method: o.paymentMethod || 'Tiền mặt',
      });
      setNotice(`Đã thanh toán ${res.paymentCode} cho đơn ${o.orderCode} và tích điểm khách hàng qua RabbitMQ!`);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Xóa đơn hàng "${code}"?`)) return;
    try {
      await orderService.delete(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>📋 Quản lý Đơn hàng (Order Service - 8082)</h3>
        <button className="btn-secondary" onClick={load}>🔄 Làm mới</button>
      </div>

      {notice && <div className="alert-success">{notice}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Loại</th>
              <th>Chi tiết món</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const isFinal =
                (o.status || '').includes('Đã hủy') || (o.status || '').includes('Hoàn thành');
              return (
                <tr key={o.id}>
                  <td><strong>{o.orderCode}</strong></td>
                  <td>
                    {o.customerName}
                    <div className="muted">{o.phone}</div>
                  </td>
                  <td>{o.orderType}</td>
                  <td>
                    {(o.items || []).map((it) => (
                      <div key={it.id}>
                        {it.quantity}x {it.productName} (Size {it.size})
                      </div>
                    ))}
                  </td>
                  <td><strong>{formatVND(o.totalAmount)}</strong></td>
                  <td>
                    <select
                      value={o.status}
                      disabled={isFinal}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    >
                      <option value="Đang pha chế (Preparing)">Đang pha chế (Preparing)</option>
                      <option value="Hoàn thành (Completed)">Hoàn thành (Completed)</option>
                      <option value="Đã giao (Delivered)">Đã giao (Delivered)</option>
                      <option value="Đã hủy (Cancelled)">Đã hủy (Cancelled)</option>
                    </select>
                  </td>
                  <td className="actions-cell">
                    {!isFinal && (
                      <>
                        <button className="btn-sm" onClick={() => handlePayOrder(o)}>
                          Thanh toán
                        </button>
                        <button className="btn-sm btn-danger" onClick={() => handleCancelOrder(o)}>
                          Hủy đơn
                        </button>
                      </>
                    )}
                    {!((o.status || '').includes('Hoàn thành')) && (
                      <button className="btn-sm btn-danger" onClick={() => handleDelete(o.id, o.orderCode)}>
                        Xóa
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
