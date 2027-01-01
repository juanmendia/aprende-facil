"use client";

import { useEffect } from "react";
import { isChunkLoadFailure, isPrefetchLoadFailure } from "@/lib/prefetch-guard";

const CHUNK_RELOAD_KEY = "af_chunk_reloaded";

function reloadOnceOnChunkError() {
  try {
    const path = window.location.pathname;
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY) === path) return;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, path);
    window.location.reload();
  } catch {
    // Si sessionStorage no está disponible, no recargamos para evitar bucles.
  }
}

export function PrefetchGuard() {
  useEffect(() => {
    function onRejection(event: PromiseRejectionEvent) {
      if (isChunkLoadFailure(event.reason)) {
        event.preventDefault();
        reloadOnceOnChunkError();
        return;
      }
      if (isPrefetchLoadFailure(event.reason)) event.preventDefault();
    }
    function onError(event: ErrorEvent) {
      if (isChunkLoadFailure(event.error ?? event.message)) {
        event.preventDefault();
        reloadOnceOnChunkError();
      }
    }
    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);
    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
    };
  }, []);
  return null;
}
