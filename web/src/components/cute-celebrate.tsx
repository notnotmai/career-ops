"use client";
// Cute theme: heart confetti when a tracker row moves forward (Applied,
// Interview, Offer, Hired). Watches successful POSTs to /api/status, so every
// screen that changes a status celebrates without each one opting in.
import { useEffect } from "react";

const HAPPY = new Set(["applied", "interview", "offer", "hired"]);
const COLORS = ["#e8336f", "#ff8fb4", "#ffc94a", "#3ccf9a"];
const HEART =
  '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 21c-6-4-9-7.5-9-11.5C3 6.5 5.4 4.5 8 4.5c1.7 0 3.1.9 4 2.3.9-1.4 2.3-2.3 4-2.3 2.6 0 5 2 5 5 0 4-3 7.5-9 11.5z" fill="currentColor"/></svg>';

function burst(x: number, y: number) {
  for (let k = 0; k < 16; k++) {
    const h = document.createElement("div");
    h.innerHTML = HEART;
    Object.assign(h.style, { position: "fixed", left: `${x}px`, top: `${y}px`, pointerEvents: "none", zIndex: "9999", color: COLORS[k % 4] });
    document.body.appendChild(h);
    const a = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * 100;
    h.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r - 50}px)) scale(1) rotate(${(Math.random() - 0.5) * 90}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" },
    ).onfinish = () => h.remove();
  }
}

export function CuteCelebrate() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let px = window.innerWidth / 2;
    let py = window.innerHeight / 3;
    const onDown = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
    };
    window.addEventListener("pointerdown", onDown, true);
    const original = window.fetch;
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const res = await original(input, init);
      try {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (res.ok && init?.method === "POST" && /\/api\/status(\?|$)/.test(url) && typeof init.body === "string") {
          const status = String(JSON.parse(init.body)?.status ?? "").toLowerCase();
          if (HAPPY.has(status)) burst(px, py);
        }
      } catch {
        /* decoration only: never affect the request */
      }
      return res;
    };
    return () => {
      window.fetch = original;
      window.removeEventListener("pointerdown", onDown, true);
    };
  }, []);
  return null;
}
