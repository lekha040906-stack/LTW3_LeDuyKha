import { useEffect, useState } from 'react';
import { ORDER_API, PRODUCT_API, apiRequest, formatVND } from '../api/apiClient';

const EMPTY_PRODUCT = {
  name: '',
  price: '',
  quantity: 100,
  description: '',
  size: 'M',
  categoryId: 1,
  brandId: 1,
};

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  icon: '🧋',
};

export default function AdminView() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [health, setHealth] = useState({ product: null, order: null, interService: null });

  // Product Form Modal
  const [showProdModal, setShowProdModal] = useState(false);
  const [editingProdId, setEditingProdId] = useState(null);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);
  const [prodError, setProdError] = useState(null);

  // Category Form Modal
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CATEGORY);
  const [catError, setCatError] = useState(null);

  const loadAll = async () => {
    try {
      const p = await apiRequest(`${PRODUCT_API}/products`);
      setProducts(p || []);
      setHealth((h) => ({ ...h, product: 'ONLINE' }));
    } catch {
      setHealth((h) => ({ ...h, product: 'OFFLINE' }));
    }

    try {
      const c = await apiRequest(`${PRODUCT_API}/categories`);
      setCategories(c || []);
    } catch {
      // ignore
    }

    try {
      const o = await apiRequest(`${ORDER_API}/orders`);
      setOrders(o || []);
      setHealth((h) => ({ ...h, order: 'ONLINE' }));
    } catch {
      setHealth((h) => ({ ...h, order: 'OFFLINE' }));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const checkInterService = async () => {
    try {
      const res = await apiRequest(`${ORDER_API}/orders/verify-product/1`);
      setHealth((h) => ({ ...h, interService: res.message }));
    } catch (err) {
      setHealth((h) => ({ ...h, interService: `Lỗi: ${err.message}` }));
    }
  };

  // --- Product CRUD ---
  const openCreateProduct = () => {
    setEditingProdId(null);
    setProdForm({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?.id || 1,
    });
    setProdError(null);
    setShowProdModal(true);
  };

  const openEditProduct = (p) => {
    setEditingProdId(p.id);
    setProdForm({
      name: p.name || '',
      price: p.price || '',
      quantity: p.quantity ?? 100,
      description: p.description || '',
      size: p.size || 'M',
      categoryId: p.categoryId || categories[0]?.id || 1,
      brandId: p.brandId || 1,
    });
    setProdError(null);
    setShowProdModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setProdError(null);
    const payload = {
      ...prodForm,
      price: Number(prodForm.price),
      quantity: Number(prodForm.quantity),
      categoryId: Number(prodForm.categoryId),
      brandId: Number(prodForm.brandId || 1),
    };
    try {
      if (editingProdId) {
        await apiRequest(`${PRODUCT_API}/products/${editingProdId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest(`${PRODUCT_API}/products`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowProdModal(false);
      loadAll();
    } catch (err) {
      setProdError({ message: err.message, errors: err.errors });
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Xóa đồ uống "${name}"?`)) return;
    try {
      await apiRequest(`${PRODUCT_API}/products/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- Category CRUD ---
  const openCreateCategory = () => {
    setEditingCatId(null);
    setCatForm(EMPTY_CATEGORY);
    setCatError(null);
    setShowCatModal(true);
  };

  const openEditCategory = (c) => {
    setEditingCatId(c.id);
    setCatForm({ name: c.name || '', description: c.description || '', icon: c.icon || '🧋' });
    setCatError(null);
    setShowCatModal(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setCatError(null);
    try {
      if (editingCatId) {
        await apiRequest(`${PRODUCT_API}/categories/${editingCatId}`, {
          method: 'PUT',
          body: JSON.stringify(catForm),
        });
      } else {
        await apiRequest(`${PRODUCT_API}/categories`, {
          method: 'POST',
          body: JSON.stringify(catForm),
        });
      }
      setShowCatModal(false);
      loadAll();
    } catch (err) {
      setCatError({ message: err.message, errors: err.errors });
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Xóa danh mục "${name}"?`)) return;
    try {
      await apiRequest(`${PRODUCT_API}/categories/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- Orders Management ---
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await apiRequest(
        `${ORDER_API}/orders/${orderId}/status?status=${encodeURIComponent(newStatus)}`,
        { method: 'PATCH' }
      );
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteOrder = async (orderId, code) => {
    if (!window.confirm(`Xóa đơn hàng "${code}"?`)) return;
    try {
      await apiRequest(`${ORDER_API}/orders/${orderId}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="admin-container">
      <div className="health-bar">
        <span className={`pill ${health.product === 'ONLINE' ? 'ok' : 'err'}`}>
          Product Service (8081): {health.product || '...'}
        </span>
        <span className={`pill ${health.order === 'ONLINE' ? 'ok' : 'err'}`}>
          Order Service (8082): {health.order || '...'}
        </span>
        <button className="btn-secondary" onClick={checkInterService}>
          🔗 Kiểm tra RestClient (8082 → 8081)
        </button>
        <button className="btn-secondary" onClick={loadAll}>
          🔄 Làm mới
        </button>
      </div>

      {health.interService && <div className="alert-info">{health.interService}</div>}

      <div className="admin-tabs">
        <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
          🧋 Quản lý Đồ uống ({products.length})
        </button>
        <button
          className={tab === 'categories' ? 'active' : ''}
          onClick={() => setTab('categories')}
        >
          📂 Danh mục ({categories.length})
        </button>
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          📋 Quản lý Đơn hàng ({orders.length})
        </button>
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="card">
          <div className="card-header">
            <h3>Danh sách Đồ uống (Product Service - MySQL)</h3>
            <button className="btn-primary" onClick={openCreateProduct}>
              + Thêm đồ uống
            </button>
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
                    <td>
                      <strong>
                        {p.image || '🧋'} {p.name}
                      </strong>
                    </td>
                    <td>{p.category}</td>
                    <td>{formatVND(p.price)}</td>
                    <td>{p.quantity}</td>
                    <td>{p.size}</td>
                    <td className="actions-cell">
                      <button className="btn-sm" onClick={() => openEditProduct(p)}>
                        Sửa
                      </button>
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="card">
          <div className="card-header">
            <h3>Danh mục Đồ uống</h3>
            <button className="btn-primary" onClick={openCreateCategory}>
              + Thêm danh mục
            </button>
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
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>#{c.id}</td>
                    <td>{c.icon || '🧋'}</td>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>{c.description}</td>
                    <td className="actions-cell">
                      <button className="btn-sm" onClick={() => openEditCategory(c)}>
                        Sửa
                      </button>
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => handleDeleteCategory(c.id, c.name)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="card">
          <div className="card-header">
            <h3>Danh sách Đơn hàng (Order Service - SQL Server)</h3>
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
                    <td>
                      <strong>{o.orderCode}</strong>
                    </td>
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
                    <td>
                      <strong>{formatVND(o.totalAmount)}</strong>
                    </td>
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
                      <button
                        className="btn-sm btn-danger"
                        onClick={() => handleDeleteOrder(o.id, o.orderCode)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProdModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingProdId ? 'Cập nhật Đồ uống' : 'Thêm Đồ uống mới'}</h3>
              <button className="btn-close-sm" onClick={() => setShowProdModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveProduct}>
              <div className="modal-body">
                {prodError && (
                  <div className="alert-error">
                    <strong>{prodError.message}</strong>
                    {prodError.errors && (
                      <ul>
                        {Object.entries(prodError.errors).map(([k, v]) => (
                          <li key={k}>
                            {k}: {v}
                          </li>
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
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Giá (VNĐ) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={prodForm.price}
                      onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Số lượng tồn</label>
                    <input
                      type="number"
                      min={0}
                      value={prodForm.quantity}
                      onChange={(e) => setProdForm({ ...prodForm, quantity: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Danh mục</label>
                    <select
                      value={prodForm.categoryId}
                      onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Size mặc định</label>
                    <select
                      value={prodForm.size}
                      onChange={(e) => setProdForm({ ...prodForm, size: e.target.value })}
                    >
                      <option value="M">M</option>
                      <option value="L">L</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <input
                    type="text"
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowProdModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCatModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingCatId ? 'Cập nhật Danh mục' : 'Thêm Danh mục mới'}</h3>
              <button className="btn-close-sm" onClick={() => setShowCatModal(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveCategory}>
              <div className="modal-body">
                {catError && (
                  <div className="alert-error">
                    <strong>{catError.message}</strong>
                  </div>
                )}
                <div className="form-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Tên danh mục *</label>
                    <input
                      type="text"
                      required
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Icon</label>
                    <input
                      type="text"
                      value={catForm.icon}
                      onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Mô tả</label>
                  <input
                    type="text"
                    value={catForm.description}
                    onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCatModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
