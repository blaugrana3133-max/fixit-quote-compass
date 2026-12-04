import type { QueryClient } from "@tanstack/react-query";

/**
 * Keep account-scoped query data isolated when the authenticated identity changes.
 * A fresh sign-in can replace an existing session without an observable sign-out
 * first, so it must clear the previous account's cache just like SIGNED_OUT.
 */
export function handleAuthCacheEvent(
  event: string,
  queryClient: Pick<QueryClient, "clear" | "invalidateQueries">,
): boolean {
  if (event === "SIGNED_OUT" || event === "SIGNED_IN") {
    queryClient.clear();
    return true;
  }

  if (event === "USER_UPDATED") {
    void queryClient.invalidateQueries();
    return true;
  }

  return false;
}
