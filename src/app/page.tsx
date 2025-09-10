"use client";

import { useUser } from "@clerk/nextjs";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLoginRedirectPath } from "@/hooks/useUserRole";
import { ROUTES } from "@/constants";

export const dynamic = "force-dynamic";

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const redirectPath = useLoginRedirectPath();

  useEffect(() => {
    // Only redirect after user data is loaded to prevent flash
    if (isLoaded && isSignedIn && redirectPath) {
      router.push(redirectPath);
    }
  }, [isLoaded, isSignedIn, redirectPath, router]);

  // Show loading state while checking authentication
  if (!isLoaded) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-8 max-w-2xl mx-auto"></div>
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Don't render content if user is signed in (will redirect)
  if (isSignedIn) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            AI-Powered Audiobook Platform
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover, purchase, and enjoy audiobooks with AI-generated
            transcriptions. Upload, process, and sell your own audiobooks with
            our intelligent platform.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Transcription</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Automatic transcription of audiobooks using advanced AI
                technology for better accessibility.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Easy Upload</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Simple ZIP file upload with automated processing and AI-powered
                summary generation.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Secure Downloads</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Secure, time-limited download links for purchased audiobooks and
                transcriptions.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Authentication Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <SignInButton mode="modal">
              <Button size="lg">Sign In</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="outline" size="lg">
                Create Account
              </Button>
            </SignUpButton>
          </div>
          <p className="text-sm text-muted-foreground">
            Sign in with Google or create an account to get started
          </p>
        </div>
      </div>
    </div>
  );
}
