import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = "button, a, input, select, textarea, [role='button']";

export function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;

    document.body.classList.add("has-custom-cursor");

    const moveCursor = (event) => {
      cursor.style.setProperty("--cursor-x", `${event.clientX}px`);
      cursor.style.setProperty("--cursor-y", `${event.clientY}px`);
      cursor.classList.add("is-visible");
      cursor.classList.toggle("is-hovering", Boolean(event.target.closest(INTERACTIVE_SELECTOR)));
    };
    const hideCursor = (event) => {
      if (!event.relatedTarget) cursor.classList.remove("is-visible");
    };
    const showCursor = () => cursor.classList.add("is-visible");
    const pressCursor = () => cursor.classList.add("is-pressed");
    const releaseCursor = () => cursor.classList.remove("is-pressed");

    window.addEventListener("pointermove", moveCursor);
    window.addEventListener("pointerout", hideCursor);
    window.addEventListener("pointerover", showCursor);
    window.addEventListener("pointerdown", pressCursor);
    window.addEventListener("pointerup", releaseCursor);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", moveCursor);
      window.removeEventListener("pointerout", hideCursor);
      window.removeEventListener("pointerover", showCursor);
      window.removeEventListener("pointerdown", pressCursor);
      window.removeEventListener("pointerup", releaseCursor);
    };
  }, []);

  return <span ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
