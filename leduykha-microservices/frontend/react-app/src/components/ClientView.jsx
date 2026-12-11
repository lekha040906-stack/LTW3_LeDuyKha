import { useEffect, useState } from 'react';
import { ORDER_API, PRODUCT_API, apiRequest, formatVND } from '../api/apiClient';

const TOPPINGS = [
  { name: 'Trân châu đường đen', price: 7000 },
  { name: 'Kem phô mai (Macchiato)', price: 10000 },
  { name: 'Thạch phô mai viên', price: 8000 },
  { name: 'Trân châu trắng', price: 6000 },
];

export default function ClientView() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Customize modal
  const [activeDrink, setActiveDrink] = useState(null);
  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('50%');
  const [ice, setIce] = useState('50% đá');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [qty, setQty] = useState(1);
  const [itemNote, setItemNote] = useState('');

  // Cart & Checkout
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState('Mang đi');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');
  const [orderNote, setOrderNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  // Order lookup
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [prodData, catData] = await Promise.all([
        apiRequest(`${PRODUCT_API}/products`),
        apiRequest(`${PRODUCT_API}/categories`).catch(() => []),
      ]);
      setProducts(prodData || []);
      setCategories(catData || []);
    } catch (err) {
      setErrorMsg(`Không thể kết nối Product Service (8081): ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchCat =
      selectedCategory === 'all' ||
      String(p.categoryId) === String(selectedCategory) ||
      p.category === selectedCategory;
    const matchKey =
      !keyword.trim() ||
      p.name.toLowerCase().includes(keyword.trim().toLowerCase());
    return matchCat && matchKey;
  });

  const openCustomize = (drink) => {
    setActiveDrink(drink);
    setSize('M');
    setSugar('50%');
    setIce('50% đá');
    setSelectedToppings([]);
    setQty(1);
    setItemNote('');
  };

  const toggleTopping = (name) => {
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  };

  const calcUnitPrice = (drink, sz, tops) => {
    const base = Number(drink?.price || 0);
    const sizeExtra = sz === 'L' ? 5000 : 0;
    const topExtra = tops.reduce((sum, name) => {
      const found = TOPPINGS.find((t) => t.name === name);
      return sum + (found ? found.price : 0);
    }, 0);
    return base + sizeExtra + topExtra;
  };

  const addToCart = () => {
    if (!activeDrink) return;
    const unitPrice = calcUnitPrice(activeDrink, size, selectedToppings);
    setCart((prev) => [
      ...prev,
      {
        productId: activeDrink.id,
        name: activeDrink.name,
        image: activeDrink.image,
        quantity: qty,
        size,
        sugar,
        ice,
        toppings: selectedToppings.join(', '),
        note: itemNote,
        unitPrice,
        subtotal: unitPrice * qty,
      },
    ]);
    setActiveDrink(null);
  };

  const removeCartItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setCheckoutError(null);
    try {
      const payload = {
        customerName,
        phone,
        orderType,
        paymentMethod,
        note: orderNote,
        items: cart.map((c) => ({
          productId: c.productId,
          quantity: c.quantity,
          size: c.size,
          sugar: c.sugar,
          ice: c.ice,
          toppings: c.toppings,
          note: c.note,
        })),
      };

      const orderRes = await apiRequest(`${ORDER_API}/orders/place-order`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setLastOrder(orderRes);
      setCart([]);
      setShowCart(false);
      setCustomerName('');
      setPhone('');
      setOrderNote('');
      loadData(); // refresh stock from Product Service
    } catch (err) {
      setCheckoutError({
        message: err.message,
        errors: err.errors,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLookupError('');
    setLookupResult(null);
    try {
      const data = await apiRequest(
        `${ORDER_API}/orders/code/${encodeURIComponent(lookupCode.trim())}`
      );
      setLookupResult(data);
    } catch (err) {
      setLookupError(err.message);
    }
  };

  return (
    <div className="client-container">
      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Tìm kiếm trà sữa, trà trái cây..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <button className="btn-cart" onClick={() => setShowCart(true)}>
          🛒 Giỏ hàng ({cart.reduce((s, i) => s + i.quantity, 0)}) • {formatVND(cartTotal)}
        </button>
      </div>

      {/* Category Filter */}
      <div className="category-bar">
        <button
          className={`cat-chip ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          Tất cả
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`cat-chip ${String(selectedCategory) === String(c.id) ? 'active' : ''}`}
            onClick={() => setSelectedCategory(c.id)}
          >
            {c.icon || '🧋'} {c.name}
          </button>
        ))}
      </div>

      {lastOrder && (
        <div className="alert-success">
          <div>
            <strong>🎉 Đặt hàng thành công! Mã đơn: {lastOrder.orderCode}</strong>
            <p>
              Khách: {lastOrder.customerName} ({lastOrder.phone}) • Tổng tiền:{' '}
              <strong>{formatVND(lastOrder.totalAmount)}</strong> • Trạng thái: {lastOrder.status}
            </p>
          </div>
          <button className="btn-close-sm" onClick={() => setLastOrder(null)}>
            ✕
          </button>
        </div>
      )}

      {errorMsg && <div className="alert-error">⚠️ {errorMsg}</div>}

      {loading ? (
        <div className="empty-state">Đang tải thực đơn từ Product Service...</div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((p) => (
            <div key={p.id} className="product-card">
              <div className="product-thumb">{p.image || '🧋'}</div>
              <div className="product-body">
                <span className="badge-cat">{p.category}</span>
                <h3>{p.name}</h3>
                <p className="desc">{p.description}</p>
                <div className="product-meta">
                  <span className="price">{formatVND(p.price)}</span>
                  <span className="stock">
                    {p.isAvailable && p.quantity > 0 ? `Còn ${p.quantity} ly` : 'Hết hàng'}
                  </span>
                </div>
                <button
                  className="btn-primary full-width"
                  disabled={!p.isAvailable || p.quantity <= 0}
                  onClick={() => openCustomize(p)}
                >
                  {p.isAvailable && p.quantity > 0 ? '+ Chọn món' : 'Tạm hết hàng'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Lookup Box */}
      <div className="card lookup-box">
        <h3>🔎 Tra cứu trạng thái đơn hàng</h3>
        <form onSubmit={handleLookup} className="lookup-form">
          <input
            type="text"
            placeholder="Nhập mã đơn (VD: ORDER-...)"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
          />
          <button type="submit" className="btn-secondary">
            Tra cứu
          </button>
        </form>
        {lookupError && <p className="error-text">{lookupError}</p>}
        {lookupResult && (
          <div className="lookup-result">
            <p>
              <strong>{lookupResult.orderCode}</strong> — {lookupResult.customerName} —{' '}
              <span className="badge-status">{lookupResult.status}</span> —{' '}
              <strong>{formatVND(lookupResult.totalAmount)}</strong>
            </p>
            <ul>
              {(lookupResult.items || []).map((it) => (
                <li key={it.id}>
                  {it.quantity}x {it.productName} (Size {it.size}, {it.sugar} đường, {it.ice}) —{' '}
                  {formatVND(it.subtotal)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Customize Modal */}
      {activeDrink && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h3>
                {activeDrink.image || '🧋'} {activeDrink.name}
              </h3>
              <button className="btn-close-sm" onClick={() => setActiveDrink(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Chọn Size:</label>
                <div className="opt-row">
                  <button
                    type="button"
                    className={`opt-btn ${size === 'M' ? 'selected' : ''}`}
                    onClick={() => setSize('M')}
                  >
                    Size M (Chuẩn)
                  </button>
                  <button
                    type="button"
                    className={`opt-btn ${size === 'L' ? 'selected' : ''}`}
                    onClick={() => setSize('L')}
                  >
                    Size L (+5.000đ)
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Mức đường:</label>
                <div className="opt-row">
                  {['0%', '30%', '50%', '70%', '100%'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      className={`opt-btn ${sugar === s ? 'selected' : ''}`}
                      onClick={() => setSugar(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Mức đá:</label>
                <div className="opt-row">
                  {['Không đá', '50% đá', '100% đá'].map((i) => (
                    <button
                      type="button"
                      key={i}
                      className={`opt-btn ${ice === i ? 'selected' : ''}`}
                      onClick={() => setIce(i)}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Topping thêm:</label>
                <div className="topping-list">
                  {TOPPINGS.map((t) => (
                    <label key={t.name} className="topping-item">
                      <input
                        type="checkbox"
                        checked={selectedToppings.includes(t.name)}
                        onChange={() => toggleTopping(t.name)}
                      />
                      <span>
                        {t.name} (+{formatVND(t.price)})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Số lượng:</label>
                  <input
                    type="number"
                    min={1}
                    max={activeDrink.quantity || 99}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                  />
                </div>
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Ghi chú món:</label>
                  <input
                    type="text"
                    placeholder="Ít trân châu, bỏ ống hút..."
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <strong>
                Tạm tính: {formatVND(calcUnitPrice(activeDrink, size, selectedToppings) * qty)}
              </strong>
              <button className="btn-primary" onClick={addToCart}>
                Thêm vào giỏ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Modal */}
      {showCart && (
        <div className="modal-backdrop">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>🛒 Giỏ hàng & Đặt món (Order Service)</h3>
              <button className="btn-close-sm" onClick={() => setShowCart(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handlePlaceOrder}>
              <div className="modal-body">
                {cart.length === 0 ? (
                  <p>Giỏ hàng trống.</p>
                ) : (
                  <>
                    <div className="cart-list">
                      {cart.map((item, idx) => (
                        <div key={idx} className="cart-row">
                          <div>
                            <strong>
                              {item.quantity}x {item.name}
                            </strong>{' '}
                            (Size {item.size})
                            <div className="muted">
                              {item.sugar} đường, {item.ice}
                              {item.toppings ? ` • ${item.toppings}` : ''}
                            </div>
                          </div>
                          <div className="cart-right">
                            <strong>{formatVND(item.subtotal)}</strong>
                            <button
                              type="button"
                              className="btn-link-danger"
                              onClick={() => removeCartItem(idx)}
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {checkoutError && (
                      <div className="alert-error">
                        <strong>{checkoutError.message}</strong>
                        {checkoutError.errors && (
                          <ul>
                            {Object.entries(checkoutError.errors).map(([field, msg]) => (
                              <li key={field}>
                                {field}: {msg}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    <div className="form-row">
                      <div className="form-group">
                        <label>Tên khách hàng *</label>
                        <input
                          type="text"
                          required
                          placeholder="Nguyễn Văn A"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>Số điện thoại * (10 số VN)</label>
                        <input
                          type="text"
                          required
                          placeholder="0901234567"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Hình thức nhận hàng</label>
                        <select value={orderType} onChange={(e) => setOrderType(e.target.value)}>
                          <option value="Mang đi">Mang đi</option>
                          <option value="Tại bàn">Tại bàn</option>
                          <option value="Giao hàng">Giao hàng</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Phương thức thanh toán</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <option value="Tiền mặt">Tiền mặt</option>
                          <option value="VietQR">Chuyển khoản VietQR</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Ghi chú đơn hàng</label>
                      <input
                        type="text"
                        placeholder="Giao trước 15h..."
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <strong>Tổng cộng: {formatVND(cartTotal)}</strong>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={cart.length === 0 || submitting}
                >
                  {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
