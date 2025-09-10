import { useAuth } from "@clerk/nextjs";
import {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  Audiobook,
  AudiobookWithFiles,
  User,
  CartItem,
  CartItemWithBook,
  Order,
  ProcessingEvent,
} from "@/types";
import { apiConfig } from "@/lib/env";

/**
 * Client-side API client using Clerk's useAuth hook
 * This must be used within React components/hooks, not in server components
 */
export function useApiClient() {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const baseUrl = apiConfig.baseUrl;

  const getAuthHeaders = async (): Promise<HeadersInit> => {
    if (!isLoaded || !isSignedIn) {
      return {
        "Content-Type": "application/json",
      };
    }

    try {
      const token = await getToken();
      return {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
      };
    } catch (error) {
      console.error("Failed to get auth token:", error);
      return {
        "Content-Type": "application/json",
      };
    }
  };

  const request = async <T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> => {
    const url = `${baseUrl}${endpoint}`;
    const headers = await getAuthHeaders();

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      if (!response.ok) {
        let error: ApiError;
        try {
          error = await response.json();
        } catch {
          error = {
            message: `HTTP ${response.status}: ${response.statusText}`,
            code: response.status.toString(),
          };
        }

        // Handle specific error cases
        if (response.status === 401) {
          throw new Error("Authentication required");
        } else if (response.status === 403) {
          throw new Error("Access forbidden");
        } else if (response.status >= 500) {
          throw new Error("Server error occurred");
        }

        throw new Error(error.message || "Request failed");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Network error occurred");
    }
  };

  // Generic CRUD methods
  const get = async <T>(endpoint: string): Promise<ApiResponse<T>> => {
    return request<T>(endpoint, { method: "GET" });
  };

  const post = async <T>(
    endpoint: string,
    data: unknown,
  ): Promise<ApiResponse<T>> => {
    return request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  };

  const put = async <T>(
    endpoint: string,
    data: unknown,
  ): Promise<ApiResponse<T>> => {
    return request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  };

  const del = async (endpoint: string): Promise<void> => {
    await request(endpoint, { method: "DELETE" });
  };

  // File upload method
  const uploadFile = async <T>(
    endpoint: string,
    file: File,
    metadata: Record<string, string | number>,
  ): Promise<ApiResponse<T>> => {
    const url = `${baseUrl}${endpoint}`;
    const headers = await getAuthHeaders();

    const formData = new FormData();
    formData.append("file", file);

    // Add metadata fields to form data
    Object.entries(metadata).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    try {
      // Extract authorization from headers object
      const headersObj = headers as Record<string, string>;
      const uploadHeaders: Record<string, string> = {};
      if (headersObj.Authorization) {
        uploadHeaders.Authorization = headersObj.Authorization;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: uploadHeaders,
        body: formData,
      });

      if (!response.ok) {
        let error: ApiError;
        try {
          error = await response.json();
        } catch {
          error = {
            message: `HTTP ${response.status}: ${response.statusText}`,
          };
        }
        throw new Error(error.message);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Upload failed");
    }
  };

  // Audiobook-specific methods
  const audiobooks = {
    getAll: async (params?: {
      page?: number;
      limit?: number;
      status?: string;
      published_only?: boolean;
    }): Promise<PaginatedResponse<Audiobook>> => {
      const searchParams = new URLSearchParams();
      if (params?.page) searchParams.append("page", params.page.toString());
      if (params?.limit) searchParams.append("limit", params.limit.toString());
      if (params?.status) searchParams.append("status", params.status);
      if (params?.published_only) searchParams.append("published_only", "true");

      const endpoint = `/api/audiobooks${searchParams.toString() ? `?${searchParams}` : ""}`;
      const response = await get<PaginatedResponse<Audiobook>>(endpoint);
      return response.data;
    },

    getById: async (id: string): Promise<AudiobookWithFiles> => {
      const response = await get<AudiobookWithFiles>(`/api/audiobooks/${id}`);
      return response.data;
    },

    upload: async (
      file: File,
      metadata: {
        title: string;
        author: string;
        price_cents: number;
        currency: string;
      },
    ): Promise<Audiobook> => {
      const response = await uploadFile<Audiobook>(
        "/api/audiobooks/upload",
        file,
        metadata,
      );
      return response.data;
    },

    update: async (
      id: string,
      data: Partial<Audiobook>,
    ): Promise<Audiobook> => {
      const response = await put<Audiobook>(`/api/audiobooks/${id}`, data);
      return response.data;
    },

    publish: async (id: string): Promise<Audiobook> => {
      const response = await post<Audiobook>(
        `/api/audiobooks/${id}/publish`,
        {},
      );
      return response.data;
    },

    unpublish: async (id: string): Promise<Audiobook> => {
      const response = await post<Audiobook>(
        `/api/audiobooks/${id}/unpublish`,
        {},
      );
      return response.data;
    },

    getProcessingEvents: async (
      audiobookId: string,
    ): Promise<ProcessingEvent[]> => {
      const response = await get<ProcessingEvent[]>(
        `/api/audiobooks/${audiobookId}/events`,
      );
      return response.data;
    },

    getDownloadUrl: async (
      audiobookId: string,
    ): Promise<{ download_url: string }> => {
      const response = await get<{ download_url: string }>(
        `/api/audiobooks/${audiobookId}/download`,
      );
      return response.data;
    },

    getTranscriptUrl: async (
      audiobookId: string,
    ): Promise<{ transcript_url: string }> => {
      const response = await get<{ transcript_url: string }>(
        `/api/audiobooks/${audiobookId}/transcript`,
      );
      return response.data;
    },
  };

  // User methods
  const users = {
    getCurrent: async (): Promise<User> => {
      const response = await get<User>("/api/users/me");
      return response.data;
    },

    sync: async (clerkUserId: string): Promise<User> => {
      const response = await post<User>("/api/users/sync", {
        clerk_user_id: clerkUserId,
      });
      return response.data;
    },
  };

  // Cart methods
  const cart = {
    get: async (): Promise<CartItemWithBook[]> => {
      const response = await get<CartItemWithBook[]>("/api/cart");
      return response.data;
    },

    add: async (
      audiobookId: string,
      quantity: number = 1,
    ): Promise<CartItem> => {
      const response = await post<CartItem>("/api/cart/add", {
        audiobook_id: audiobookId,
        quantity,
      });
      return response.data;
    },

    remove: async (audiobookId: string): Promise<void> => {
      await del(`/api/cart/remove/${audiobookId}`);
    },

    update: async (
      audiobookId: string,
      quantity: number,
    ): Promise<CartItem> => {
      const response = await put<CartItem>(`/api/cart/update/${audiobookId}`, {
        quantity,
      });
      return response.data;
    },

    clear: async (): Promise<void> => {
      await del("/api/cart/clear");
    },
  };

  // Order methods
  const orders = {
    checkout: async (): Promise<Order> => {
      const response = await post<Order>("/api/orders/checkout", {});
      return response.data;
    },

    getAll: async (): Promise<Order[]> => {
      const response = await get<Order[]>("/api/orders");
      return response.data;
    },

    getById: async (id: string): Promise<Order> => {
      const response = await get<Order>(`/api/orders/${id}`);
      return response.data;
    },
  };

  return {
    // Auth state
    isLoaded,
    isSignedIn,

    // Generic methods
    get,
    post,
    put,
    delete: del,
    uploadFile,

    // Domain-specific methods
    audiobooks,
    users,
    cart,
    orders,
  };
}

/**
 * Hook for handling API errors with consistent error messages
 */
export function useApiError() {
  const handleError = (error: unknown): string => {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === "string") {
      return error;
    }

    return "An unexpected error occurred";
  };

  return { handleError };
}

/**
 * Custom hook for API state management (loading, error, data)
 */
import { useState } from "react";

export function useApiState<T>() {
  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: string | null;
  }>({
    data: null,
    loading: false,
    error: null,
  });

  const setLoading = (loading: boolean) => {
    setState((prev) => ({ ...prev, loading }));
  };

  const setData = (data: T) => {
    setState({ data, loading: false, error: null });
  };

  const setError = (error: string) => {
    setState((prev) => ({ ...prev, loading: false, error }));
  };

  const reset = () => {
    setState({ data: null, loading: false, error: null });
  };

  return {
    ...state,
    setLoading,
    setData,
    setError,
    reset,
  };
}
