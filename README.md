# Audiobook E-commerce Platform - Frontend

A modern Next.js frontend for an AI-powered audiobook platform with transcription and e-commerce capabilities.

## 🚀 Features

- **Authentication**: Secure login with Clerk (Google OAuth + email/password)
- **Role-based Access**: Admin and user roles with protected routes
- **AI Integration**: Display AI-generated transcriptions and summaries
- **E-commerce**: Shopping cart, checkout, and download functionality
- **Admin Panel**: Upload and manage audiobooks with processing status
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Type Safety**: Full TypeScript implementation with strict typing

## 🛠 Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Authentication**: Clerk
- **State Management**: React Context + useReducer
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Development**: Turbopack (dev mode)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin-only pages
│   ├── browse/            # Public audiobook catalog
│   ├── cart/              # Shopping cart
│   ├── checkout/          # Checkout flow
│   └── profile/           # User profile & downloads
├── components/            
│   ├── ui/                # shadcn/ui components
│   ├── admin/             # Admin-specific components
│   ├── auth/              # Authentication components
│   ├── cart/              # Shopping cart components
│   └── common/            # Shared components
├── contexts/              # React contexts (Cart, etc.)
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and API client
├── types/                 # TypeScript type definitions
└── constants/             # Application constants
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm
- A Clerk account for authentication
- Backend API running (see backend documentation)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd audiobook-frontend
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure Environment Variables**
   
   Edit `.env.local` with your actual values:
   ```bash
   # Required: Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key_here
   CLERK_SECRET_KEY=sk_test_your_clerk_secret_here
   
   # Required: Backend API URL
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
   
   # Optional: Application URL
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Start Development Server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

6. **Open in Browser**
   
   Visit [http://localhost:3000](http://localhost:3000)

## ⚙️ Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key | `pk_test_...` |
| `CLERK_SECRET_KEY` | Clerk secret key | `sk_test_...` |
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `http://localhost:8080` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Frontend URL | `http://localhost:3000` |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in page URL | `/` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | Post-login redirect | `/browse` |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | Enable analytics | `false` |
| `NEXT_PUBLIC_DEBUG_MODE` | Debug logging | `true` (dev only) |

## 🔐 Authentication Setup

### Clerk Configuration

