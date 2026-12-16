"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { referralOffer } from "@/content/work";
import { formatRupees } from "@/lib/format";
import { ArrowIcon } from "./icons";

type BarMessage = { key: string; href: string; bg: string; badge: string; body: ReactNode };

const ROTATE_MS = 5000;

/**
 * Current offers, shown in the bar above the header. With more than one, the bar takes turns
 * between them every few seconds.
 */
const messages: BarMessage[] = [
  {
    key: "card-games",
    href: "/#refer-a-friend",
    bg: "bg-violet-deep",
    badge: "Refer a friend",
    body: (
      <>
        Card games<span className="hidden sm:inline"> with your photos</span>,{" "}
        {formatRupees(referralOffer.price)} each
        <span className="hidden sm:inline"> when you order together</span>
      </>
    ),
  },
];

/**
 * Slim bar above the header announcing the current offers. When there are several it rotates,
 * pausing on hover or focus and staying on the first for visitors who prefer reduced motion.
 */
export function OfferBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = messages.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [count, paused]);

  const shown = index % count;
  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`grid text-[0.8rem] text-white/85 transition-colors duration-700 ${messages[shown]!.bg}`}
    >
      {messages.map((m, i) => {
        const active = i === shown;
        return (
          <Link
            key={m.key}
            href={m.href}
            aria-hidden={!active}
            tabIndex={active ? undefined : -1}
            className={`group col-start-1 row-start-1 block px-4 py-2.5 text-center transition-[opacity,visibility] duration-500 hover:text-white ${
              active ? "visible opacity-100" : "invisible opacity-0"
            }`}
          >
            <span className="text-gold-soft font-semibold">{m.badge}</span>
            <span className="mx-2.5 text-white/35">|</span>
            {m.body}
            <ArrowIcon className="ml-2 inline size-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        );
      })}
    </div>
  );
}
