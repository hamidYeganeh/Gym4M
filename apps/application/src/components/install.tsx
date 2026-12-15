"use client";
import { useEffect } from "react";
export function Install() {
  useEffect(() => {
    if ("serviceWorker" in navigator)
      void navigator.serviceWorker.register("/worker.js").catch(() => {});
  }, []);
  return null;
}
