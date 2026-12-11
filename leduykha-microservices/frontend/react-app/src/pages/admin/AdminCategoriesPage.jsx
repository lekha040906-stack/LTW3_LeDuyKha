import { useEffect, useState } from 'react';
import { categoryService } from '../../services/categoryService';
import { extractApiError } from '../../services/api';

const EMPTY = { name: '', description: '', icon: '🧋' };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setItems(await categoryService.getAll());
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

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({ name: c.name || '', description: c.description || '', icon: c.icon || '🧋' });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await categoryService.update(editingId, form);
      } else {
        await categoryService.create(form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa danh mục "${name}"?`)) return;
    try {
      await categoryService.delete(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>📂 Quản lý Loại sản phẩm</h3>
        <button className="btn-primary" onClick={openCreate}>+ Thêm danh mục</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Icon</th>
              <th>Tên danh mục</th>
              <th>Mô tả</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>#{c.id}</td>
                <td>{c.icon || '🧋'}</td>
                <td><strong>{c.name}</strong></td>
                <td>{c.description}</td>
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
              <h3>{editingId ? 'Cập nhật Danh mục' : 'Thêm Danh mục'}</h3>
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
                <div className="form-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Tên danh mục *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Icon</label>
                    <input
                      type="text"
                      value={form.icon}
                      onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    />
                  </div>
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
