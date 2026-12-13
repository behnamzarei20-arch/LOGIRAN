import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
interface WindowPullToRefreshProps {
  onRefresh: () => Promise<boolean | void> | boolean | void;
  onRefreshRejected?: () => void; onError?: (error: unknown) => void;
  header?: React.ReactNode; children: React.ReactNode; accentColor?: string;
  listClassName?: string; shiftListOnPull?: boolean; enabled?: boolean;
}
type GestureDirection = "none" | "vertical" | "horizontal";
const INTERACTIVE_SELECTOR = '[data-no-pull-refresh], button, input, textarea, select, a[href], [role="button"], [contenteditable="true"]';
const THRESHOLD = 75, MAX_PULL = 110, REFRESH_OFFSET = 56, TOP_EDGE_TOLERANCE = 4;
export const WindowPullToRefresh: React.FC<WindowPullToRefreshProps> = ({
  onRefresh, onRefreshRejected, onError, header, children, accentColor = "#1677E8",
  listClassName = "", shiftListOnPull = false, enabled = true,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const enabledRef = useRef(enabled); enabledRef.current = enabled;
  const onRefreshRef = useRef(onRefresh); onRefreshRef.current = onRefresh;
  const onRefreshRejectedRef = useRef(onRefreshRejected); onRefreshRejectedRef.current = onRefreshRejected;
  const onErrorRef = useRef(onError); onErrorRef.current = onError;
  const startXRef = useRef<number | null>(null), startYRef = useRef<number | null>(null);
  const startedAtTopRef = useRef(false), directionRef = useRef<GestureDirection>("none");
  const isPullingRef = useRef(false), isRefreshingRef = useRef(false), pullDistanceRef = useRef(0);
  const [uiPullDistance, setUiPullDistance] = useState(0), [uiIsPulling, setUiIsPulling] = useState(false);
  const [uiIsRefreshing, setUiIsRefreshing] = useState(false);
  useEffect(() => {
    const scrollingElement = () => document.scrollingElement ?? document.documentElement ?? document.body;
    const getScrollTop = () => scrollingElement()?.scrollTop ?? window.scrollY ?? 0;
    const snapToTop = () => {
      const element = scrollingElement(); if (element && element.scrollTop > 0) element.scrollTop = 0;
      if ((window.scrollY ?? 0) > 0) window.scrollTo(0, 0);
    };
    const isBlockedTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return true;
      return !rootRef.current?.contains(target) || Boolean(target.closest(INTERACTIVE_SELECTOR));
    };
    const hasScrolledScrollableAncestor = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      let node: HTMLElement | null = target;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1 && node.scrollTop > 1) return true;
        node = node.parentElement;
      }
      return false;
    };
    const setPulling = (value: boolean) => { isPullingRef.current = value; setUiIsPulling(value); };
    const setDistance = (value: number) => { pullDistanceRef.current = value; setUiPullDistance(value); };
    const reset = (visual = true) => {
      startXRef.current = null; startYRef.current = null; startedAtTopRef.current = false;
      directionRef.current = "none"; setPulling(false);
      if (visual && !isRefreshingRef.current) setDistance(0);
    };
    const onTouchStart = (event: TouchEvent) => {
      if (isRefreshingRef.current) return;
      if (!enabledRef.current || event.touches.length !== 1) { reset(true); return; }
      if (isBlockedTarget(event.target) || hasScrolledScrollableAncestor(event.target) || getScrollTop() > TOP_EDGE_TOLERANCE) { reset(true); return; }
      startXRef.current = event.touches[0].clientX; startYRef.current = event.touches[0].clientY;
      startedAtTopRef.current = true; directionRef.current = "none"; setPulling(false); setDistance(0);
    };
    const onTouchMove = (event: TouchEvent) => {
      if (isRefreshingRef.current) return;
      if (!enabledRef.current || event.touches.length !== 1) { reset(true); return; }
      if (!startedAtTopRef.current || startXRef.current === null || startYRef.current === null) return;
      const deltaY = event.touches[0].clientY - startYRef.current;
      const deltaX = Math.abs(event.touches[0].clientX - startXRef.current);
      if (directionRef.current === "none") {
        if (deltaX > 6 && deltaX > Math.abs(deltaY)) { reset(true); directionRef.current = "horizontal"; return; }
        if (deltaY > 2 && deltaY >= deltaX) {
          directionRef.current = "vertical"; if (event.cancelable) event.preventDefault(); snapToTop(); setPulling(true);
        } else if (deltaY < -2) { reset(true); return; }
      }
      if (directionRef.current !== "vertical") return;
      if (event.cancelable) event.preventDefault();
      setDistance(Math.min(MAX_PULL, Math.max(0, deltaY - 2) * 0.55));
    };
    const onTouchEnd = async (event: TouchEvent) => {
      if (event.touches.length > 0) { reset(true); return; }
      if (!enabledRef.current || !isPullingRef.current || isRefreshingRef.current) { reset(true); return; }
      const shouldRefresh = pullDistanceRef.current >= THRESHOLD;
      startXRef.current = null; startYRef.current = null; startedAtTopRef.current = false;
      directionRef.current = "none"; setPulling(false);
      if (!shouldRefresh) { setDistance(0); return; }
      isRefreshingRef.current = true; setUiIsRefreshing(true); setDistance(REFRESH_OFFSET);
      try {
        const result = await onRefreshRef.current();
        if (result === false) { try { onRefreshRejectedRef.current?.(); } catch { /* preserve cleanup */ } }
      } catch (error) {
        try { onErrorRef.current?.(error); } catch { /* preserve cleanup */ }
      } finally { isRefreshingRef.current = false; setUiIsRefreshing(false); setDistance(0); }
    };
    const onTouchCancel = () => { if (!isRefreshingRef.current) reset(true); };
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
  const progress = Math.min(1, uiPullDistance / THRESHOLD);
  const visible = enabled && (uiPullDistance > 4 || uiIsRefreshing);
  const indicator = typeof document !== "undefined" && document.body ? createPortal(
    <div aria-hidden={!visible} aria-label="به‌روزرسانی کارت‌های بار" aria-live="polite"
      style={{ transform: visible ? `translateY(${Math.max(8, uiPullDistance - 24)}px)` : "translateY(-48px)", opacity: visible ? 1 : 0 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center transition-[transform,opacity] duration-150">
      <svg className={uiIsRefreshing ? "drop-shadow-sm animate-spin" : "drop-shadow-sm"} style={{ width: 36, height: 36 }} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle cx="18" cy="18" r="17" fill={accentColor} opacity={uiIsRefreshing ? 1 : Math.min(1, progress * 2)} />
        <g transform={uiIsRefreshing ? undefined : `rotate(${180 * progress} 18 18)`}>
          <path d="M27.2 14.2A10 10 0 1 0 27.1 22 M27.2 7.8V14.5H20.5" pathLength="100" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" strokeDashoffset={uiIsRefreshing ? 0 : 100 * (1 - progress)} />
        </g>
      </svg>
    </div>, document.body) : null;
  const shift = enabled && shiftListOnPull && uiPullDistance > 0;
  return <div ref={rootRef} className="contents">
    {indicator}{header}
    <div className={`${listClassName} transition-[filter,opacity] duration-300 ease-out ${uiIsRefreshing ? "blur-[1.5px] opacity-65" : "blur-0 opacity-100"}`}
      style={{ transform: shift ? `translateY(${uiPullDistance * 0.4}px)` : undefined,
        transition: shiftListOnPull ? (uiIsPulling ? "none" : "transform 180ms ease-out") : undefined }}>
      {children}
    </div>
  </div>;
};
