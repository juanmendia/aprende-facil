"use client";

import { useEffect } from "react";
import { isPrefetchLoadFailure } from "@/lib/prefetch-guard";

export function PrefetchGuard() {
  useEffect(() => {
    function onRejection(event: PromiseRejectionEvent) {
      if (isPrefetchLoadFailure(event.reason)) event.preventDefault();
    }
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, []);
  return null;
}
