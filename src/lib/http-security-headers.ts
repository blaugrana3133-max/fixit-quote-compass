/**
 * Adds conservative browser security headers without changing application routes.
 * HSTS is only emitted when the incoming request already uses HTTPS.
 */
export function applyHttpSecurityHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);

  if (!headers.has("X-Content-Type-Options")) {
    headers.set("X-Content-Type-Options", "nosniff");
  }
  if (!headers.has("Referrer-Policy")) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  if (new URL(request.url).protocol === "https:" && !headers.has("Strict-Transport-Security")) {
    headers.set("Strict-Transport-Security", "max-age=31536000");
  }
  // A server failure must never be cached, even if an upstream handler set
  // a broader cache policy before the failure was produced.
  if (response.status >= 500) {
    headers.set("Cache-Control", "no-store");
    headers.set("Pragma", "no-cache");
    headers.set("Expires", "0");
    // Also communicate the no-store policy to shared reverse-proxy caches.
    headers.set("Surrogate-Control", "no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
