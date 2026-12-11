import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { extractApiError, formatVND } from '../../services/api';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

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
        <h3>📋 Quản lý Đơn hàng (Order Service)</h3>
        <button className="btn-secondary" onClick={load}>🔄 Làm mới</button>
      </div>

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
            {orders.map((o) => (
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
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  >
                    <option value="Đang pha chế (Preparing)">Đang pha chế (Preparing)</option>
                    <option value="Hoàn thành (Completed)">Hoàn thành (Completed)</option>
                    <option value="Đã giao (Delivered)">Đã giao (Delivered)</option>
                    <option value="Đã hủy (Cancelled)">Đã hủy (Cancelled)</option>
                  </select>
                </td>
                <td>
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(o.id, o.orderCode)}>
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
