import { createContext, useContext, useState } from 'react';
import { calculateUnitPrice } from '../utils/pricing';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');

  const addToCart = (product, options = {}) => {
    const maxStock = product.quantity ?? 99;
    if (product.isAvailable === false || maxStock <= 0) {
      return { ok: false, message: `Món "${product.name}" hiện đã hết hàng.` };
    }

    const quantity = Math.max(1, Number(options.quantity || 1));
    const size = options.size || 'M';
    const sugar = options.sugar || '70%';
    const ice = options.ice || 'Bình thường';
    const toppings = options.toppings || '';
    const note = options.note || '';
    const unitPrice = calculateUnitPrice(product.price, size, toppings);

    const existingForProduct = cartItems
      .filter((i) => i.productId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (existingForProduct + quantity > maxStock) {
      return {
        ok: false,
        message: `Món "${product.name}" chỉ còn ${maxStock} ly trong kho.`,
      };
    }

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product.id &&
          i.size === size &&
          i.sugar === sugar &&
          i.ice === ice &&
          i.toppings === toppings &&
          (i.note || '') === note
      );
      if (idx >= 0) {
        const updated = [...prev];
        const nextQty = updated[idx].quantity + quantity;
        updated[idx] = {
          ...updated[idx],
          quantity: nextQty,
          subtotal: unitPrice * nextQty,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          image: product.image || '🧋',
          maxStock,
          quantity,
          size,
          sugar,
          ice,
          toppings,
          note,
          unitPrice,
          subtotal: unitPrice * quantity,
        },
      ];
    });
    return { ok: true };
  };

  const updateQuantity = (index, quantity) => {
    const qty = Math.max(1, Number(quantity));
    setCartItems((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const otherQty = prev
        .filter((item, i) => i !== index && item.productId === target.productId)
        .reduce((s, item) => s + item.quantity, 0);
      const clampedQty = Math.min(qty, Math.max(1, (target.maxStock ?? 99) - otherQty));
      return prev.map((item, i) =>
        i === index ? { ...item, quantity: clampedQty, subtotal: item.unitPrice * clampedQty } : item
      );
    });
  };

  const removeItem = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCartItems([]);
    setPromoCode('');
  };

  const totalCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = cartItems.reduce((sum, i) => sum + i.subtotal, 0);
  const isPromoValid = promoCode.trim().toUpperCase() === 'MOC10' && totalAmount > 0;
  const discountAmount = isPromoValid ? Math.round(totalAmount * 0.1) : 0;
  const finalAmount = Math.max(0, totalAmount - discountAmount);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        totalAmount,
        promoCode,
        setPromoCode,
        isPromoValid,
        discountAmount,
        finalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
