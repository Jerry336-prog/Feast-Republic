export const isDemo = import.meta.env.VITE_DATA_MODE !== "api";
export const apiBase = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(
  /\/$/,
  "",
);
let refreshRequest;
let csrfRequest;
export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}
function csrf() {
  return document.cookie
    .split("; ")
    .find((item) => item.startsWith("csrftoken="))
    ?.split("=")
    .slice(1)
    .join("=");
}
export async function request(
  path,
  { method = "GET", body, signal, retry = true } = {},
) {
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && !csrf()) {
    csrfRequest ??= request("auth/csrf/", { retry: false }).finally(() => {
      csrfRequest = null;
    });
    await csrfRequest;
  }
  const response = await fetch(`${apiBase}/${path.replace(/^\//, "")}`, {
    method,
    credentials: "include",
    signal,
    headers: {
      Accept: "application/json",
      ...(body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...(csrf() ? { "X-CSRFToken": decodeURIComponent(csrf()) } : {}),
    },
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });
  if (
    response.status === 401 &&
    retry &&
    (!path.startsWith("auth/") || path === "auth/me/")
  ) {
    refreshRequest ??= request("auth/refresh/", {
      method: "POST",
      retry: false,
    }).finally(() => {
      refreshRequest = null;
    });
    await refreshRequest;
    return request(path, { method, body, signal, retry: false });
  }
  let data = null;
  if (response.status !== 204) {
    const contentType = response.headers.get("Content-Type") || "";
    if (contentType.includes("text/html")) {
      throw new ApiError(
        response.ok
          ? "The website could not reach the restaurant service. Please try again shortly."
          : "The restaurant service is temporarily unavailable. Please try again shortly.",
        response.ok ? 502 : response.status,
      );
    }
    try {
      data = await response.json();
    } catch {
      throw new ApiError(
        "The restaurant service returned an invalid response. Please try again shortly.",
        502,
      );
    }
    if (data === null) {
      throw new ApiError(
        "The restaurant service returned an empty response. Please try again shortly.",
        502,
      );
    }
  }
  if (!response.ok)
    throw new ApiError(
      data?.detail ||
        data?.message ||
        "We could not complete that request. Please try again.",
      response.status,
      data,
    );
  return data;
}
export function errorMessage(error) {
  return error?.message || "Something went wrong. Please try again.";
}

export async function requestList(initial, options = {}) {
  let path = initial;
  const result = [];
  const base = new URL(apiBase + "/", window.location.origin);
  for (let page = 0; path && page < 100; page++) {
    const data = await request(path, options);
    if (Array.isArray(data)) return data;
    if (!Array.isArray(data?.results))
      throw new ApiError(
        "The restaurant service returned an invalid collection.",
        502,
      );
    result.push(...data.results);
    if (!data?.next) return result;
    const next = new URL(data.next, base);
    if (next.origin !== base.origin || !next.pathname.startsWith(base.pathname))
      throw new ApiError("Unexpected pagination destination.", 502);
    path = next.pathname.slice(base.pathname.length) + next.search;
  }
  throw new ApiError(
    "This collection is too large. Please narrow your search.",
    400,
  );
}
