"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  BlogPostItem,
  CertificationItem,
  EducationItem,
  FocusAreaItem,
  PortfolioData,
  ProjectItem,
  SkillCategoryItem,
  StatItem,
  TrainingItem,
  UpdateItem,
} from "@/lib/portfolio-data";

type Status = "loading" | "login" | "ready";
type SaveState = "idle" | "saving" | "saved" | "error";
type Tab =
  | "profile"
  | "socials"
  | "stats"
  | "focusAreas"
  | "updates"
  | "skills"
  | "skillCategories"
  | "education"
  | "projects"
  | "blog"
  | "certifications"
  | "training";

const TRAINING_TYPES: TrainingItem["type"][] = ["Training", "Internship", "Job"];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-surface-900/60 px-3 py-2 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-500 focus:border-accent-400/60";
const labelClass =
  "mb-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400";
const smallButtonClass =
  "rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-200 transition hover:border-accent-400 hover:text-accent-300 disabled:cursor-not-allowed disabled:opacity-40";
const tabActiveClass =
  "rounded-full border border-accent-400/60 bg-accent-500/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-300";

// Draft shapes: list-of-string fields are edited as raw text so typing
// commas/newlines is not fought by re-parsing on every keystroke.
type SocialDraft = { label: string; href: string };
type FocusAreaDraft = Omit<FocusAreaItem, "tools"> & { toolsText: string };
type UpdateDraft = Omit<UpdateItem, "points"> & { pointsText: string };
type ProjectDraft = Omit<ProjectItem, "tech"> & { techText: string };
type CertificationDraft = Omit<CertificationItem, "skills"> & {
  skillsText: string;
};
type TrainingDraft = Omit<TrainingItem, "skills"> & { skillsText: string };
type SkillCategoryDraft = Omit<SkillCategoryItem, "skills"> & {
  skillsText: string;
};
type BlogPostDraft = Omit<BlogPostItem, "tags"> & { tagsText: string };

type Draft = {
  fullName: string;
  role: string;
  location: string;
  bio: string;
  email: string;
  phone: string;
  whatsapp: string;
  profilePhoto: string;
  cvUrl: string;
  showInProgressWatermark: boolean;
  socials: SocialDraft[];
  stats: StatItem[];
  focusAreas: FocusAreaDraft[];
  updates: UpdateDraft[];
  skillsText: string;
  skillCategories: SkillCategoryDraft[];
  education: EducationItem[];
  projects: ProjectDraft[];
  blogPosts: BlogPostDraft[];
  certifications: CertificationDraft[];
  training: TrainingDraft[];
};

function listToText(items: string[] | undefined): string {
  return (items ?? []).join(", ");
}

