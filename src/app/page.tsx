"use client";

import Link from "next/link";
import { SignInButton, SignUpButton, SignedIn, SignedOut, useUser } from "@clerk/nextjs";

export default function Home() {
  // Add error handling for Clerk
  let user;
  try {
    const userData = useUser();
    user = userData.user;
  } catch (error) {
    console.error('Clerk useUser error:', error);
    user = null;
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            AI-Powered Audiobook Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Discover, purchase, and enjoy audiobooks with AI-generated
            transcriptions. Upload, process, and sell your own audiobooks with
            our intelligent platform.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">AI Transcription</h3>
            <p className="text-gray-600 text-sm">
              Automatic transcription of audiobooks using advanced AI
              technology for better accessibility.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Easy Upload</h3>
            <p className="text-gray-600 text-sm">
              Simple ZIP file upload with automated processing and AI-powered
              summary generation.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-3">Secure Downloads</h3>
            <p className="text-gray-600 text-sm">
              Secure, time-limited download links for purchased audiobooks and
              transcriptions.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <SignedOut>
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Get Started Today
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <SignInButton mode="modal">
                <button className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors">
                  Create Account
                </button>
              </SignUpButton>
            </div>
            <p className="text-sm text-gray-500">
              Sign in with Google or create an account to get started
            </p>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Welcome back, {user?.firstName}!
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/audiobooks"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Browse Audiobooks
              </Link>
              <Link
                href="/cart"
                className="bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Shopping Cart
              </Link>
              <Link
                href="/library"
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                My Library
              </Link>
            </div>
            <p className="text-sm text-gray-500">
              Enjoy browsing, purchasing, and listening to audiobooks
            </p>
          </div>
        </SignedIn>
      </div>
    </div>
  );
}
