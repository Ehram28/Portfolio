"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLiveContent } from "@/lib/use-live-content";
import type { SkillCategoryItem } from "@/lib/portfolio-data";

// Corner slots for the first four pinned categories; any extra
// categories flow in a row beneath the board.
const PIN_POSITIONS = [
  "left-4 top-4 sm:left-6 sm:top-6",
  "right-4 top-4 sm:right-6 sm:top-6",
  "bottom-4 left-4 sm:bottom-6 sm:left-6",
  "bottom-4 right-4 sm:bottom-6 sm:right-6",
] as const;

const PIN_ROTATIONS = [-2, 1.6, 1.4, -1.8] as const;

// Approximate card centers (percent) so the strings meet the pins.
const STRING_TARGETS = [
  { x: 22, y: 20 },
  { x: 78, y: 20 },
  { x: 22, y: 80 },
  { x: 78, y: 80 },
] as const;

const EXHIBIT_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

// Types the command out character by character, then reveals output.
// Reduced motion (or no category) shows everything instantly.
function useTypedCommand(command: string, reducedMotion: boolean) {
  const [typed, setTyped] = useState(reducedMotion ? command : "");
  const [done, setDone] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setTyped(command);
      setDone(true);
      return;
    }
    setTyped("");
    setDone(false);
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(command.slice(0, index));
      if (index >= command.length) {
        window.clearInterval(timer);
        setDone(true);
      }
    }, 34);
    return () => window.clearInterval(timer);
  }, [command, reducedMotion]);

  return { typed, done };
}

function chunkSkills(skills: string[], perLine = 3): string[] {
  const lines: string[] = [];
  for (let i = 0; i < skills.length; i += perLine) {
    lines.push(skills.slice(i, i + perLine).join(" · "));
  }
  return lines;
}

