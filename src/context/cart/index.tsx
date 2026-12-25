import React, { createContext, useState, useEffect, useMemo } from "react";

/**
 * What the cart stores: which colour, how many. Names, prices and images are
 * read fresh from `catalog` when the cart is shown (see useCartLines), so a
 * saved cart never shows a price from before a discount started or ended.
 */
export type CartItem = {
  /** The variant id. */
  id: number;
  quantity: number;
};

interface CartContextType {
  cart: CartItem[];
  addToCart: (variantId: number, quantity?: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  changeQuantity: (id: number, action: "increment" | "decrement") => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext<CartContextType | null>(null);

/**
 * Reads the saved cart. Carts saved before variants hold a whole product per
 * item; their `id` is already the variant id, so they keep working once
 * trimmed to id and quantity. Entries that aren't usable are dropped rather
 * than breaking the cart.
 */
const loadCart = (): CartItem[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem("cart") ?? "[]");
    if (!Array.isArray(stored)) return [];

    return stored.flatMap((entry) => {
      const id = Number(entry?.id);
      const quantity = Number(entry?.quantity);
      return Number.isInteger(id) && Number.isInteger(quantity) && quantity > 0
        ? [{ id, quantity }]
        : [];
    });
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [cart, setCart] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch {
      // localStorage may be full or unavailable
    }
  }, [cart]);

  const addToCart = (variantId: number, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === variantId);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === variantId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...prevCart, { id: variantId, quantity }];
    });
  };

  const changeQuantity = (id: number, action: "increment" | "decrement") => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                action === "increment"
                  ? item.quantity + 1
                  : Math.max(1, item.quantity - 1), // Ensure quantity doesn't go below 1
            }
          : item,
      ),
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]); // Clear cart state
    localStorage.removeItem("cart"); // Remove cart from localStorage
  };

  const contextValue = useMemo(
    () => ({ cart, addToCart, removeFromCart, clearCart, changeQuantity }),
    [cart],
  );

  return (
    <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
  );
};