function textToList(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function linesToText(items: string[] | undefined): string {
  return (items ?? []).join("\n");
}

function textToLines(text: string): string[] {
  return text
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toDraft(data: PortfolioData): Draft {
  return {
    fullName: data.fullName,
    role: data.role,
    location: data.location,
    bio: data.bio,
    email: data.email,
    phone: data.phone,
    whatsapp: data.whatsapp,
    profilePhoto: data.profilePhoto,
    cvUrl: data.cvUrl ?? "",
    // Content saved before this toggle existed has no value; the
    // watermark was always on then, so default to on.
    showInProgressWatermark: data.showInProgressWatermark !== false,
    socials: data.socials.map((item) => ({ ...item })),
    stats: data.stats.map((item) => ({ ...item })),
    focusAreas: data.focusAreas.map(({ tools, ...rest }) => ({
      ...rest,
      toolsText: listToText(tools),
    })),
    updates: data.updates.map(({ points, ...rest }) => ({
      ...rest,
      pointsText: linesToText(points),
    })),
    skillsText: linesToText(data.skills),
    skillCategories: (data.skillCategories ?? []).map(({ skills, ...rest }) => ({
      ...rest,
      skillsText: listToText(skills),
    })),
    education: data.education.map((item) => ({ ...item })),
    projects: data.projects.map(({ tech, ...rest }) => ({
      ...rest,
      techText: listToText(tech),
    })),
    blogPosts: (data.blogPosts ?? []).map(({ tags, ...rest }) => ({
      ...rest,
      coverImage: rest.coverImage ?? "",
      published: rest.published === true,
      tagsText: listToText(tags),
    })),
    certifications: data.certifications.map(({ skills, ...rest }) => ({
      ...rest,
      skillsText: listToText(skills),
    })),
    training: data.training.map(({ skills, ...rest }) => ({
      ...rest,
      skillsText: listToText(skills),
    })),
  };
}

function fromDraft(draft: Draft): Omit<PortfolioData, "hasMacbookModel"> {
  return {
    fullName: draft.fullName,
    role: draft.role,
    location: draft.location,
    bio: draft.bio,
    email: draft.email,
    phone: draft.phone,
    whatsapp: draft.whatsapp,
    profilePhoto: draft.profilePhoto,
    cvUrl: draft.cvUrl,
    showInProgressWatermark: draft.showInProgressWatermark,
    socials: draft.socials,
    stats: draft.stats,
    focusAreas: draft.focusAreas.map(({ toolsText, ...rest }) => ({
      ...rest,
      tools: textToList(toolsText),
    })),
    updates: draft.updates.map(({ pointsText, ...rest }) => ({
      ...rest,
      points: textToLines(pointsText),
    })),
    skills: textToLines(draft.skillsText),
    skillCategories: draft.skillCategories.map(({ skillsText, ...rest }) => ({
      ...rest,
      skills: textToList(skillsText),
    })),
    education: draft.education,
    projects: draft.projects.map(({ techText, ...rest }) => ({
      ...rest,
      tech: textToList(techText),
    })),
    blogPosts: draft.blogPosts.map(({ tagsText, ...rest }) => ({
      ...rest,
      tags: textToList(tagsText),
    })),
    certifications: draft.certifications.map(({ skillsText, ...rest }) => ({
      ...rest,
      skills: textToList(skillsText),
    })),
    training: draft.training.map(({ skillsText, ...rest }) => ({
      ...rest,
      skills: textToList(skillsText),
    })),
  };
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  wide,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  wide?: boolean;
  helper?: string;
}) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {helper ? (
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">{helper}</p>
      ) : null}
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = "min-h-24",
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: string;
  helper?: string;
}) {
  return (
    <div className="md:col-span-2">
      <label className={labelClass}>{label}</label>
      <textarea
        className={`${inputClass} ${rows}`}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {helper ? (
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">{helper}</p>
      ) : null}
    </div>
  );
}

function EntryCard({
  title,
  index,
  count,
  onMove,
  onDelete,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="glass-panel p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-zinc-100">{title}</h2>
        <div className="flex gap-2">
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === 0}
            onClick={() => onMove(-1)}
          >
            ↑ Up
          </button>
          <button
            type="button"
            className={smallButtonClass}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            ↓ Down
          </button>
          <button
            type="button"
            className={`${smallButtonClass} hover:!border-red-400 hover:!text-red-300`}
            onClick={() => {
              if (window.confirm(`Delete "${title}"?`)) onDelete();
            }}
          >
            Delete
          </button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

function AddButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className={smallButtonClass} onClick={onClick}>
      + {label}
    </button>
  );
}

const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";
const IMAGE_OR_PDF_ACCEPT = `${IMAGE_ACCEPT},application/pdf`;

function looksLikeImage(value: string): boolean {
  return /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value.trim());
}

function UploadButton({
  accept,
  onUploaded,
}: {
  accept: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        url?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok || !data.url) {
        setError(data?.error ?? "Upload failed. Please try again.");
        return;
      }
      onUploaded(data.url);
    } catch {
      setError("Upload failed. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="mt-2">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <button
        type="button"
        className={smallButtonClass}
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? "Uploading…" : "Upload File"}
      </button>
      {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}
    </div>
  );
}

