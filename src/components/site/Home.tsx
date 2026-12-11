"use client";

import { Fragment, ReactNode, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  profile,
  experience,
  projects,
  awards,
  teaching,
  research,
  education,
  skillGroups,
  hobbies,
  music,
  quotes,
  type Project,
  type Experience as ExperienceEntry,
} from "@/lib/data";
import { PhotoRoll } from "@/components/terminal/PhotoRoll";

const ext = (u: string) =>
  u.startsWith("http") ? u : `https://${u.replace(/^\/+/, "")}`;

// personal section is hidden for now — flip to true to bring it back
const SHOW_PERSONAL = false;

const NAV = [
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "academic", label: "Academic" },
  { id: "skills", label: "Skills" },
  { id: "awards", label: "Awards" },
  ...(SHOW_PERSONAL ? [{ id: "personal", label: "Personal" }] : []),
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

  return (
    <div className="min-h-[100svh] bg-[var(--paper)] text-mist-800">
      {intro && <IntroOverlay />}
      <Header intro={intro} />
      {SHOW_PERSONAL && (
        <PhotoRoll open={photoOpen} onClose={() => setPhotoOpen(false)} />
      )}

      <main className="mx-auto max-w-[44rem] px-6 pb-24">
        <Hero intro={intro} />
        <Reveal show={!intro}>
          <Experience />
          <Research />
          <Projects />
          <AcademicInvolvement />
          <Skills />
          <Awards />
          {SHOW_PERSONAL && (
            <Personal onOpenPhotos={() => setPhotoOpen(true)} />
          )}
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
          : "border-mist-200/70 bg-[var(--paper)]/85"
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
        <Reveal show={!intro} as="nav" className="hidden gap-6 sm:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="text-[13.5px] text-mist-500 transition-colors hover:text-mist-900"
            >
              {n.label}
            </a>
          ))}
        </Reveal>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-mist-200">
      <div className="mx-auto flex max-w-[44rem] flex-col gap-2 px-6 py-8 text-[13px] text-mist-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} {profile.name}</span>
      </div>
    </footer>
  );
}

// ---- building blocks ----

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
    <section id={id} className="border-t border-mist-200 py-14">
      <h2 className="mb-8 font-display text-[22px] font-semibold tracking-tight text-mist-900">
        {title}
      </h2>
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
            className="whitespace-nowrap box-decoration-clone bg-transparent bg-[linear-gradient(transparent_55%,rgb(207_223_211)_55%)] px-0.5 font-medium text-mist-900"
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

function Hero({ intro }: { intro: boolean }) {
  return (
    <section id="top" className="pb-14 pt-16 sm:pt-24">
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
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
          <Headshot />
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

function Headshot() {
  const cls = "h-28 w-28 shrink-0 rounded-full sm:h-32 sm:w-32";
  if (profile.headshot) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.headshot}
        alt={`Headshot of ${profile.name}`}
        className={`${cls} border border-mist-200 object-cover`}
      />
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
      <ol className="space-y-12">
        {experience.map((e) => (
          <ExperienceItem key={e.company + e.role} e={e} />
        ))}
      </ol>
    </Section>
  );
}

