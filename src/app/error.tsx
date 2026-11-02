"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-extrabold text-red-500 mb-4">Oops!</h1>
      <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Something went wrong</h2>
      <p className="text-[#475569] mb-8 max-w-md">
        An unexpected error occurred. Please try again.
      </p>
      <button
        onClick={() => reset()}
        className="bg-teal-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-teal-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}