/**
 * A URL field with an upload button: uploading fills the field with the
 * stored file's public URL. The text input stays editable for pasting
 * an existing path or link. Shows a thumbnail for image values.
 */
function MediaField({
  label,
  value,
  onChange,
  placeholder,
  accept = IMAGE_ACCEPT,
  wide,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  accept?: string;
  wide?: boolean;
  helper?: string;
}) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <label className={labelClass}>{label}</label>
      <div className="flex items-start gap-3">
        {value && looksLikeImage(value) ? (
          // Plain img on purpose: admin preview of an arbitrary URL.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="h-14 w-14 shrink-0 rounded-xl border border-white/10 object-cover"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <input
            className={inputClass}
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
          />
          <UploadButton accept={accept} onUploaded={onChange} />
          {helper ? (
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">{helper}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [tab, setTab] = useState<Tab>("profile");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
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
      const data = (await response.json()) as PortfolioData;
      setDraft(toDraft(data));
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
    setDraft(null);
    setStatus("login");
  }

  async function handleSave() {
    if (!draft) return;
    setSaveState("saving");
    setSaveMessage("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fromDraft(draft)),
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

  // --- Draft mutation helpers ---
  type ListKey = {
    [K in keyof Draft]: Draft[K] extends unknown[] ? K : never;
  }[keyof Draft];
  function patchDraft(patch: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    setSaveState("idle");
  }

  function patchItem<K extends ListKey>(
    key: K,
    index: number,
    patch: Partial<Draft[K][number]>
  ) {
    setDraft((current) => {
      if (!current) return current;
      const items = current[key] as unknown[];
      return {
        ...current,
        [key]: items.map((item, i) =>
          i === index ? { ...(item as object), ...patch } : item
        ),
      };
    });
    setSaveState("idle");
  }

  function moveListItem<K extends ListKey>(
    key: K,
    index: number,
    direction: -1 | 1
  ) {
    setDraft((current) =>
      current
        ? {
            ...current,
            [key]: moveItem(current[key] as unknown[], index, direction),
          }
        : current
    );
    setSaveState("idle");
  }

  function deleteListItem<K extends ListKey>(key: K, index: number) {
    setDraft((current) =>
      current
        ? {
            ...current,
            [key]: (current[key] as unknown[]).filter((_, i) => i !== index),
          }
        : current
    );
    setSaveState("idle");
  }

  function addListItem<K extends ListKey>(key: K, item: Draft[K][number]) {
    setDraft((current) =>
      current
        ? { ...current, [key]: [...(current[key] as unknown[]), item] }
        : current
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

  if (status === "login" || !draft) {
    return (
      <section className="section-shell">
        <div className="glass-panel mx-auto max-w-md p-6 md:p-8">
          <p className="section-kicker">Admin</p>
          <h1 className="section-title mt-2">Portfolio Admin</h1>
          <p className="mt-3 text-sm text-zinc-300">
            Sign in to edit your portfolio content, from home to contact.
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

  const tabs: { id: Tab; label: string }[] = [
    { id: "profile", label: "Profile" },
    { id: "socials", label: `Socials (${draft.socials.length})` },
    { id: "stats", label: `Stats (${draft.stats.length})` },
    { id: "focusAreas", label: `Focus Areas (${draft.focusAreas.length})` },
    { id: "updates", label: `Updates (${draft.updates.length})` },
    { id: "skills", label: "Skills" },
    {
      id: "skillCategories",
      label: `Skill Categories (${draft.skillCategories.length})`,
    },
    { id: "education", label: `Education (${draft.education.length})` },
    { id: "projects", label: `Projects (${draft.projects.length})` },
    { id: "blog", label: `Blog (${draft.blogPosts.length})` },
    {
      id: "certifications",
      label: `Certifications (${draft.certifications.length})`,
    },
    { id: "training", label: `Training (${draft.training.length})` },
  ];

  return (
    <section className="section-shell">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Admin</p>
          <h1 className="section-title mt-2">Portfolio Admin</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-300">
            Edit any section of the site, then save. One Save publishes
            everything at once, and changes appear on the live site
            immediately.
          </p>
        </div>
        <button type="button" onClick={handleLogout} className={smallButtonClass}>
          Log Out
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={tab === item.id ? tabActiveClass : smallButtonClass}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "profile" ? (
        <div className="glass-panel mt-6 p-5 md:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-surface-900/60 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-zinc-100">
                IN PROGRESS watermark
              </p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-400">
                When on, the diagonal IN PROGRESS watermark shows across
                the site. Turn off for the normal site.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={draft.showInProgressWatermark}
              aria-label="IN PROGRESS watermark"
              onClick={() =>
                patchDraft({
                  showInProgressWatermark: !draft.showInProgressWatermark,
                })
              }
              className={`relative h-7 w-12 shrink-0 rounded-full border transition ${
                draft.showInProgressWatermark
                  ? "border-accent-400/60 bg-accent-500/30"
                  : "border-white/15 bg-surface-900"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all ${
                  draft.showInProgressWatermark
                    ? "left-[26px] bg-accent-300"
                    : "left-[3px] bg-zinc-500"
                }`}
              />
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Full Name"
              value={draft.fullName}
              onChange={(value) => patchDraft({ fullName: value })}
            />
            <Field
              label="Location"
              value={draft.location}
              onChange={(value) => patchDraft({ location: value })}
            />
            <Field
              label="Role / Title"
              value={draft.role}
              onChange={(value) => patchDraft({ role: value })}
              wide
            />
            <TextAreaField
              label="Bio"
              value={draft.bio}
              onChange={(value) => patchDraft({ bio: value })}
              rows="min-h-32"
            />
            <Field
              label="Email"
              value={draft.email}
              onChange={(value) => patchDraft({ email: value })}
            />
            <Field
              label="Phone"
              value={draft.phone}
              onChange={(value) => patchDraft({ phone: value })}
            />
            <Field
              label="WhatsApp"
              value={draft.whatsapp}
              onChange={(value) => patchDraft({ whatsapp: value })}
            />
            <MediaField
              label="Profile Photo (upload, path or URL)"
              value={draft.profilePhoto}
              onChange={(value) => patchDraft({ profilePhoto: value })}
              placeholder="/ra/profile_Pic.png"
            />
            <MediaField
              label="CV / Resume (upload PDF or paste a link)"
              value={draft.cvUrl}
              onChange={(value) => patchDraft({ cvUrl: value })}
              placeholder="Leave empty for the built-in CV"
              accept="application/pdf"
              helper="Upload a PDF or paste a link. Leave empty to use the built-in CV. The View CV page and Download CV button will use this file."
            />
          </div>
        </div>
      ) : null}

      {tab === "socials" ? (
        <div className="mt-6 space-y-5">
          {draft.socials.map((item, index) => (
            <EntryCard
              key={index}
              title={item.label || `Social ${index + 1}`}
              index={index}
              count={draft.socials.length}
              onMove={(direction) => moveListItem("socials", index, direction)}
              onDelete={() => deleteListItem("socials", index)}
            >
              <Field
                label="Label"
                value={item.label}
                onChange={(value) => patchItem("socials", index, { label: value })}
                placeholder="LinkedIn"
              />
              <Field
                label="URL"
                value={item.href}
                onChange={(value) => patchItem("socials", index, { href: value })}
                placeholder="https://…"
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Social Link"
            onClick={() => addListItem("socials", { label: "", href: "" })}
          />
        </div>
      ) : null}

      {tab === "stats" ? (
        <div className="mt-6 space-y-5">
          {draft.stats.map((item, index) => (
            <EntryCard
              key={index}
              title={item.label || `Stat ${index + 1}`}
              index={index}
              count={draft.stats.length}
              onMove={(direction) => moveListItem("stats", index, direction)}
              onDelete={() => deleteListItem("stats", index)}
            >
              <Field
                label="Label"
                value={item.label}
                onChange={(value) => patchItem("stats", index, { label: value })}
                placeholder="Degree"
              />
              <Field
                label="Value"
                value={item.value}
                onChange={(value) => patchItem("stats", index, { value })}
                placeholder="BSSE"
              />
              <Field
                label="Detail"
                value={item.detail}
                onChange={(value) => patchItem("stats", index, { detail: value })}
                wide
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Stat"
            onClick={() =>
              addListItem("stats", { label: "", value: "", detail: "" })
            }
          />
        </div>
      ) : null}

      {tab === "focusAreas" ? (
        <div className="mt-6 space-y-5">
          {draft.focusAreas.map((item, index) => (
            <EntryCard
              key={index}
              title={item.title || `Focus Area ${index + 1}`}
              index={index}
              count={draft.focusAreas.length}
              onMove={(direction) =>
                moveListItem("focusAreas", index, direction)
              }
              onDelete={() => deleteListItem("focusAreas", index)}
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("focusAreas", index, { title: value })
                }
                wide
              />
              <TextAreaField
                label="Description"
                value={item.description}
                onChange={(value) =>
                  patchItem("focusAreas", index, { description: value })
                }
              />
              <Field
                label="Tools (comma-separated)"
                value={item.toolsText}
                onChange={(value) =>
                  patchItem("focusAreas", index, { toolsText: value })
                }
                placeholder="Python, Bash, Logs"
                wide
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Focus Area"
            onClick={() =>
              addListItem("focusAreas", {
                title: "",
                description: "",
                toolsText: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "updates" ? (
        <div className="mt-6 space-y-5">
          {draft.updates.map((item, index) => (
            <EntryCard
              key={index}
              title={item.title || `Update ${index + 1}`}
              index={index}
              count={draft.updates.length}
              onMove={(direction) => moveListItem("updates", index, direction)}
              onDelete={() => deleteListItem("updates", index)}
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("updates", index, { title: value })
                }
              />
              <Field
                label="Status"
                value={item.status}
                onChange={(value) =>
                  patchItem("updates", index, { status: value })
                }
                placeholder="In progress"
              />
              <TextAreaField
                label="Description"
                value={item.description}
                onChange={(value) =>
                  patchItem("updates", index, { description: value })
                }
              />
              <TextAreaField
                label="Points (one per line)"
                value={item.pointsText}
                onChange={(value) =>
                  patchItem("updates", index, { pointsText: value })
                }
                placeholder={"First point\nSecond point"}
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Update"
            onClick={() =>
              addListItem("updates", {
                title: "",
                status: "",
                description: "",
                pointsText: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "skills" ? (
        <div className="glass-panel mt-6 p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <TextAreaField
              label="Skills (one per line)"
              value={draft.skillsText}
              onChange={(value) => patchDraft({ skillsText: value })}
              placeholder={"Digital Forensics\nLog Analysis\nPython"}
              rows="min-h-64"
            />
          </div>
          <p className="mt-3 text-sm text-zinc-400">
            The first seven skills also appear in the hero section. The
            evidence board and terminal in the Skills section are edited in
            the Skill Categories tab.
          </p>
        </div>
      ) : null}

      {tab === "skillCategories" ? (
        <div className="mt-6 space-y-5">
          <p className="text-sm text-zinc-400">
            These categories are pinned on the evidence board in the Skills
            section. Selecting one runs its command in the terminal panel
            and prints the summary and skills as output.
          </p>
          {draft.skillCategories.map((item, index) => (
            <EntryCard
              key={index}
              title={item.name || `Category ${index + 1}`}
              index={index}
              count={draft.skillCategories.length}
              onMove={(direction) =>
                moveListItem("skillCategories", index, direction)
              }
              onDelete={() => deleteListItem("skillCategories", index)}
            >
              <Field
                label="Name"
                value={item.name}
                onChange={(value) =>
                  patchItem("skillCategories", index, { name: value })
                }
                placeholder="Forensics"
              />
              <Field
                label="Command (terminal flag)"
                value={item.command}
                onChange={(value) =>
                  patchItem("skillCategories", index, { command: value })
                }
                placeholder="forensics"
              />
              <TextAreaField
                label="Summary (terminal output)"
                value={item.summary}
                onChange={(value) =>
                  patchItem("skillCategories", index, { summary: value })
                }
                rows="min-h-20"
              />
              <Field
                label="Skills (comma-separated)"
                value={item.skillsText}
                onChange={(value) =>
                  patchItem("skillCategories", index, { skillsText: value })
                }
                placeholder="Log Analysis, Python, Linux (Kali)"
                wide
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Skill Category"
            onClick={() =>
              addListItem("skillCategories", {
                name: "",
                command: "",
                summary: "",
                skillsText: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "education" ? (
        <div className="mt-6 space-y-5">
          {draft.education.map((item, index) => (
            <EntryCard
              key={index}
              title={item.level || `Education ${index + 1}`}
              index={index}
              count={draft.education.length}
              onMove={(direction) =>
                moveListItem("education", index, direction)
              }
              onDelete={() => deleteListItem("education", index)}
            >
              <Field
                label="Level / Degree"
                value={item.level}
                onChange={(value) =>
                  patchItem("education", index, { level: value })
                }
              />
              <Field
                label="Institute"
                value={item.institute}
                onChange={(value) =>
                  patchItem("education", index, { institute: value })
                }
              />
              <Field
                label="Years"
                value={item.years}
                onChange={(value) =>
                  patchItem("education", index, { years: value })
                }
                placeholder="2024 - 2028"
              />
              <Field
                label="Grade"
                value={item.grade}
                onChange={(value) =>
                  patchItem("education", index, { grade: value })
                }
                placeholder="A"
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Education"
            onClick={() =>
              addListItem("education", {
                level: "",
                institute: "",
                years: "",
                grade: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "projects" ? (
        <div className="mt-6 space-y-5">
          {draft.projects.map((item, index) => (
            <EntryCard
              key={index}
              title={item.title || `Project ${index + 1}`}
              index={index}
              count={draft.projects.length}
              onMove={(direction) =>
                moveListItem("projects", index, direction)
              }
              onDelete={() => deleteListItem("projects", index)}
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("projects", index, { title: value })
                }
                wide
              />
              <TextAreaField
                label="Description"
                value={item.description}
                onChange={(value) =>
                  patchItem("projects", index, { description: value })
                }
                rows="min-h-32"
              />
              <Field
                label="Tech (comma-separated)"
                value={item.techText}
                onChange={(value) =>
                  patchItem("projects", index, { techText: value })
                }
                placeholder="Python, FastAPI, Next.js"
                wide
              />
              <MediaField
                label="Image (upload, path or URL)"
                value={item.image}
                onChange={(value) =>
                  patchItem("projects", index, { image: value })
                }
                placeholder="/projects/project-1.svg"
                wide
              />
              <Field
                label="Demo URL (optional)"
                value={item.demoUrl ?? ""}
                onChange={(value) =>
                  patchItem("projects", index, { demoUrl: value })
                }
                placeholder="https://…"
              />
              <Field
                label="Repo URL (optional)"
                value={item.repoUrl ?? ""}
                onChange={(value) =>
                  patchItem("projects", index, { repoUrl: value })
                }
                placeholder="https://github.com/…"
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Project"
            onClick={() =>
              addListItem("projects", {
                title: "",
                description: "",
                techText: "",
                image: "",
                demoUrl: "",
                repoUrl: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "blog" ? (
        <div className="mt-6 space-y-5">
          <p className="text-sm text-zinc-400">
            Write-ups appear in the Blog section on the home page and at
            /blog. Only posts with the Published switch on are visible to
            visitors; drafts stay hidden.
          </p>
          {draft.blogPosts.map((item, index) => (
            <EntryCard
              key={index}
              title={`${item.title || `Post ${index + 1}`}${
                item.published ? "" : " (Draft)"
              }`}
              index={index}
              count={draft.blogPosts.length}
              onMove={(direction) =>
                moveListItem("blogPosts", index, direction)
              }
              onDelete={() => deleteListItem("blogPosts", index)}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-surface-900/60 px-4 py-3 md:col-span-2">
                <div>
                  <p className="text-sm font-semibold text-zinc-100">
                    Published
                  </p>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-400">
                    {item.published
                      ? "This post is live on the site after you save."
                      : "Draft — hidden from visitors until you turn this on and save."}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.published}
                  aria-label={`Published: ${item.title || `Post ${index + 1}`}`}
                  onClick={() =>
                    patchItem("blogPosts", index, {
                      published: !item.published,
                    })
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full border transition ${
                    item.published
                      ? "border-accent-400/60 bg-accent-500/30"
                      : "border-white/15 bg-surface-900"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all ${
                      item.published
                        ? "left-[26px] bg-accent-300"
                        : "left-[3px] bg-zinc-500"
                    }`}
                  />
                </button>
              </div>
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("blogPosts", index, { title: value })
                }
                placeholder="How I analyzed a Windows artifact"
                wide
              />
              <Field
                label="Slug (URL part)"
                value={item.slug}
                onChange={(value) =>
                  patchItem("blogPosts", index, { slug: value })
                }
                placeholder="my-first-writeup"
                helper="The post's web address: /blog/my-first-writeup. Use lowercase letters, numbers and dashes, and keep it unique per post."
              />
              <Field
                label="Date (YYYY-MM-DD)"
                value={item.date}
                onChange={(value) =>
                  patchItem("blogPosts", index, { date: value })
                }
                placeholder="2026-12-31"
              />
              <TextAreaField
                label="Excerpt (short summary shown on cards)"
                value={item.excerpt}
                onChange={(value) =>
                  patchItem("blogPosts", index, { excerpt: value })
                }
                rows="min-h-20"
              />
              <TextAreaField
                label="Content"
                value={item.content}
                onChange={(value) =>
                  patchItem("blogPosts", index, { content: value })
                }
                rows="min-h-80"
                helper={
                  'Simple format: a blank line starts a new paragraph. Lines starting with "## " become headings, "- " become bullet points, and "> " become a highlighted quote.'
                }
              />
              <Field
                label="Tags (comma-separated)"
                value={item.tagsText}
                onChange={(value) =>
                  patchItem("blogPosts", index, { tagsText: value })
                }
                placeholder="DFIR, Write-up"
              />
              <MediaField
                label="Cover Image (optional, upload or URL)"
                value={item.coverImage ?? ""}
                onChange={(value) =>
                  patchItem("blogPosts", index, { coverImage: value })
                }
                placeholder="Leave empty for no cover image"
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Post"
            onClick={() =>
              addListItem("blogPosts", {
                title: "",
                slug: "",
                date: new Date().toISOString().slice(0, 10),
                excerpt: "",
                content: "",
                tagsText: "",
                coverImage: "",
                published: false,
              })
            }
          />
        </div>
      ) : null}

      {tab === "certifications" ? (
        <div className="mt-6 space-y-5">
          {draft.certifications.map((item, index) => (
            <EntryCard
              key={index}
              title={item.title || `Certification ${index + 1}`}
              index={index}
              count={draft.certifications.length}
              onMove={(direction) =>
                moveListItem("certifications", index, direction)
              }
              onDelete={() => deleteListItem("certifications", index)}
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("certifications", index, { title: value })
                }
              />
              <Field
                label="Issuer"
                value={item.issuer}
                onChange={(value) =>
                  patchItem("certifications", index, { issuer: value })
                }
              />
              <Field
                label="Date"
                value={item.date}
                onChange={(value) =>
                  patchItem("certifications", index, { date: value })
                }
                placeholder="2026"
              />
              <Field
                label="Skills (comma-separated)"
                value={item.skillsText}
                onChange={(value) =>
                  patchItem("certifications", index, { skillsText: value })
                }
                placeholder="Evidence Handling, Log Analysis"
              />
              <TextAreaField
                label="Details"
                value={item.details ?? ""}
                onChange={(value) =>
                  patchItem("certifications", index, { details: value })
                }
              />
              <MediaField
                label="Certificate (upload image/PDF, or URL)"
                value={item.certificateUrl ?? ""}
                onChange={(value) =>
                  patchItem("certifications", index, { certificateUrl: value })
                }
                placeholder="https://… or /certificates/file.pdf"
                accept={IMAGE_OR_PDF_ACCEPT}
              />
              <Field
                label="Verification URL"
                value={item.verificationUrl ?? ""}
                onChange={(value) =>
                  patchItem("certifications", index, { verificationUrl: value })
                }
                placeholder="https://…"
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Certification"
            onClick={() =>
              addListItem("certifications", {
                title: "",
                issuer: "",
                date: "",
                details: "",
                skillsText: "",
                certificateUrl: "",
                verificationUrl: "",
              })
            }
          />
        </div>
      ) : null}

      {tab === "training" ? (
        <div className="mt-6 space-y-5">
          {draft.training.length === 0 ? (
            <p className="text-sm text-zinc-400">
              No training entries yet. The site shows the temporary
              &ldquo;update in progress&rdquo; note until you add one and save.
            </p>
          ) : null}
          {draft.training.map((item, index) => (
            <EntryCard
              key={index}
              title={item.title || `Entry ${index + 1}`}
              index={index}
              count={draft.training.length}
              onMove={(direction) =>
                moveListItem("training", index, direction)
              }
              onDelete={() => deleteListItem("training", index)}
            >
              <Field
                label="Title"
                value={item.title}
                onChange={(value) =>
                  patchItem("training", index, { title: value })
                }
              />
              <Field
                label="Organization"
                value={item.organization}
                onChange={(value) =>
                  patchItem("training", index, { organization: value })
                }
              />
              <div>
                <label className={labelClass}>Type</label>
                <select
                  className={inputClass}
                  value={item.type}
                  onChange={(event) =>
                    patchItem("training", index, {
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
              <Field
                label="Years"
                value={item.years}
                onChange={(value) =>
                  patchItem("training", index, { years: value })
                }
                placeholder="2025 – Present"
              />
              <TextAreaField
                label="Description"
                value={item.description}
                onChange={(value) =>
                  patchItem("training", index, { description: value })
                }
              />
              <Field
                label="Skills (comma-separated)"
                value={item.skillsText}
                onChange={(value) =>
                  patchItem("training", index, { skillsText: value })
                }
                placeholder="Digital Forensics, DFIR"
                wide
              />
              <Field
                label="Credential URL (optional)"
                value={item.credentialUrl ?? ""}
                onChange={(value) =>
                  patchItem("training", index, { credentialUrl: value })
                }
                placeholder="https://…"
                wide
              />
            </EntryCard>
          ))}
          <AddButton
            label="Add Entry"
            onClick={() =>
              addListItem("training", {
                title: "",
                organization: "",
                type: "Internship",
                years: "",
                description: "",
                skillsText: "",
                credentialUrl: "",
              })
            }
          />
        </div>
      ) : null}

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
            Saving publishes every tab at once.
          </p>
        )}
      </div>
    </section>
  );
}
