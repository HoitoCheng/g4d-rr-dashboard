import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");

    const hide = () => {
      cursor.dataset.visible = "false";
      cursor.dataset.pressed = "false";
      document.documentElement.classList.remove("custom-cursor-active");
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      cursor.style.setProperty("--cursor-x", `${event.clientX}px`);
      cursor.style.setProperty("--cursor-y", `${event.clientY}px`);
      cursor.dataset.visible = "true";
      const target = event.target instanceof Element ? event.target : null;
      const native = Boolean(target?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])"));
      cursor.dataset.native = String(native);
      cursor.dataset.interactive = String(Boolean(target?.closest("button, a, [role='button'], .leaflet-interactive")));
      document.documentElement.classList.toggle("custom-cursor-active", !native);
    };
    const press = () => { cursor.dataset.pressed = "true"; };
    const release = () => { cursor.dataset.pressed = "false"; };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    document.addEventListener("pointerout", leave);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", hide);
    };
  }, []);

  return createPortal(
    <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
      <span className="custom-cursor-dot" />
      <span className="custom-cursor-ring" />
    </div>,
    document.body,
  );
}
