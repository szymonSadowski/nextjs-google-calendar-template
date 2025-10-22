"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { updateCalendarEvent } from "@/lib/actions/calendar-events";
import { CalendarEventResponse } from "@/lib/schemas/calendar";

interface EditEventFormProps {
  event: CalendarEventResponse;
  calendarId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditEventForm({
  event,
  calendarId,
  open,
  onOpenChange,
}: EditEventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // Extract date and time from event
  const getEventDate = () => {
    if (event.start.dateTime) {
      return new Date(event.start.dateTime).toISOString().split("T")[0];
    } else if (event.start.date) {
      return event.start.date;
    }
    return new Date().toISOString().split("T")[0];
  };

  const getEventStartTime = () => {
    if (event.start.dateTime) {
      const date = new Date(event.start.dateTime);
      return `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}`;
    }
    return "09:00";
  };

  const getEventEndTime = () => {
    if (event.end.dateTime) {
      const date = new Date(event.end.dateTime);
      return `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}`;
    }
    return "10:00";
  };

  // Remove [calendarTemplate] prefix from title if it exists
  const getCleanTitle = () => {
    if (event.summary?.startsWith("[calendarTemplate] ")) {
      return event.summary.replace("[calendarTemplate] ", "");
    }
    return event.summary || "";
  };

  const [formData, setFormData] = useState({
    title: getCleanTitle(),
    description: event.description || "",
    location: event.location || "",
    date: getEventDate(),
    startTime: getEventStartTime(),
    endTime: getEventEndTime(),
  });

  // Update form data when event changes
  useEffect(() => {
    setFormData({
      title: getCleanTitle(),
      description: event.description || "",
      location: event.location || "",
      date: getEventDate(),
      startTime: getEventStartTime(),
      endTime: getEventEndTime(),
    });
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Combine date and time into ISO strings
      const startDateTime = new Date(
        `${formData.date}T${formData.startTime}:00`
      );
      const endDateTime = new Date(`${formData.date}T${formData.endTime}:00`);

      await updateCalendarEvent(event.id!, {
        calendarId: calendarId,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        date: startDateTime,
        endDate: endDateTime,
        startTime: formData.startTime,
        endTime: formData.endTime,
        isAllDay: false,
        repeat: "none",
        reminder: "at_start",
        tag: "other",
      });

      onOpenChange(false);
      router.refresh();
    } catch (error) {
      console.error("Failed to update event:", error);
      alert("Failed to update event. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
          <DialogDescription>
            Update the details of your event.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Event title"
              disabled={isSubmitting}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Event description"
              disabled={isSubmitting}
              rows={3}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Event location"
              disabled={isSubmitting}
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>

          {/* Time fields */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                name="startTime"
                type="time"
                value={formData.startTime}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">End Time *</Label>
              <Input
                id="endTime"
                name="endTime"
                type="time"
                value={formData.endTime}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <DialogFooter className="flex justify-end space-x-2 pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Event"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
