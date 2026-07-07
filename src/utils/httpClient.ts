/**
 * Centralized HTTP client with timeout, error handling, and request deduplication.
 * Replaces inline fetch() calls across services.
 */

interface RequestOptions extends RequestInit {
  timeout?: number;
}

const pendingRequests = new Map<string, Promise<unknown>>();

export async function httpClient<T>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const { timeout = 5000, ...fetchOptions } = options;

  // Request deduplication — only de-duplicate GET requests to avoid
  // incorrectly collapsing POST/PUT/PATCH with different bodies.
  const method = fetchOptions.method ?? "GET";
  const dedupeKey = `${method}:${url}`;
  if (method === "GET" && pendingRequests.has(dedupeKey)) {
    return pendingRequests.get(dedupeKey) as Promise<T>;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const promise = (async () => {
    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return (await response.json()) as T;
    } finally {
      clearTimeout(timer);
      pendingRequests.delete(dedupeKey);
    }
  })();

  pendingRequests.set(dedupeKey, promise);
  return promise as Promise<T>;
}
