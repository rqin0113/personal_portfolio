"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { profile, projects, type Project, type Highlight } from "@/lib/data";
import { PhotoRoll } from "@/components/terminal/PhotoRoll";

const ext = (u: string) =>
  u.startsWith("http") ? u : `https://${u.replace(/^\/+/, "")}`;

// ---- intro animation ----
// On first load the logo + name sit centered on a blank page, then fly to
// their spots (header logo, hero heading) while the rest of the site fades in.

const INTRO_HOLD_MS = 900; // how long the logo + name stay centered
const INTRO_EASE = [0.65, 0, 0.35, 1] as const;
const INTRO_MOVE = { duration: 0.9, ease: INTRO_EASE };

// only play once per page load (not again on client-side remounts)
let introPlayed = false;

function useIntro() {
  const reduceMotion = useReducedMotion();
  const [intro, setIntro] = useState(() => !introPlayed);

  useEffect(() => {
    if (!intro) return;
    introPlayed = true;
    // skip if the user prefers less motion or the browser restored a scroll position
    if (reduceMotion || window.scrollY > 0) {
      setIntro(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => setIntro(false), INTRO_HOLD_MS);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro]);

  return intro;
}

/** Fades its children in once the intro finishes. */
function Reveal({
  show,
  children,
  className = "",
  as: Tag = "div",
}: {
  show: boolean;
  children: ReactNode;
  className?: string;
  as?: "div" | "nav";
}) {
  return (
    <Tag
      className={`transition-[opacity,transform] delay-150 duration-700 ease-out motion-reduce:transition-none ${
        show ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"
      } ${className}`}
    >
      {children}
    </Tag>
  );
}

function IntroOverlay() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center gap-6"
    >
      <motion.img
        layoutId="intro-logo"
        transition={INTRO_MOVE}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        src="/logo.png"
        alt=""
        width={96}
        height={96}
        className="h-24 w-24"
      />
      <motion.span
        layoutId="intro-name"
        transition={INTRO_MOVE}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-block whitespace-nowrap font-display text-5xl font-semibold tracking-tight text-mist-900 sm:text-6xl"
      >
        {profile.name}
      </motion.span>
    </div>
  );
}

export function Home() {
  const [photoOpen, setPhotoOpen] = useState(false);
  const intro = useIntro();

  return (
    <div className="min-h-[100svh] bg-paper text-mist-800">
      {intro && <IntroOverlay />}
      <Header intro={intro} />
      <PhotoRoll open={photoOpen} onClose={() => setPhotoOpen(false)} />

      <main className="mx-auto max-w-[52rem] px-6 pb-20">
        <Hero intro={intro} onOpenPhotos={() => setPhotoOpen(true)} />
        <Reveal show={!intro}>
          <Projects />
        </Reveal>
      </main>

      <Reveal show={!intro}>
        <Footer />
      </Reveal>
    </div>
  );
}

// ---- chrome ----

function Header({ intro }: { intro: boolean }) {
  // show the name next to the logo once the page has been scrolled
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur transition-colors duration-700 ${
        intro
          ? "border-transparent bg-transparent"
          : "border-mist-200/70 bg-paper/85"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[52rem] items-center justify-between px-6">
        <a
          href="#top"
          aria-label={profile.name}
          className="flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-tight text-mist-900"
        >
          <span className="h-8 w-8 shrink-0">
            {!intro && (
              <motion.img
                layoutId="intro-logo"
                transition={INTRO_MOVE}
                src="/logo.png"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8"
              />
            )}
          </span>
          <span
            aria-hidden={!scrolled}
            className={`whitespace-nowrap transition-all duration-300 ${
              scrolled ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
            }`}
          >
            {profile.name}
          </span>
        </a>
        <Reveal show={!intro}>
          <ThemeToggle />
        </Reveal>
      </div>
    </header>
  );
}

function ThemeToggle() {
  const reduceMotion = useReducedMotion();
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "lights on" : "lights off"}
      className="group flex h-8 w-8 items-center justify-center rounded-full text-mist-500 transition-colors hover:bg-mist-100 hover:text-mist-900"
    >
      {dark !== null && (
        <motion.svg
          key={dark ? "sun" : "moon"}
          initial={reduceMotion ? false : { rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          {dark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          )}
        </motion.svg>
      )}
    </button>
  );
}

