import { CalendarView } from "@/components/calendar/calendar-view";
import { ROUTES } from "@/lib/const";
import { listCalendarEvents } from "@/lib/actions/calendar-events";
import { CalendarEventResponse } from "@/lib/schemas/calendar";
import { auth } from "@clerk/nextjs/server";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface CalendarPageProps {
  searchParams: Promise<{
    calendarId?: string;
    month?: string;
    year?: string;
  }>;
}

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const { userId, redirectToSignIn } = await auth();

  if (!userId) return redirectToSignIn();

  const params = await searchParams;
  const calendarId = params.calendarId || "primary";

  // Use provided month/year or default to current date
  const now = new Date();
  const selectedMonth = params.month ? parseInt(params.month) : now.getMonth();
  const selectedYear = params.year ? parseInt(params.year) : now.getFullYear();

  const startOfMonth = new Date(selectedYear, selectedMonth, 1);
  const endOfMonth = new Date(selectedYear, selectedMonth + 1, 0);

  // Fetch calendar events
  const events = await listCalendarEvents(userId, calendarId, {
    timeMin: startOfMonth.toISOString(),
    timeMax: endOfMonth.toISOString(),
    maxResults: 100,
    orderBy: "startTime",
    singleEvents: true,
  });

  const validEvents = events.filter((event) => {
    return event.id !== null;
  }) as Array<CalendarEventResponse>;

  return (
    <main className="container mx-auto mobile-padding py-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link
            href={ROUTES.PROTECTED.DASHBOARD}
            className="flex items-center space-x-1 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium">Calendar</span>
        </nav>

        <CalendarView
          events={validEvents}
          calendarId={calendarId}
          userId={userId}
        />
      </div>
    </main>
  );
}
