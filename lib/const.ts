export const ROUTES = {
  PUBLIC: {
    HOME: "/",
    SIGN_IN: "/sign-in",
    SIGN_UP: "/sign-up",
  },
  PROTECTED: {
    DASHBOARD: "/",
    CALENDAR: "/calendar",
  },
} as const;
