const API_BASE = "/api/django";

type ApiResult<T = unknown> = {
  success?: boolean;
  error?: string;
  message?: string;
  data?: T;
  [key: string]: unknown;
};

function describeNonJsonResponse(status: number, body: string): string {
  const normalized = body.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  if (status === 502 || status === 503 || status === 504) {
    return `The API proxy returned HTTP ${status}. Make sure Django is running at http://127.0.0.1:8000.`;
  }

  if (normalized.toLowerCase().includes("next.js")) {
    return `The API proxy returned a Next.js error page (HTTP ${status}). Check the Django server and the rewrite in next.config.ts.`;
  }

  return `The API returned a non-JSON response (HTTP ${status}). Check the backend route and server console.`;
}

async function parseJsonResponse<T>(response: Response): Promise<ApiResult<T>> {
  const body = await response.text();
  let result: unknown;

  try {
    result = JSON.parse(body);
  } catch {
    throw new Error(describeNonJsonResponse(response.status, body));
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("The API returned an unexpected response format.");
  }

  const payload = result as ApiResult<T>;

  if (!response.ok || payload.success === false) {
    throw new Error(
      payload.error ||
        payload.message ||
        `The API request failed (HTTP ${response.status}).`,
    );
  }

  return payload;
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, {
      ...init,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Cannot connect to the CryptoNova API. Check that the frontend and Django servers are running.",
    );
  }
}

async function getCsrfToken(): Promise<string> {
  const response = await request(`${API_BASE}/accounts/csrf/`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });
  const result = await parseJsonResponse<{ csrfToken?: string }>(response);
  const token = result.csrfToken;

  if (typeof token !== "string" || !token) {
    throw new Error("The backend did not provide a CSRF token. Restart Django and try again.");
  }

  return token;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});

  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    const csrfToken = await getCsrfToken();
    headers.set("X-CSRFToken", csrfToken);
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const response = await request(`${API_BASE}${normalizedPath}`, {
    ...options,
    method,
    headers,
  });

  return parseJsonResponse<T>(response);
}
