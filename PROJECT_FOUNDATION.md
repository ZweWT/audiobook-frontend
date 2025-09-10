# Audiobook E-commerce Platform – Frontend Foundation Document

## Project Overview

This document serves as the foundational reference for the Next.js frontend implementation of the audiobook e-commerce platform test case. The frontend is designed to be **minimal and functional** to showcase the backend AI integration and core workflows.

### Test Case Context
- **Primary Focus**: Backend + AI integration demonstration
- **Secondary Focus**: Clean, simple frontend that demonstrates full system functionality
- **Principle**: No over-engineering, functional simplicity

---

## Architecture & Technology Stack

### Core Stack
- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Authentication**: Clerk (Google OAuth + email/password)
- **State Management**: React state + Context API (minimal)
- **Data Fetching**: Native fetch with async/await

### Key Design Decisions
1. **App Router over Pages Router**: Simpler routing for CRUD operations
2. **No complex state management**: React state sufficient for test case scope
3. **shadcn/ui components**: Professional appearance with minimal development time
4. **Simple API client**: Custom utility over complex libraries

---

## Application Structure

### Page Hierarchy
```
/                     - Landing page with authentication
/admin/               - Protected admin section
  /admin/dashboard    - Upload & management interface
  /admin/audiobooks   - Audiobook status monitoring
/browse               - Public audiobook catalog
/cart                 - Shopping cart (auth required)
/checkout             - Mock checkout flow (auth required)
/profile              - User downloads & purchase history (auth required)
```

### Component Architecture
```
/components/
  /ui/                - shadcn/ui components
  /auth/              - Clerk authentication components
  /admin/             - Admin-specific components
  /cart/              - Shopping cart components
  /common/            - Shared components
/lib/                 - Utilities and API client
/app/                 - Next.js app router pages
/types/               - TypeScript definitions
```

---

## User Flows & Authentication

### User Roles
- **Admin**: Can upload, manage, and publish audiobooks
- **User**: Can browse, purchase, and download audiobooks

### Authentication Flow
1. **Landing Page** (`/`): Clerk authentication (Google OAuth + email/password)
2. **Post-Login Routing**:
   - Admin users → `/admin/dashboard`
   - Regular users → `/browse`
3. **Protected Routes**: All routes except `/` and `/browse` require authentication

### Core User Journeys

#### Admin Journey
1. **Login** → Admin dashboard
2. **Upload** → ZIP file upload with metadata
3. **Monitor** → Track AI processing status
4. **Review** → Edit AI-generated summary/tags
5. **Publish** → Make audiobook available for purchase

#### User Journey
1. **Login** → Browse audiobooks
2. **Browse** → View published audiobooks
3. **Add to Cart** → Select audiobooks for purchase
4. **Checkout** → Mock payment flow
5. **Download** → Access purchased content + transcriptions

---

## Data Models & API Integration

### Frontend Data Types
```typescript
// Core entities matching backend schema
interface Audiobook {
  id: string;
  title: string;
  author: string;
  summary?: string;
  price_cents: number;
  currency: string;
  status: 'pending' | 'ready' | 'published' | 'failed';
  created_at: string;
  updated_at: string;
}

interface AudiobookFile {
  id: string;
  audiobook_id: string;
  file_key: string;
  file_name: string;
  transcript_key?: string;
  created_at: string;
}

interface User {
  id: string;
  clerk_user_id: string;
  role: 'admin' | 'user';
  created_at: string;
}

interface CartItem {
  audiobook_id: string;
  quantity: number;
  price_cents: number;
}
```

### API Integration Points
- **Authentication**: Clerk webhook for user sync
- **Admin APIs**: Upload, status monitoring, publishing
- **User APIs**: Browse, cart management, checkout, downloads
- **File Access**: Presigned URLs for secure downloads

---

## Key Features Implementation

### 1. Admin Upload Interface
- **File Upload**: ZIP file selection with drag-and-drop
- **Metadata Form**: Title, author, price input
- **Progress Tracking**: Real-time status updates
- **Status Dashboard**: Overview of all audiobooks with processing status

### 2. AI Processing Visualization
- **Status Indicators**: Visual progress for each processing stage
- **Event Log**: Display processing events and errors
- **Manual Retry**: Ability to retry failed operations

### 3. User Shopping Experience
- **Catalog View**: Grid/list of published audiobooks
- **Search & Filter**: Basic search functionality
- **Cart Management**: Add/remove items, quantity updates
- **Mock Checkout**: Simulated payment flow

### 4. Download System
- **Purchase History**: List of owned audiobooks
- **Secure Downloads**: Presigned URL-based file access
- **Transcript Access**: Download transcriptions alongside audio

