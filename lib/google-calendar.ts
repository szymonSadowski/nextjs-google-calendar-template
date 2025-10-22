"use server";
import { clerkClient } from "@clerk/nextjs/server";
import { google } from "googleapis";
import {
  CreateEventInput,
  CreateEventInputSchema,
  GoogleCalendarEvent,
  GoogleCalendarEventSchema,
} from "./schemas/calendar";

export async function getOAuthClient(clerkUserId: string) {
  try {
    const clerk = await clerkClient();
    const token = await clerk.users.getUserOauthAccessToken(
      clerkUserId,
      "google"
    );

    if (
      !token ||
      !token.data ||
      token.data.length === 0 ||
      !token.data[0]?.token
    ) {
      // No valid Google OAuth token found for user
      return null;
    }

    const client = new google.auth.OAuth2(
      process.env.GOOGLE_OAUTH_CLIENT_ID,
      process.env.GOOGLE_OAUTH_CLIENT_SECRET,
      process.env.GOOGLE_OAUTH_REDIRECT_URL
    );

    client.setCredentials({ access_token: token.data[0].token });

    return client;
  } catch (error) {
    console.error("Error getting OAuth client for user:", clerkUserId, error);

    // If the user doesn't have Google OAuth connected, Clerk returns a 400 error
    // We should handle this gracefully and return null
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      error.status === 400
    ) {
      console.log("User has no Google OAuth connection:", clerkUserId);
      return null;
    }

    // Re-throw other errors as they might be more serious
    throw error;
  }
}

// Share a calendar with another user via email
export async function shareCalendarWithEmail(
  clerkUserId: string,
  calendarId: string,
  email: string
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const response = await calendar.acl.insert({
      calendarId: calendarId,
      requestBody: {
        role: "owner",
        scope: {
          type: "user",
          value: email,
        },
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error sharing calendar:", error);
    throw new Error("Failed to share calendar with email");
  }
}

// Remove calendar access for a specific email
export async function removeCalendarAccess(
  clerkUserId: string,
  calendarId: string,
  email: string
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    // First, get the ACL rules to find the rule for this email
    const aclResponse = await calendar.acl.list({
      calendarId: calendarId,
    });

    const rule = aclResponse.data.items?.find(
      (item) => item.scope?.value === email
    );

    if (!rule || !rule.id) {
      throw new Error("Access rule not found for this email");
    }

    // Remove the ACL rule
    await calendar.acl.delete({
      calendarId: calendarId,
      ruleId: rule.id,
    });

    return { success: true, email };
  } catch (error) {
    console.error("Error removing calendar access:", error);
    throw new Error("Failed to remove calendar access");
  }
}

// Get calendar permissions for a specific calendar
export async function getCalendarPermissions(
  clerkUserId: string,
  calendarId: string
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const aclResponse = await calendar.acl.list({
      calendarId: calendarId,
    });

    return (
      aclResponse.data.items?.map((item) => ({
        id: item.id,
        role: item.role,
        email: item.scope?.value,
        type: item.scope?.type,
      })) || []
    );
  } catch (error) {
    console.error("Error getting calendar permissions:", error);
    throw new Error("Failed to get calendar permissions");
  }
}

export async function listCalendars(clerkUserId: string) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const response = await calendar.calendarList.list();

    // Return only serializable data
    return (response.data.items || []).map((item) => ({
      id: item.id || null,
      summary: item.summary || null,
      description: item.description || null,
      timeZone: item.timeZone || null,
      primary: item.primary || false,
    }));
  } catch (error) {
    console.error("Error fetching calendars:", error);
    throw new Error("Failed to fetch calendars");
  }
}

export async function createGoogleCalendar(
  clerkUserId: string,
  calendarName?: string
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const response = await calendar.calendars.insert({
      requestBody: {
        summary: calendarName || "Custom Calendar",
        description: "Custom Calendar nextjs-google-calendar-template created",
        timeZone: "UTC",
      },
    });

    // Return only serializable data as plain object
    return {
      id: response.data.id || null,
      summary: response.data.summary || null,
      description: response.data.description || null,
      timeZone: response.data.timeZone || null,
    };
  } catch (error) {
    console.error("Error creating calendar:", error);
    throw new Error("Failed to create calendar");
  }
}

