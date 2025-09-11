"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useApiClient } from '@/lib/api-client';
import { formatPrice, formatDate } from '@/lib/utils';
import { Audiobook } from '@/types';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import Link from 'next/link';

export default function AudiobookDetailPage() {
  const params = useParams();
  const audiobookId = params.id as string;
  const apiClient = useApiClient();
  
  const [audiobook, setAudiobook] = useState<Audiobook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (audiobookId) {
      loadAudiobook();
    }
  }, [audiobookId]);

  const loadAudiobook = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Public endpoint - no auth needed for viewing
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080'}/api/audiobooks/${audiobookId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const book = await response.json();
      setAudiobook(book);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audiobook');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    if (!audiobook) return;
    
    try {
      setAddingToCart(true);
      
      // Authenticated API call for add to cart
      await apiClient.post('/api/cart/items', {
        audiobook_id: audiobook.id,
        quantity: 1
      });
      
      alert('Added to cart! Go to your cart to checkout.');
    } catch (err) {
      if (err instanceof Error && err.message.includes('401')) {
        alert('Please sign in to add items to cart.');
      } else {
        alert('Failed to add to cart: ' + (err instanceof Error ? err.message : 'Unknown error'));
      }
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className="bg-gray-200 h-8 rounded w-3/4 mb-4"></div>
          <div className="bg-gray-200 h-6 rounded w-1/2 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gray-200 h-4 rounded"></div>
              <div className="bg-gray-200 h-4 rounded"></div>
              <div className="bg-gray-200 h-4 rounded w-3/4"></div>
            </div>
            <div className="bg-gray-200 h-64 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !audiobook) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <p className="text-red-700">{error || 'Audiobook not found'}</p>
          <button 
            onClick={() => window.history.back()}
            className="mt-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link href="/audiobooks" className="text-blue-600 hover:text-blue-800 text-sm">
          ← Back to Browse
        </Link>
      </div>

      {/* Header with AI Badge */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">{audiobook.title}</h1>
            <p className="text-xl text-gray-600 mb-4">by {audiobook.author}</p>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-lg">
            <div className="text-sm font-medium">🤖 AI-Powered</div>
            <div className="text-xs">Transcribed & Summarized</div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <span className="text-3xl font-bold text-blue-600">
            {formatPrice(audiobook.price_cents, audiobook.currency)}
          </span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            audiobook.status === 'published' ? 'bg-green-100 text-green-800' :
            audiobook.status === 'ready' ? 'bg-yellow-100 text-yellow-800' :
            audiobook.status === 'pending' ? 'bg-gray-100 text-gray-800' :
            'bg-red-100 text-red-800'
          }`}>
            {audiobook.status.charAt(0).toUpperCase() + audiobook.status.slice(1)}
          </span>
          <span className="text-sm text-gray-500">
            Added {formatDate(audiobook.created_at)}
          </span>
        </div>
      </div>

      {/* AI Description - Hero Section */}
      {audiobook.ai_description && (
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-600 text-white p-2 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-blue-900">AI-Generated Summary</h2>
                <p className="text-blue-700 text-sm">Powered by advanced AI analysis</p>
              </div>
            </div>
            <div className="bg-white/70 rounded-lg p-6">
              <p className="text-gray-800 leading-relaxed text-lg">{audiobook.ai_description}</p>
              <div className="mt-4 flex items-center gap-2 text-sm text-blue-600">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span>AI-generated from audio transcription</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Original Description */}
          {audiobook.summary && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Book Description</h3>
              <p className="text-gray-700 leading-relaxed">{audiobook.summary}</p>
            </div>
          )}

          {/* AI Features Showcase */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">🤖 AI Features Included</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-blue-600">🎯</span>
                  <span className="font-medium text-blue-800">Smart Transcription</span>
                </div>
                <p className="text-blue-700 text-sm">Complete audio-to-text conversion using Deepgram AI</p>
              </div>
              
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-green-600">📝</span>
                  <span className="font-medium text-green-800">AI Summary</span>
                </div>
                <p className="text-green-700 text-sm">Intelligent content analysis and summary generation</p>
              </div>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-purple-600">🏷️</span>
                  <span className="font-medium text-purple-800">Auto-Tagging</span>
                </div>
                <p className="text-purple-700 text-sm">Automatic categorization and genre detection</p>
              </div>
              
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-orange-600">📄</span>
                  <span className="font-medium text-orange-800">Full Transcript</span>
                </div>
                <p className="text-orange-700 text-sm">Complete searchable text included with download</p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div>
            <h2 className="text-2xl font-semibold mb-3">Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="text-sm text-gray-900">{audiobook.status}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Added</dt>
                <dd className="text-sm text-gray-900">
                  {new Date(audiobook.created_at).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* AI-Enhanced Purchase Card */}
        <div className="lg:col-span-1">
          <div className="bg-gradient-to-b from-blue-50 to-white border-2 border-blue-200 rounded-xl p-6 sticky top-6">
            
            {/* AI Badge */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-lg mb-6 text-center">
              <div className="text-lg font-bold mb-1">🤖 AI-Enhanced Audiobook</div>
              <div className="text-xs opacity-90">Transcribed & Summarized by AI</div>
            </div>

            <div className="text-center mb-6">
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatPrice(audiobook.price_cents, audiobook.currency)}
              </div>
              <p className="text-gray-600">One-time purchase</p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center text-sm text-blue-700 bg-blue-50 p-2 rounded">
                <span className="w-4 h-4 text-blue-500 mr-2">🤖</span>
                <strong>AI transcript included</strong>
              </div>
              <div className="flex items-center text-sm text-green-700 bg-green-50 p-2 rounded">
                <span className="w-4 h-4 text-green-500 mr-2">📝</span>
                <strong>AI-generated summary</strong>
              </div>
              <div className="flex items-center text-sm text-purple-700 bg-purple-50 p-2 rounded">
                <span className="w-4 h-4 text-purple-500 mr-2">⚡</span>
                <strong>Instant digital delivery</strong>
              </div>
            </div>

            {audiobook.status === 'published' ? (
              <SignedIn>
                <button
                  onClick={addToCart}
                  disabled={addingToCart}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all font-medium"
                >
                  {addingToCart ? 'Adding...' : '🛒 Add to Cart'}
                </button>
              </SignedIn>
            ) : (
              <div className="text-center bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 font-medium">🔄 AI Processing</p>
                <p className="text-yellow-700 text-sm mt-1">This audiobook is being processed and will be available soon!</p>
              </div>
            )}
            
            <SignedOut>
              <SignInButton mode="modal">
                <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700">
                  Sign In to Purchase
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </div>
    </div>
  );
}