---

## Development Guidelines

### Code Organization Principles
1. **Component Isolation**: Each component should be self-contained
2. **Type Safety**: Strict TypeScript usage throughout
3. **Error Boundaries**: Proper error handling and user feedback
4. **Loading States**: Clear indicators for async operations

### UI/UX Guidelines
1. **Minimal but Professional**: Clean, functional design
2. **Clear Navigation**: Intuitive user flow between sections
3. **Responsive Design**: Mobile-friendly interface
4. **Accessibility**: Basic WCAG compliance

### API Client Pattern
```typescript
// Simple, consistent API client structure
class ApiClient {
  private baseUrl: string;
  private getAuthHeaders: () => Promise<Headers>;
  
  async get<T>(endpoint: string): Promise<T>
  async post<T>(endpoint: string, data: unknown): Promise<T>
  async put<T>(endpoint: string, data: unknown): Promise<T>
  async delete(endpoint: string): Promise<void>
}
```

---

## Security Considerations

### Authentication Security
- **Clerk Integration**: Secure token management
- **Role Validation**: Server-side role verification
- **Route Protection**: Client-side route guards with server validation

### File Security
- **No Direct File URLs**: All file access through presigned URLs
- **Download Authorization**: Server validates purchase before providing access
- **Admin File Access**: Controlled preview capabilities

---

## Testing Strategy (Minimal Scope)

### Priority Testing Areas
1. **Authentication Flow**: Login/logout functionality
2. **Admin Upload**: ZIP processing workflow
3. **Cart Operations**: Add/remove/checkout flow
4. **Download Access**: Post-purchase file retrieval

### Testing Tools
- **Component Testing**: React Testing Library
- **E2E Testing**: Playwright (basic happy path scenarios)
- **Type Checking**: TypeScript compilation as validation

---

## Performance Considerations

### Optimization Strategy
1. **Static Generation**: Use Next.js static generation where possible
2. **Image Optimization**: Next.js Image component for cover art
3. **Bundle Size**: Tree-shaking and code splitting
4. **Caching**: Appropriate cache headers for static assets

### Monitoring & Observability
1. **Error Tracking**: Basic error boundary logging
2. **Performance Monitoring**: Core Web Vitals tracking
3. **User Analytics**: Clerk user insights

---

## Deployment & Configuration

### Environment Variables
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/browse
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/browse
NEXT_PUBLIC_API_BASE_URL=
```

### Build Configuration
- **Static Export**: Support for various deployment targets
- **Asset Optimization**: Automatic image and bundle optimization
- **Security Headers**: Basic security header configuration

---

## Success Criteria

### Functional Requirements
- ✅ Admin can upload ZIP files and monitor AI processing
- ✅ Users can browse and purchase audiobooks
- ✅ Secure download system works properly
- ✅ Authentication and role-based access functions correctly

### Technical Requirements
- ✅ Clean, maintainable codebase
- ✅ Proper TypeScript usage
- ✅ Responsive design
- ✅ Basic error handling and user feedback

### Demo Requirements
- ✅ Complete user journey demonstration
- ✅ Admin workflow visualization
- ✅ AI processing status tracking
- ✅ Mock payment and download flow

---

## Implementation Phases

### Phase 1: Foundation (Priority 1)
1. Next.js project setup with TypeScript
2. Clerk authentication integration
3. Basic routing and page structure
4. shadcn/ui component setup

### Phase 2: Admin Interface (Priority 1)
1. Upload interface with file handling
2. Audiobook management dashboard
3. AI processing status visualization
4. Publish/unpublish functionality

### Phase 3: User Interface (Priority 1)
1. Browse audiobooks catalog
2. Shopping cart functionality
3. Mock checkout process
4. Download interface

### Phase 4: Polish & Testing (Priority 2)
1. Error handling and user feedback
2. Basic testing implementation
3. Performance optimization
4. Final UI/UX refinements

---

## Notes & Considerations

### Backend Integration Points
- API endpoints must align with Go backend specification
- Webhook handling for real-time status updates
- File upload handling via multipart form data
- Presigned URL integration for secure file access

### Scalability Considerations
- Component architecture supports future feature additions
- API client pattern allows for easy backend changes
- Authentication system supports additional OAuth providers
- State management can be upgraded if complexity grows

### Maintenance & Documentation
- Code should be self-documenting through TypeScript
- Component props and API responses fully typed
- README with setup and development instructions
- Deployment guide with environment configuration

---

*This document serves as the single source of truth for frontend implementation decisions and should be referenced throughout development.*