export async function listGoogleCalendarEvents(
  clerkUserId: string,
  calendarId: string,
  options?: {
    timeMin?: string; // ISO string for start time filter
    timeMax?: string; // ISO string for end time filter
    maxResults?: number; // Maximum number of events to return (default: 250)
    singleEvents?: boolean; // Expand recurring events (default: true)
    orderBy?: "startTime" | "updated"; // Order events by startTime or updated
    q?: string; // Search query
  }
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    console.log(
      "No Google OAuth authentication available for user:",
      clerkUserId
    );
    return []; // Return empty array instead of throwing error
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    const {
      timeMin,
      timeMax,
      maxResults = 250,
      singleEvents = true,
      orderBy = "startTime",
      q,
    } = options || {};

    const response = await calendar.events.list({
      calendarId,
      timeMin:
        timeMin === undefined ? undefined : timeMin || new Date().toISOString(), // Only apply default if not explicitly set to undefined
      timeMax,
      maxResults,
      singleEvents,
      orderBy: singleEvents ? orderBy : undefined, // orderBy only works with singleEvents
      q,
    });

    // Return only serializable data
    return (response.data.items || []).map((event) => ({
      id: event.id || null,
      summary: event.summary || null,
      description: event.description || null,
      location: event.location || null,
      start: {
        dateTime: event.start?.dateTime || null,
        date: event.start?.date || null,
        timeZone: event.start?.timeZone || null,
      },
      end: {
        dateTime: event.end?.dateTime || null,
        date: event.end?.date || null,
        timeZone: event.end?.timeZone || null,
      },
      created: event.created || null,
      updated: event.updated || null,
      status: event.status || null,
      htmlLink: event.htmlLink || null,
      recurrence: event.recurrence || null,
      extendedProperties: event.extendedProperties || null,
      // Extract tags from extended properties if they exist
      tags: event.extendedProperties?.private?.tags
        ? event.extendedProperties.private.tags.split(",")
        : [],
    }));
  } catch (error) {
    console.error("Error fetching calendar events:", error);
    throw new Error("Failed to fetch calendar events");
  }
}

// Helper function to get upcoming events (next 30 days)
export async function getUpcomingEvents(
  clerkUserId: string,
  calendarId: string,
  days: number = 30
) {
  const now = new Date();
  const future = new Date();
  future.setDate(now.getDate() + days);

  return listGoogleCalendarEvents(clerkUserId, calendarId, {
    timeMin: now.toISOString(),
    timeMax: future.toISOString(),
    maxResults: 50,
    orderBy: "startTime",
  });
}

// Helper function to get events for a specific date
export async function getEventsForDate(
  clerkUserId: string,
  calendarId: string,
  date: Date
) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return listGoogleCalendarEvents(clerkUserId, calendarId, {
    timeMin: startOfDay.toISOString(),
    timeMax: endOfDay.toISOString(),
    maxResults: 50,
    orderBy: "startTime",
  });
}

// Helper function to search events by tag
export async function searchEventsByTag(
  clerkUserId: string,
  calendarId: string,
  tag: string
) {
  const events = await listGoogleCalendarEvents(clerkUserId, calendarId, {
    maxResults: 100,
    timeMin: undefined, // Remove time filter to get all events including past ones
    orderBy: "startTime", // Get events sorted by start time first
  });

  // Filter events that have the specified tag
  const filteredEvents = events.filter(
    (event) =>
      event.tags.includes(tag) || event.description?.includes(`#${tag}`)
  );

  // Sort filtered events by date (newest first)
  return filteredEvents.sort((a, b) => {
    const aDateTime = a.start.dateTime || a.start.date;
    const bDateTime = b.start.dateTime || b.start.date;

    if (!aDateTime && !bDateTime) return 0;
    if (!aDateTime) return 1;
    if (!bDateTime) return -1;

    const aDate = new Date(aDateTime);
    const bDate = new Date(bDateTime);

    if (isNaN(aDate.getTime()) && isNaN(bDate.getTime())) return 0;
    if (isNaN(aDate.getTime())) return 1;
    if (isNaN(bDate.getTime())) return -1;

    return bDate.getTime() - aDate.getTime(); // Newest first
  });
}

