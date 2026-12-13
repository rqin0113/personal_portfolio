"use client";

import { Fragment, ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  profile,
  experience,
  projects,
  awards,
  teaching,
  research,
  education,
  type Project,
  type Experience as ExperienceEntry,
} from "@/lib/data";
import { PhotoRoll } from "@/components/terminal/PhotoRoll";

const ext = (u: string) =>
  u.startsWith("http") ? u : `https://${u.replace(/^\/+/, "")}`;

const NAV = [
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "academic", label: "Academic" },
  { id: "awards", label: "Awards" },
];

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
  const [tab, setTab] = useState<string>(NAV[0].id);
  const tabsAnchor = useRef<HTMLDivElement>(null);

  // keep the active tab in the URL hash so links like /#projects work
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      if (NAV.some((n) => n.id === h)) setTab(h);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const selectTab = (id: string) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
    // if the reader has scrolled past the tab bar, bring it back to the top
    const el = tabsAnchor.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-[100svh] bg-paper text-mist-800">
      {intro && <IntroOverlay />}
      <Header intro={intro} />
      <PhotoRoll open={photoOpen} onClose={() => setPhotoOpen(false)} />

      <main className="mx-auto max-w-[44rem] px-6 pb-16">
        <Hero intro={intro} onOpenPhotos={() => setPhotoOpen(true)} />
        <Reveal show={!intro}>
          <div ref={tabsAnchor} className="scroll-mt-14" />
          <Tabs active={tab} onSelect={selectTab} />
          {/* re-keyed per tab so the fade replays; CSS handles reduced motion */}
          <div key={tab} className="animate-tab-in">
            {tab === "experience" && <Experience />}
            {tab === "research" && <Research />}
            {tab === "projects" && <Projects />}
            {tab === "academic" && <AcademicInvolvement />}
            {tab === "awards" && <Awards />}
          </div>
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
      <div className="mx-auto flex h-14 max-w-[44rem] items-center justify-between px-6">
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

