/**
 * Centralized frontend API client for Learn Rubi.
 *
 * Handles:
 * - Same-origin HttpOnly cookie credentials (`credentials: "include"`)
 * - Fresh responses (`cache: "no-store"`)
 * - Request timeouts and caller AbortSignal forwarding
 * - Consistent parsing for both standard `{ success, data, meta, error }`
 *   envelopes and flat `/api/auth/*` responses
 * - Typed `ApiClientError` normalization + automatic 401 session expiration hook
 */

export interface ApiErrorDetails {
  [field: string]: string[] | undefined;
}

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  message?: string;
  [key: string]: unknown;
}

export interface ApiEnvelopeResult<T, M extends ApiMeta = ApiMeta> {
  data: T;
  meta?: M;
  message?: string;
  status: number;
}

export interface ApiRequestOptions extends Omit<RequestInit, "body" | "method"> {
  body?: unknown;
  timeoutMs?: number;
  skipUnauthorizedHandler?: boolean;
  onUnauthorized?: () => void | Promise<void>;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;

  constructor(options: {
    message: string;
    status: number;
    code?: string;
    details?: Record<string, string[]>;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(options.message);
    this.name = "ApiClientError";
    this.status = options.status;
    this.code = options.code ?? defaultCodeForStatus(options.status);
    this.details = options.details;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isTimeout = Boolean(options.isTimeout);
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }
}

function defaultCodeForStatus(status: number): string {
  switch (status) {
    case 400:
      return "BAD_REQUEST";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    case 422:
      return "VALIDATION_ERROR";
    case 429:
      return "RATE_LIMITED";
    case 408:
      return "REQUEST_TIMEOUT";
    default:
      return status >= 500 ? "SERVER_ERROR" : "REQUEST_ERROR";
  }
}

type UnauthorizedListener = () => void | Promise<void>;

const unauthorizedListeners = new Set<UnauthorizedListener>();

/**
 * Subscribe to global 401 session-expiration notifications (used by AuthProvider).
 */
export function registerUnauthorizedHandler(
  listener: UnauthorizedListener
): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorizedHandlers(
  perRequestCallback?: UnauthorizedListener
): void {
  if (perRequestCallback) {
    void Promise.resolve(perRequestCallback()).catch(() => {});
  }
  for (const listener of unauthorizedListeners) {
    void Promise.resolve(listener()).catch(() => {});
  }
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeDetails(
  raw: unknown
): Record<string, string[]> | undefined {
  if (!isObjectRecord(raw)) return undefined;
  const out: Record<string, string[]> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (Array.isArray(val)) {
      const strs = val.filter((item): item is string => typeof item === "string");
      if (strs.length > 0) out[key] = strs;
    } else if (typeof val === "string") {
      out[key] = [val];
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

const DEFAULT_TIMEOUT_MS = 15_000;

async function executeRequest<T, M extends ApiMeta = ApiMeta>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  options: ApiRequestOptions = {}
): Promise<ApiEnvelopeResult<T, M>> {
  const {
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    skipUnauthorizedHandler = false,
    onUnauthorized,
    headers: customHeaders,
    signal: callerSignal,
    ...restInit
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => {
    controller.abort(callerSignal?.reason);
  };

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason);
    } else {
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });
    }
  }

  const timer =
    timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  const headers = new Headers(customHeaders);
  let serializedBody: BodyInit | undefined;

  if (body !== undefined) {
    if (
      typeof FormData !== "undefined" &&
      body instanceof FormData
    ) {
      serializedBody = body;
    } else if (typeof body === "string") {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      serializedBody = body;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      serializedBody = JSON.stringify(body);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...restInit,
      method,
      headers,
      body: serializedBody,
      credentials: "include",
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiClientError({
        message: "The request timed out. Please check your connection and try again.",
        status: 408,
        code: "REQUEST_TIMEOUT",
        isTimeout: true,
        isNetworkError: true,
      });
    }
    if (callerSignal?.aborted) {
      throw err;
    }
    throw new ApiClientError({
      message: "Network error while contacting the server. Please try again.",
      status: 0,
      code: "NETWORK_ERROR",
      isNetworkError: true,
    });
  } finally {
    if (timer) clearTimeout(timer);
    if (callerSignal) {
      callerSignal.removeEventListener("abort", onCallerAbort);
    }
  }

  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText.trim().length > 0) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      if (!response.ok) {
        if (response.status === 401 && !skipUnauthorizedHandler) {
          notifyUnauthorizedHandlers(onUnauthorized);
        }
        throw new ApiClientError({
          message: response.statusText || "Server returned an invalid response.",
          status: response.status,
        });
      }
      throw new ApiClientError({
        message: "Received malformed JSON from server.",
        status: response.status,
        code: "INVALID_JSON",
      });
    }
  }

  const parsedRecord = isObjectRecord(parsed) ? parsed : null;
  const envelopeFailed = parsedRecord?.success === false;

  if (!response.ok || envelopeFailed) {
    if (response.status === 401 && !skipUnauthorizedHandler) {
      notifyUnauthorizedHandlers(onUnauthorized);
    }

    const errObj = isObjectRecord(parsedRecord?.error)
      ? parsedRecord.error
      : null;

    const message =
      (typeof errObj?.message === "string" && errObj.message) ||
      (typeof parsedRecord?.message === "string" && parsedRecord.message) ||
      response.statusText ||
      "Request failed.";

    const code =
      typeof errObj?.code === "string"
        ? errObj.code
        : defaultCodeForStatus(response.status);

    const details = normalizeDetails(errObj?.details);

    throw new ApiClientError({
      message,
      status: response.status || 400,
      code,
      details,
    });
  }
