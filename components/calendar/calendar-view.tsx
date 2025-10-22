"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarEventResponse } from "@/lib/schemas/calendar";
import {
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  List,
  Grid3x3,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
} from "date-fns";
import AddEventForm from "./add-event";
import EditEventForm from "./edit-event";
import { deleteCalendarEvent } from "@/lib/actions/calendar-events";

type ViewMode = "events" | "calendar";

interface CalendarViewProps {
  events: CalendarEventResponse[];
  calendarId: string;
  userId: string;
}

export function CalendarView({
  events,
  calendarId,
  userId,
}: CalendarViewProps) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("events");
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] =
    useState<CalendarEventResponse | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleEditEvent = (event: CalendarEventResponse) => {
    setEditingEvent(event);
    setIsEditDialogOpen(true);
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setDeletingEventId(eventId);
    try {
      await deleteCalendarEvent(calendarId, eventId);
      router.refresh();
    } catch (error) {
      console.error("Failed to delete event:", error);
      alert("Failed to delete event. Please try again.");
    } finally {
      setDeletingEventId(null);
    }
  };

  const navigateMonth = (direction: "prev" | "next") => {
    const newDate = new Date(selectedDate);
    if (direction === "prev") {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);

    // Update URL to refetch events for the new month
    const params = new URLSearchParams();
    params.set("calendarId", calendarId);
    params.set("month", newDate.getMonth().toString());
    params.set("year", newDate.getFullYear().toString());
    router.push(`/calendar?${params.toString()}`);
  };

  const goToToday = () => {
    const today = new Date();
    setSelectedDate(today);

    const params = new URLSearchParams();
    params.set("calendarId", calendarId);
    params.set("month", today.getMonth().toString());
    params.set("year", today.getFullYear().toString());
    router.push(`/calendar?${params.toString()}`);
  };

  const formatEventTime = (dateTime?: string | null) => {
    if (!dateTime) return "All day";
    const date = new Date(dateTime);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatEventDate = (dateTime?: string | null) => {
    if (!dateTime) return "";
    const date = new Date(dateTime);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Calendar grid helpers
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventStartDate = new Date(
        event.start?.dateTime || event.start?.date || new Date()
      );
      const eventEndDate = new Date(
        event.end?.dateTime || event.end?.date || new Date()
      );

      const dayStart = new Date(day);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day);
      dayEnd.setHours(23, 59, 59, 999);

      const eventStart = new Date(eventStartDate);
      eventStart.setHours(0, 0, 0, 0);
      const eventEnd = new Date(eventEndDate);
      eventEnd.setHours(23, 59, 59, 999);

      return eventStart <= dayEnd && eventEnd >= dayStart;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-8 h-8" />
              {format(selectedDate, "MMMM yyyy")}
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your events and schedule
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth("prev")}
              className="p-2"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateMonth("next")}
              className="p-2"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToToday}
              className="px-3"
            >
              Today
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View Switcher */}
          <div className="flex items-center gap-1 border border-gray-300 rounded-lg p-1 bg-gray-50">
            <button
              onClick={() => setViewMode("events")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === "events"
                  ? "bg-gray-900 text-white"
                  : "bg-transparent text-gray-700 hover:bg-gray-200"
              }`}
            >
              <List className="w-4 h-4" />
              Events
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === "calendar"
                  ? "bg-gray-900 text-white"
                  : "bg-transparent text-gray-700 hover:bg-gray-200"
              }`}
            >
              <Grid3x3 className="w-4 h-4" />
              Calendar
            </button>
          </div>

          <Badge variant="secondary" className="px-3 py-1 h-9 text-sm">
            <Calendar className="w-4 h-4 mr-2" />
            {events.length} events
          </Badge>

          <AddEventForm calendarId={calendarId}>
            <Button className="flex items-center gap-2 hover:bg-green-100 cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </Button>
          </AddEventForm>
        </div>
      </div>

      {/* Events List View */}
      {viewMode === "events" && (
        <Card>
          <CardContent className="p-6">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No events yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Get started by creating your first event
                </p>
                <AddEventForm calendarId={calendarId}>
                  <Button>Create Your First Event</Button>
                </AddEventForm>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {event.summary || "Untitled Event"}
                        </h3>
                        {event.description && (
                          <p className="text-sm text-gray-600 mb-2">
                            {event.description}
                          </p>
                        )}
                        <div className="flex flex-col gap-1 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>
                              {formatEventDate(
                                event.start?.dateTime || event.start?.date
                              )}
                            </span>
                          </div>
                          {event.start?.dateTime && (
                            <div className="flex items-center gap-2 ml-6">
                              <span>
                                {formatEventTime(event.start?.dateTime)} -{" "}
                                {formatEventTime(event.end?.dateTime)}
                              </span>
                            </div>
                          )}
                          {event.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{event.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEvent(event)}
                          className="flex items-center gap-1"
                        >
                          <Edit className="w-4 h-4" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={deletingEventId === event.id}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          {deletingEventId === event.id
                            ? "Deleting..."
                            : "Delete"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Calendar Grid View */}
      {viewMode === "calendar" && (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {/* Days of Week Header */}
            <div className="grid grid-cols-7 border-b">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="p-4 text-center font-semibold text-gray-900 bg-gray-50 border-r last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7">
              {calendarDays.map((day) => {
                const dayEvents = getEventsForDay(day);
                const isCurrentMonth = isSameMonth(day, selectedDate);
                const isDayToday = isToday(day);

                return (
                  <div
                    key={day.toISOString()}
                    className={`min-h-[120px] p-2 border-r border-b last:border-r-0 transition-colors hover:bg-gray-50 cursor-pointer ${
                      !isCurrentMonth ? "bg-gray-50 text-gray-400" : "bg-white"
                    } ${isDayToday ? "ring-2 ring-blue-500" : ""}`}
                  >
                    <div className="h-full flex flex-col">
                      {/* Day number */}
                      <div
                        className={`text-sm font-medium mb-2 ${
                          isDayToday
                            ? "text-blue-600 font-bold"
                            : isCurrentMonth
                            ? "text-gray-900"
                            : "text-gray-400"
                        }`}
                      >
                        {format(day, "d")}
                      </div>

                      {/* Events */}
                      <div className="flex-1 space-y-1">
                        {dayEvents.slice(0, 2).map((event) => (
                          <div
                            key={event.id}
                            className="text-xs bg-blue-100 text-blue-900 px-2 py-1 rounded truncate"
                          >
                            {event.start?.dateTime &&
                              formatEventTime(event.start.dateTime) + " "}
                            {event.summary || "Untitled"}
                          </div>
                        ))}

                        {/* Show more events indicator */}
                        {dayEvents.length > 2 && (
                          <div className="text-xs text-gray-500 px-2 py-1">
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Event Dialog */}
      {editingEvent && (
        <EditEventForm
          event={editingEvent}
          calendarId={calendarId}
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
        />
      )}
    </div>
  );
}
