"use client";

import { type ComponentProps, ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { profile, projects, type Project, type Highlight } from "@/lib/data";
import { Headshot } from "@/components/site/Headshot";

const ext = (u: string) =>
  u.startsWith("http") ? u : `https://${u.replace(/^\/+/, "")}`;

export function Home() {
  return (
    <div className="min-h-[100svh] bg-paper text-mist-800">
      <main className="pb-20">
        <div className="mx-auto max-w-[52rem] px-6">
          <Hero />
        </div>
        <Projects />
      </main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-mist-200">
      <div className="mx-auto flex max-w-[52rem] flex-col gap-3 px-6 py-8 text-[13px] text-mist-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        {process.env.NEXT_PUBLIC_LAST_UPDATED && (
          <span>Last updated {process.env.NEXT_PUBLIC_LAST_UPDATED}</span>
        )}
      </div>
    </footer>
  );
}

// ---- building blocks ----

function ExtLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const isMail = href.startsWith("mailto:");
  return (
    <a
      href={href}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      className={`text-mist-900 underline decoration-mist-300 underline-offset-[3px] transition-colors hover:decoration-mist-900 ${className}`}
    >
      {children}
    </a>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md bg-mist-100 px-2 py-0.5 text-[12.5px] text-mist-600">
      {children}
    </span>
  );
}

/**
 * Silent looping demo. Browsers can skip the autoPlay attribute on a first
 * load and never retry, so also start it whenever it's on screen and ready.
 */
function DemoVideo(props: ComponentProps<"video">) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let visible = false;
    const start = () => {
      if (!visible || document.hidden || !v.paused) return;
      v.muted = true; // unmuted videos aren't allowed to start by themselves
      v.play().catch(() => {}); // refused: the next event below tries again
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else v.pause();
    });
    observer.observe(v);
    v.addEventListener("canplay", start);
    document.addEventListener("visibilitychange", start);
    window.addEventListener("pageshow", start);
    window.addEventListener("pointerdown", start);
    return () => {
      observer.disconnect();
      v.removeEventListener("canplay", start);
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pageshow", start);
      window.removeEventListener("pointerdown", start);
    };
  }, []);

  return <video ref={ref} autoPlay muted loop playsInline {...props} />;
}

// ---- sections ----

