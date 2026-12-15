"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, type Transition } from "framer-motion";
import { profile } from "@/lib/data";

/** How the circle changes between the photo and the cartoon avatar. */
export type HeadshotVariant = "flip" | "fade" | "wipe" | "slide";

const SIZE = "h-24 w-24 shrink-0 rounded-full sm:h-36 sm:w-36";
// slow in, slow out: no sudden start or stop
const SMOOTH = [0.65, 0, 0.35, 1] as const;

/**
 * Headshot that switches to the cartoon avatar when clicked, with a hover pill
 * saying so. `auto` switches by itself every `autoMs` instead (used by the
 * preview page to compare transitions).
 */
export function Headshot({
  variant = "flip",
  auto = false,
  autoMs = 2400,
}: {
  variant?: HeadshotVariant;
  auto?: boolean;
  autoMs?: number;
}) {
  const reduceMotion = useReducedMotion();
  // false: photo showing; true: avatar showing
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setFlipped((f) => !f), autoMs);
    return () => clearInterval(id);
  }, [auto, autoMs]);

  if (!profile.headshot) {
    // placeholder until a photo is added: set profile.headshot in data.ts
    return (
      <div
        aria-hidden
        className={`${SIZE} flex items-center justify-center border border-dashed border-mist-300 bg-mist-100 text-[12px] text-mist-400`}
      >
        headshot
      </div>
    );
  }

  const photo = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={profile.headshot}
      alt={flipped ? "" : `Headshot of ${profile.name}`}
      className="h-full w-full object-cover"
    />
  );
  const avatar = (
    <div className="flex h-full w-full items-end justify-center bg-[#DCC58C]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt={flipped ? `Cartoon avatar of ${profile.name}` : ""}
        className="h-[88%] w-[88%] object-contain object-bottom"
      />
    </div>
  );

  const t = (duration: number, extra: Transition = {}): Transition =>
    reduceMotion ? { duration: 0 } : { duration, ease: SMOOTH, ...extra };

  let circle;
  if (variant === "flip") {
    // coin flip, with a slight dip in size at the halfway point
    const face = "absolute inset-0 overflow-hidden rounded-full [backface-visibility:hidden]";
    circle = (
      <motion.div
        className={`${SIZE} relative [transform-style:preserve-3d]`}
        initial={false}
        animate={{ rotateY: flipped ? 180 : 0, scale: reduceMotion ? 1 : [1, 0.9, 1] }}
        transition={{ rotateY: t(0.9), scale: t(0.9, { times: [0, 0.5, 1] }) }}
      >
        <div className={`${face} border border-mist-200`}>{photo}</div>
        <div className={`${face} border border-mist-200 [transform:rotateY(180deg)]`}>
          {avatar}
        </div>
      </motion.div>
    );
  } else {
    // the other three stack both pictures in one clipped circle
    const layer = "absolute inset-0";
    const anim = {
      // soft crossfade: the outgoing picture blurs and drifts larger
      fade: {
        photo: flipped
          ? { opacity: 0, scale: 1.08, filter: "blur(6px)" }
          : { opacity: 1, scale: 1, filter: "blur(0px)" },
        avatar: flipped
          ? { opacity: 1, scale: 1, filter: "blur(0px)" }
          : { opacity: 0, scale: 0.92, filter: "blur(6px)" },
        dur: 0.7,
      },
      // the avatar opens out from the centre as a growing circle
      wipe: {
        photo: { scale: flipped ? 0.94 : 1 },
        avatar: { clipPath: flipped ? "circle(71% at 50% 50%)" : "circle(0% at 50% 50%)" },
        dur: 0.75,
      },
      // the pictures slide past like a carousel
      slide: {
        photo: { x: flipped ? "-100%" : "0%" },
        avatar: { x: flipped ? "0%" : "100%" },
        dur: 0.7,
      },
    }[variant];

    circle = (
      <div className={`${SIZE} relative overflow-hidden border border-mist-200 [transform:translateZ(0)]`}>
        <motion.div className={layer} initial={false} animate={anim.photo} transition={t(anim.dur)}>
          {photo}
        </motion.div>
        <motion.div className={layer} initial={false} animate={anim.avatar} transition={t(anim.dur)}>
          {avatar}
        </motion.div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-label={flipped ? "Show my photo" : "Show my avatar"}
      className="group relative block rounded-full [perspective:900px]"
    >
      {/* hover lift and a thin grey ring on the outside, the switch itself on the inside */}
      <div className="rounded-full p-1.5 ring-1 ring-mist-200 transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        {circle}
      </div>
      <span className="pointer-events-none absolute -bottom-1 left-1/2 z-10 flex -translate-x-1/2 translate-y-1 items-center gap-1 whitespace-nowrap rounded-full border border-mist-200 bg-paper px-2.5 py-0.5 text-[11.5px] font-medium text-mist-600 opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
        {flipped ? "switch to photo" : "switch to avatar"}
      </span>
    </button>
  );
}
