import { describe, expect, it, vi } from "vitest";

import { handleAuthCacheEvent } from "@/lib/auth-cache";

describe("auth-scoped query cache", () => {
  it("clears cached account data when a session signs out", () => {
    const queryClient = { clear: vi.fn(), invalidateQueries: vi.fn() };

    expect(handleAuthCacheEvent("SIGNED_OUT", queryClient)).toBe(true);
    expect(queryClient.clear).toHaveBeenCalledOnce();
    expect(queryClient.invalidateQueries).not.toHaveBeenCalled();
  });

  it("also clears the previous account cache when a new session signs in", () => {
    const queryClient = { clear: vi.fn(), invalidateQueries: vi.fn() };

    expect(handleAuthCacheEvent("SIGNED_IN", queryClient)).toBe(true);
    expect(queryClient.clear).toHaveBeenCalledOnce();
    expect(queryClient.invalidateQueries).not.toHaveBeenCalled();
  });

  it("refreshes cached data after the current user profile changes", () => {
    const queryClient = { clear: vi.fn(), invalidateQueries: vi.fn() };

    expect(handleAuthCacheEvent("USER_UPDATED", queryClient)).toBe(true);
    expect(queryClient.invalidateQueries).toHaveBeenCalledOnce();
    expect(queryClient.clear).not.toHaveBeenCalled();
  });

  it("ignores unrelated auth events", () => {
    const queryClient = { clear: vi.fn(), invalidateQueries: vi.fn() };

    expect(handleAuthCacheEvent("TOKEN_REFRESHED", queryClient)).toBe(false);
    expect(queryClient.clear).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).not.toHaveBeenCalled();
  });
});
