'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { CartItem, CartItemWithBook, Audiobook } from '@/types';
import { useApiClient, useApiError } from '@/lib/api-client';
import { STORAGE_KEYS, SUCCESS_MESSAGES, ERROR_MESSAGES } from '@/constants';
import { toast } from 'sonner';

// Cart state interface
interface CartState {
  items: CartItemWithBook[];
  total: number;
  itemCount: number;
  loading: boolean;
  error: string | null;
}

// Cart actions
type CartAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CART'; payload: CartItemWithBook[] }
  | { type: 'ADD_ITEM'; payload: CartItemWithBook }
  | { type: 'UPDATE_ITEM'; payload: { audiobookId: string; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'SYNC_WITH_SERVER'; payload: CartItemWithBook[] };

// Cart context interface
interface CartContextType extends CartState {
  // Actions
  addToCart: (audiobook: Audiobook, quantity?: number) => Promise<void>;
  removeFromCart: (audiobookId: string) => Promise<void>;
  updateQuantity: (audiobookId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;

  // Utilities
  isInCart: (audiobookId: string) => boolean;
  getItemQuantity: (audiobookId: string) => number;
  getTotalPrice: () => number;
}

// Initial state
const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
  loading: false,
  error: null,
};

// Cart reducer
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload, error: null };

    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };

    case 'SET_CART':
    case 'SYNC_WITH_SERVER': {
      const items = action.payload;
      const total = items.reduce((sum, item) => sum + (item.price_cents * item.quantity), 0);
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items,
        total,
        itemCount,
        loading: false,
        error: null,
      };
    }

    case 'ADD_ITEM': {
      const newItem = action.payload;
      const existingItemIndex = state.items.findIndex(item => item.audiobook_id === newItem.audiobook_id);

      let updatedItems: CartItemWithBook[];
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        updatedItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      } else {
        // Add new item
        updatedItems = [...state.items, newItem];
      }

      const total = updatedItems.reduce((sum, item) => sum + (item.price_cents * item.quantity), 0);
      const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        total,
        itemCount,
        loading: false,
        error: null,
      };
    }

    case 'UPDATE_ITEM': {
      const { audiobookId, quantity } = action.payload;
      const updatedItems = state.items.map(item =>
        item.audiobook_id === audiobookId
          ? { ...item, quantity }
          : item
      );

      const total = updatedItems.reduce((sum, item) => sum + (item.price_cents * item.quantity), 0);
      const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        total,
        itemCount,
        loading: false,
        error: null,
      };
    }

    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter(item => item.audiobook_id !== action.payload);
      const total = updatedItems.reduce((sum, item) => sum + (item.price_cents * item.quantity), 0);
      const itemCount = updatedItems.reduce((sum, item) => sum + item.quantity, 0);

      return {
        ...state,
        items: updatedItems,
        total,
        itemCount,
        loading: false,
        error: null,
      };
    }

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        total: 0,
        itemCount: 0,
        loading: false,
        error: null,
      };

    default:
      return state;
  }
}

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Cart provider props
interface CartProviderProps {
  children: React.ReactNode;
}

// Cart provider component
export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const apiClient = useApiClient();
  const { handleError } = useApiError();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart) as CartItemWithBook[];
        dispatch({ type: 'SET_CART', payload: cartItems });
      } catch (error) {
        console.error('Failed to load cart from localStorage:', error);
        localStorage.removeItem(STORAGE_KEYS.CART);
      }
    }
  }, []);

  // Save cart to localStorage whenever items change
  useEffect(() => {
    if (state.items.length > 0) {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.items));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CART);
    }
  }, [state.items]);

  // Sync with server when API client is ready
  useEffect(() => {
    if (apiClient.isLoaded && apiClient.isSignedIn) {
      refreshCart();
    }
  }, [apiClient.isLoaded, apiClient.isSignedIn]);

  // Add item to cart
  const addToCart = useCallback(async (audiobook: Audiobook, quantity: number = 1) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      if (apiClient.isLoaded && apiClient.isSignedIn) {
        // Add to server
        await apiClient.cart.add(audiobook.id, quantity);
        // Refresh cart from server
        await refreshCart();
      } else {
        // Add to local state only
        const cartItem: CartItemWithBook = {
          audiobook_id: audiobook.id,
          quantity,
          price_cents: audiobook.price_cents,
          audiobook,
        };
        dispatch({ type: 'ADD_ITEM', payload: cartItem });
      }

      toast.success(SUCCESS_MESSAGES.ADDED_TO_CART);
    } catch (error) {
      const errorMessage = handleError(error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  }, [apiClient, handleError]);

  // Remove item from cart
  const removeFromCart = useCallback(async (audiobookId: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      if (apiClient.isLoaded && apiClient.isSignedIn) {
        // Remove from server
        await apiClient.cart.remove(audiobookId);
        // Refresh cart from server
        await refreshCart();
      } else {
        // Remove from local state only
        dispatch({ type: 'REMOVE_ITEM', payload: audiobookId });
      }

      toast.success(SUCCESS_MESSAGES.REMOVED_FROM_CART);
    } catch (error) {
      const errorMessage = handleError(error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  }, [apiClient, handleError]);

  // Update item quantity
  const updateQuantity = useCallback(async (audiobookId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(audiobookId);
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      if (apiClient.isLoaded && apiClient.isSignedIn) {
        // Update on server
        await apiClient.cart.update(audiobookId, quantity);
        // Refresh cart from server
        await refreshCart();
      } else {
        // Update local state only
        dispatch({ type: 'UPDATE_ITEM', payload: { audiobookId, quantity } });
      }
    } catch (error) {
      const errorMessage = handleError(error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  }, [apiClient, handleError, removeFromCart]);

  // Clear entire cart
  const clearCart = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      if (apiClient.isLoaded && apiClient.isSignedIn) {
        // Clear on server
        await apiClient.cart.clear();
      }

      // Clear local state
      dispatch({ type: 'CLEAR_CART' });
      localStorage.removeItem(STORAGE_KEYS.CART);
    } catch (error) {
      const errorMessage = handleError(error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    }
  }, [apiClient, handleError]);

  // Refresh cart from server
  const refreshCart = useCallback(async () => {
    if (!apiClient.isLoaded || !apiClient.isSignedIn) {
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const serverCart = await apiClient.cart.get();
      dispatch({ type: 'SYNC_WITH_SERVER', payload: serverCart });
    } catch (error) {
      const errorMessage = handleError(error);
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      // Don't show toast for refresh errors to avoid spam
      console.error('Failed to refresh cart:', errorMessage);
    }
  }, [apiClient, handleError]);

  // Utility functions
  const isInCart = useCallback((audiobookId: string): boolean => {
    return state.items.some(item => item.audiobook_id === audiobookId);
  }, [state.items]);

  const getItemQuantity = useCallback((audiobookId: string): number => {
    const item = state.items.find(item => item.audiobook_id === audiobookId);
    return item?.quantity || 0;
  }, [state.items]);

  const getTotalPrice = useCallback((): number => {
    return state.total;
  }, [state.total]);

  // Context value
  const contextValue: CartContextType = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    refreshCart,
    isInCart,
    getItemQuantity,
    getTotalPrice,
  };

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

// Custom hook to use cart context
export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

// HOC to wrap components that need cart functionality
export function withCart<P extends object>(
  Component: React.ComponentType<P>
) {
  const WrappedComponent = (props: P) => (
    <CartProvider>
      <Component {...props} />
    </CartProvider>
  );

  WrappedComponent.displayName = `withCart(${Component.displayName || Component.name})`;

  return WrappedComponent;
}
