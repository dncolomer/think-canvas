"use client";

import { useState } from "react";
import {
  SYSTEM_AESTHETIC_IMAGES,
  aestheticImageForId,
  nextAestheticImage,
} from "@/lib/aesthetics";
import { withPublicBase } from "@/lib/public-path";

/**
 * MAGI topic still. Fills leftover rail height so command tiles stay compact.
 * Click cycles through the ported aesthetic set.
 */
export function SessionTopicCard({
  id,
  title,
  subtitle,
}: {
  id: string;
  title: string;
  subtitle?: string;
}) {
  const [still, setStill] = useState(() => aestheticImageForId(id, SYSTEM_AESTHETIC_IMAGES));
  return (
    <button
      type="button"
      data-session-topic-card={id}
      data-session-topic-card-image={still}
      aria-label={`${title}. Cycle aesthetic still.`}
      title="Cycle aesthetic still"
      onClick={() => setStill((current) => nextAestheticImage(current, SYSTEM_AESTHETIC_IMAGES))}
      className="relative min-h-[10rem] w-full min-w-0 flex-1 overflow-hidden border-b border-white/30 bg-black text-left"
    >
      <span
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${withPublicBase(still)})` }}
      />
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
