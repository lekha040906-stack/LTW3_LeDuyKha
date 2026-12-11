import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (product, options = {}) => {
    const quantity = Math.max(1, Number(options.quantity || 1));
    const size = options.size || 'M';
    const sugar = options.sugar || '50%';
    const ice = options.ice || '50% đá';
    const toppings = options.toppings || '';
    const note = options.note || '';
    const sizeExtra = size === 'L' ? 5000 : 0;
    const unitPrice = Number(product.price) + sizeExtra;

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product.id &&
          i.size === size &&
          i.sugar === sugar &&
          i.ice === ice &&
          i.toppings === toppings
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
  };

  const updateQuantity = (index, quantity) => {
    const qty = Math.max(1, Number(quantity));
    setCartItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, quantity: qty, subtotal: item.unitPrice * qty } : item
      )
    );
  };

  const removeItem = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => setCartItems([]);

  const totalCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = cartItems.reduce((sum, i) => sum + i.subtotal, 0);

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
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
