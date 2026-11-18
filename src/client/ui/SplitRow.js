/**
 * Issues and latest releases side by side with a draggable divider. Below
 * SPLIT_STACK_BELOW the row stacks and the divider disappears.
 */
import { h, useEffect, useLayoutEffect, useRef, useState } from "../react.js";
import {
  clampRatio,
  SPLIT_DEFAULT,
  SPLIT_HANDLE,
  SPLIT_STACK_BELOW,
  SPLIT_STEP,
} from "../domain/split.js";

export function SplitRow({ left, right, t }) {
  const container = useRef(null);
  const [width, setWidth] = useState(0);
  const [ratio, setRatio] = useState(SPLIT_DEFAULT);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const startRatio = useRef(SPLIT_DEFAULT);
  const origin = useRef(0);
  const latest = useRef(0);
  const frame = useRef(null);

  useLayoutEffect(() => {
    const element = container.current;
    if (element === null) return;
    const measure = () => setWidth(element.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const body = document.body;
    const cursor = body.style.cursor;
    const selection = body.style.userSelect;
    body.style.cursor = "col-resize";
    body.style.userSelect = "none";
    return () => {
      body.style.cursor = cursor;
      body.style.userSelect = selection;
    };
  }, [dragging]);

  const stacked = width > 0 && width < SPLIT_STACK_BELOW;
  const effective = clampRatio(ratio, width);
  const minPercent = Math.round(clampRatio(0, width) * 100);
  const maxPercent = Math.round(clampRatio(1, width) * 100);
  const percent = Math.round(effective * 100);

  useEffect(() => {
    if (!dragging) return;
    const move = (event) => {
      latest.current = event.clientX;
      frame.current ??= requestAnimationFrame(() => {
        frame.current = null;
        if (width <= 0) return;
        setRatio(clampRatio(startRatio.current + (latest.current - origin.current) / width, width));
      });
    };
    const stop = () => {
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
      if (width > 0) {
        setRatio(clampRatio(startRatio.current + (latest.current - origin.current) / width, width));
      }
      setDragging(false);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, [dragging, width]);

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Window listeners carry the drag when pointer capture is unavailable.
    }
    startRatio.current = effective;
    origin.current = event.clientX;
    latest.current = event.clientX;
    setDragging(true);
  };

  const onKeyDown = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    if (event.key === "Home") {
      setRatio(clampRatio(0, width));
      return;
    }
    if (event.key === "End") {
      setRatio(clampRatio(1, width));
      return;
    }
    const step = event.shiftKey ? 0.08 : SPLIT_STEP;
    setRatio(clampRatio(effective + (event.key === "ArrowRight" ? step : -step), width));
  };

  return h(
    "div",
    {
      ref: container,
      style: stacked
        ? { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 14, alignItems: "start" }
        : {
            display: "grid",
            gridTemplateColumns: `minmax(0, ${effective}fr) ${SPLIT_HANDLE}px minmax(0, ${1 - effective}fr)`,
            alignItems: "start",
          },
    },
    left,
    stacked
      ? null
      : h(
          "div",
          {
            role: "separator",
            "aria-orientation": "vertical",
            "aria-label": t("split.resize"),
            "aria-valuemin": minPercent,
            "aria-valuemax": maxPercent,
            "aria-valuenow": percent,
            title: t("split.hint"),
            tabIndex: 0,
            onPointerDown,
            onKeyDown,
            onDoubleClick: () => setRatio(clampRatio(SPLIT_DEFAULT, width)),
            onMouseEnter: () => setHovered(true),
            onMouseLeave: () => setHovered(false),
            onFocus: () => setFocused(true),
            onBlur: () => setFocused(false),
            style: {
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "stretch",
              alignSelf: "stretch",
              cursor: "col-resize",
              touchAction: "none",
              minHeight: 0,
              outline: focused ? "2px solid color-mix(in srgb, currentColor 45%, transparent)" : "none",
              outlineOffset: 2,
            },
          },
          h("div", {
            "aria-hidden": "true",
            style: {
              width: 2,
              borderRadius: 1,
              background: "currentColor",
              opacity: dragging || hovered || focused ? 0.45 : 0.12,
              transition: "opacity 120ms ease",
            },
          })
        ),
    right
  );
}
