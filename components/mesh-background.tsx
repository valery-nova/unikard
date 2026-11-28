"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function MeshBackground() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-midnight">
      {/* Ambient radial glows */}
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-electric/18 blur-[110px]" />
      <div className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-mint/14 blur-[110px]" />
      <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-electric/12 blur-[100px]" />

      {/* Web3 node-mesh SVG */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.18]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="unikard-mesh" width="96" height="96" patternUnits="userSpaceOnUse">
            <path
              d="M 16 16 L 64 28 L 84 72 L 28 76 Z M 64 28 L 96 0 M 16 16 L 0 48 M 84 72 L 96 96"
              fill="none"
              stroke="#6757F5"
              strokeWidth="0.7"
              strokeOpacity="0.45"
            />
            <circle cx="16" cy="16" r="1.6" fill="#36D9CF" />
            <circle cx="64" cy="28" r="1.4" fill="#6757F5" />
            <circle cx="84" cy="72" r="1.6" fill="#36D9CF" />
            <circle cx="28" cy="76" r="1.2" fill="#F4F5FA" fillOpacity="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#unikard-mesh)" />
      </svg>
    </div>
  );
}
