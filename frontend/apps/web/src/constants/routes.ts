export const PUBLIC_ROUTES = {
  HOME: "/",
  CATEGORY: (slug: string) => `/category/${slug}`,
  ARTICLE: (slug: string) => `/article/${slug}`,
  SEARCH: "/search",
} as const;

export const ADMIN_ROUTES = {
  LOGIN: "/admin/login",
  FORGOT_PASSWORD: "/admin/forgot-password",
  RESET_PASSWORD: "/admin/reset-password",
  DASHBOARD: "/admin",
  ARTICLES: "/admin/articles",
  ARTICLE_NEW: "/admin/articles/new",
  ARTICLE_EDIT: (id: string) => `/admin/articles/${id}`,
  MEDIA: "/admin/media",
  TICKER: "/admin/ticker",
  COMMENTS: "/admin/comments",
  ADS: "/admin/ads",
  USERS: "/admin/users",
  ACTIVITY: "/admin/activity",
  PROFILE: "/admin/profile",
} as const;

export const API_ROUTES = {
  MEDIA_UPLOAD: "/api/media/upload",
  TICKER: "/api/ticker",
  WEATHER: "/api/weather",
} as const;
