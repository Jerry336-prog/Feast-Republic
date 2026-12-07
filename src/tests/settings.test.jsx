import { afterEach, expect, it, vi } from "vitest";
import { renderHook, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSettings } from "../services/data";
import { request, requestList } from "../services/api";
vi.mock("../services/api", () => ({
  isDemo: false,
  request: vi.fn(),
  requestList: vi.fn(),
}));
afterEach(cleanup);
it("loads restaurant settings as a singleton object, not a collection", async () => {
  const settings = { name: "Feast Republic", orderingEnabled: true };
  request.mockResolvedValue(settings);
  requestList.mockRejectedValue(new Error("invalid collection"));
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const { result } = renderHook(() => useSettings(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await waitFor(() => expect(result.current.data).toEqual(settings));
  expect(request).toHaveBeenCalledWith("restaurant/", expect.any(Object));
  expect(requestList).not.toHaveBeenCalled();
});
