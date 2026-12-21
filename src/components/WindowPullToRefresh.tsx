import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface WindowPullToRefreshProps {
  onRefresh: () => Promise<boolean | void> | boolean | void;
  onRefreshRejected?: () => void;
  onError?: (error: unknown) => void;
  header?: React.ReactNode;
  children: React.ReactNode;
  accentColor?: string;
  listClassName?: string;
  shiftListOnPull?: boolean;
  enabled?: boolean;
  /** فاصله از بالای صفحه تا زیر کادر بالایی صفحه، برحسب پیکسل */
  indicatorTopOffset?: number;
  onRefreshDiagnostic?: (status: "cancelled_or_below_threshold" | "refresh_succeeded" | "refresh_failed_or_error", meta: Record<string, unknown>) => void;
}

type GestureDirection = "none" | "vertical" | "horizontal";

const INTERACTIVE_SELECTOR =
  '[data-no-pull-refresh], button, input, textarea, select, a[href], [role="button"], [contenteditable="true"]';

const THRESHOLD = 75;
const MAX_PULL = 110;
const REFRESH_OFFSET = 44;
const TOP_EDGE_TOLERANCE = 4;
const SETTLE_DELAY_MS = 260;

export const WindowPullToRefresh: React.FC<WindowPullToRefreshProps> = ({
  onRefresh,
  onRefreshRejected,
  onError,
  header,
  children,
  accentColor = "#1677E8",
  listClassName = "",
  shiftListOnPull = false,
  enabled = true,
  indicatorTopOffset = 96,
  onRefreshDiagnostic,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const onRefreshRejectedRef = useRef(onRefreshRejected);
  onRefreshRejectedRef.current = onRefreshRejected;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const diagnosticRef = useRef(onRefreshDiagnostic);
  diagnosticRef.current = onRefreshDiagnostic;
  const diagnose = (status: "cancelled_or_below_threshold" | "refresh_succeeded" | "refresh_failed_or_error", meta: Record<string, unknown>) => {
    const entry = { status, timestamp: new Date().toISOString(), ...meta };
    console.debug("[PTR-DIAG]", entry);
    diagnosticRef.current?.(status, entry);
  };

  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const startedAtTopRef = useRef(false);
  const directionRef = useRef<GestureDirection>("none");
  const isPullingRef = useRef(false);
  const isRefreshingRef = useRef(false);
  const pullDistanceRef = useRef(0);

  const [uiPullDistance, setUiPullDistance] = useState(0);
  const [uiIsPulling, setUiIsPulling] = useState(false);
  const [uiIsRefreshing, setUiIsRefreshing] = useState(false);

  useEffect(() => {
    const scrollingElement = () =>
      document.scrollingElement ?? document.documentElement ?? document.body;
    const getScrollTop = () => scrollingElement()?.scrollTop ?? window.scrollY ?? 0;
    const snapToTop = () => {
      const element = scrollingElement();
      if (element && element.scrollTop > 0) element.scrollTop = 0;
      if ((window.scrollY ?? 0) > 0) window.scrollTo(0, 0);
    };
    const isBlockedTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return true;
      return (
        !rootRef.current?.contains(target) ||
        Boolean(target.closest(INTERACTIVE_SELECTOR))
      );
    };
    const hasScrolledScrollableAncestor = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      let node: HTMLElement | null = target;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        if (
          /(auto|scroll)/.test(style.overflowY) &&
          node.scrollHeight > node.clientHeight + 1 &&
          node.scrollTop > 1
        ) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };
    const setPulling = (value: boolean) => {
      isPullingRef.current = value;
      setUiIsPulling(value);
    };
    const setDistance = (value: number) => {
      pullDistanceRef.current = value;
      setUiPullDistance(value);
    };
    const reset = (visual = true) => {
      startXRef.current = null;
      startYRef.current = null;
      startedAtTopRef.current = false;
      directionRef.current = "none";
      setPulling(false);
      if (visual && !isRefreshingRef.current) setDistance(0);
    };

    const onTouchStart = (event: TouchEvent) => {
      if (isRefreshingRef.current) return;
      if (!enabledRef.current || event.touches.length !== 1) {
        diagnose("cancelled_or_below_threshold", { reason: !enabledRef.current ? "disabled" : "multi_touch", finalPull: 0, threshold: THRESHOLD });
        reset(true);
        return;
      }
      if (
        isBlockedTarget(event.target) ||
        hasScrolledScrollableAncestor(event.target) ||
        getScrollTop() > TOP_EDGE_TOLERANCE
      ) {
        const reason = isBlockedTarget(event.target) ? "interactive_or_outside_root" : hasScrolledScrollableAncestor(event.target) ? "inner_scroll" : "not_at_top";
        diagnose("cancelled_or_below_threshold", { reason, finalPull: 0, threshold: THRESHOLD });
        reset(true);
        return;
      }
      startXRef.current = event.touches[0].clientX;
      startYRef.current = event.touches[0].clientY;
      startedAtTopRef.current = true;
      directionRef.current = "none";
      setPulling(false);
      setDistance(0);
    };

    const onTouchMove = (event: TouchEvent) => {
      if (isRefreshingRef.current) return;
      if (!enabledRef.current || event.touches.length !== 1) {
        reset(true);
        return;
      }
      if (
        !startedAtTopRef.current ||
        startXRef.current === null ||
        startYRef.current === null
      ) {
        return;
      }

      const deltaY = event.touches[0].clientY - startYRef.current;
      const deltaX = Math.abs(event.touches[0].clientX - startXRef.current);

      if (directionRef.current === "none") {
        if (deltaX > 6 && deltaX > Math.abs(deltaY)) {
          diagnose("cancelled_or_below_threshold", { reason: "horizontal_swipe", deltaX, deltaY, finalPull: pullDistanceRef.current, threshold: THRESHOLD });
          reset(true);
          directionRef.current = "horizontal";
          return;
        }
        if (deltaY > 2 && deltaY >= deltaX) {
          directionRef.current = "vertical";
          if (event.cancelable) event.preventDefault();
          snapToTop();
          setPulling(true);
        } else if (deltaY < -2) {
          diagnose("cancelled_or_below_threshold", { reason: "upward_swipe", deltaX, deltaY, finalPull: pullDistanceRef.current, threshold: THRESHOLD });
          reset(true);
          return;
        }
      }

      if (directionRef.current !== "vertical") return;
      if (event.cancelable) event.preventDefault();
      setDistance(Math.min(MAX_PULL, Math.max(0, deltaY - 2) * 0.55));
    };

    const onTouchEnd = async (event: TouchEvent) => {
      if (event.touches.length > 0) {
        reset(true);
        return;
      }
      if (!enabledRef.current || !isPullingRef.current || isRefreshingRef.current) {
        reset(true);
        return;
      }

      const shouldRefresh = pullDistanceRef.current >= THRESHOLD;
      startXRef.current = null;
      startYRef.current = null;
      startedAtTopRef.current = false;
      directionRef.current = "none";
      setPulling(false);

      if (!shouldRefresh) {
        diagnose("cancelled_or_below_threshold", { reason: "below_threshold", finalPull: pullDistanceRef.current, threshold: THRESHOLD });
        setDistance(0);
        return;
      }

      isRefreshingRef.current = true;
      setUiIsRefreshing(true);
      setDistance(REFRESH_OFFSET);

      try {
        const result = await onRefreshRef.current();
        if (result === false) {
          diagnose("refresh_failed_or_error", { reason: "callback_returned_false", result, finalPull: THRESHOLD, threshold: THRESHOLD });
          try {
            onRefreshRejectedRef.current?.();
          } catch {
            // Callback failure must not interrupt indicator cleanup.
          }
        } else {
          diagnose("refresh_succeeded", { result: result ?? "void", finalPull: THRESHOLD, threshold: THRESHOLD });
        }
      } catch (error) {
        diagnose("refresh_failed_or_error", { reason: "callback_threw", error: error instanceof Error ? error.message : String(error), finalPull: THRESHOLD, threshold: THRESHOLD });
        try {
          onErrorRef.current?.(error);
        } catch {
          // Callback failure must not interrupt indicator cleanup.
        }
      } finally {
        await new Promise((resolve) => window.setTimeout(resolve, SETTLE_DELAY_MS));
        isRefreshingRef.current = false;
        setUiIsRefreshing(false);
        setDistance(0);
      }
    };

    const onTouchCancel = () => {
      if (!isRefreshingRef.current) {
        diagnose("cancelled_or_below_threshold", { reason: "touch_cancelled", finalPull: pullDistanceRef.current, threshold: THRESHOLD });
        reset(true);
      }
    };

    const passiveCapture: AddEventListenerOptions = { capture: true, passive: true };
    const activeCapture: AddEventListenerOptions = { capture: true, passive: false };
    window.addEventListener("touchstart", onTouchStart, passiveCapture);
    window.addEventListener("touchmove", onTouchMove, activeCapture);
    window.addEventListener("touchend", onTouchEnd, passiveCapture);
    window.addEventListener("touchcancel", onTouchCancel, passiveCapture);

    return () => {
      window.removeEventListener("touchstart", onTouchStart, passiveCapture);
      window.removeEventListener("touchmove", onTouchMove, activeCapture);
      window.removeEventListener("touchend", onTouchEnd, passiveCapture);
      window.removeEventListener("touchcancel", onTouchCancel, passiveCapture);
    };
  }, []);

  const progress = uiIsRefreshing
    ? 1
    : Math.min(1, Math.max(0, uiPullDistance / THRESHOLD));
  const visible = enabled && (uiPullDistance > 4 || uiIsRefreshing);

  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  // Begin near the lower-left and draw clockwise, leaving the arrowhead
  // integrated at the lower-right like a conventional refresh glyph.
  const startAngle = 135;
  const maxArcLength = circumference * 0.75;
  const currentArcLength = maxArcLength * progress;
  const arrowAngle = startAngle + (currentArcLength / circumference) * 360;
  const arrowX = 12 + radius * Math.cos((arrowAngle * Math.PI) / 180);
  const arrowY = 12 + radius * Math.sin((arrowAngle * Math.PI) / 180);
  const tangentAngle = arrowAngle + 90;

  const indicator =
    typeof document !== "undefined" && document.body
      ? createPortal(
          <div
            aria-hidden={!visible}
            aria-label="به‌روزرسانی کارت‌های بار"
            aria-live="polite"
            style={{
              top: indicatorTopOffset,
              transform: visible
                ? `translateY(${Math.min(28, uiPullDistance * 0.25)}px)`
                : "translateY(-48px)",
              opacity: visible ? 1 : 0,
            }}
            className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center py-1 transition-[transform,opacity] duration-150"
          >
            <div
              style={{ backgroundColor: accentColor }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md"
            >
              <svg
                viewBox="0 0 24 24"
                className={uiIsRefreshing ? "h-5 w-5 animate-spin" : "h-5 w-5"}
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={`${currentArcLength} ${circumference}`}
                  transform={`rotate(${startAngle} 12 12)`}
                />
                {progress > 0.04 && (
                  <path
                    d="M 4 0 L -4 -5 L -2 -1.5 L -2 1.5 L -4 5 Z"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    strokeLinejoin="round"
                    transform={`translate(${arrowX} ${arrowY}) rotate(${tangentAngle})`}
                  />
                )}
              </svg>
            </div>
          </div>,
          document.body
        )
      : null;

  const shouldShift = enabled && shiftListOnPull && uiPullDistance > 0;

  return (
    <div ref={rootRef} className="contents">
      {indicator}
      {header}
      <div
        className={`${listClassName} transition-[filter,opacity] duration-300 ease-out ${uiIsRefreshing ? "blur-[1.5px] opacity-65" : "blur-0 opacity-100"}`}
        style={{
          transform: shouldShift ? `translateY(${uiPullDistance * 0.4}px)` : undefined,
          transition: shiftListOnPull
            ? uiIsPulling
              ? "none"
              : "transform 180ms ease-out"
            : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};
