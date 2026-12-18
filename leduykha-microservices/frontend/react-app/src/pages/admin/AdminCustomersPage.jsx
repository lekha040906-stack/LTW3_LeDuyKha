import { useEffect, useState } from 'react';
import { customerService } from '../../services/customerService';
import { extractApiError } from '../../services/api';

const EMPTY = { name: '', phone: '', email: '' };

export default function AdminCustomersPage() {
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const load = async (q = keyword) => {
    try {
      setItems(await customerService.getAll(q));
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name || '', phone: c.phone || '', email: c.email || '' });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await customerService.update(editingId, form);
      } else {
        await customerService.create(form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa khách hàng "${name}"?`)) return;
    try {
      await customerService.delete(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>👥 Quản lý Khách hàng &amp; Điểm thưởng (Customer Service - 8083)</h3>
        <button className="btn-primary" onClick={openCreate}>+ Thêm khách hàng</button>
      </div>

      <div className="search-row" style={{ marginBottom: 14 }}>
        <div className="search">
          <span>⌕</span>
          <input
            placeholder="Tìm theo tên hoặc số điện thoại..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <button className="btn-secondary" onClick={() => load(keyword)}>Tìm kiếm</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ tên</th>
              <th>SĐT</th>
              <th>Email</th>
              <th>Điểm tích lũy</th>
              <th>Hạng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>#{c.id}</td>
                <td><strong>{c.name}</strong></td>
                <td>{c.phone}</td>
                <td>{c.email || '—'}</td>
                <td><strong>{c.points}</strong> điểm</td>
                <td><span className="pill ok">{c.tier}</span></td>
                <td className="actions-cell">
                  <button className="btn-sm" onClick={() => openEdit(c)}>Sửa</button>
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(c.id, c.name)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingId ? 'Cập nhật Khách hàng' : 'Thêm Khách hàng'}</h3>
              <button className="btn-close-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {error && (
                  <div className="alert-error">
                    <strong>{error.message}</strong>
                    {error.errors && (
                      <ul>
                        {Object.entries(error.errors).map(([k, v]) => (
                          <li key={k}>{k}: {v}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <div className="form-group">
                  <label>Họ tên *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Số điện thoại * (10 số VN)</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn-primary">Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
