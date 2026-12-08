import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { request, requestList, ApiError } from "../services/api";
beforeEach(() => {
  document.cookie = "csrftoken=test-csrf; path=/";
});
afterEach(() => vi.unstubAllGlobals());
describe("Django request boundary", () => {
  it("sends credentialed JSON requests and surfaces structured failures", async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: "Invalid selection." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetch);
    await expect(
      request("orders/", { method: "POST", body: { items: [] } }),
    ).rejects.toMatchObject({ message: "Invalid selection.", status: 400 });
    expect(fetch.mock.calls[0][1]).toMatchObject({
      method: "POST",
      credentials: "include",
      body: '{"items":[]}',
    });
  });
  it("refreshes an expired session once then retries the original read", async () => {
    const json = (data) =>
      new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("{}", { status: 401 }))
      .mockResolvedValueOnce(json({ ok: true }))
      .mockResolvedValueOnce(json({ results: [] }));
    vi.stubGlobal("fetch", fetch);
    expect(await request("orders/")).toEqual({ results: [] });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls[1][0]).toMatch(/auth\/refresh\/$/);
  });
  it("does not retry an invalid login through the refresh endpoint", async () => {
    const fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: "Invalid credentials." }), {
        status: 401,
      }),
    );
    vi.stubGlobal("fetch", fetch);
    await expect(
      request("auth/login/", { method: "POST", body: {} }),
    ).rejects.toBeInstanceOf(ApiError);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("handles a successful empty response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    );
    expect(
      await request("addresses/example/", { method: "DELETE" }),
    ).toBeNull();
  });
});

it("initializes CSRF before a guest write", async () => {
  document.cookie = "csrftoken=; max-age=0; path=/";
  const fetch = vi.fn().mockImplementation(async (url) => {
    if (url.endsWith("auth/csrf/")) {
      document.cookie = "csrftoken=fresh-token; path=/";
      return new Response(JSON.stringify({ csrfToken: "fresh-token" }), {
        status: 200,
      });
    }
    return new Response(JSON.stringify({ id: "order" }), { status: 201 });
  });
  vi.stubGlobal("fetch", fetch);
  await request("orders/", { method: "POST", body: { items: [] } });
  expect(fetch.mock.calls[0][0]).toMatch(/auth\/csrf\/$/);
  expect(fetch.mock.calls[1][1].headers["X-CSRFToken"]).toBe("fresh-token");
});
it("reads all collection pages without following a foreign destination", async () => {
  const json = (data) => new Response(JSON.stringify(data), { status: 200 });
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      json({ results: [{ id: 1 }], next: "/api/v1/menu/?page=2" }),
    )
    .mockResolvedValueOnce(json({ results: [{ id: 2 }], next: null }));
  vi.stubGlobal("fetch", fetch);
  expect(await requestList("menu/")).toEqual([{ id: 1 }, { id: 2 }]);
  fetch.mockResolvedValueOnce(
    json({ results: [], next: "https://unrelated.example/collect" }),
  );
  await expect(requestList("menu/")).rejects.toMatchObject({ status: 502 });
  expect(fetch).toHaveBeenCalledTimes(3);
});

it("rejects a successful SPA HTML response instead of treating it as API success", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response("<!doctype html><html></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      ),
  );
  await expect(request("auth/me/")).rejects.toMatchObject({
    status: 502,
    message: expect.stringContaining("restaurant service"),
  });
});
it("reports malformed and empty API responses", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response("broken JSON", { status: 200 }))
    .mockResolvedValueOnce(new Response("null", { status: 200 }));
  vi.stubGlobal("fetch", fetch);
  await expect(request("auth/me/")).rejects.toMatchObject({ status: 502 });
  await expect(request("auth/me/")).rejects.toMatchObject({ status: 502 });
});
it("rejects invalid collection shapes instead of silently showing an empty menu", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ detail: "wrong endpoint" }), {
          status: 200,
        }),
      ),
  );
  await expect(requestList("menu/")).rejects.toMatchObject({ status: 502 });
});
