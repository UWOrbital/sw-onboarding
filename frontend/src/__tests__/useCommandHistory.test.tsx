import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useCommandHistory } from "../hooks/useCommandHistory";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("waits for selection, unwraps snapshots, and isolates missing history by ID", async () => {
  const client = new QueryClient();
  const entries = [{ id: "snapshot", command_id: "first" }];
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ data: entries }))
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", request);

  const { result, rerender } = renderHook(
    (id: string) => useCommandHistory(id),
    {
      initialProps: "",
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  expect(request).not.toHaveBeenCalled();
  rerender("first");
  await waitFor(() => expect(result.current.data).toEqual(entries));
  expect(request.mock.calls[0][0]).toMatch(/\/api\/commands\/first\/history$/);
  rerender("second");
  await waitFor(() => expect(result.current.data).toEqual([]));
  expect(request.mock.calls[1][0]).toMatch(/\/api\/commands\/second\/history$/);
  expect(client.getQueryData(["command-history", "first"])).toEqual(entries);
});
