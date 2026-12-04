import { describe, expect, it } from "vitest";
import { createAppQueryClient } from "@/router";
import { workspaceQuery } from "@/components/site/ProfessionalWorkspace";

describe("application query cache", () => {
  it("uses bounded freshness and a finite cache lifetime", () => {
    const client = createAppQueryClient();
    const defaults = client.getDefaultOptions();

    expect(defaults.queries?.staleTime).toBe(30_000);
    expect(defaults.queries?.gcTime).toBe(5 * 60_000);
    expect(defaults.queries?.retry).toBe(1);
    expect(defaults.mutations?.retry).toBe(0);
    client.clear();
  });


  it("refreshes client and repairer workspace data without polling in the background", () => {
    expect(workspaceQuery.refetchInterval).toBe(45_000);
    expect(workspaceQuery.refetchOnWindowFocus).toBe(true);
    expect(workspaceQuery.refetchOnReconnect).toBe(true);
  });

  it("creates an isolated cache for each router instance", () => {
    const first = createAppQueryClient();
    const second = createAppQueryClient();

    expect(first).not.toBe(second);
    expect(first.getQueryCache()).not.toBe(second.getQueryCache());

    first.clear();
    second.clear();
  });
});
