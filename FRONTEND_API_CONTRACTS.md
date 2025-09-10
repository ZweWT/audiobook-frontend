# Frontend API Contracts

Essential API endpoints for Next.js frontend development. All endpoints return JSON and use standard HTTP status codes.

## 🎯 User Shopping Flow

### Browse Audiobooks
```http
GET /api/audiobooks?status=published&limit=10&offset=0
```
**Response:**
```json
{
  "audiobooks": [
    {
      "id": "uuid",
      "title": "Book Title",
      "author": "Author Name",
      "summary": "Book description...",
      "price_cents": 1999,
      "currency": "USD",
      "ai_description": "AI-generated description...",
      "status": "published"
    }
  ],
  "count": 1,
  "limit": 10,
  "offset": 0
}
```

### Get Audiobook Details
```http
GET /api/audiobooks/{id}
```
**Response:**
```json
{
  "id": "uuid",
  "title": "Book Title",
  "author": "Author Name",
  "summary": "Detailed description...",
  "price_cents": 1999,
  "currency": "USD",
  "ai_description": "AI-generated description...",
  "status": "published"
}
```

## 🛒 Shopping Cart

### Add to Cart
```http
POST /api/cart/items
Content-Type: application/json

{
  "audiobook_id": "uuid",
  "quantity": 1
}
```

### Get Cart
```http
GET /api/cart
```
**Response:**
```json
{
  "items": [
    {
      "id": "cart-item-uuid",
      "audiobook": {
        "id": "uuid",
        "title": "Book Title",
        "author": "Author Name",
        "price_cents": 1999
      },
      "quantity": 1,
      "price_cents": 1999
    }
  ],
  "total_cents": 1999,
  "item_count": 1
}
```

### Remove from Cart
```http
DELETE /api/cart/items/{item_id}
```

## 💳 Checkout

### Create Order
```http
POST /api/orders
Content-Type: application/json

{
  "payment_method": "mock_payment"
}
```
**Response:**
```json
{
  "order_id": "uuid",
  "status": "completed",
  "total_cents": 1999,
  "items": [
    {
      "audiobook_id": "uuid",
      "title": "Book Title",
      "author": "Author Name",
      "price_cents": 1999
    }
  ],
  "download_links": [
    {
      "audiobook_id": "uuid",
      "title": "Book Title",
      "download_url": "https://presigned-url...",
      "expires_at": "2024-01-16T15:30:00Z"
    }
  ]
}
```

## 📚 User Library

### Get Purchased Audiobooks
```http
GET /api/my/audiobooks
```
**Response:**
```json
{
  "audiobooks": [
    {
      "id": "uuid",
      "title": "Book Title",
      "author": "Author Name",
      "purchased_at": "2024-01-15T15:30:00Z",
      "transcript_available": true
    }
  ],
  "total_purchased": 1
}
```

### Get Download Link
```http
GET /api/audiobooks/{id}/download
```
**Response:**
```json
{
  "audiobook_id": "uuid",
  "download_url": "https://presigned-url...",
  "transcript_url": "https://transcript-url...",
  "expires_at": "2024-01-16T15:30:00Z"
}
```

## 👨‍💼 Admin Upload

### Get Upload URL
```http
GET /api/uploads/presigned-url
```
**Response:**
```json
{
  "audiobook_id": "uuid",
  "upload_url": "https://presigned-upload-url...",
  "file_key": "audiobooks/uuid.zip",
  "expires_at": "2024-01-15T16:30:00Z"
}
```

### Create Audiobook
```http
POST /api/audiobooks
Content-Type: application/json

{
  "title": "New Book",
  "author": "Author Name",
  "price_cents": 2999,
  "currency": "USD",
  "zip_key": "audiobooks/uuid.zip"
}
```

### Check Processing Status
```http
GET /api/audiobooks/{id}/processing-status
```
**Response:**
```json
{
  "audiobook_id": "uuid",
  "status": "ready",
  "events": [
    {
      "stage": "transcription_request",
      "outcome": "success",
      "message": "Transcription completed",
      "created_at": "2024-01-15T15:15:00Z"
    }
  ]
}
```

## 🔧 System

### Health Check
```http
GET /api/health
```
**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T12:00:00Z"
}
```

## 🚀 Frontend Usage

### Complete User Flow
```typescript
// 1. Browse
const books = await fetch('/api/audiobooks?status=published')

// 2. Add to cart
await fetch('/api/cart/items', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ audiobook_id: 'uuid', quantity: 1 })
})

// 3. View cart
const cart = await fetch('/api/cart').then(r => r.json())

// 4. Checkout
const order = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ payment_method: 'mock_payment' })
}).then(r => r.json())

// 5. Access purchases
const library = await fetch('/api/my/audiobooks').then(r => r.json())
```

### Error Handling
All endpoints return consistent error format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### Test Users
- **Admin**: `00000000-0000-0000-0000-000000000001`
- **Customer**: `00000000-0000-0000-0000-000000000002`

**Note**: Authentication will be integrated with Clerk later - all user-specific operations currently use the customer dummy user.