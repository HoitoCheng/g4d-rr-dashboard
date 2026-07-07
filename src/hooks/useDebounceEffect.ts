import { useEffect, useRef } from "react";

export function useDebounceEffect(
  effect: () => void | (() => void),
  deps: unknown[],
  delay: number
) {
  const cleanupRef = useRef<void | (() => void)>(null);
  const effectRef = useRef(effect);
  effectRef.current = effect;

  useEffect(() => {
    const handler = setTimeout(() => {
      // 执行上一次 effect 的 cleanup 后再触发新的 effect
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      cleanupRef.current = effectRef.current();
    }, delay);

    return () => {
      clearTimeout(handler);
      // 组件卸载时也要执行 cleanup（如果 debounce 未触发，清理上次 effect 的副作用）
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay]);
}