function Footer() {
  return (
    <footer className="border-t border-mist-200">
      <div className="mx-auto flex max-w-[52rem] flex-col gap-3 px-6 py-8 text-[13px] text-mist-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <div className="flex gap-5">
          <a href="#top" className="transition-colors hover:text-mist-900">
            back to top ↑
          </a>
        </div>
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
      className={`text-sage-700 underline decoration-sage-700/30 underline-offset-[3px] transition-colors hover:decoration-sage-700 ${className}`}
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

// ---- sections ----

function Hero({
  intro,
  onOpenPhotos,
}: {
  intro: boolean;
  onOpenPhotos: () => void;
}) {
  return (
    <section id="top" className="pb-12 pt-12 sm:pt-16">
      <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between sm:gap-12">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-mist-900 sm:text-5xl">
            {intro ? (
              // keeps the heading's space reserved while the intro plays
              <span className="invisible">{profile.name}</span>
            ) : (
              <motion.span
                layoutId="intro-name"
                transition={INTRO_MOVE}
                className="inline-block"
              >
                {profile.name}
              </motion.span>
            )}
          </h1>
          <Reveal show={!intro}>
            <ul className="mt-5 space-y-2.5 text-[16px] leading-[1.6] text-mist-800">
              {profile.highlights.map((h) => (
                <li
                  key={h.text}
                  className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-sage-500"
                >
                  <HighlightText h={h} />
                  {h.sub && (
                    <ul className="mt-1.5 space-y-1.5 text-[14.5px] text-mist-600">
                      {h.sub.map((s) => (
                        <li
                          key={s.text}
                          className="relative pl-5 before:absolute before:left-0.5 before:top-[0.8em] before:h-px before:w-2.5 before:bg-mist-400"
                        >
                          <HighlightText h={s} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* headshot with the contact icons centred beneath it */}
        <Reveal
          show={!intro}
          className="flex shrink-0 flex-row items-center gap-5 sm:flex-col sm:gap-4"
        >
          <Headshot onClick={onOpenPhotos} />
          <SocialLinks />
        </Reveal>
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
          <strong key={i} className="font-semibold">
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
  const items = [
    { label: "GitHub", href: ext(profile.github), icon: "github" as const },
    { label: "LinkedIn", href: ext(profile.linkedin), icon: "linkedin" as const },
    { label: `Email ${profile.email}`, href: `mailto:${profile.email}`, icon: "mail" as const },
  ];
  return (
    <ul className="flex gap-2.5">
      {items.map((it) => {
        const isMail = it.icon === "mail";
        return (
          <li key={it.icon}>
            <a
              href={it.href}
              target={isMail ? undefined : "_blank"}
              rel={isMail ? undefined : "noopener noreferrer"}
              aria-label={it.label}
              title={isMail ? profile.email : it.label}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-mist-200 bg-mist-50 text-mist-600 transition-all duration-200 hover:-translate-y-0.5 hover:border-sage-500/50 hover:text-sage-700 hover:shadow-[0_4px_12px_-4px_rgba(43,42,39,0.15)]"
            >
              {isMail ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                  <path d="m3 6.5 9 6.5 9-6.5" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d={ICON_PATHS[it.icon]} />
                </svg>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function Headshot({ onClick }: { onClick: () => void }) {
  const cls = "h-24 w-24 shrink-0 rounded-full sm:h-36 sm:w-36";
  if (profile.headshot) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label="Open photo roll"
        className="group relative block rounded-full"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.headshot}
          alt={`Headshot of ${profile.name}`}
          className={`${cls} border border-mist-200 object-cover transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-[1.04]`}
        />
        <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full border border-mist-200 bg-paper px-2.5 py-0.5 font-mono text-[11px] text-mist-600 opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          psst… click me :)
        </span>
      </button>
    );
  }
  // placeholder until a photo is added — set profile.headshot in data.ts
  return (
    <div
      aria-hidden
      className={`${cls} flex items-center justify-center border border-dashed border-mist-300 bg-mist-100 text-[12px] text-mist-400`}
    >
      headshot
    </div>
  );
}

function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="scroll-mt-20">
      <h2
        id="projects-heading"
        className="mb-6 flex items-center gap-3 text-[12px] font-medium uppercase tracking-wider text-mist-400"
      >
        Projects
        <span aria-hidden className="h-px flex-1 bg-mist-200" />
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

function ProjectCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <article
        onClick={() => setOpen(true)}
        onPointerEnter={() => {
          if (p.image) new Image().src = p.image.src;
        }}
        className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-mist-200 bg-mist-50 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-mist-300 hover:shadow-[0_10px_30px_-12px_rgba(43,42,39,0.18)]"
      >
        {/* fixed-ratio thumbnail so cards line up whatever the screenshot's size */}
        <div className="relative aspect-[16/10] overflow-hidden border-b border-mist-200 bg-mist-100">
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.image.src}
              alt={p.image.alt}
              width={p.image.width}
              height={p.image.height}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-[18px] text-mist-400">
              {p.name}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-[17px] font-semibold tracking-tight text-mist-900">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(true);
                }}
                aria-haspopup="dialog"
                className="text-left"
              >
                {p.name}
              </button>
            </h3>
            <span className="shrink-0 font-mono text-[12px] text-mist-400">{p.year}</span>
          </div>
          <p className="mt-1.5 text-[14.5px] leading-[1.6] text-mist-600">{p.tagline}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>

          {p.links && p.links.length > 0 && (
            <div className="mt-auto flex gap-4 pt-4 text-[13.5px]">
              {p.links.map((l) => (
                <span key={l.href} onClick={(e) => e.stopPropagation()}>
                  <ExtLink href={l.href}>{l.label} ↗</ExtLink>
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      <AnimatePresence>
        {open && <ProjectModal p={p} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function ProjectModal({ p, onClose }: { p: Project; onClose: () => void }) {
  return (
    <Modal label={p.name} onClose={onClose}>
      {p.image && (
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
          <h3 className="font-display text-[22px] font-semibold tracking-tight text-mist-900">
            {p.name}
          </h3>
          <span className="font-mono text-[12px] text-mist-400">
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
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-mist-200 bg-paper/90 text-[18px] leading-none text-mist-600 transition-colors hover:text-mist-900"
        >
          ×
        </button>
        {children}
      </motion.div>
    </div>,
    document.body,
  );
}
