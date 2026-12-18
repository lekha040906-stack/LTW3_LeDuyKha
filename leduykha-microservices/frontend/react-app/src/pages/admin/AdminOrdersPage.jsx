import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { extractApiError, formatVND } from '../../services/api';

const ORDER_STATUSES = [
  'Chờ xử lý (Pending)',
  'Đang pha chế (Preparing)',
  'Đang giao (Delivering)',
  'Hoàn thành (Completed)',
  'Đã hủy (Cancelled)',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [paidCodes, setPaidCodes] = useState(new Set());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const load = async () => {
    setErrorMsg('');
    try {
      const [orderList, paymentList] = await Promise.all([
        orderService.getAll(),
        paymentService.getAll().catch(() => []),
      ]);
      setOrders([...(orderList || [])].sort((a, b) => b.id - a.id));
      const paid = new Set(
        (paymentList || [])
          .filter((p) => p.status === 'PAID')
          .map((p) => p.orderCode)
      );
      setPaidCodes(paid);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    setErrorMsg('');
    setNotice('');
    try {
      await orderService.updateStatus(id, status);
      setNotice(`Đã cập nhật trạng thái đơn #${id} sang "${status}".`);
      load();
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    }
  };

  const handleCancelOrder = async (o) => {
    if (!window.confirm(`Hủy đơn hàng "${o.orderCode}" và hoàn lại tồn kho qua RabbitMQ?`)) return;
    setErrorMsg('');
    setNotice('');
    try {
      await orderService.cancel(o.id);
      setNotice(`Đã hủy đơn ${o.orderCode} và gửi sự kiện hoàn tồn kho qua RabbitMQ.`);
      load();
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    }
  };

  const handlePayOrder = async (o) => {
    setErrorMsg('');
    setNotice('');
    try {
      const res = await paymentService.payOrder({
        orderCode: o.orderCode,
        method: o.paymentMethod || 'Tiền mặt',
      });
      setNotice(`Đã thanh toán ${res.paymentCode} cho đơn ${o.orderCode} và tích điểm khách hàng qua RabbitMQ!`);
      load();
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Xóa đơn hàng "${code}"?`)) return;
    setErrorMsg('');
    setNotice('');
    try {
      await orderService.delete(id);
      setNotice(`Đã xóa đơn hàng ${code}.`);
      load();
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    }
  };

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (o.orderCode || '').toLowerCase().includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.phone || '').includes(q);
    const matchStatus =
      statusFilter === 'ALL' || (o.status || '').includes(statusFilter);
    return matchSearch && matchStatus;
  });

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>📋 Quản lý Đơn hàng (Order Service - 8082)</h3>
        <button className="btn-secondary" onClick={load}>🔄 Làm mới</button>
      </div>

      <div className="search-row" style={{ marginBottom: 14 }}>
        <div className="search">
          <span>⌕</span>
          <input
            placeholder="Tìm theo mã đơn, tên khách, SĐT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ border: '1px solid var(--line)', borderRadius: 11, padding: '0 12px', fontSize: 12 }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="Pending">Chờ xử lý</option>
          <option value="Preparing">Đang pha chế</option>
          <option value="Delivering">Đang giao</option>
          <option value="Completed">Hoàn thành</option>
          <option value="Cancelled">Đã hủy</option>
        </select>
      </div>

      {notice && <div className="alert-success">{notice}</div>}
      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Loại</th>
              <th>Chi tiết món</th>
              <th>Tổng tiền</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const isCancelled = (o.status || '').includes('Đã hủy');
              const isCompleted = (o.status || '').includes('Hoàn thành');
              const isFinal = isCancelled || isCompleted;
              const isPaid = paidCodes.has(o.orderCode);
              const statusOptions = ORDER_STATUSES.includes(o.status)
                ? ORDER_STATUSES
                : [o.status, ...ORDER_STATUSES];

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
                      <div key={it.id} style={{ fontSize: 12 }}>
                        {it.quantity}x {it.productName} (Size {it.size})
                      </div>
                    ))}
                  </td>
                  <td><strong>{formatVND(o.totalAmount)}</strong></td>
                  <td>
                    <span className={`pill ${isPaid ? 'ok' : 'err'}`}>
                      {isPaid ? 'Đã TT' : 'Chưa TT'}
                    </span>
                  </td>
                  <td>
                    <select
                      value={o.status}
                      disabled={isFinal}
                      onChange={(e) => handleStatusChange(o.id, e.target.value)}
                      style={{ padding: '5px 8px', borderRadius: 7, border: '1px solid var(--line)', fontSize: 12 }}
                    >
                      {statusOptions.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="actions-cell">
                      {!isFinal && !isPaid && (
                        <button className="btn-sm" onClick={() => handlePayOrder(o)}>
                          Thanh toán
                        </button>
                      )}
                      {!isFinal && (
                        <button className="btn-sm btn-danger" onClick={() => handleCancelOrder(o)}>
                          Hủy đơn
                        </button>
                      )}
                      {!isCompleted && (
                        <button className="btn-sm btn-danger" onClick={() => handleDelete(o.id, o.orderCode)}>
                          Xóa
                        </button>
                      )}
                    </div>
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
