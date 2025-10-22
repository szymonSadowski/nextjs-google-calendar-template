import Image from "next/image";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/const";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <div className="text-center sm:text-left">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Next.js Google Calendar Template
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            A complete template for integrating Google Calendar into your
            Next.js application
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 w-full">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Features</h2>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Clerk authentication
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Google OAuth authentication
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              View calendar events
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Create new events
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Multiple calendar support
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              TypeScript ready
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6  w-full">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 text-center">
            Get Started
          </h2>
          <div className="space-y-4">
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="outline" className="w-full">
                  Sign In
                </Button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <div className="flex flex-col items-center gap-4">
                <p className="text-gray-600 text-sm">You are signed in!</p>
                <UserButton />
              </div>
            </SignedIn>
          </div>
        </div>
        <div className="flex justify-center w-full">
          <SignedIn>
            <div className="flex gap-4 items-center flex-col sm:flex-row">
              <Link
                className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-blue-600 text-white gap-2 hover:bg-blue-700 font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 sm:w-auto"
                href={ROUTES.PROTECTED.CALENDAR}
              >
                📅 View My Calendar
              </Link>
              <a
                className="rounded-full border border-solid border-gray-300 transition-colors flex items-center justify-center bg-white text-gray-900 hover:bg-gray-100 hover:border-gray-400 font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 w-full sm:w-auto md:w-[158px]"
                href="https://github.com/szymonSadowski/nextjs-google-calendar-template"
                target="_blank"
                rel="noopener noreferrer"
              >
                View on GitHub
              </a>
            </div>
          </SignedIn>
          <SignedOut>
            <div className="flex gap-4 items-center flex-col sm:flex-row">
              <p className="text-gray-600 text-center">
                Please sign in to access the calendar
              </p>
            </div>
          </SignedOut>
        </div>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center">
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://szymonjakubsadowski.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/window.svg"
            alt="Window icon"
            width={16}
            height={16}
          />
          my page with more good stuff→
        </a>
      </footer>
    </div>
  );
}
