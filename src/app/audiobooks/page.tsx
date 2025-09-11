"use client";

import { useState, useEffect } from 'react';
import { useApiClient } from '@/lib/api-client';
import { formatPrice } from '@/lib/utils';
import { SignedOut, SignInButton } from '@clerk/nextjs';
import { Audiobook } from '@/types';

export default function AudiobooksPage() {
  const apiClient = useApiClient();
  
  const [audiobooks, setAudiobooks] = useState<Audiobook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAudiobooks();
  }, []);

  const loadAudiobooks = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'}/api/audiobooks?limit=20`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Filter for published books on frontend since backend returns all
      const publishedBooks = (data.audiobooks || []).filter((book: Audiobook) => book.status === 'published');
      setAudiobooks(publishedBooks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (audiobookId: string) => {
    try {
      // Use authenticated API client
      const response = await apiClient.post('/api/cart/items', {
        audiobook_id: audiobookId,
        quantity: 1
      });
      
      alert('Added to cart! Go to cart to checkout.');
    } catch (err) {
      if (err instanceof Error && err.message.includes('401')) {
        alert('Please sign in to add items to cart.');
      } else {
        alert('Failed to add to cart. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Audiobook Catalog</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
              <div className="space-y-2">
                <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                <div className="bg-gray-200 h-4 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Audiobook Catalog</h1>
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-red-800 mb-2">Connection Error</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="text-sm text-red-600 mb-4">
              Backend API: <code className="bg-red-100 px-2 py-1 rounded">
                {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'}
              </code>
            </div>
            <button 
              onClick={loadAudiobooks}
              className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Audiobook Catalog</h1>
        <p className="text-gray-600">{audiobooks.length} books available</p>
      </div>

      {audiobooks.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📚</div>
          <h2 className="text-2xl font-semibold text-gray-600 mb-2">No audiobooks available</h2>
          <p className="text-gray-500 mb-6">
            No audiobooks are currently published. Check back soon for new releases!
          </p>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
                Sign In to Get Started
              </button>
            </SignInButton>
          </SignedOut>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {audiobooks.map(book => (
            <div key={book.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{book.title}</h3>
                <p className="text-gray-600 mb-1">by {book.author}</p>
                <div className="text-2xl font-bold text-blue-600 mb-3">
                  {formatPrice(book.price_cents, book.currency)}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  book.status === 'published' ? 'bg-green-100 text-green-800' :
                  book.status === 'ready' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {book.status}
                </span>
              </div>

              {book.summary && (
                <p className="text-gray-700 text-sm mb-4 line-clamp-3">{book.summary}</p>
              )}

              {book.ai_description && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">AI Summary:</p>
                  <p className="text-gray-600 text-sm line-clamp-2">{book.ai_description}</p>
                </div>
              )}

              <div className="flex gap-2 mt-auto">
                <button
                  onClick={() => window.location.href = `/audiobooks/${book.id}`}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded hover:bg-gray-200 transition-colors"
                >
                  View Details
                </button>
                <button
                  onClick={() => addToCart(book.id)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
