import { useEffect, useState } from 'react';
import { brandService } from '../../services/brandService';
import { extractApiError } from '../../services/api';

const EMPTY = { name: '', origin: '', description: '' };

export default function AdminBrandsPage() {
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setItems(await brandService.getAll());
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({ name: b.name || '', origin: b.origin || '', description: b.description || '' });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await brandService.update(editingId, form);
      } else {
        await brandService.create(form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa thương hiệu "${name}"?`)) return;
    try {
      await brandService.delete(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>🏷️ Quản lý Thương hiệu</h3>
        <button className="btn-primary" onClick={openCreate}>+ Thêm thương hiệu</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên thương hiệu</th>
              <th>Xuất xứ</th>
              <th>Mô tả</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id}>
                <td>#{b.id}</td>
                <td><strong>{b.name}</strong></td>
                <td>{b.origin}</td>
                <td>{b.description}</td>
                <td className="actions-cell">
                  <button className="btn-sm" onClick={() => openEdit(b)}>Sửa</button>
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(b.id, b.name)}>Xóa</button>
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
              <h3>{editingId ? 'Cập nhật Thương hiệu' : 'Thêm Thương hiệu'}</h3>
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
                  <label>Tên thương hiệu *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Xuất xứ</label>
                  <input
                    type="text"
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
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
