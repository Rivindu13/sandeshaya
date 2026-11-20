export const PUBLIC_ROUTES = {
  HOME: "/",
  CATEGORY: (slug: string) => `/category/${slug}`,
  ARTICLE: (slug: string) => `/article/${slug}`,
  SEARCH: "/search",
} as const;

export const ADMIN_ROUTES = {
  LOGIN: "/admin/login",
  DASHBOARD: "/admin",
  ARTICLES: "/admin/articles",
  ARTICLE_NEW: "/admin/articles/new",
  ARTICLE_EDIT: (id: string) => `/admin/articles/${id}`,
  MEDIA: "/admin/media",
  TICKER: "/admin/ticker",
  ADS: "/admin/ads",
  USERS: "/admin/users",
  PROFILE: "/admin/profile",
} as const;

export const API_ROUTES = {
  AUTH: "/api/auth",
  ARTICLE_LIKE: (slug: string) => `/api/articles/${slug}/like`,
  ARTICLE_COMMENTS: (slug: string) => `/api/articles/${slug}/comments`,
  MEDIA_UPLOAD_URL: "/api/media/upload-url",
  TICKER: "/api/ticker",
  WEATHER: "/api/weather",
} as const;