/** "3:42 pm" in Waterloo, ticking once a minute. Empty until mounted. */
function useWaterlooTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Toronto",
    });
    const tick = () => setTime(fmt.format(new Date()).replace(/\./g, "").toLowerCase());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function Footer() {
  return (
    <footer className="border-t border-mist-200">
      <div className="mx-auto flex max-w-[44rem] flex-col gap-3 px-6 py-8 text-[13px] text-mist-500 sm:flex-row sm:items-center sm:justify-between">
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

function Tabs({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (id: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="sticky top-14 z-30 -mx-6 border-b border-mist-200 bg-paper/85 px-6 backdrop-blur">
      <div
        role="tablist"
        aria-label="Sections"
        className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {NAV.map((n) => {
          const on = n.id === active;
          return (
            <button
              key={n.id}
              type="button"
              role="tab"
              id={`tab-${n.id}`}
              aria-selected={on}
              aria-controls={`panel-${n.id}`}
              onClick={() => onSelect(n.id)}
              className={`relative inline-flex shrink-0 flex-col whitespace-nowrap py-3 text-[14px] transition-colors duration-200 ${
                on ? "font-medium text-mist-900" : "text-mist-500 hover:text-mist-900"
              }`}
            >
              {n.label}
              {/* invisible bold copy reserves the bold width so tabs don't shift */}
              <span aria-hidden className="invisible h-0 overflow-hidden font-medium">
                {n.label}
              </span>
              {on && (
                <motion.span
                  layoutId="tab-underline"
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-mist-900"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 40 }
                  }
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={`panel-${id}`}
      role="tabpanel"
      aria-labelledby={`tab-${id}`}
      className="py-10"
    >
      {/* the tab bar already names the section on screen */}
      <h2 className="sr-only">{title}</h2>
      {children}
    </section>
  );
}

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

function Highlighted({ text, phrases }: { text: string; phrases: string[] }) {
  const esc = phrases
    .filter(Boolean)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!esc.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${esc.join("|")})`));
  return (
    <>
      {parts.map((part, i) =>
        phrases.includes(part) ? (
          <mark
            key={i}
            className="whitespace-nowrap box-decoration-clone bg-transparent bg-[linear-gradient(transparent_55%,rgb(var(--mark))_55%)] px-0.5 font-medium text-mist-900"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Linked({
  text,
  links,
}: {
  text: string;
  links: { text: string; href: string }[];
}) {
  const hit = links.find((l) => text.includes(l.text));
  if (!hit) return <>{text}</>;
  const at = text.indexOf(hit.text);
  return (
    <>
      {text.slice(0, at)}
      <ExtLink href={hit.href}>{hit.text}</ExtLink>
      <Linked text={text.slice(at + hit.text.length)} links={links} />
    </>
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
  const time = useWaterlooTime();

  return (
    <section id="top" className="pb-10 pt-12 sm:pt-16">
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Reveal show={!intro}>
            <p className="mb-2 font-mono text-[13px] text-mist-500">
              hi there <span className="wave wave-once" aria-hidden>👋</span>{" "}
              i&apos;m
            </p>
          </Reveal>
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
            <p className="mt-3 flex items-center gap-2 font-mono text-[12.5px] text-mist-500">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage-500 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-sage-500" />
              </span>
              waterloo, on{time && <> · {time}</>}
            </p>
            <p className="mt-3 text-[16px] text-mist-500">
              Currently{" "}
              {profile.currently.map((c, i) => (
                <Fragment key={i}>
                  {i > 0 && " and "}
                  <Linked text={c} links={profile.currentlyLinks} />
                </Fragment>
              ))}
              .
            </p>
          </Reveal>
        </div>
        <Reveal show={!intro} className="shrink-0">
          <Headshot onClick={onOpenPhotos} />
        </Reveal>
      </div>

      <Reveal show={!intro}>
        <div className="mt-5 space-y-4 text-[16.5px] leading-[1.75] text-mist-700">
          {profile.intro.map((p, i) => (
            <p key={i}>
              <Highlighted text={p} phrases={profile.introHighlight} />
            </p>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px]">
          <ExtLink href={ext(profile.github)}>GitHub</ExtLink>
          <ExtLink href={ext(profile.linkedin)}>LinkedIn</ExtLink>
          <ExtLink href={`mailto:${profile.email}`}>{profile.email}</ExtLink>
        </div>
      </Reveal>
    </section>
  );
}

function Headshot({ onClick }: { onClick: () => void }) {
  const cls = "h-28 w-28 shrink-0 rounded-full sm:h-32 sm:w-32";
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

function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="space-y-5">
        {experience.map((e) => (
          <ExperienceItem key={e.company + e.role + e.period} e={e} />
        ))}
      </ol>
    </Section>
  );
}

function ExperienceItem({ e }: { e: ExperienceEntry }) {
  const [open, setOpen] = useState(false);
  // entries with nothing beyond the summary don't need a popup
  const hasDetails = e.bullets.length > 0;

  return (
    <li>
      <article
        onClick={hasDetails ? () => setOpen(true) : undefined}
        className={`rounded-xl border border-mist-200 bg-mist-50 p-6 transition-[box-shadow,border-color] duration-200 ${
          hasDetails
            ? "cursor-pointer hover:border-mist-300 hover:shadow-[0_2px_16px_-6px_rgba(43,42,39,0.08)]"
            : ""
        }`}
      >
        <ExperienceHeading e={e} size="card" />
        <p className="mt-3 text-[15px] leading-[1.7] text-mist-700">{e.summary}</p>
        {e.note && (
          <p className="mt-2 font-mono text-[12px] uppercase tracking-wide text-mist-400">
            {e.note}
          </p>
        )}

        {(hasDetails || e.companyUrl) && (
          <div className="mt-5 flex gap-5 text-[14px]">
            {hasDetails && (
              <button
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  setOpen(true);
                }}
                aria-haspopup="dialog"
                className="text-mist-600 transition-colors hover:text-mist-900"
              >
                View details →
              </button>
            )}
            {e.companyUrl && (
              <span onClick={(ev) => ev.stopPropagation()}>
                <ExtLink href={e.companyUrl}>{e.company} ↗</ExtLink>
              </span>
            )}
          </div>
        )}
      </article>

      <AnimatePresence>
        {open && (
          <Modal label={`${e.role}, ${e.company}`} onClose={() => setOpen(false)}>
            <div className="p-6 sm:p-7">
              <div className="pr-8">
                <ExperienceHeading e={e} size="modal" />
              </div>
              <p className="mt-4 text-[15px] leading-[1.7] text-mist-700">{e.summary}</p>
              {e.note && (
                <p className="mt-2 font-mono text-[12px] uppercase tracking-wide text-mist-400">
                  {e.note}
                </p>
              )}
              <h4 className="mt-6 text-[12px] font-medium uppercase tracking-wider text-mist-400">
                Details
              </h4>
              <ul className="mt-2 space-y-2.5">
                {e.bullets.map((b, j) => (
                  <li
                    key={j}
                    className="relative pl-4 text-[14.5px] leading-[1.7] text-mist-600 before:absolute before:left-0 before:top-[0.75em] before:h-px before:w-2 before:bg-mist-400"
                  >
                    <Linked text={b} links={e.links ?? []} />
                  </li>
                ))}
              </ul>
              {e.companyUrl && (
                <div className="mt-6 text-[14px]">
                  <ExtLink href={e.companyUrl}>{e.company} ↗</ExtLink>
                </div>
              )}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </li>
  );
}

function ExperienceHeading({
  e,
  size,
}: {
  e: ExperienceEntry;
  size: "card" | "modal";
}) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3
          className={`font-display font-semibold tracking-tight text-mist-900 ${
            size === "modal" ? "text-[22px]" : "text-[18px]"
          }`}
        >
          {e.company}
        </h3>
        <span className="font-mono text-[12px] text-mist-400">{e.period}</span>
      </div>
      <p className="mt-1 text-[14.5px] text-mist-600">
        {e.role}
        {e.location && <span className="text-mist-400"> · {e.location}</span>}
      </p>
    </>
  );
}

function Subheading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-5 flex items-center gap-3 text-[12px] font-medium uppercase tracking-wider text-mist-400">
      {children}
      <span aria-hidden className="h-px flex-1 bg-mist-200" />
    </h3>
  );
}

function AcademicInvolvement() {
  return (
    <Section id="academic" title="Academic Involvement">
      <div className="space-y-12">
        <div>
          <Subheading>Relevant Coursework</Subheading>
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {education.coursework.map((c) => (
              <li
                key={c}
                className="relative pl-4 text-[15px] leading-[1.6] text-mist-700 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-sage-500"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Subheading>Teaching Experience</Subheading>
          <ol className="space-y-5">
            {teaching.map((e) => (
              <ExperienceItem key={e.company + e.role + e.period} e={e} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}

// research entries also live in `projects` (status "research"); the homepage
// shows them via `research` instead
const otherProjects = projects.filter((p) => p.status !== "research");

function Research() {
  return (
    <Section id="research" title="Research">
      <ol className="space-y-5">
        {research.map((e) => (
          <ExperienceItem key={e.company + e.role + e.period} e={e} />
        ))}
      </ol>
    </Section>
  );
}

function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="space-y-5">
        {otherProjects.map((p) => (
          <ProjectCard key={p.id} p={p} />
        ))}
      </div>
    </Section>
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
        className="cursor-pointer rounded-xl border border-mist-200 bg-mist-50 p-6 transition-[box-shadow,border-color] duration-200 hover:border-mist-300 hover:shadow-[0_2px_16px_-6px_rgba(43,42,39,0.08)]"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-[18px] font-semibold tracking-tight text-mist-900">
            {p.name}
          </h3>
          <span className="font-mono text-[12px] text-mist-400">
            {p.year} · {p.status}
          </span>
        </div>
        <p className="mt-2 text-[15px] leading-[1.7] text-mist-700">{p.tagline}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>

        <div className="mt-5 flex gap-5 text-[14px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(true);
            }}
            aria-haspopup="dialog"
            className="text-mist-600 transition-colors hover:text-mist-900"
          >
            View project →
          </button>
          {p.links?.map((l) => (
            <span key={l.href} onClick={(e) => e.stopPropagation()}>
              <ExtLink href={l.href}>{l.label} ↗</ExtLink>
            </span>
          ))}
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

function Awards() {
  return (
    <Section id="awards" title="Awards">
      <ul className="space-y-4">
        {awards.map((a) => (
          <li
            key={a.contest}
            className="grid gap-1 sm:grid-cols-[9.5rem_1fr] sm:gap-6"
          >
            <div className="pt-0.5 font-mono text-[12px] uppercase tracking-wide text-mist-400">
              {a.year}
            </div>
            <div>
              <h3 className="text-[16.5px] font-medium text-mist-900">
                {a.contest}
              </h3>
              <p className="mt-0.5 text-[13.5px] text-mist-500">{a.honour}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