export async function deleteGoogleEvent(
  clerkUserId: string,
  calendarId: string,
  eventId: string
) {
  const auth = await getOAuthClient(clerkUserId);

  if (!auth) {
    throw new Error("Unable to authenticate with Google");
  }

  const calendar = google.calendar({ version: "v3", auth });

  try {
    await calendar.events.delete({
      calendarId,
      eventId,
    });

    // Return success status
    return {
      success: true,
      message: "Event deleted successfully",
      eventId,
    };
  } catch (error) {
    console.error("Error deleting Google event:", error);

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes("404")) {
        throw new Error("Event not found");
      }
      if (error.message.includes("403")) {
        throw new Error("Permission denied - cannot delete this event");
      }
    }

    throw new Error("Failed to delete Google event");
  }
}

// function buildEnhancedDescription(
//   description: string | undefined,
//   tag: string | undefined
// ): string {
//   if (!tag) return description || "";

//   return description ? `${description}\n\nTags: ${tag}` : `Tag: ${tag}`;
// }

// Helper function to build extended properties for tags
function buildExtendedProperties(
  tag: string | undefined
): GoogleCalendarEvent["extendedProperties"] | undefined {
  if (!tag) return undefined;

  return {
    private: {
      tags: tag,
    },
  };
}

// Helper function to build recurrence rules
function buildRecurrenceRules(
  repeat: string | undefined,
  untilDate?: Date
): Array<string> | undefined {
  if (!repeat || repeat === "none") return undefined;

  let baseRule: string;
  switch (repeat) {
    case "daily":
      baseRule = "RRULE:FREQ=DAILY";
      break;
    case "weekly":
      baseRule = "RRULE:FREQ=WEEKLY";
      break;
    case "weekday":
      baseRule = "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR";
      break;
    case "biweekly":
      baseRule = "RRULE:FREQ=WEEKLY;INTERVAL=2";
      break;
    case "monthly":
      baseRule = "RRULE:FREQ=MONTHLY";
      break;
    default:
      return undefined;
  }

  // Add UNTIL parameter if untilDate is provided
  if (untilDate) {
    // Format the until date as YYYYMMDDTHHMMSSZ (UTC)
    const untilDateUTC = new Date(untilDate);
    // Set to end of day (23:59:59) in UTC to include the entire final day
    untilDateUTC.setUTCHours(23, 59, 59, 999);
    const untilString = untilDateUTC
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
    baseRule += `;UNTIL=${untilString}`;
  }

  return [baseRule];
}

// Helper function to build reminders
function buildReminders(
  reminder: string | undefined
): GoogleCalendarEvent["reminders"] | undefined {
  if (!reminder || reminder === "none") return undefined;

  let minutes = 0;
  if (reminder === "30min") minutes = 30;
  if (reminder === "1hour") minutes = 60;

  return {
    useDefault: false,
    overrides: [{ method: "popup", minutes }],
  };
}

// Helper function to format date
function formatDate(date: Date | string): string {
  return typeof date === "string" ? date : date.toISOString();
}

// Helper function to combine date and time string (HH:MM format)
function combineDateTime(date: Date, timeString: string): Date {
  const [hours, minutes] = timeString.split(":").map(Number);
  const newDate = new Date(date);
  newDate.setHours(hours, minutes, 0, 0);
  return newDate;
}

// Helper function to add hours to a date
function addHours(date: Date, hours: number): Date {
  const newDate = new Date(date);
  newDate.setHours(newDate.getHours() + hours);
  return newDate;
}

// Helper function to build event date/time objects
function buildEventDateTimes(
  date: Date,
  endDate: Date | undefined,
  isAllDay: boolean,
  startTime?: string,
  endTime?: string
): { start: GoogleCalendarEvent["start"]; end: GoogleCalendarEvent["end"] } {
  if (isAllDay) {
    return {
      start: { date: formatDate(date).slice(0, 10) },
      end: {
        date: endDate
          ? formatDate(endDate).slice(0, 10)
          : formatDate(date).slice(0, 10),
      },
    };
  }

  // For non-all-day events, combine date and time
  const startDateTime = startTime ? combineDateTime(date, startTime) : date;

  const endDateTime =
    endTime && endDate
      ? combineDateTime(endDate, endTime)
      : endTime
      ? combineDateTime(date, endTime)
      : addHours(startDateTime, 1); // Add 1 hour if no end time specified

  return {
    start: { dateTime: formatDate(startDateTime) },
    end: { dateTime: formatDate(endDateTime) },
  };
}

