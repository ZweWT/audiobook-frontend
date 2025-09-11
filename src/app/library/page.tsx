"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApiClient } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import { Audiobook } from '@/types';

interface PurchasedAudiobook extends Audiobook {
  purchased_at: string;
  transcript_available: boolean;
}

export default function LibraryPage() {
  const apiClient = useApiClient();
  const [audiobooks, setAudiobooks] = useState<PurchasedAudiobook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    loadLibrary();
  }, []);

  const loadLibrary = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use authenticated API client for purchased audiobooks
      const response = await apiClient.get('/api/my/audiobooks');
      
      // Handle backend response structure: { audiobooks: null|[], total_purchased: number }
      const audiobooksData = response.audiobooks;
      
      // Convert null to empty array to prevent map errors
      if (audiobooksData === null || audiobooksData === undefined) {
        setAudiobooks([]);
      } else if (Array.isArray(audiobooksData)) {
        setAudiobooks(audiobooksData);
      } else {
        setAudiobooks([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  const downloadAudiobook = async (audiobookId: string) => {
    try {
      setDownloadingId(audiobookId);
      const response = await apiClient.audiobooks.getDownloadUrl(audiobookId);
      
      // Create download links
      const audioLink = document.createElement('a');
      audioLink.href = response.download_url;
      audioLink.download = '';
      audioLink.target = '_blank';
      document.body.appendChild(audioLink);
      audioLink.click();
      document.body.removeChild(audioLink);

      // Download transcript if available
      if (response.transcript_url) {
        setTimeout(() => {
          const transcriptLink = document.createElement('a');
          transcriptLink.href = response.transcript_url!;
          transcriptLink.download = '';
          transcriptLink.target = '_blank';
          document.body.appendChild(transcriptLink);
          transcriptLink.click();
          document.body.removeChild(transcriptLink);
        }, 1000);
      }

    } catch (err) {
      alert('Download failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Library</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
              <div className="space-y-2">
                <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                <div className="bg-gray-200 h-8 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Library</h1>
        <p className="text-gray-600">{audiobooks.length} audiobooks purchased</p>
      </div>

      <SignedOut>
        <div className="text-center py-12">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-blue-800 mb-2">Sign In Required</h2>
            <p className="text-blue-700 mb-4">
              Please sign in to view your purchased audiobooks.
            </p>
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Sign In to View Library
              </button>
            </SignInButton>
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        {error ? (
          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
              <h2 className="text-lg font-semibold text-red-800 mb-2">Connection Error</h2>
              <p className="text-red-700 mb-4">{error}</p>
              <button 
                onClick={loadLibrary}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 mr-2"
              >
                Retry
              </button>
              <Link 
                href="/audiobooks"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 inline-block"
              >
                Browse Audiobooks
              </Link>
            </div>
          </div>
        ) : !Array.isArray(audiobooks) || audiobooks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-semibold text-gray-600 mb-2">No audiobooks yet</h2>
            <p className="text-gray-500 mb-6">Purchase audiobooks to build your library!</p>
            <Link
              href="/audiobooks"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Browse Audiobooks
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(audiobooks) && audiobooks.map(book => (
              <div key={book.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                <div className="mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{book.title}</h3>
                  <p className="text-gray-600 mb-1">by {book.author}</p>
                  <div className="text-sm text-gray-500 mb-3">
                    Purchased on {formatDate(book.purchased_at)}
                  </div>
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

                <div className="space-y-2 mt-auto">
                  <button
                    onClick={() => downloadAudiobook(book.id)}
                    disabled={downloadingId === book.id}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                  >
                    {downloadingId === book.id ? 'Downloading...' : 'Download Audiobook'}
                  </button>

                  {book.transcript_available && (
                    <div className="text-center">
                      <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                        ✓ Transcript included
                      </span>
                    </div>
                  )}

                  <div className="text-center">
                    <Link
                      href={`/audiobooks/${book.id}`}
                      className="text-gray-600 hover:text-gray-800 text-sm underline"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SignedIn>

      <div className="mt-8 text-center">
        <p className="text-gray-500 text-sm mb-4">
          Download links are generated securely and expire after 24 hours for your protection.
        </p>
        <Link
          href="/audiobooks"
          className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
        >
          Browse More Audiobooks
        </Link>
      </div>
    </div>
  );
}


