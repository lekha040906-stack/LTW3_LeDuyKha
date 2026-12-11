import { useEffect, useState } from 'react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { extractApiError, formatVND } from '../../services/api';

const EMPTY = {
  name: '',
  price: '',
  quantity: 100,
  description: '',
  size: 'M',
  categoryId: 1,
  brandId: 1,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const [p, c, b] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
        brandService.getAll(),
      ]);
      setProducts(p || []);
      setCategories(c || []);
      setBrands(b || []);
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY,
      categoryId: categories[0]?.id || 1,
      brandId: brands[0]?.id || 1,
    });
    setError(null);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || '',
      price: p.price || '',
      quantity: p.quantity ?? 100,
      description: p.description || '',
      size: p.size || 'M',
      categoryId: p.categoryId || categories[0]?.id || 1,
      brandId: p.brandId || brands[0]?.id || 1,
    });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity),
      categoryId: Number(form.categoryId),
      brandId: Number(form.brandId),
    };
    try {
      if (editingId) {
        await productService.update(editingId, payload);
      } else {
        await productService.create(payload);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(extractApiError(err));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa đồ uống "${name}"?`)) return;
    try {
      await productService.delete(id);
      load();
    } catch (err) {
      alert(extractApiError(err).message);
    }
  };

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>🧋 Quản lý Đồ uống (Product Service)</h3>
        <button className="btn-primary" onClick={openCreate}>+ Thêm đồ uống</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên đồ uống</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Size</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td><strong>{p.image || '🧋'} {p.name}</strong></td>
                <td>{p.category}</td>
                <td>{formatVND(p.price)}</td>
                <td>{p.quantity}</td>
                <td>{p.size}</td>
                <td className="actions-cell">
                  <button className="btn-sm" onClick={() => openEdit(p)}>Sửa</button>
                  <button className="btn-sm btn-danger" onClick={() => handleDelete(p.id, p.name)}>Xóa</button>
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
              <h3>{editingId ? 'Cập nhật Đồ uống' : 'Thêm Đồ uống mới'}</h3>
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
                  <label>Tên đồ uống *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Giá (VNĐ) *</label>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Số lượng tồn</label>
                    <input
                      type="number"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Danh mục</label>
                    <select
                      value={form.categoryId}
                      onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Thương hiệu</label>
                    <select
                      value={form.brandId}
                      onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                    >
                      {brands.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Size</label>
                    <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}>
                      <option value="M">M</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Mô tả</label>
                    <input
                      type="text"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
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
