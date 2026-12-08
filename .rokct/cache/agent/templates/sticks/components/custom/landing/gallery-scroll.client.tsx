/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */
"use client";

// The "whole office fits in your pocket" row drifts on its own (Ray,
// 2026-12-08: "should auto scroll and not show the scrolling bar"). It wraps
// back to the start at the end, pauses while a pointer, finger or keyboard
// focus is on it, and stays still under reduced motion. People can still
// swipe or arrow through it by hand.

import { useEffect, useRef, type ReactNode } from "react";

export function GalleryScroll({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let held = false;
    let pos = el.scrollLeft;
    let last = 0;
    let raf = 0;
    const hold = () => { held = true; };
    const free = () => { held = false; pos = el.scrollLeft; };
    const tick = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      if (!held) {
        const end = el.scrollWidth - el.clientWidth;
        if (end > 0) {
          pos += dt * 0.04; // about 40 px a second
          if (pos >= end + 40) pos = 0; // short rest at the end, then wrap
          el.scrollLeft = Math.min(pos, end);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const on: [string, () => void][] = [
      ["pointerenter", hold], ["pointerleave", free], ["touchstart", hold],
      ["touchend", free], ["focusin", hold], ["focusout", free],
    ];
    on.forEach(([e, f]) => el.addEventListener(e, f, { passive: true }));
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      on.forEach(([e, f]) => el.removeEventListener(e, f));
    };
  }, []);
  return (
    <div ref={ref} className="gal" tabIndex={0} role="region" aria-label={label}>
      {children}
    </div>
  );
}
