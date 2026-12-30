"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { CertificationItem } from "@/lib/portfolio-data";
import { useLiveContent } from "@/lib/use-live-content";

function hasLink(href: string | undefined): href is string {
  return Boolean(href && href !== "#");
}

export function CertificationsSection() {
  const { certifications } = useLiveContent();
  const [selected, setSelected] = useState<CertificationItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selected]);

  return (
    <section id="certifications" className="section-divider section-shell">
      <p className="section-kicker">Certifications</p>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="glass-panel interactive-lift p-6 md:p-8"
      >
        <h2 className="section-title">Certifications & Professional Development</h2>
        <p className="mt-3 text-zinc-300">
          Current learning is focused on digital forensics fundamentals, Linux evidence handling,
          secure web application work, and documenting practical lab outcomes clearly.
          Select any certification to view its details.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {certifications.map((cert) => (
            <motion.article
              key={`${cert.title}-${cert.date}`}
              whileHover={{ y: -5, scale: 1.01 }}
              transition={{ type: "spring", stiffness: 250, damping: 20 }}
              className="soft-card interactive-lift cursor-pointer p-5"
              onClick={() => setSelected(cert)}
              role="button"
              tabIndex={0}
              aria-label={`View details for ${cert.title}`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelected(cert);
                }
              }}
            >
              <p className="mono text-[11px] uppercase tracking-[0.16em] text-sun-400">
                {cert.date}
              </p>
              <h3 className="mt-2 text-xl">{cert.title}</h3>
              <p className="mt-1 text-sm text-zinc-300">{cert.issuer}</p>
              <span className="mt-4 inline-flex rounded-full border border-accent-400/45 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300">
                View Details
              </span>
            </motion.article>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="glass-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6 md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mono text-[11px] uppercase tracking-[0.16em] text-sun-400">
                    {selected.date}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold text-zinc-100">
                    {selected.title}
                  </h3>
                  <p className="mt-1 text-sm text-accent-300">{selected.issuer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close details"
                  className="shrink-0 rounded-full border border-white/20 px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-zinc-200 transition hover:border-accent-400 hover:text-accent-300"
                >
                  Close
                </button>
              </div>

              {selected.details ? (
                <p className="mt-5 text-sm leading-relaxed text-zinc-300">
                  {selected.details}
                </p>
              ) : null}

              {selected.skills && selected.skills.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {selected.skills.map((skill) => (
                    <span key={skill} className="tag-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-3">
                {hasLink(selected.certificateUrl) ? (
                  <Link
                    href={selected.certificateUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-full border border-accent-400/45 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:border-accent-300 hover:bg-accent-500/10 hover:text-white"
                  >
                    View Certificate
                  </Link>
                ) : null}
                {hasLink(selected.verificationUrl) ? (
                  <Link
                    href={selected.verificationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-full border border-accent-400/45 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:border-accent-300 hover:bg-accent-500/10 hover:text-white"
                  >
                    Verify Credential
                  </Link>
                ) : null}
                {hasLink(selected.credentialUrl) ? (
                  <Link
                    href={selected.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-full border border-accent-400/45 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:border-accent-300 hover:bg-accent-500/10 hover:text-white"
                  >
                    Credential
                  </Link>
                ) : null}
                {!hasLink(selected.certificateUrl) &&
                !hasLink(selected.verificationUrl) &&
                !hasLink(selected.credentialUrl) ? (
                  <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">
                    Certificate file and verification link will be attached here soon.
                  </p>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
