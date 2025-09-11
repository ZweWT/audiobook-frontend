"use client";

import { useState } from 'react';
import { useApiClient } from '@/lib/api-client';
import { Audiobook, ProcessingEvent } from '@/types';
import { useUser, SignInButton } from '@clerk/nextjs';
import Link from 'next/link';

interface UploadForm {
  title: string;
  author: string;
  price_cents: number;
  currency: string;
  zip_file: File | null;
}

export default function AdminUploadPage() {
  const apiClient = useApiClient();
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.role === 'admin';
  
  const [form, setForm] = useState<UploadForm>({
    title: '',
    author: '',
    price_cents: 1999,
    currency: 'USD',
    zip_file: null,
  });

  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadedAudiobook, setUploadedAudiobook] = useState<Audiobook | null>(null);
  const [processingEvents, setProcessingEvents] = useState<ProcessingEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'price_cents') {
      setForm(prev => ({ ...prev, [name]: parseInt(value) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && !file.name.endsWith('.zip')) {
      alert('Please select a ZIP file');
      return;
    }
    setForm(prev => ({ ...prev, zip_file: file }));
  };

  const pollProcessingStatus = async (audiobookId: string) => {
    setProcessing(true);
    const maxAttempts = 60; // 5 minutes max
    let attempts = 0;

    const poll = async () => {
      try {
        const response = await apiClient.get(`/api/audiobooks/${audiobookId}/processing-status`);
        setProcessingEvents(response.events || []);

        // Check if processing is complete
        const latestEvent = response.events && response.events[response.events.length - 1];
        const isComplete = response.status === 'ready' || 
                          latestEvent?.stage === 'publish' ||
                          latestEvent?.outcome === 'failed';

        if (isComplete || attempts >= maxAttempts) {
          setProcessing(false);
          if (latestEvent?.outcome === 'failed') {
            setError('Processing failed: ' + latestEvent.message);
          }
          return;
        }

        // Continue polling
        attempts++;
        setTimeout(poll, 5000); // Poll every 5 seconds
      } catch (error) {
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 5000);
        } else {
          setProcessing(false);
          setError('Failed to get processing status');
        }
      }
    };

    poll();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.zip_file || !form.title || !form.author) {
      alert('Please fill in all fields and select a ZIP file');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Step 1: Get presigned upload URL
      const uploadData = await apiClient.get('/api/uploads/presigned-url');

      // Step 2: Upload file directly to DigitalOcean Spaces
      await fetch(uploadData.upload_url, {
        method: 'PUT',
        body: form.zip_file,
      });

      // Step 3: Create audiobook record
      const audiobook = await apiClient.post('/api/audiobooks', {
        title: form.title,
        author: form.author,
        price_cents: form.price_cents,
        currency: form.currency,
        zip_key: uploadData.file_key,
      });

      setUploadedAudiobook(audiobook);
      setUploading(false);

      // Step 4: Start polling for processing status  
      await pollProcessingStatus(audiobook.id);

    } catch (err) {
      setUploading(false);
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const resetForm = () => {
    setForm({
      title: '',
      author: '',
      price_cents: 1999,
      currency: 'USD',
      zip_file: null,
    });
    setUploadedAudiobook(null);
    setProcessingEvents([]);
    setError(null);
    setUploading(false);
    setProcessing(false);
  };

  // Access control: Only admins can access this page
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-8">Admin Upload</h1>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">Sign In Required</h2>
          <p className="text-blue-700 mb-4">Please sign in to access this page.</p>
          <SignInButton mode="modal">
            <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Sign In
            </button>
          </SignInButton>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-8">Access Denied</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Administrator Access Required</h2>
          <p className="text-red-700 mb-4">
            This page is restricted to administrators only.
          </p>
          <Link
            href="/audiobooks"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Browse Audiobooks
          </Link>
        </div>
      </div>
    );
  }

  // Show success/processing state
  if (uploadedAudiobook) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Upload</h1>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-8">
          <div className="flex items-center mb-4">
            <div className="text-green-600 text-2xl mr-3">✓</div>
            <h2 className="text-xl font-semibold text-green-800">Upload Successful!</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Title:</strong> {uploadedAudiobook.title}
            </div>
            <div>
              <strong>Author:</strong> {uploadedAudiobook.author}
            </div>
            <div>
              <strong>Price:</strong> ${(form.price_cents / 100).toFixed(2)}
            </div>
            <div>
              <strong>Status:</strong> {uploadedAudiobook.status}
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">AI Processing Status</h2>
            {processing && (
              <div className="flex items-center text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                Processing...
              </div>
            )}
          </div>

          {processingEvents.length > 0 ? (
            <div className="space-y-3">
              {processingEvents.map((event, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                  <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${
                    event.outcome === 'success' ? 'bg-green-500' :
                    event.outcome === 'failed' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`}></div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">{event.stage.replace('_', ' ').toUpperCase()}</div>
                        <div className="text-sm text-gray-600">{event.message}</div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(event.created_at).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Waiting for processing to start...</p>
          )}
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => window.location.href = `/audiobooks/${uploadedAudiobook.id}`}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            View Audiobook
          </button>
          <button
            onClick={resetForm}
            className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
          >
            Upload Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Admin Upload</h1>

      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <h2 className="text-xl font-semibold mb-6">Upload New Audiobook</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={form.title}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter audiobook title"
              />
            </div>

            <div>
              <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-2">
                Author *
              </label>
              <input
                type="text"
                id="author"
                name="author"
                value={form.author}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter author name"
              />
            </div>

            <div>
              <label htmlFor="price_cents" className="block text-sm font-medium text-gray-700 mb-2">
                Price (cents) *
              </label>
              <input
                type="number"
                id="price_cents"
                name="price_cents"
                value={form.price_cents}
                onChange={handleInputChange}
                required
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1999"
              />
              <p className="text-sm text-gray-500 mt-1">
                ${(form.price_cents / 100).toFixed(2)} USD
              </p>
            </div>

            <div>
              <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={form.currency}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="zip_file" className="block text-sm font-medium text-gray-700 mb-2">
              Audiobook ZIP File *
            </label>
            <input
              type="file"
              id="zip_file"
              name="zip_file"
              onChange={handleFileChange}
              accept=".zip"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="text-sm text-gray-500 mt-1">
              Upload a ZIP file containing MP3 audio files. Files will be automatically transcribed and processed.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-2">What happens after upload:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• ZIP file is extracted and validated</li>
              <li>• Audio files are transcribed using AI</li>
              <li>• AI generates book summary and tags</li>
              <li>• Audiobook becomes available for purchase</li>
            </ul>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={uploading || !form.zip_file || !form.title || !form.author}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload & Process'}
            </button>
            
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700"
            >
              Reset Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
