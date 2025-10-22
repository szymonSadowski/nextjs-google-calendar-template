import type React from "react";
import type { Metadata } from "next";

import Link from "next/link";

export const metadata: Metadata = {
  title: "Google Calendar Template",
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-brand">
      <header className="border-b bg-brand/95 backdrop-blur supports-[backdrop-filter]:bg-brand/60 sticky top-0 z-50">
        <div className="container mx-auto mobile-padding">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center space-x-3">
              <span className="text-2xl font-bold text-brand-primary">
                back
              </span>
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