function Hero() {
  return (
    <section id="top" className="pb-12 pt-16 sm:pt-24">
      <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-start sm:justify-between sm:gap-14">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[2.6rem] font-medium leading-[1.1] tracking-[-0.015em] text-mist-900 sm:text-[3.4rem]">
            {profile.name}
          </h1>

          {/* roles: one per line, the org's icon marks each */}
          <ul className="mt-6 space-y-2 text-[16px] leading-[1.6] text-mist-800">
            {profile.highlights.map((h) => (
              <li key={h.text}>
                <HighlightText h={h} />
                {h.sub && (
                  <ul className="mt-1 space-y-1 border-l border-mist-200 pl-4 text-[14.5px] text-mist-600">
                    {h.sub.map((s) => (
                      <li key={s.text}>
                        <HighlightText h={s} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-6 max-w-[34rem] text-[15.5px] leading-[1.7] text-mist-600">
            {profile.about.map((h, i) => (
              <span key={h.text}>
                {i > 0 && " "}
                <Marked text={h.text} marks={h.marks ?? []} />
              </span>
            ))}
          </p>
        </div>

        {/* headshot with the contact icons centred beneath it */}
        <div className="flex shrink-0 flex-row items-center gap-5 sm:mt-2 sm:flex-col sm:gap-4">
          <Headshot />
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}

/** A hero bullet: its linked phrase gets the org's icon just before the name. */
function HighlightText({ h }: { h: Highlight }) {
  const l = h.link;
  const at = l ? h.text.indexOf(l.text) : -1;
  const marks = h.marks ?? [];
  if (!l || at < 0) return <Marked text={h.text} marks={marks} />;
  return (
    <>
      <Marked text={h.text.slice(0, at)} marks={marks} />
      <ExtLink href={l.href} className="font-medium">
        {l.icon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={l.icon}
            alt=""
            width={18}
            height={18}
            className="mr-1.5 inline-block h-[18px] w-[18px] -translate-y-px rounded-[5px] align-middle ring-1 ring-mist-200"
          />
        )}
        {l.text}
      </ExtLink>
      <Marked text={h.text.slice(at + l.text.length)} marks={marks} />
    </>
  );
}

/** Bolds each of `marks` found in `text`. */
function Marked({ text, marks }: { text: string; marks: string[] }) {
  if (!marks.length) return <>{text}</>;
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return (
    <>
      {text.split(new RegExp(`(${esc.join("|")})`)).map((part, i) =>
        marks.includes(part) ? (
          <strong key={i} className="font-semibold text-mist-800">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

const ICON_PATHS = {
  github:
    "M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z",
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
} as const;

function SocialLinks() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      return; // clipboard blocked (e.g. insecure context): leave it be
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  const items = [
    { label: "GitHub", href: ext(profile.github), icon: "github" as const },
    { label: "LinkedIn", href: ext(profile.linkedin), icon: "linkedin" as const },
  ];
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-full border border-mist-200 bg-mist-50 text-mist-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-mist-300 hover:text-mist-900 hover:shadow-[0_4px_12px_-4px_rgba(43,42,39,0.15)]";

  return (
    <ul className="flex gap-2.5">
      {items.map((it) => (
        <li key={it.icon}>
          <a
            href={it.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={it.label}
            title={it.label}
            className={btn}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d={ICON_PATHS[it.icon]} />
            </svg>
          </a>
        </li>
      ))}
      <li className="relative">
        <button
          type="button"
          onClick={copyEmail}
          aria-label={`Copy email address ${profile.email}`}
          title={`Copy ${profile.email}`}
          className={btn}
        >
          {copied ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
              <path d="m3 6.5 9 6.5 9-6.5" />
            </svg>
          )}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? "Email copied" : ""}
        </span>
        <AnimatePresence>
          {copied && (
            <motion.span
              aria-hidden
              initial={{ opacity: 0, x: "-50%", y: 4 }}
              animate={{ opacity: 1, x: "-50%", y: 0 }}
              exit={{ opacity: 0, x: "-50%", y: 4 }}
              transition={{ duration: 0.15 }}
              className="pointer-events-none absolute left-1/2 top-full mt-2 whitespace-nowrap rounded-md bg-mist-900 px-2 py-1 text-[12px] text-white"
            >
              Email copied
            </motion.span>
          )}
        </AnimatePresence>
      </li>
    </ul>
  );
}

// card positions by distance from the centre: x is a % of the card's own width
const SLOTS = [
  { x: 0, scale: 1, veil: 0, z: 30 },
  { x: 40, scale: 0.72, veil: 0.5, z: 20 },
  { x: 62, scale: 0.55, veil: 0.68, z: 10 },
];
const HIDDEN = { x: 80, scale: 0.4, veil: 1, z: 0 };

// centre card width, sized so the side cards fit inside the page column
const CARD_W = "w-[min(28rem,64vw)]";

function Projects() {
  const n = projects.length;
  const [active, setActive] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const panned = useRef(false);
  const reduceMotion = useReducedMotion();

  const go = (i: number) => setActive(((i % n) + n) % n);
  const p = projects[active];
  const open = projects.find((x) => x.id === openId);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      aria-roledescription="carousel"
      className="scroll-mt-20"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        else if (e.key === "ArrowRight") go(active + 1);
      }}
    >
      <div className="mx-auto max-w-[52rem] px-6">
        <h2
          id="projects-heading"
          className="mb-6 flex items-center gap-3 text-[12px] font-medium uppercase tracking-wider text-mist-500"
        >
          Work and Projects
          <span aria-hidden className="h-px flex-1 bg-mist-200" />
        </h2>

        {/* coverflow stage, kept to the page column: every card shares one grid
            cell and is moved by transform; the edges fade out */}
        <motion.div
          className="marquee-mask grid select-none place-items-center overflow-x-clip py-6"
          style={{ touchAction: "pan-y" }}
          onPanStart={() => (panned.current = true)}
          onPanEnd={(_, info) => {
            if (info.offset.x < -40) go(active + 1);
            else if (info.offset.x > 40) go(active - 1);
            setTimeout(() => (panned.current = false), 0);
          }}
        >
          {projects.map((proj, i) => {
            let offset = (((i - active) % n) + n) % n;
            if (offset > n / 2) offset -= n;
            return (
              <CoverCard
                key={proj.id}
                p={proj}
                offset={offset}
                n={n}
                reduceMotion={!!reduceMotion}
                onSelect={() => {
                  if (panned.current) return;
                  if (offset === 0) setOpenId(proj.id);
                  else go(i);
                }}
              />
            );
          })}
        </motion.div>

        {/* the centred project's summary */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[12.5px] tabular-nums tracking-wider text-mist-400">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <div className="flex gap-2">
              {(
                [
                  ["previous project", -1, "M15 6l-6 6 6 6"],
                  ["next project", 1, "M9 6l6 6-6 6"],
                ] as const
              ).map(([label, d, path]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => go(active + d)}
                  className="flex h-9 w-9 items-center justify-center border border-mist-200 text-mist-600 transition-colors hover:border-accent-blue hover:text-accent-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/40"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.id}
              aria-live="polite"
              className="mt-3"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-[24px] font-medium leading-snug text-mist-900">
                  {p.name}
                </h3>
                <span className="shrink-0 text-[12.5px] tabular-nums text-mist-400">{p.year}</span>
              </div>
              <p className="mt-1.5 text-[14.5px] leading-[1.6] text-mist-600">{p.tagline}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
              {p.links && p.links.length > 0 && (
                <div className="mt-4 flex gap-4 text-[13.5px]">
                  {p.links.map((l) => (
                    <ExtLink key={l.href} href={l.href}>
                      {l.label} ↗
                    </ExtLink>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {open && <ProjectModal p={open} onClose={() => setOpenId(null)} />}
      </AnimatePresence>
    </section>
  );
}

function CoverCard({
  p,
  offset,
  n,
  reduceMotion,
  onSelect,
}: {
  p: Project;
  offset: number;
  n: number;
  reduceMotion: boolean;
  onSelect: () => void;
}) {
  const isActive = offset === 0;
  const slot = SLOTS[Math.abs(offset)] ?? HIDDEN;
  const sign = Math.sign(offset);

  // a card that wraps round from one end to the other jumps instead of
  // sliding across the middle of the stage
  const prev = useRef(offset);
  const wrapped = Math.abs(offset - prev.current) > n / 2;
  useEffect(() => {
    prev.current = offset;
  }, [offset]);

  const transition =
    reduceMotion || wrapped
      ? { duration: 0 }
      : { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.div
      aria-hidden={!isActive}
      onClick={onSelect}
      className={`relative cursor-pointer [grid-area:1/1] ${CARD_W} ${
        isActive ? "ring-1 ring-mist-200" : "ring-1 ring-accent-blue/50"
      } ${slot === HIDDEN ? "pointer-events-none" : ""}`}
      style={{ zIndex: slot.z }}
      initial={false}
      animate={{
        x: `${sign * slot.x}%`,
        scale: slot.scale,
        opacity: slot === HIDDEN ? 0 : 1,
      }}
      transition={transition}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-mist-100">
        {p.image ? (
          p.video && isActive ? (
            <DemoVideo
              src={p.video}
              poster={p.image.src}
              aria-label={p.image.alt}
              preload="metadata"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.image.src}
              alt={isActive ? p.image.alt : ""}
              width={p.image.width}
              height={p.image.height}
              loading={Math.abs(offset) <= 1 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover object-top"
            />
          )
        ) : (
          <div className="flex h-full items-center justify-center font-display text-[20px] text-mist-400">
            {p.name}
          </div>
        )}

        <button
          type="button"
          tabIndex={isActive ? 0 : -1}
          aria-haspopup="dialog"
          aria-label={`Details: ${p.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          className="absolute bottom-0 left-0 flex items-center gap-2 bg-accent-blue px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2f5de0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-[13px]"
        >
          <svg className="h-3 w-3 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
          </svg>
          Details
        </button>
      </div>

      {/* wash over the cards behind the centre one */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-paper"
        initial={false}
        animate={{ opacity: slot.veil }}
        transition={transition}
      />
    </motion.div>
  );
}

function ProjectModal({ p, onClose }: { p: Project; onClose: () => void }) {
  return (
    <Modal label={p.name} onClose={onClose}>
      {p.image && p.video ? (
        <DemoVideo
          src={p.video}
          poster={p.image.src}
          aria-label={p.image.alt}
          width={p.image.width}
          height={p.image.height}
          className="block h-auto w-full border-b border-mist-200"
        />
      ) : p.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.image.src}
          alt={p.image.alt}
          width={p.image.width}
          height={p.image.height}
          decoding="async"
          className="block h-auto w-full border-b border-mist-200"
        />
      )}

      <div className="p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pr-8">
          <h3 className="font-display text-[26px] font-medium leading-tight text-mist-900">
            {p.name}
          </h3>
          <span className="text-[12.5px] tabular-nums text-mist-400">
            {p.year} · {p.status}
          </span>
        </div>
        <p className="mt-2 text-[15px] leading-[1.7] text-mist-700">{p.tagline}</p>

        <div className="mt-6 space-y-5">
          {(
            [
              ["Problem", p.problem],
              ["Approach", p.approach],
              ["Outcome", p.outcome],
            ] as const
          ).map(([label, text]) => (
            <div key={label}>
              <h4 className="text-[12px] font-medium uppercase tracking-wider text-mist-400">
                {label}
              </h4>
              <p className="mt-1.5 text-[14.5px] leading-[1.7] text-mist-600">
                {text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>

        {p.links && p.links.length > 0 && (
          <div className="mt-5 flex gap-5 text-[14px]">
            {p.links.map((l) => (
              <ExtLink key={l.href} href={l.href}>
                {l.label} ↗
              </ExtLink>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

// shared popup window: closes on Escape, the × button or a click outside
function Modal({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  // close on Escape, lock page scroll, and move focus into the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  // render straight into <body>: the page content sits inside animated
  // (transformed) wrappers, which would otherwise trap a fixed overlay
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      />
      <motion.div
        className="relative max-h-[90svh] w-full max-w-[40rem] overflow-y-auto overscroll-contain rounded-2xl border border-mist-200 bg-paper shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)]"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="close"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-mist-200 bg-paper/90 text-[18px] leading-none text-mist-600 outline-none transition-colors hover:text-mist-900 focus-visible:border-mist-400 focus-visible:ring-2 focus-visible:ring-mist-200"
        >
          ×
        </button>
        {children}
      </motion.div>
    </div>,
    document.body,
  );
}
