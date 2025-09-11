"use client";

import { useState, useEffect } from "react";
import { useApiClient } from "@/lib/api-client";
import { formatPrice, formatDate } from "@/lib/utils";
import { useUser, SignInButton } from "@clerk/nextjs";
import { Audiobook, ProcessingEvent, ProcessingStatusResponse } from "@/types";
import Link from "next/link";

export default function AdminDashboardPage() {
  const apiClient = useApiClient();
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.role === "admin";

  const [audiobooks, setAudiobooks] = useState<Audiobook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAudiobooks = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all audiobooks (not just published) for admin
      const response = await apiClient.get<{ audiobooks: Audiobook[] }>(
        "/api/audiobooks?limit=50",
      );

      setAudiobooks(response.audiobooks || []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load audiobooks",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAudiobooks();

      // Auto-refresh every 30 seconds to track processing status
      const interval = setInterval(loadAudiobooks, 30000);
      return () => clearInterval(interval);
    }
  }, [isAdmin]);

  // Access control
  if (!user) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
          <h2 className="text-lg font-semibold text-blue-800 mb-2">
            Sign In Required
          </h2>
          <p className="text-blue-700 mb-4">
            Please sign in to access the admin dashboard.
          </p>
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
      <div className="max-w-6xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-8">Access Denied</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <h2 className="text-lg font-semibold text-red-800 mb-2">
            Administrator Access Required
          </h2>
          <p className="text-red-700 mb-4">
            This dashboard is restricted to administrators only.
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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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

  if (error) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <p className="text-red-700">{error}</p>
          <button
            onClick={loadAudiobooks}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Separate audiobooks by status
  const draftAudiobooks = audiobooks.filter(
    (book) => book.status === "pending" || book.status === "ready",
  );
  const publishedAudiobooks = audiobooks.filter(
    (book) => book.status === "published",
  );
  const failedAudiobooks = audiobooks.filter(
    (book) => book.status === "failed",
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Monitor audiobook processing and publication status
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadAudiobooks}
            className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
          >
            Refresh All
          </button>
          <Link
            href="/admin/upload"
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Upload New
          </Link>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-yellow-800">
            {draftAudiobooks.length}
          </div>
          <div className="text-yellow-700">Processing</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-800">
            {publishedAudiobooks.length}
          </div>
          <div className="text-green-700">Published</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-red-800">
            {failedAudiobooks.length}
          </div>
          <div className="text-red-700">Failed</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-800">
            {audiobooks.length}
          </div>
          <div className="text-blue-700">Total</div>
        </div>
      </div>

      {/* Processing Queue */}
      {draftAudiobooks.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">📋 Processing Queue</h2>
          <div className="space-y-4">
            {draftAudiobooks.map((book) => (
              <div
                key={book.id}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {book.title}
                    </h3>
                    <p className="text-gray-600 mb-2">by {book.author}</p>
                    <div className="flex items-center gap-4 mb-2">
                      <span className="text-lg font-medium text-blue-600">
                        {formatPrice(book.price_cents, book.currency)}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          book.status === "ready"
                            ? "bg-green-100 text-green-800"
                            : book.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {book.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Created: {formatDate(book.created_at)}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/audiobooks/${book.id}`}
                      className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => loadAudiobooks()}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Refresh Status
                    </button>
                  </div>
                </div>

                {book.summary && (
                  <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                    {book.summary}
                  </p>
                )}

                <ProcessingStatus audiobookId={book.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Published Audiobooks */}
      {publishedAudiobooks.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            ✅ Published Audiobooks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedAudiobooks.map((book) => (
              <div
                key={book.id}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {book.title}
                </h3>
                <p className="text-gray-600 mb-2">by {book.author}</p>
                <div className="text-lg font-medium text-green-600 mb-2">
                  {formatPrice(book.price_cents, book.currency)}
                </div>
                <div className="text-sm text-gray-500 mb-3">
                  Published: {formatDate(book.created_at)}
                </div>
                <Link
                  href={`/audiobooks/${book.id}`}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
                >
                  View Public Page
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Failed Audiobooks */}
      {failedAudiobooks.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">❌ Failed Processing</h2>
          <div className="space-y-4">
            {failedAudiobooks.map((book) => (
              <div
                key={book.id}
                className="bg-red-50 border border-red-200 rounded-lg p-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-red-900 mb-1">
                      {book.title}
                    </h3>
                    <p className="text-red-700 mb-2">by {book.author}</p>
                    <div className="text-sm text-red-600">
                      Failed: {formatDate(book.created_at)}
                    </div>
                  </div>
                  <Link
                    href="/admin/upload"
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm"
                  >
                    Upload New
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {audiobooks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📚</div>
          <h2 className="text-2xl font-semibold text-gray-600 mb-2">
            No audiobooks uploaded yet
          </h2>
          <p className="text-gray-500 mb-6">
            Start by uploading some audiobooks to get the platform running!
          </p>
          <Link
            href="/admin/upload"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Upload First Audiobook
          </Link>
        </div>
      )}
    </div>
  );
}

// Component to show processing status for an audiobook
function ProcessingStatus({ audiobookId }: { audiobookId: string }) {
  const apiClient = useApiClient();
  const [events, setEvents] = useState<ProcessingEvent[]>([]);
  const [showEvents, setShowEvents] = useState(false);

  const loadProcessingEvents = async () => {
    try {
      const response = await apiClient.get<ProcessingStatusResponse>(
        `/api/audiobooks/${audiobookId}/processing-status`,
      );
      setEvents(response.events || []);
    } catch (error) {
      // Silently handle error
      console.error("Failed to load processing events:", error);
    }
  };

  useEffect(() => {
    if (showEvents) {
      loadProcessingEvents();
    }
  }, [showEvents, loadProcessingEvents]);

  const latestEvent = events[events.length - 1];

  return (
    <div className="border-t border-gray-200 pt-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700">
          Processing Status
        </span>
        <button
          onClick={() => setShowEvents(!showEvents)}
          className="text-blue-600 hover:text-blue-800 text-sm underline"
        >
          {showEvents ? "Hide Details" : "Show Details"}
        </button>
      </div>

      {latestEvent && (
        <div className="text-sm text-gray-600 mb-2">
          Latest: <span className="font-medium">{latestEvent.stage}</span> -{" "}
          {latestEvent.message}
        </div>
      )}

      {showEvents && (
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="font-medium text-gray-800 mb-2">Processing Events</h4>
          {events.length === 0 ? (
            <p className="text-gray-500 text-sm">No processing events yet</p>
          ) : (
            <div className="space-y-2">
              {events.map((event, index) => (
                <div key={index} className="flex items-start gap-2 text-xs">
                  <div
                    className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
                      event.outcome === "success"
                        ? "bg-green-500"
                        : event.outcome === "failed"
                          ? "bg-red-500"
                          : "bg-yellow-500"
                    }`}
                  ></div>
                  <div className="flex-1">
                    <div className="font-medium">
                      {event.stage.replace("_", " ").toUpperCase()}
                    </div>
                    <div className="text-gray-600">{event.message}</div>
                    <div className="text-gray-500">
                      {new Date(event.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
