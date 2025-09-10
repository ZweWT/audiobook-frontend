import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Define public routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  '/',
  '/browse',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)', // Webhook endpoints should be public
])

// Define admin routes that require admin role
const isAdminRoute = createRouteMatcher([
  '/admin(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  // Allow public routes without authentication
  if (isPublicRoute(req)) return;

  // Protect all other routes - require authentication
  const { userId, sessionClaims } = await auth();
  
  if (!userId) {
    // Redirect unauthenticated users to sign-in
    const signInUrl = new URL('/', req.url);
    return Response.redirect(signInUrl);
  }

  // Check admin routes
  if (isAdminRoute(req)) {
    const userRole = (sessionClaims?.publicMetadata as Record<string, unknown>)?.role as string;
    
    if (userRole !== 'admin') {
      // Redirect non-admin users trying to access admin routes
      const browseUrl = new URL('/browse', req.url);
      return Response.redirect(browseUrl);
    }
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
