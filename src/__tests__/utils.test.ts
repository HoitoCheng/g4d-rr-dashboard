import { describe, it, expect, vi, beforeEach } from "vitest";
import { httpClient } from "@/utils/httpClient";
import { ApiCache, apiCache } from "@/utils/cache";

describe("httpClient", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed JSON on success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ result: "ok" }),
    } as Response);

    const data = await httpClient<{ result: string }>("https://example.com/api");
    expect(data).toEqual({ result: "ok" });
  });

  it("throws on non-ok response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
    } as Response);

    await expect(httpClient("https://example.com/missing")).rejects.toThrow("HTTP 404");
  });

  it("deduplicates concurrent identical requests", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ data: 1 }),
    } as Response);

    const [r1, r2] = await Promise.all([
      httpClient("https://example.com/same"),
      httpClient("https://example.com/same"),
    ]);

    expect(r1).toEqual(r2);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("aborts request on timeout", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
      (_url, opts) => new Promise((_, reject) => {
        (opts?.signal as AbortSignal)?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      })
    );

    await expect(httpClient("https://example.com/slow", { timeout: 10 }))
      .rejects.toThrow();
  });
});

describe("ApiCache", () => {
  it("stores and retrieves values", () => {
    const cache = new ApiCache();
    cache.set("key1", { foo: "bar" }, 10000);
    expect(cache.get("key1")).toEqual({ foo: "bar" });
  });

  it("returns null for expired entries", () => {
    const cache = new ApiCache();
    cache.set("key2", "value", 1);
    // Wait just enough for TTL to expire
    vi.useFakeTimers();
    vi.advanceTimersByTime(2);
    expect(cache.get("key2")).toBeNull();
    vi.useRealTimers();
  });

  it("returns null for missing keys", () => {
    const cache = new ApiCache();
    expect(cache.get("nonexistent")).toBeNull();
  });

  it("invalidates specific keys", () => {
    const cache = new ApiCache();
    cache.set("key3", "data", 60000);
    cache.invalidate("key3");
    expect(cache.get("key3")).toBeNull();
  });

  it("clears all entries", () => {
    const cache = new ApiCache();
    cache.set("a", 1, 60000);
    cache.set("b", 2, 60000);
    cache.clear();
    expect(cache.get("a")).toBeNull();
    expect(cache.get("b")).toBeNull();
  });

  it("singleton apiCache is available", () => {
    expect(apiCache).toBeInstanceOf(ApiCache);
  });
});
