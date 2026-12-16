"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Lightweight polling for live updates: re-renders server components on an
 * interval while the tab is visible, and immediately when the student, admin or
 * staff member returns to the tab after data may have changed.
 */
export function AutoRefresh({ intervalMs = 20_000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    let lastRefresh = Date.now();
    const refresh = () => {
      lastRefresh = Date.now();
      router.refresh();
    };
    const refreshIfStale = () => {
      if (document.visibilityState === "visible" && Date.now() - lastRefresh >= intervalMs) {
        refresh();
      }
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, intervalMs);
    document.addEventListener("visibilitychange", refreshIfStale);
    window.addEventListener("focus", refreshIfStale);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfStale);
      window.removeEventListener("focus", refreshIfStale);
    };
  }, [router, intervalMs]);

  return null;
}