// Helper function to build complete event data
function buildEventData(input: CreateEventInput): GoogleCalendarEvent {
  const {
    title,
    description,
    location,
    date,
    endDate,
    isAllDay,
    repeat,
    reminder,
    tag,
    startTime,
    endTime,
  } = input;

  const extendedProperties = buildExtendedProperties(tag);
  const reminders = buildReminders(reminder);

  // For recurring events, use endDate for UNTIL parameter, not as event end time
  const isRecurring = repeat && repeat !== "none";
  const recurrence = buildRecurrenceRules(
    repeat,
    isRecurring ? endDate : undefined
  );

  // Debug logging for recurring events
  if (isRecurring) {
    console.log("Creating recurring event:", {
      repeat,
      endDate,
      recurrence,
      isAllDay,
    });
  }

  // For recurring events, use the start date for individual event duration
  // The endDate is used only for the RRULE UNTIL parameter
  // For non-recurring events, use the provided endDate as the actual event end
  let individualEventEndDate: Date;
  if (isRecurring) {
    // For recurring events, each individual event should end on the same day
    // The actual recurrence end is controlled by the RRULE UNTIL parameter
    individualEventEndDate = date;
  } else {
    // For non-recurring events, use the provided endDate
    individualEventEndDate = endDate || date;
  }

  const { start, end } = buildEventDateTimes(
    date,
    individualEventEndDate,
    isAllDay,
    startTime,
    endTime
  );

  const eventData: GoogleCalendarEvent = {
    summary: `[calendarTemplate] ${title}`,
    description: description,
    start,
    end,
  };

  // Add optional fields only if they exist
  if (location) eventData.location = location;
  if (recurrence) eventData.recurrence = recurrence;
  if (reminders) eventData.reminders = reminders;
  if (extendedProperties) eventData.extendedProperties = extendedProperties;

  return eventData;
}

export async function createGoogleEvent(input: CreateEventInput) {
  // Validate input with Zod
  const validatedInput = CreateEventInputSchema.parse(input);
  const { clerkUserId, calendarId } = validatedInput;

  const auth = await getOAuthClient(clerkUserId);
  if (!auth) throw new Error("Unable to authenticate with Google");

  const calendar = google.calendar({ version: "v3", auth });

  // Build the event data using helper functions
  const eventData = buildEventData(validatedInput);
  console.log(eventData);

  // Validate the event data with Zod before sending to Google
  const validatedEvent = GoogleCalendarEventSchema.parse(eventData);

  try {
    const response = await calendar.events.insert({
      calendarId,
      requestBody: validatedEvent,
    });

    // Return only serializable data
    return {
      id: response.data.id || null,
      htmlLink: response.data.htmlLink || null,
      status: response.data.status || null,
    };
  } catch (error) {
    console.error("Error creating Google event:", error);
    throw new Error("Failed to create Google event");
  }
}

export async function updateGoogleEvent(
  eventId: string,
  input: CreateEventInput
) {
  // Validate input with Zod
  const validatedInput = CreateEventInputSchema.parse(input);
  const { clerkUserId, calendarId } = validatedInput;

  const auth = await getOAuthClient(clerkUserId);
  if (!auth) throw new Error("Unable to authenticate with Google");

  const calendar = google.calendar({ version: "v3", auth });

  // First, get the existing event to preserve data that's not being updated
  try {
    await calendar.events.get({
      calendarId,
      eventId,
    });
  } catch (error) {
    console.error("Error fetching existing event:", error);
    if (error instanceof Error && error.message.includes("404")) {
      throw new Error("Event not found");
    }
    throw new Error("Failed to fetch existing event");
  }

  // Build the updated event data using the same helper functions
  const eventData = buildEventData(validatedInput);

  // Validate the event data with Zod before sending to Google
  const validatedEvent = GoogleCalendarEventSchema.parse(eventData);

  try {
    const response = await calendar.events.update({
      calendarId,
      eventId,
      requestBody: validatedEvent,
    });

    // Return only serializable data
    return {
      id: response.data.id || null,
      htmlLink: response.data.htmlLink || null,
      status: response.data.status || null,
      updated: response.data.updated || null,
    };
  } catch (error) {
    console.error("Error updating Google event:", error);

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes("404")) {
        throw new Error("Event not found");
      }
      if (error.message.includes("403")) {
        throw new Error("Permission denied - cannot update this event");
      }
    }

    throw new Error("Failed to update Google event");
  }
}
