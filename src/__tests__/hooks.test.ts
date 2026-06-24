import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useDebounceEffect } from "@/hooks/useDebounceEffect";
import { useRafInterval } from "@/hooks/useRafInterval";

describe("useDebounceEffect", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("delays effect execution by specified ms", () => {
    const effect = vi.fn();
    renderHook(() => useDebounceEffect(effect, [1], 200));

    expect(effect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(199);
    expect(effect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(effect).toHaveBeenCalledTimes(1);
  });

  it("resets timer when deps change", () => {
    const effect = vi.fn();
    const { rerender } = renderHook(
      ({ deps }) => useDebounceEffect(effect, deps, 200),
      { initialProps: { deps: [1] } }
    );

    vi.advanceTimersByTime(150);
    rerender({ deps: [2] });
    vi.advanceTimersByTime(150);
    expect(effect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(50);
    expect(effect).toHaveBeenCalledTimes(1);
  });

  it("calls cleanup on unmount", () => {
    const cleanup = vi.fn();
    const effect = vi.fn(() => cleanup);
    const { unmount } = renderHook(() => useDebounceEffect(effect, [1], 50));

    vi.advanceTimersByTime(50);
    expect(effect).toHaveBeenCalled();
    unmount();
    expect(cleanup).toHaveBeenCalled();
  });
});

describe("useRafInterval", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls callback at approximately the specified interval", () => {
    const callback = vi.fn();
    let frameId = 0;
    const frames: ((time: number) => void)[] = [];

    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return ++frameId;
    });
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    renderHook(() => useRafInterval(callback, 100));

    // Simulate frames at 50ms intervals
    expect(callback).not.toHaveBeenCalled();
    frames[0]?.(100);
    expect(callback).toHaveBeenCalledTimes(1);
    frames[1]?.(200);
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("fires immediately when immediate=true", () => {
    const callback = vi.fn();
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(() => 1);
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    renderHook(() => useRafInterval(callback, 100, true));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("does not call callback when delay <= 0", () => {
    const callback = vi.fn();
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(() => 1);
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    renderHook(() => useRafInterval(callback, 0));
    expect(callback).not.toHaveBeenCalled();
  });

  it("cancels on unmount", () => {
    const cancelSpy = vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(() => 42);

    const { unmount } = renderHook(() => useRafInterval(() => {}, 100));
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
  });
});