function ExperienceItem({ e }: { e: ExperienceEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="grid gap-2 sm:grid-cols-[9.5rem_1fr] sm:gap-6">
      <div className="pt-0.5 font-mono text-[12px] uppercase tracking-wide text-mist-400">
        {e.period}
      </div>
      <div>
        <h3 className="text-[16.5px] font-medium text-mist-900">
          {e.role}
          <span className="text-mist-400"> · </span>
          {e.companyUrl ? (
            <ExtLink href={e.companyUrl}>{e.company}</ExtLink>
          ) : (
            e.company
          )}
        </h3>
        {e.location && (
          <p className="mt-0.5 text-[13.5px] text-mist-500">{e.location}</p>
        )}
        <p className="mt-3 text-[15px] leading-[1.7] text-mist-700">
          {e.summary}
        </p>
        {e.note && (
          <p className="mt-2 font-mono text-[12px] uppercase tracking-wide text-mist-400">
            {e.note}
          </p>
        )}
        {open && (
          <ul className="mt-3 space-y-2">
            {e.bullets.map((b, j) => (
              <li
                key={j}
                className="relative pl-4 text-[14.5px] leading-[1.65] text-mist-600 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-mist-400"
              >
                <Linked text={b} links={e.links ?? []} />
              </li>
            ))}
          </ul>
        )}
        {e.bullets.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-3 text-[14px] text-mist-600 transition-colors hover:text-mist-900"
          >
            {open ? "Show less ↑" : "Read more ↓"}
          </button>
        )}
      </div>
    </li>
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
          <ol className="space-y-12">
            {teaching.map((e) => (
              <ExperienceItem key={e.company + e.role} e={e} />
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}

// alternate tag styling per category so the groups are easy to tell apart
const SKILL_STYLES = [
  { dot: "bg-mist-500", tag: "border-mist-200 bg-mist-100 text-mist-700" },
  { dot: "bg-sage-500", tag: "border-sage-200 bg-sage-100 text-sage-700" },
];

function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="grid gap-5 sm:grid-cols-2">
        {skillGroups.map((g, i) => {
          const style = SKILL_STYLES[i % SKILL_STYLES.length];
          return (
            <div
              key={g.group}
              className="rounded-xl border border-mist-200 bg-mist-50 p-5"
            >
              <h3 className="mb-4 flex items-center gap-2 text-[14.5px] font-medium text-mist-900">
                <span aria-hidden className={`h-2 w-2 rounded-full ${style.dot}`} />
                {g.group}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <li
                    key={s}
                    className={`rounded-md border px-2 py-0.5 text-[13px] ${style.tag}`}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// research entries also live in `projects` (status "research") so the terminal
// view still lists them; the homepage shows them via `research` instead
const otherProjects = projects.filter((p) => p.status !== "research");

function Research() {
  return (
    <Section id="research" title="Research">
      <ol className="space-y-12">
        {research.map((e) => (
          <ExperienceItem key={e.company + e.role} e={e} />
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
    <article className="rounded-xl border border-mist-200 bg-mist-50 p-6 transition-shadow hover:shadow-[0_2px_16px_-6px_rgba(43,42,39,0.08)]">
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

      {open && (
        <div className="mt-6 space-y-5 border-t border-mist-100 pt-5">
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
      )}

      <div className="mt-5 flex gap-5 text-[14px]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="text-mist-600 transition-colors hover:text-mist-900"
        >
          {open ? "Show less ↑" : "Read more ↓"}
        </button>
        {p.links?.map((l) => (
          <ExtLink key={l.href} href={l.href}>
            {l.label} ↗
          </ExtLink>
        ))}
      </div>
    </article>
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

function Personal({ onOpenPhotos }: { onOpenPhotos: () => void }) {
  const [mbti, setMbti] = useState(false);
  const [curlingPhoto, setCurlingPhoto] = useState(false);

  return (
    <Section id="personal" title="Outside of code">
      <ul className="space-y-4">
        {hobbies.map((h) => {
          const isPsych = h.includes("psychology");
          const isCurling = h.includes("curling");
          const isFood = h.includes("Ngogo");
          const text = h.replace(/\s*\(click to reveal\)/, "");
          return (
            <li key={h} className="text-[15px] leading-[1.7] text-mist-700">
              {text}
              {isPsych && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => setMbti(true)}
                    className="text-sage-700 underline decoration-sage-700/30 underline-offset-[3px] hover:decoration-sage-700"
                  >
                    {mbti ? "ISTJ 🔍" : "reveal"}
                  </button>
                </>
              )}
              {isFood && (
                <>
                  {" "}
                  <ExtLink href="https://maps.app.goo.gl/cLUo9M147xyzwrtBA">
                    map ↗
                  </ExtLink>
                </>
              )}
              {isCurling && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => setCurlingPhoto((v) => !v)}
                    className="text-sage-700 underline decoration-sage-700/30 underline-offset-[3px] hover:decoration-sage-700"
                  >
                    {curlingPhoto ? "hide photo" : "see photo"}
                  </button>
                  {curlingPhoto && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src="/curling.jpg"
                      alt="Curling with the UW Curling Club"
                      className="mt-3 block h-56 w-56 rounded-lg object-cover"
                    />
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onOpenPhotos}
        className="mt-6 rounded-lg border border-mist-200 bg-mist-50 px-4 py-2 text-[14px] text-mist-700 transition-colors hover:border-mist-300 hover:text-mist-900"
      >
        📷 View photo roll
      </button>

      <div className="mt-12 grid gap-10 sm:grid-cols-2">
        <div>
          <h3 className="mb-4 text-[12px] font-medium uppercase tracking-wider text-mist-400">
            On rotation
          </h3>
          <ul className="space-y-2.5">
            {music.map((t) => (
              <li key={t.url} className="text-[14.5px]">
                <a
                  href={t.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <span className="text-mist-800 group-hover:text-sage-700">
                    {t.title}
                  </span>
                  <span className="text-mist-400"> — {t.artist}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-[12px] font-medium uppercase tracking-wider text-mist-400">
            Lines I keep coming back to
          </h3>
          <ul className="space-y-4">
            {quotes.map((q) => (
              <li key={q.text}>
                <blockquote className="border-l-2 border-mist-200 pl-3 text-[14.5px] italic leading-[1.65] text-mist-700">
                  {q.text}
                </blockquote>
                {q.by && (
                  <p className="mt-1 pl-3 text-[12.5px] text-mist-400">
                    {q.by.trim()}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
