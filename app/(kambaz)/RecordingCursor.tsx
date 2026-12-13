"use client";
import { useEffect } from "react";

export default function RecordingCursor() {
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("recording");
    if (requested === "1") sessionStorage.setItem("hide-recording-cursor", "1");
    if (requested === "0") sessionStorage.removeItem("hide-recording-cursor");
    if (sessionStorage.getItem("hide-recording-cursor") !== "1") return;
    const style = document.createElement("style");
    style.textContent = "html, body, body * { cursor: none !important; }";
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  return null;
}
