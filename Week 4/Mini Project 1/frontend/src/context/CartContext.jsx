import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  subtotal: 0,
  totalAmount: 0,
  totalItems: 0,
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setCart(EMPTY_CART);
      return;
    }
    setCartLoading(true);
    try {
      const res = await api.get('/cart');
      setCart({
        items: res.data.items || [],
        subtotal: res.data.subtotal || 0,
        totalAmount: res.data.totalAmount || 0,
        totalItems: res.data.totalItems || 0,
      });
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      setCart(EMPTY_CART);
    }
  }, [isAuthenticated, fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await api.post('/cart', { productId, quantity });
    setCart({
      items: res.data.items || [],
      subtotal: res.data.subtotal || 0,
      totalAmount: res.data.totalAmount || 0,
      totalItems: res.data.totalItems || 0,
    });
    return res.data;
  };

  const updateQuantity = async (productId, quantity) => {
    const res = await api.put(`/cart/${productId}`, { quantity });
    setCart({
      items: res.data.items || [],
      subtotal: res.data.subtotal || 0,
      totalAmount: res.data.totalAmount || 0,
      totalItems: res.data.totalItems || 0,
    });
    return res.data;
  };

  const removeFromCart = async (productId) => {
    const res = await api.delete(`/cart/${productId}`);
    setCart({
      items: res.data.items || [],
      subtotal: res.data.subtotal || 0,
      totalAmount: res.data.totalAmount || 0,
      totalItems: res.data.totalItems || 0,
    });
    return res.data;
  };

  const clearCart = async () => {
    const res = await api.delete('/cart');
    setCart(EMPTY_CART);
    return res.data;
  };

  const resetCartState = useCallback(() => {
    setCart(EMPTY_CART);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        resetCartState,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
};
