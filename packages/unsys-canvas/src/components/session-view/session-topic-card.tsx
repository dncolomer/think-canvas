"use client";

import { useState } from "react";

/**
 * Optional topic still for the host sidebar. Pass image URLs; click cycles them.
 */
export function CanvasTopicCard({
  id,
  title,
  subtitle,
  images = [],
  resolveUrl = (url: string) => url,
}: {
  id: string;
  title: string;
  subtitle?: string;
  images?: readonly string[];
  resolveUrl?: (url: string) => string;
}) {
  const [index, setIndex] = useState(0);
  const still = images.length ? images[index % images.length] : null;
  return (
    <button
      type="button"
      data-unsys-canvas-topic-card={id}
      data-unsys-canvas-topic-card-image={still ?? ""}
      aria-label={`${title}. Cycle aesthetic still.`}
      title="Cycle aesthetic still"
      onClick={() => setIndex((current) => current + 1)}
      className="relative min-h-[10rem] w-full min-w-0 flex-1 overflow-hidden border-b border-white/30 bg-black text-left"
    >
      {still ? (
        <span
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${resolveUrl(still)})` }}
        />
      ) : null}
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(0,0,0,0.82), transparent 55%, rgba(0,0,0,0.45))",
        }}
      />
      <span className="relative z-10 flex h-full w-full flex-col items-start justify-end gap-1 px-3 pb-3">
        <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-white">
          {title}
        </span>
        {subtitle ? (
          <span className="font-mono text-[10px] leading-snug text-white/70">{subtitle}</span>
        ) : null}
      </span>
    </button>
  );
}