export function SkillsSection() {
  const portfolioData = useLiveContent();
  const categories = portfolioData.skillCategories;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  // Live data can shrink the list after a save; never point past it.
  const safeIndex =
    categories.length === 0
      ? 0
      : Math.min(selectedIndex, categories.length - 1);
  const selected: SkillCategoryItem | undefined = categories[safeIndex];

  const command = selected ? `skills --${selected.command}` : "";
  const { typed, done } = useTypedCommand(command, reducedMotion);
  const outputLines = useMemo(
    () => (selected ? chunkSkills(selected.skills) : []),
    [selected]
  );

  const pinned = categories.slice(0, 4);
  const overflow = categories.slice(4);

  return (
    <section
      id="skills"
      className="section-divider section-shell !py-20 lg:!py-24"
    >
      {/* Section heading */}
      <div className="mb-8">
        <p className="section-kicker">Skills</p>
        <h2 className="section-title">Capability Case File</h2>
        <p className="mono mt-3 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          Select a pinned category / terminal readout
        </p>
      </div>

      <div className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-10">
        {/* ================================================== */}
        {/* LEFT: EVIDENCE BOARD */}
        {/* ================================================== */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="glass-panel relative overflow-hidden p-4 sm:p-6"
        >
          {/* Board surface: faint dot grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />

          <div className="relative flex items-center justify-between">
            <p className="mono text-[9px] uppercase tracking-[0.18em] text-accent-300">
              Evidence Board
            </p>
            <p className="mono text-[9px] uppercase tracking-[0.15em] text-zinc-500">
              Case: DFIR + Engineering
            </p>
          </div>

          <div className="relative mt-2 min-h-[430px] sm:min-h-[460px]">
            {/* Strings from the center card to each pin */}
            <svg
              aria-hidden="true"
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {pinned.map((category, index) => (
                <line
                  key={category.name}
                  x1="50"
                  y1="50"
                  x2={STRING_TARGETS[index].x}
                  y2={STRING_TARGETS[index].y}
                  stroke={
                    index === safeIndex
                      ? "rgba(94,234,212,0.65)"
                      : "rgba(148,163,184,0.28)"
                  }
                  strokeWidth={index === safeIndex ? 0.45 : 0.3}
                  strokeDasharray="1.6 1.2"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            {/* Center card */}
            <div className="absolute left-1/2 top-1/2 z-10 w-[52%] max-w-[220px] -translate-x-1/2 -translate-y-1/2">
              <div className="soft-card rounded-2xl border border-accent-300/30 px-4 py-5 text-center shadow-[0_0_36px_rgba(45,212,191,0.14)]">
                <span
                  aria-hidden="true"
                  className="mx-auto mb-3 block h-2.5 w-2.5 rounded-full bg-accent-300 shadow-[0_0_10px_rgba(94,234,212,0.9)]"
                />
                <p className="text-base font-semibold leading-snug text-zinc-100">
                  {portfolioData.fullName}
                </p>
                <p className="mono mt-1.5 text-[9px] uppercase tracking-[0.2em] text-accent-300">
                  DFIR
                </p>
                <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-400">
                  {portfolioData.role}
                </p>
              </div>
            </div>

            {/* Pinned category cards */}
            {pinned.map((category, index) => {
              const active = index === safeIndex;
              return (
                <motion.button
                  key={`${category.name}-${index}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedIndex(index)}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  animate={{
                    rotate: active ? 0 : PIN_ROTATIONS[index],
                    scale: active ? 1.04 : 1,
                  }}
                  whileHover={{ rotate: 0, scale: active ? 1.04 : 1.03 }}
                  className={`absolute z-20 w-[43%] max-w-[200px] rounded-xl border px-3.5 pb-3.5 pt-4 text-left backdrop-blur transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300/70 ${PIN_POSITIONS[index]} ${
                    active
                      ? "border-accent-300/70 bg-accent-400/10 shadow-[0_0_28px_rgba(45,212,191,0.22)]"
                      : "border-white/12 bg-black/25 hover:border-accent-300/40"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full ${
                      active
                        ? "bg-accent-300 shadow-[0_0_8px_rgba(94,234,212,0.9)]"
                        : "bg-zinc-400/80"
                    }`}
                  />
                  <span className="mono block text-[8px] uppercase tracking-[0.2em] text-zinc-500">
                    Exhibit {EXHIBIT_LETTERS[index] ?? index + 1}
                  </span>
                  <span
                    className={`mt-1 block text-sm font-semibold leading-snug ${
                      active ? "text-accent-300" : "text-zinc-100"
                    }`}
                  >
                    {category.name}
                  </span>
                  <span className="mono mt-1 block text-[9px] uppercase tracking-[0.14em] text-zinc-500">
                    {category.skills.length} skills
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Extra categories beyond the four pins */}
          {overflow.length > 0 ? (
            <div className="relative mt-2 flex flex-wrap gap-2">
              {overflow.map((category, offset) => {
                const index = offset + 4;
                const active = index === safeIndex;
                return (
                  <button
                    key={`${category.name}-${index}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedIndex(index)}
                    className={`rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300/70 ${
                      active
                        ? "border-accent-300/70 bg-accent-400/10 text-accent-300"
                        : "border-white/15 text-zinc-300 hover:border-accent-300/40 hover:text-accent-300"
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          ) : null}
        </motion.div>

        {/* ================================================== */}
        {/* RIGHT: TERMINAL PANEL */}
        {/* ================================================== */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#050b14] shadow-[0_18px_50px_rgba(2,8,23,0.42)]"
        >
          {/* Title bar */}
          <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
            <span aria-hidden="true" className="flex gap-2">
              <span className="h-3 w-3 rounded-full bg-[#f87171]/80" />
              <span className="h-3 w-3 rounded-full bg-[#fbbf24]/80" />
              <span className="h-3 w-3 rounded-full bg-[#34d399]/80" />
            </span>
            <p className="mono truncate text-[11px] tracking-[0.08em] text-zinc-400">
              ~/rizwan/skills — zsh
            </p>
            <span className="ml-auto flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-300 shadow-[0_0_8px_rgba(94,234,212,0.9)]" />
              <span className="mono text-[8px] uppercase tracking-[0.15em] text-zinc-500">
                Live
              </span>
            </span>
          </div>

          {/* Terminal body — fixed minimum height so switching
              categories never makes the layout jump. */}
          <div className="mono flex-1 px-5 py-5 text-[13px] leading-relaxed sm:px-6 sm:text-sm">
            <div className="min-h-[320px] sm:min-h-[360px]">
              {selected ? (
                <>
                  {/* Screen readers get the full readout at once. */}
                  <p className="sr-only">
                    {selected.name}: {selected.summary} Skills:{" "}
                    {selected.skills.join(", ")}.
                  </p>
                  <div aria-hidden="true">
                    <p className="text-zinc-100">
                      <span className="text-accent-300">$</span> {typed}
                      {!done ? (
                        <span className="ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-accent-300/90" />
                      ) : null}
                    </p>

                    <AnimatePresence mode="wait">
                      {done ? (
                        <motion.div
                          key={selected.command}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.25,
                          }}
                        >
                          <p className="mt-4 text-zinc-300">
                            {selected.summary}
                          </p>
                          <div className="mt-4 space-y-1.5">
                            {outputLines.map((line, index) => (
                              <motion.p
                                key={line}
                                initial={{
                                  opacity: reducedMotion ? 1 : 0,
                                  x: reducedMotion ? 0 : -6,
                                }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: reducedMotion ? 0 : index * 0.09,
                                }}
                                className="text-zinc-200"
                              >
                                <span className="text-accent-300">&gt;</span>{" "}
                                {line}
                              </motion.p>
                            ))}
                          </div>
                          <p className="mt-5 text-zinc-100">
                            <span className="text-accent-300">$</span>{" "}
                            <motion.span
                              aria-hidden="true"
                              animate={
                                reducedMotion
                                  ? { opacity: 1 }
                                  : { opacity: [1, 0, 1] }
                              }
                              transition={{
                                duration: 1.1,
                                repeat: Infinity,
                                ease: "linear",
                              }}
                              className="inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-accent-300/90"
                            />
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <p className="text-zinc-400">
                  <span className="text-accent-300">$</span> skills
                  <span className="mt-3 block text-zinc-500">
                    No categories pinned yet.
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Footer hint */}
          <div className="border-t border-white/10 bg-white/[0.02] px-5 py-3 sm:px-6">
            <p className="mono text-[9px] uppercase tracking-[0.16em] text-zinc-500">
              {selected
                ? `Exhibit ${EXHIBIT_LETTERS[safeIndex] ?? safeIndex + 1} · ${selected.name} · ${selected.skills.length} skills loaded`
                : "Awaiting selection"}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Full capability index — every skill stays readable at a glance */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="mt-8"
      >
        <p className="mono mb-3 text-[9px] uppercase tracking-[0.18em] text-zinc-500">
          Full capability index
        </p>
        <div className="flex flex-wrap gap-2">
          {portfolioData.skills.map((skill) => (
            <span
              key={skill}
              className="tag-pill border border-accent-300/15 bg-accent-300/[0.025]"
            >
              {skill}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