1. **Create Clerk Application**
   - Go to [clerk.dev](https://clerk.dev)
   - Create a new application
   - Enable Google OAuth provider

2. **Configure OAuth**
   ```bash
   # In Clerk Dashboard > OAuth providers
   - Enable Google
   - Configure redirect URLs:
     - http://localhost:3000 (development)
     - https://yourdomain.com (production)
   ```

3. **Set User Roles**
   ```bash
   # In Clerk Dashboard > Users
   - Add "role" to public metadata
   - Set role to "admin" or "user"
   ```

## 🔧 Development

### Available Scripts

```bash
# Development
pnpm dev          # Start dev server with Turbopack
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm type-check   # Run TypeScript compiler
```

### Code Quality

- **ESLint**: Configured with Next.js recommended rules
- **TypeScript**: Strict mode enabled
- **Prettier**: Code formatting (via IDE)
- **Git Hooks**: Pre-commit type checking

### Architecture Patterns

1. **API Client**: Hook-based API client using Clerk auth
2. **State Management**: React Context for global state (cart)
3. **Error Handling**: Error boundaries for graceful failures
4. **Loading States**: Comprehensive loading UX
5. **Type Safety**: Strict TypeScript throughout

## 🎯 User Flows

### Admin Flow
1. **Login** → Redirected to `/admin/dashboard`
2. **Upload Audiobook** → ZIP file with metadata
3. **Monitor Processing** → Real-time AI processing status
4. **Review & Edit** → Modify AI-generated content
5. **Publish** → Make available for purchase

### User Flow
1. **Login** → Redirected to `/browse`
2. **Browse Catalog** → View published audiobooks
3. **Add to Cart** → Select items for purchase
4. **Checkout** → Mock payment process
5. **Download** → Access purchased content + transcripts

## 🔒 Security Features

- **Route Protection**: Middleware-based auth checking
- **Role-based Access**: Admin vs user permissions
- **CSRF Protection**: Clerk handles token security
- **Secure Downloads**: Presigned URLs for file access
- **Input Validation**: Client-side form validation

## 📱 Responsive Design

- **Mobile First**: Designed for mobile devices
- **Breakpoints**: Tailwind CSS responsive utilities
- **Touch Friendly**: Optimized for touch interactions
- **Accessibility**: Basic WCAG compliance

## 🐛 Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**
   ```bash
   # Ensure .env.local exists and has correct format
   # Restart dev server after changes
   ```

2. **Clerk Authentication Errors**
   ```bash
   # Check publishable key format (starts with pk_)
   # Verify OAuth redirect URLs in Clerk dashboard
   ```

3. **API Connection Issues**
   ```bash
   # Ensure backend is running on correct port
   # Check CORS settings in backend
   # Verify API_BASE_URL format (no trailing slash)
   ```

4. **Build Errors**
   ```bash
   # Run type check: pnpm type-check
   # Clear .next folder: rm -rf .next
   # Reinstall dependencies: rm -rf node_modules && pnpm install
   ```

### Debug Mode

Enable debug logging in development:
```bash
NEXT_PUBLIC_DEBUG_MODE=true
```

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect Repository**
   ```bash
   # Push to GitHub/GitLab
   # Connect to Vercel
   ```

2. **Environment Variables**
   ```bash
   # Add all .env.local variables in Vercel dashboard
   # Use production Clerk keys
   # Update API_BASE_URL to production backend
   ```

3. **Deploy**
   ```bash
   # Auto-deploys on git push
   ```

### Docker

```dockerfile
# Build and run with Docker
docker build -t audiobook-frontend .
docker run -p 3000:3000 audiobook-frontend
```

### Other Platforms

- **Netlify**: Configure build command and environment variables
- **DigitalOcean**: Use App Platform with automatic deployments
- **AWS**: Deploy via Amplify or static hosting

## 📚 API Integration

### Backend Requirements

The frontend expects these API endpoints:

```bash
# Authentication
POST /api/users/sync
GET  /api/users/me

# Audiobooks
GET    /api/audiobooks
POST   /api/audiobooks/upload
GET    /api/audiobooks/:id
PUT    /api/audiobooks/:id
POST   /api/audiobooks/:id/publish
GET    /api/audiobooks/:id/events
GET    /api/audiobooks/:id/download
GET    /api/audiobooks/:id/transcript

# Cart & Orders
GET    /api/cart
POST   /api/cart/add
PUT    /api/cart/update/:id
DELETE /api/cart/remove/:id
DELETE /api/cart/clear
POST   /api/orders/checkout
GET    /api/orders
```

### Response Formats

All API responses should follow:
```typescript
{
  data: T,           // Response data
  message?: string,  // Optional message
  error?: string     // Error message if failed
}
```

## 🔄 State Management

### Cart Context

The cart uses React Context with useReducer for state management:

```typescript
// Access cart anywhere in the app
const {
  items,
  total,
  addToCart,
  removeFromCart,
  clearCart
} = useCart();
```

### API State

Use the provided hooks for consistent API state management:

```typescript
const apiClient = useApiClient();
const { data, loading, error } = useApiState<Audiobook[]>();
```

## 📄 License

This project is part of a technical assessment and is for demonstration purposes only.

## 🤝 Contributing

This is a test project. For the actual implementation:

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## 📞 Support

For technical questions about this implementation, refer to:
- Next.js documentation: [nextjs.org](https://nextjs.org)
- Clerk documentation: [clerk.dev/docs](https://clerk.dev/docs)
- Tailwind CSS: [tailwindcss.com](https://tailwindcss.com)
- TypeScript: [typescriptlang.org](https://typescriptlang.org)