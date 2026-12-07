import { describe, expect, it } from "vitest";
import { applyHttpSecurityHeaders } from "../lib/http-security-headers";

describe("applyHttpSecurityHeaders", () => {
  it("adds conservative headers and preserves the response body", async () => {
    const response = new Response("ok", { status: 200 });
    const result = applyHttpSecurityHeaders(response, new Request("http://localhost/"));

    expect(result.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(result.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(result.headers.get("Strict-Transport-Security")).toBeNull();
    expect(await result.text()).toBe("ok");
  });

  it("adds HSTS only for HTTPS requests", () => {
    const result = applyHttpSecurityHeaders(
      new Response("ok"),
      new Request("https://repairnow.example/"),
    );

    expect(result.headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
  });

  it("prevents caching server errors", () => {
    const result = applyHttpSecurityHeaders(
      new Response("temporary failure", { status: 503 }),
      new Request("https://repairnow.example/"),
    );

    expect(result.headers.get("Cache-Control")).toBe("no-store");
  });

  it("forces all server errors to be non-cacheable", () => {
    const response = new Response("temporary failure", {
      status: 503,
      headers: { "Cache-Control": "public, max-age=3600" },
    });
    const result = applyHttpSecurityHeaders(response, new Request("https://repairnow.example/"));

    expect(result.headers.get("Cache-Control")).toBe("no-store");
    expect(result.headers.get("Pragma")).toBe("no-cache");
    expect(result.headers.get("Expires")).toBe("0");
    expect(result.headers.get("Surrogate-Control")).toBe("no-store");
  });

  it("does not add legacy no-cache headers to successful or client-error responses", () => {
    for (const status of [200, 404]) {
      const result = applyHttpSecurityHeaders(
        new Response("response", { status }),
        new Request("https://repairnow.example/"),
      );
      expect(result.headers.get("Pragma")).toBeNull();
      expect(result.headers.get("Expires")).toBeNull();
      expect(result.headers.get("Surrogate-Control")).toBeNull();
    }
  });

  it("marks every server-error status as non-cacheable for surrogate caches", () => {
    for (const status of [500, 502, 503, 504, 599]) {
      const result = applyHttpSecurityHeaders(
        new Response("failure", { status }),
        new Request("https://repairnow.example/"),
      );
      expect(result.headers.get("Surrogate-Control")).toBe("no-store");
    }
  });

  it("preserves the status text and response headers", async () => {
    const response = new Response("maintenance", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "X-Request-Id": "req-test-123" },
    });
    const result = applyHttpSecurityHeaders(response, new Request("https://repairnow.example/"));

    expect(result.status).toBe(503);
    expect(result.statusText).toBe("Service Unavailable");
    expect(result.headers.get("X-Request-Id")).toBe("req-test-123");
    expect(await result.text()).toBe("maintenance");
  });

  it("does not overwrite headers already set by the application", () => {
    const response = new Response("ok", {
      headers: { "Referrer-Policy": "no-referrer" },
    });
    const result = applyHttpSecurityHeaders(response, new Request("https://repairnow.example/"));

    expect(result.headers.get("Referrer-Policy")).toBe("no-referrer");
  });
});
