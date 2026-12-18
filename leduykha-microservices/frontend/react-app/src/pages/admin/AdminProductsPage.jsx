import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { extractApiError, formatVND } from '../../services/api';
import { getDrinkPhoto } from '../../utils/productImages';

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
  const { user } = useOutletContext() || { user: { role: 'Admin' } };
  const isAdmin = user?.role === 'Admin';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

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
      setNotice(`⚠️ ${extractApiError(err).message}`);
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
        setNotice(`Đã cập nhật món "${form.name}".`);
      } else {
        await productService.create(payload);
        setNotice(`Đã thêm món "${form.name}".`);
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
      setNotice(`Đã xóa món "${name}".`);
      load();
    } catch (err) {
      setNotice(`⚠️ ${extractApiError(err).message}`);
    }
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q);
    const matchCat = catFilter === 'ALL' || String(p.categoryId) === String(catFilter);
    return matchQ && matchCat;
  });

  return (
    <div className="card" style={{ marginTop: 0 }}>
      <div className="card-header">
        <h3>🧋 Quản lý Đồ uống (Product Service - 8081)</h3>
        {isAdmin && (
          <button className="btn-primary" onClick={openCreate}>+ Thêm đồ uống</button>
        )}
      </div>

      {!isAdmin && (
        <div className="alert-info">
          Bạn đang ở chế độ <strong>{user?.role}</strong> (chỉ xem thực đơn). Chuyển sang <strong>Admin</strong> để thêm/sửa/xóa món.
        </div>
      )}
      {notice && <div className="alert-success">{notice}</div>}

      <div className="search-row" style={{ marginBottom: 14 }}>
        <div className="search">
          <span>⌕</span>
          <input
            placeholder="Tìm tên đồ uống..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          style={{ border: '1px solid var(--line)', borderRadius: 11, padding: '0 12px', fontSize: 12 }}
        >
          <option value="ALL">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Hình</th>
              <th>Tên đồ uống</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              {isAdmin && <th>Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const ok = p.isAvailable !== false && (p.quantity ?? 0) > 0;
              return (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td>
                    <img
                      src={getDrinkPhoto(p)}
                      alt={p.name}
                      style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }}
                    />
                  </td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.category}</td>
                  <td><strong>{formatVND(p.price)}</strong></td>
                  <td>{p.quantity}</td>
                  <td>
                    <span className={`pill ${ok ? 'ok' : 'err'}`}>
                      {ok ? 'Đang bán' : 'Hết hàng'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="actions-cell">
                        <button className="btn-sm" onClick={() => openEdit(p)}>Sửa</button>
                        <button className="btn-sm btn-danger" onClick={() => handleDelete(p.id, p.name)}>Xóa</button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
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
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Giá (VNĐ) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Số lượng tồn</label>
                    <input
                      type="number"
                      min={0}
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
