import { useEffect, useState } from 'react';
import { formatVND } from '../services/api';
import { getDrinkPhoto } from '../utils/productImages';
import { TOPPING_LIST, calculateUnitPrice } from '../utils/pricing';

export default function CustomizeModal({ product, onClose, onConfirm }) {
  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('70%');
  const [ice, setIce] = useState('Bình thường');
  const [toppings, setToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (product) {
      setSize('M');
      setSugar('70%');
      setIce('Bình thường');
      setToppings([]);
      setQuantity(1);
      setNote('');
      setErrorMsg('');
    }
  }, [product]);

  if (!product) return null;

  const toggleTopping = (name) => {
    setToppings((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const toppingsStr = toppings.join(', ');
  const unitPrice = calculateUnitPrice(product.price, size, toppingsStr);
  const totalPrice = unitPrice * quantity;
  const maxStock = product.quantity ?? 99;

  const handleAdd = () => {
    const res = onConfirm(product, {
      quantity,
      size,
      sugar,
      ice,
      toppings: toppingsStr,
      note,
    });
    if (res && !res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Tùy chỉnh món uống</h3>
          <button type="button" className="close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-product">
          <div className="thumb-box">
            <img src={getDrinkPhoto(product)} alt={product.name} />
          </div>
          <div>
            <h4>{product.name}</h4>
            <p>{formatVND(unitPrice)} / ly</p>
            <small className="muted">Tồn kho: {maxStock} ly</small>
          </div>
        </div>

        {errorMsg && <div className="alert-error">{errorMsg}</div>}

        <div className="option">
          <label>Chọn size</label>
          <div className="choices">
            <button
              type="button"
              className={`choice ${size === 'M' ? 'selected' : ''}`}
              onClick={() => setSize('M')}
            >
              Size M
            </button>
            <button
              type="button"
              className={`choice ${size === 'L' ? 'selected' : ''}`}
              onClick={() => setSize('L')}
            >
              Size L (+5.000đ)
            </button>
          </div>
        </div>

        <div className="option">
          <label>Đường</label>
          <div className="choices">
            {['100%', '70%', '50%', '30%', '0%'].map((s) => (
              <button
                type="button"
                key={s}
                className={`choice ${sugar === s ? 'selected' : ''}`}
                onClick={() => setSugar(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="option">
          <label>Lượng đá</label>
          <div className="choices">
            {['Nhiều đá', 'Bình thường', 'Ít đá', 'Không đá'].map((i) => (
              <button
                type="button"
                key={i}
                className={`choice ${ice === i ? 'selected' : ''}`}
                onClick={() => setIce(i)}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        <div className="option">
          <label>Topping thêm</label>
          <div className="choices">
            {TOPPING_LIST.map((t) => (
              <button
                type="button"
                key={t.name}
                className={`choice ${toppings.includes(t.name) ? 'selected' : ''}`}
                onClick={() => toggleTopping(t.name)}
              >
                {t.name} +{t.extra / 1000}k
              </button>
            ))}
          </div>
        </div>

        <div className="form-row" style={{ marginTop: 12 }}>
          <div className="form-group" style={{ maxWidth: 110, marginBottom: 0 }}>
            <label>Số lượng</label>
            <input
              type="number"
              min={1}
              max={maxStock}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.min(maxStock, Math.max(1, Number(e.target.value) || 1)))
              }
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Ghi chú món</label>
            <input
              type="text"
              placeholder="Ít đá, riêng trân châu..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="modal-add"
          disabled={maxStock <= 0}
          onClick={handleAdd}
        >
          Thêm vào đơn hàng • {formatVND(totalPrice)}
        </button>
      </div>
    </div>
  );
}
