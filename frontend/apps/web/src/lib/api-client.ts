/**
 * Server-side client for the Sandeshaya FastAPI backend.
 *
 * Only call this from Server Components, Route Handlers and Server Actions:
 * the backend address and staff session tokens stay on the server and are
 * never sent to browsers.
 */

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";
const REQUEST_TIMEOUT_MS = 5000;

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when the backend could not be reached. */
    readonly status: number,
    /** The backend's own explanation (FastAPI "detail"), safe to show staff. */
    readonly detail?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiRequestInit extends Omit<RequestInit, "body"> {
  /** Staff session token, sent as "Authorization: Bearer ...". */
  token?: string;
  /** JSON body (serialized for you). */
  json?: unknown;
  /** Multipart body, e.g. an uploaded file. */
  form?: FormData;
  /** Defaults to 5s; uploads need longer. */
  timeoutMs?: number;
}

function apiBaseUrl(): string {
  return (process.env.API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

/** Tell Next.js the result changes per request, so it isn't prerendered stale. */
async function markDynamic(): Promise<void> {
  try {
    const { connection } = await import("next/server");
    await connection();
  } catch {
    // Outside a request (e.g. tests): nothing to opt out of.
  }
}

/** FastAPI errors look like {"detail": "..."} or {"detail": [{msg: "..."}]}. */
async function readDetail(response: Response): Promise<string | undefined> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
    if (Array.isArray(body?.detail) && typeof body.detail[0]?.msg === "string") {
      return body.detail[0].msg.replace(/^Value error, /, "");
    }
  } catch {
    // Not JSON.
  }
  return undefined;
}

/**
 * Call the backend and return its JSON body (undefined for 204 No Content).
 * Throws ApiError for non-2xx responses, timeouts and connection failures.
 */
export async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  await markDynamic();

  const { token, json, form, timeoutMs, headers, ...rest } = init;
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}${path}`, {
      ...rest,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        // For FormData, fetch sets the multipart Content-Type (with boundary) itself.
        ...(json !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : form,
      signal: rest.signal ?? AbortSignal.timeout(timeoutMs ?? REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ApiError(`Backend unreachable (${path}): ${reason}`, 0);
  }

  if (!response.ok) {
    const detail = await readDetail(response);
    throw new ApiError(
      `Backend returned ${response.status} for ${path}${detail ? `: ${detail}` : ""}`,
      response.status,
      detail
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/**
 * A message that is safe and useful to show staff in the CMS: the backend's
 * explanation for 4xx errors, a generic message for outages and 5xx errors.
 */
export function userMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status >= 400 && error.status < 500 && error.detail) return error.detail;
    if (error.status === 0) return "The CMS service is not reachable. Please try again shortly.";
    return "Something went wrong on the server. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

/** Build a query string, skipping empty values: { limit: 5 } -> "?limit=5". */
export function toQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}
