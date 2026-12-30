"use client";

import { useCallback, useEffect, useState } from "react";
import type { CertificationItem, TrainingItem } from "@/lib/portfolio-data";

type Status = "loading" | "login" | "ready";
type SaveState = "idle" | "saving" | "saved" | "error";
type Tab = "certifications" | "training";

const TRAINING_TYPES: TrainingItem["type"][] = ["Training", "Internship", "Job"];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-surface-900/60 px-3 py-2 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-accent-400/60";
const labelClass =
  "mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400";
const smallButtonClass =
  "rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-200 transition hover:border-accent-400 hover:text-accent-300 disabled:cursor-not-allowed disabled:opacity-40";

function skillsToText(skills: string[] | undefined): string {
  return (skills ?? []).join(", ");
}

function textToSkills(text: string): string[] {
  return text
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function AdminPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [tab, setTab] = useState<Tab>("certifications");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [training, setTraining] = useState<TrainingItem[]>([]);
  // Raw text for skills inputs so typing commas is not fought by re-parsing.
  const [certSkillsText, setCertSkillsText] = useState<string[]>([]);
  const [trainingSkillsText, setTrainingSkillsText] = useState<string[]>([]);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveMessage, setSaveMessage] = useState("");

  const loadContent = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/content", {
        cache: "no-store",
      });
      if (response.status === 401) {
        setStatus("login");
        return;
      }
      if (!response.ok) throw new Error("load failed");
      const data = (await response.json()) as {
        certifications: CertificationItem[];
        training: TrainingItem[];
      };
      setCertifications(data.certifications ?? []);
      setTraining(data.training ?? []);
      setCertSkillsText(
        (data.certifications ?? []).map((cert) => skillsToText(cert.skills))
      );
      setTrainingSkillsText(
        (data.training ?? []).map((item) => skillsToText(item.skills))
      );
      setStatus("ready");
    } catch {
      setStatus("login");
      setLoginError("Could not load the editor. Please sign in again.");
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setLoginError("Incorrect password.");
        return;
      }
      setPassword("");
      setStatus("loading");
      await loadContent();
    } catch {
      setLoginError("Could not sign in. Please try again.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => null);
    setCertifications([]);
    setTraining([]);
    setCertSkillsText([]);
    setTrainingSkillsText([]);
    setStatus("login");
  }

  async function handleSave() {
    setSaveState("saving");
    setSaveMessage("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certifications: certifications.map((cert, i) => ({
            ...cert,
            skills: textToSkills(certSkillsText[i] ?? ""),
          })),
          training: training.map((item, i) => ({
            ...item,
            skills: textToSkills(trainingSkillsText[i] ?? ""),
          })),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok) {
        setSaveState("error");
        setSaveMessage(data?.error ?? "Could not save. Please try again.");
        return;
      }
      setSaveState("saved");
      setSaveMessage("Saved. The live site now shows this content.");
    } catch {
      setSaveState("error");
      setSaveMessage("Could not save. Please check your connection and try again.");
    }
  }

  function updateCertification(
    index: number,
    patch: Partial<CertificationItem>
  ) {
    setCertifications((items) =>
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
    setSaveState("idle");
  }

  function updateTraining(index: number, patch: Partial<TrainingItem>) {
    setTraining((items) =>
      items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
    setSaveState("idle");
  }

  if (status === "loading") {
    return (
      <section className="section-shell">
        <p className="text-sm text-zinc-400">Loading admin panel…</p>
      </section>
    );
  }

  if (status === "login") {
    return (
      <section className="section-shell">
        <div className="glass-panel mx-auto max-w-md p-6 md:p-8">
          <p className="section-kicker">Admin</p>
          <h1 className="section-title mt-2">Portfolio Admin</h1>
          <p className="mt-3 text-sm text-zinc-300">
            Sign in to edit certifications and training entries.
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClass}
                autoComplete="current-password"
                required
              />
            </div>
            {loginError ? (
              <p className="text-sm text-red-300">{loginError}</p>
            ) : null}
            <button
              type="submit"
              className="w-full rounded-full border border-accent-400/50 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:border-accent-300 hover:bg-accent-500/10 hover:text-white"
            >
              Sign In
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="section-shell">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Admin</p>
          <h1 className="section-title mt-2">Portfolio Admin</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-300">
            Edit certifications and training entries, then save. Changes appear
            on the live site immediately.
          </p>
        </div>
        <button type="button" onClick={handleLogout} className={smallButtonClass}>
          Log Out
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("certifications")}
          className={
            tab === "certifications"
              ? "rounded-full border border-accent-400/60 bg-accent-500/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-300"
              : smallButtonClass
          }
        >
          Certifications ({certifications.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("training")}
          className={
            tab === "training"
              ? "rounded-full border border-accent-400/60 bg-accent-500/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-300"
              : smallButtonClass
          }
        >
          Training & Experience ({training.length})
        </button>
      </div>

      {tab === "certifications" ? (
        <div className="mt-6 space-y-5">
          {certifications.map((cert, index) => (
            <div key={index} className="glass-panel p-5 md:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-zinc-100">
                  {cert.title || `Certification ${index + 1}`}
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={smallButtonClass}
                    disabled={index === 0}
                    onClick={() => {
                      setCertifications((items) => moveItem(items, index, -1));
                      setCertSkillsText((texts) => moveItem(texts, index, -1));
                    }}
                  >
                    ↑ Up
                  </button>
                  <button
                    type="button"
                    className={smallButtonClass}
                    disabled={index === certifications.length - 1}
                    onClick={() => {
                      setCertifications((items) => moveItem(items, index, 1));
                      setCertSkillsText((texts) => moveItem(texts, index, 1));
                    }}
                  >
                    ↓ Down
                  </button>
                  <button
                    type="button"
                    className={`${smallButtonClass} hover:!border-red-400 hover:!text-red-300`}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete "${cert.title || "this certification"}"?`
                        )
                      ) {
                        setCertifications((items) =>
                          items.filter((_, i) => i !== index)
                        );
                        setCertSkillsText((texts) =>
                          texts.filter((_, i) => i !== index)
                        );
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    className={inputClass}
                    value={cert.title}
                    onChange={(event) =>
                      updateCertification(index, { title: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Issuer</label>
                  <input
                    className={inputClass}
                    value={cert.issuer}
                    onChange={(event) =>
                      updateCertification(index, { issuer: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Date</label>
                  <input
                    className={inputClass}
                    value={cert.date}
                    onChange={(event) =>
                      updateCertification(index, { date: event.target.value })
                    }
                    placeholder="2026"
                  />
                </div>
                <div>
                  <label className={labelClass}>Skills (comma-separated)</label>
                  <input
                    className={inputClass}
                    value={certSkillsText[index] ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      setCertSkillsText((texts) =>
                        texts.map((text, i) => (i === index ? value : text))
                      );
                      setSaveState("idle");
                    }}
                    placeholder="Evidence Handling, Log Analysis"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Details</label>
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={cert.details ?? ""}
                    onChange={(event) =>
                      updateCertification(index, {
                        details: event.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Certificate URL</label>
                  <input
                    className={inputClass}
                    value={cert.certificateUrl ?? ""}
                    onChange={(event) =>
                      updateCertification(index, {
                        certificateUrl: event.target.value,
                      })
                    }
                    placeholder="https://… or /certificates/file.pdf"
                  />
                </div>
                <div>
                  <label className={labelClass}>Verification URL</label>
                  <input
                    className={inputClass}
                    value={cert.verificationUrl ?? ""}
                    onChange={(event) =>
                      updateCertification(index, {
                        verificationUrl: event.target.value,
                      })
                    }
                    placeholder="https://…"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className={smallButtonClass}
            onClick={() => {
              setCertifications((items) => [
                ...items,
                { title: "", issuer: "", date: "", details: "", skills: [] },
              ]);
              setCertSkillsText((texts) => [...texts, ""]);
            }}
          >
            + Add Certification
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {training.length === 0 ? (
            <p className="text-sm text-zinc-400">
              No training entries yet. The site shows the temporary
              &ldquo;update in progress&rdquo; note until you add one and save.
            </p>
          ) : null}
          {training.map((item, index) => (
            <div key={index} className="glass-panel p-5 md:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-zinc-100">
                  {item.title || `Entry ${index + 1}`}
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={smallButtonClass}
                    disabled={index === 0}
                    onClick={() => {
                      setTraining((items) => moveItem(items, index, -1));
                      setTrainingSkillsText((texts) =>
                        moveItem(texts, index, -1)
                      );
                    }}
                  >
                    ↑ Up
                  </button>
                  <button
                    type="button"
                    className={smallButtonClass}
                    disabled={index === training.length - 1}
                    onClick={() => {
                      setTraining((items) => moveItem(items, index, 1));
                      setTrainingSkillsText((texts) =>
                        moveItem(texts, index, 1)
                      );
                    }}
                  >
                    ↓ Down
                  </button>
                  <button
                    type="button"
                    className={`${smallButtonClass} hover:!border-red-400 hover:!text-red-300`}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete "${item.title || "this entry"}"?`
                        )
                      ) {
                        setTraining((items) =>
                          items.filter((_, i) => i !== index)
                        );
                        setTrainingSkillsText((texts) =>
                          texts.filter((_, i) => i !== index)
                        );
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    className={inputClass}
                    value={item.title}
                    onChange={(event) =>
                      updateTraining(index, { title: event.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Organization</label>
                  <input
                    className={inputClass}
                    value={item.organization}
                    onChange={(event) =>
                      updateTraining(index, {
                        organization: event.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Type</label>
                  <select
                    className={inputClass}
                    value={item.type}
                    onChange={(event) =>
                      updateTraining(index, {
                        type: event.target.value as TrainingItem["type"],
                      })
                    }
                  >
                    {TRAINING_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Years</label>
                  <input
                    className={inputClass}
                    value={item.years}
                    onChange={(event) =>
                      updateTraining(index, { years: event.target.value })
                    }
                    placeholder="2025 – Present"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Description</label>
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={item.description}
                    onChange={(event) =>
                      updateTraining(index, {
                        description: event.target.value,
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Skills (comma-separated)</label>
                  <input
                    className={inputClass}
                    value={trainingSkillsText[index] ?? ""}
                    onChange={(event) => {
                      const value = event.target.value;
                      setTrainingSkillsText((texts) =>
                        texts.map((text, i) => (i === index ? value : text))
                      );
                      setSaveState("idle");
                    }}
                    placeholder="Digital Forensics, DFIR"
                  />
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            className={smallButtonClass}
            onClick={() => {
              setTraining((items) => [
                ...items,
                {
                  title: "",
                  organization: "",
                  type: "Internship",
                  years: "",
                  description: "",
                  skills: [],
                },
              ]);
              setTrainingSkillsText((texts) => [...texts, ""]);
            }}
          >
            + Add Entry
          </button>
        </div>
      )}

      <div className="sticky bottom-4 mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-surface-900/90 p-4 backdrop-blur-xl">
        <button
          type="button"
          onClick={handleSave}
          disabled={saveState === "saving"}
          className="rounded-full border border-accent-400/50 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:border-accent-300 hover:bg-accent-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saveState === "saving" ? "Saving…" : "Save Changes"}
        </button>
        {saveMessage ? (
          <p
            className={`text-sm ${
              saveState === "error" ? "text-red-300" : "text-accent-300"
            }`}
          >
            {saveMessage}
          </p>
        ) : (
          <p className="text-sm text-zinc-400">
            Saving updates both certifications and training.
          </p>
        )}
      </div>
    </section>
  );
}
