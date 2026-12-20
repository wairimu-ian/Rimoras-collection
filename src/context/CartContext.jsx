import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "rimora_cart";

function readStoredItems() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(
      (item) =>
        item?.product &&
        typeof item.product === "object" &&
        typeof item.size === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function productKey(product) {
  return product?._id || product?.id || product?.slug;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredItems);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((product, size, quantity = 1, color = "") => {
    setItems((current) => {
      const key = productKey(product);
      const existing = current.find(
        (item) =>
          productKey(item.product) === key &&
          item.size === size &&
          (item.color || "") === color,
      );
      if (existing) {
        return current.map((item) =>
          item === existing
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...current, { product, size, color, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId, size, color = "") => {
    setItems((current) =>
      current.filter(
        (item) =>
          !(
            productKey(item.product) === productId &&
            item.size === size &&
            (item.color || "") === color
          ),
      ),
    );
  }, []);

  const updateQuantity = useCallback(
    (productId, size, quantity, color = "") => {
      if (quantity < 1) {
        removeFromCart(productId, size, color);
        return;
      }
      setItems((current) =>
        current.map((item) =>
          productKey(item.product) === productId &&
          item.size === size &&
          (item.color || "") === color
            ? { ...item, quantity }
            : item,
        ),
      );
    },
    [removeFromCart],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce(
        (total, item) => total + Number(item.product.price || 0) * item.quantity,
        0,
      ),
    }),
    [items, addToCart, removeFromCart, updateQuantity, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
