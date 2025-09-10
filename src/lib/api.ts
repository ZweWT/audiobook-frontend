export async function fetchJSON(path: string, options: RequestInit = {}) {
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Audiobooks
  getAudiobooks: (params = '') => fetchJSON(`/api/audiobooks?status=published${params}`),
  getAudiobook: (id: string) => fetchJSON(`/api/audiobooks/${id}`),
  createAudiobook: (data: any) => fetchJSON('/api/audiobooks', { method: 'POST', body: JSON.stringify(data) }),
  getProcessingStatus: (id: string) => fetchJSON(`/api/audiobooks/${id}/processing-status`),
  getDownloadLink: (id: string) => fetchJSON(`/api/audiobooks/${id}/download`),

  // Cart
  getCart: () => fetchJSON('/api/cart'),
  addToCart: (data: { audiobook_id: string; quantity: number }) => 
    fetchJSON('/api/cart/items', { method: 'POST', body: JSON.stringify(data) }),
  removeFromCart: (itemId: string) => fetchJSON(`/api/cart/items/${itemId}`, { method: 'DELETE' }),

  // Orders
  createOrder: (data: { payment_method: string }) => 
    fetchJSON('/api/orders', { method: 'POST', body: JSON.stringify(data) }),

  // User library
  getMyAudiobooks: () => fetchJSON('/api/my/audiobooks'),

  // Upload
  getPresignedUrl: () => fetchJSON('/api/uploads/presigned-url'),

  // Health
  health: () => fetchJSON('/api/health'),
};
