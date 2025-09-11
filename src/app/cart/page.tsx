"use client";

import { useState, useEffect } from 'react';
import { useApiClient } from '@/lib/api-client';
import { formatPrice } from '@/lib/utils';
import { CartItemWithBook } from '@/types';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';

// Order type matching backend API documentation  
interface Order {
  id: string;
  user_id: string;
  status: 'pending' | 'completed' | 'failed';
  total_price_cents: number;
  currency: string;
  payment_method: string;
  items: {
    id: string;
    audiobook: {
      title: string;
      author: string;
    };
    price_cents: number;
    quantity: number;
  }[];
  download_links?: {
    audiobook_id: string;
    title: string;
    download_url: string;
    expires_at: string;
  }[];
  created_at: string;
}

export default function CartPage() {
  const apiClient = useApiClient();
  const [cart, setCart] = useState<{ items: CartItemWithBook[]; total_cents: number; item_count: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use authenticated API client  
      const cartData = await apiClient.get('/api/cart');
      
      // Backend returns data directly (no wrapper)
      setCart({
        items: cartData.items || [],
        total_cents: cartData.total_cents || 0,
        item_count: cartData.item_count || 0,
      });
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      // Use authenticated API client
      await apiClient.delete(`/api/cart/items/${cartItemId}`);
      await loadCart(); // Reload cart
    } catch (err) {
      alert('Failed to remove item: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const checkout = async () => {
    if (!cart || cart.items.length === 0) return;
    
    try {
      setCheckingOut(true);
      
      // Use authenticated API client
      const orderData = await apiClient.post('/api/orders', {
        payment_method: 'mock_payment'
      });
      
      setOrder(orderData);
    } catch (err) {
      alert('Checkout failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setCheckingOut(false);
    }
  };

  // Success state after checkout
  if (order) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 mb-6">
            <div className="text-green-600 text-6xl mb-4">✓</div>
            <h1 className="text-3xl font-bold text-green-800 mb-2">Order Complete!</h1>
            <p className="text-green-700 mb-4">
              Your order has been processed successfully. You can now download your audiobooks.
            </p>
            <div className="text-lg font-medium text-green-800">
              Order ID: {order.id}
            </div>
            <div className="text-lg font-medium text-green-800">
              Total: {formatPrice(order.total_price_cents)}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Your Purchases</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-4 bg-gray-50 rounded">
                  <div>
                    <h3 className="font-medium">{item.audiobook.title}</h3>
                    <p className="text-gray-600">by {item.audiobook.author}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatPrice(item.price_cents)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">Download Links</h2>
            <div className="space-y-3">
              {order.download_links.map((link) => (
                <div key={link.audiobook_id} className="flex justify-between items-center">
                  <span className="font-medium">{link.title}</span>
                  <a
                    href={link.download_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
            {order.download_links && order.download_links.length > 0 && (
              <p className="text-blue-600 text-sm mt-4">
                Download links expire at {new Date(order.download_links[0].expires_at).toLocaleString()}
              </p>
            )}
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => window.location.href = '/audiobooks'}
              className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => window.location.href = '/library'}
              className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              View Library
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-gray-200 h-24 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-4">Shopping Cart</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <p className="text-red-700">{error}</p>
          <button 
            onClick={loadCart}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <SignedOut>
        <div className="text-center py-12">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-blue-800 mb-2">Sign In Required</h2>
            <p className="text-blue-700 mb-4">
              Please sign in to view your shopping cart and make purchases.
            </p>
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Sign In to Continue
              </button>
            </SignInButton>
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        {!cart || cart.items.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-semibold text-gray-600 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add some audiobooks to get started!</p>
            <button
              onClick={() => window.location.href = '/audiobooks'}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Browse Audiobooks
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {cart.items.map((item) => (
                <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {item.audiobook.title}
                      </h3>
                      <p className="text-gray-600 mb-2">by {item.audiobook.author}</p>
                      {item.audiobook.summary && (
                        <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                          {item.audiobook.summary}
                        </p>
                      )}
                      <div className="flex items-center gap-4">
                        <span className="font-medium">Quantity: {item.quantity}</span>
                        <span className="text-lg font-bold text-blue-600">
                          {formatPrice(item.price_cents, item.audiobook.currency)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-800 ml-4"
                      title="Remove from cart"
                    >
                      <span className="text-xl">×</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span>Items ({cart.item_count})</span>
                  <span>{formatPrice(cart.total_cents)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-green-600">FREE</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(cart.total_cents)}</span>
                </div>
              </div>

              <button
                onClick={checkout}
                disabled={checkingOut || cart.items.length === 0}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
              >
                {checkingOut ? 'Processing...' : 'Checkout (Mock Payment)'}
              </button>

              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  This is a demo checkout - no actual payment will be processed
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      </SignedIn>
    </div>
  );
}
