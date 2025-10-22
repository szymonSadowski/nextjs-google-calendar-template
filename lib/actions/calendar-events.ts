"use server";

import {
  createGoogleEvent,
  deleteGoogleEvent,
  updateGoogleEvent,
  listGoogleCalendarEvents,
} from "../google-calendar";
import { CreateEventInput } from "../schemas/calendar";
import { auth } from "@clerk/nextjs/server";

export async function createCalendarEvent(
  eventData: Omit<CreateEventInput, "clerkUserId">
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const eventDataWithUserId: CreateEventInput = {
    ...eventData,
    clerkUserId: userId,
  };

  return await createGoogleEvent(eventDataWithUserId);
}

export async function deleteCalendarEvent(calendarId: string, eventId: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  return await deleteGoogleEvent(userId, calendarId, eventId);
}

export async function updateCalendarEvent(
  eventId: string,
  eventData: Omit<CreateEventInput, "clerkUserId">
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("User not authenticated");
  }

  const eventDataWithUserId: CreateEventInput = {
    ...eventData,
    clerkUserId: userId,
  };

  return await updateGoogleEvent(eventId, eventDataWithUserId);
}

export async function listCalendarEvents(
  clerkUserId: string,
  calendarId: string,
  options?: {
    timeMin?: string;
    timeMax?: string;
    maxResults?: number;
    singleEvents?: boolean;
    orderBy?: "startTime" | "updated";
    q?: string;
  }
) {
  return await listGoogleCalendarEvents(clerkUserId, calendarId, options);
}
