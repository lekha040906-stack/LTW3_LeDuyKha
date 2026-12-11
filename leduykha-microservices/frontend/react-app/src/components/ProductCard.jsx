import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatVND } from '../services/api';

export default function ProductCard({ product, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const available = product.isAvailable !== false && (product.quantity ?? 1) > 0;

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-thumb" style={{ textDecoration: 'none' }}>
        {product.image || '🧋'}
      </Link>
      <div className="product-body">
        <span className="badge-cat">{product.category || 'Trà sữa'}</span>
        <Link to={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3>{product.name}</h3>
        </Link>
        <p className="desc">{product.description}</p>
        <div className="product-meta">
          <span className="price">{formatVND(product.price)}</span>
          <span className="stock">{available ? `Còn ${product.quantity} ly` : 'Hết hàng'}</span>
        </div>

        <div className="card-qty-row">
          <label>SL:</label>
          <input
            type="number"
            min={1}
            max={product.quantity || 99}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          />
          <button
            className="btn-primary"
            style={{ flex: 1 }}
            disabled={!available}
            onClick={() => onAdd(product, { quantity })}
          >
            {available ? '+ Thêm vào giỏ' : 'Hết hàng'}
          </button>
        </div>
      </div>
    </div>
  );
}
