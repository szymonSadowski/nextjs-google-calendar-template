import z from "zod";

// Zod schema for Google Calendar event
export const GoogleCalendarEventSchema = z.object({
  summary: z.string().min(1, "Event title is required"),
  description: z.string().optional(),
  location: z.string().optional(),
  start: z.object({
    date: z.string().optional(),
    dateTime: z.string().optional(),
    timeZone: z.string().optional(),
  }),
  end: z.object({
    date: z.string().optional(),
    dateTime: z.string().optional(),
    timeZone: z.string().optional(),
  }),
  recurrence: z.array(z.string()).optional(),
  reminders: z
    .object({
      useDefault: z.boolean(),
      overrides: z.array(
        z.object({
          method: z.string(),
          minutes: z.number().min(0),
        })
      ),
    })
    .optional(),
  extendedProperties: z
    .object({
      private: z.record(z.string(), z.string()).optional(),
      shared: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
});

export type GoogleCalendarEvent = z.infer<typeof GoogleCalendarEventSchema>;

// Input schema for creating calendar events
export const CreateEventInputSchema = z.object({
  clerkUserId: z.string().min(1, "User ID is required"),
  calendarId: z.string().min(1, "Calendar ID is required"),
  title: z.string().min(1, "Event title is required"),
  description: z.string().default(""),
  location: z.string().default(""),
  date: z.date(),
  endDate: z.date().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isAllDay: z.boolean().default(false),
  repeat: z
    .enum(["none", "daily", "weekly", "weekday", "biweekly", "monthly"])
    .default("none"),
  reminder: z.enum(["at_start", "30min", "1hour", "none"]).default("none"),
  tag: z.string().default(""),
});

export type CreateEventInput = z.infer<typeof CreateEventInputSchema>;

// Calendar response schema
export const CalendarResponseSchema = z.object({
  id: z.string().nullable(),
  summary: z.string().nullable(),
  description: z.string().nullable(),
  timeZone: z.string().nullable(),
  primary: z.boolean(),
});

export type CalendarResponse = z.infer<typeof CalendarResponseSchema>;

// Event response schema
export const CalendarEventResponseSchema = z.object({
  id: z.string(),
  summary: z.string().nullable(),
  description: z.string().nullable(),
  location: z.string().nullable(),
  start: z.object({
    dateTime: z.string().nullable(),
    date: z.string().nullable(),
    timeZone: z.string().nullable(),
  }),
  end: z.object({
    dateTime: z.string().nullable(),
    date: z.string().nullable(),
    timeZone: z.string().nullable(),
  }),
  created: z.string(),
  updated: z.string(),
  status: z.string(),
  htmlLink: z.string(),
  recurrence: z.array(z.string()).nullable(),
  extendedProperties: z
    .object({
      private: z.record(z.string(), z.string()).optional(),
      shared: z.record(z.string(), z.string()).optional(),
    })
    .nullable(),
  tags: z.array(z.string()),
});

export type CalendarEventResponse = z.infer<typeof CalendarEventResponseSchema>;