//checking the problem
  // Standard backend envelope: { success: true, data, meta?, message? }
  if (
    parsedRecord &&
    parsedRecord.success === true &&
    "data" in parsedRecord
  ) {
    const meta = isObjectRecord(parsedRecord.meta)
      ? (parsedRecord.meta as M)
      : undefined;
    const message =
      typeof parsedRecord.message === "string"
        ? parsedRecord.message
        : typeof meta?.message === "string"
        ? meta.message
        : undefined;
    return {
      data: parsedRecord.data as T,
      meta,
      message,
      status: response.status,
    };
  }

  // Flat response (used by /api/auth/* routes or 204 responses)
  return {
    data: (parsed ?? null) as T,
    message:
      typeof parsedRecord?.message === "string"
        ? parsedRecord.message
        : undefined,
    status: response.status,
  };
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (err instanceof ApiClientError) {
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

export const apiClient = {
  request: executeRequest,

  async get<T>(url: string, options?: ApiRequestOptions): Promise<T> {
    const res = await executeRequest<T>("GET", url, options);
    return res.data;
  },

  async getEnvelope<T, M extends ApiMeta = ApiMeta>(
    url: string,
    options?: ApiRequestOptions
  ): Promise<ApiEnvelopeResult<T, M>> {
    return executeRequest<T, M>("GET", url, options);
  },

  async post<T>(
    url: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    const res = await executeRequest<T>("POST", url, { ...options, body });
    return res.data;
  },

  async postEnvelope<T, M extends ApiMeta = ApiMeta>(
    url: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiEnvelopeResult<T, M>> {
    return executeRequest<T, M>("POST", url, { ...options, body });
  },

  async put<T>(
    url: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    const res = await executeRequest<T>("PUT", url, { ...options, body });
    return res.data;
  },

  async patch<T>(
    url: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    const res = await executeRequest<T>("PATCH", url, { ...options, body });
    return res.data;
  },

  async delete<T>(
    url: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<T> {
    const res = await executeRequest<T>("DELETE", url, { ...options, body });
    return res.data;
  },
};
