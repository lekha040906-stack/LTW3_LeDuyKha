import { useState } from 'react';
import { formatVND } from '../services/api';
import { getDrinkPhoto } from '../utils/productImages';

const TOPPING_LIST = [
  { name: 'Trân châu đen', extra: 7000 },
  { name: 'Pudding trứng', extra: 8000 },
  { name: 'Thạch trái cây', extra: 7000 },
];

export default function CustomizeModal({ product, onClose, onConfirm }) {
  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('70%');
  const [ice, setIce] = useState('Bình thường');
  const [toppings, setToppings] = useState([]);

  if (!product) return null;

  const toggleTopping = (name) => {
    setToppings((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const sizeExtra = size === 'L' ? 5000 : 0;
  const topExtra = toppings.reduce((sum, name) => {
    const found = TOPPING_LIST.find((t) => t.name === name);
    return sum + (found ? found.extra : 0);
  }, 0);
  const displayPrice = Number(product.price) + sizeExtra + topExtra;

  const handleAdd = () => {
    onConfirm(product, {
      quantity: 1,
      size,
      sugar,
      ice,
      toppings: toppings.join(', '),
    });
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
            <p>{formatVND(displayPrice)}</p>
          </div>
        </div>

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

        <button type="button" className="modal-add" onClick={handleAdd}>
          Thêm vào đơn hàng • {formatVND(displayPrice)}
        </button>
      </div>
    </div>
  );
}
