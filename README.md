<div align="center">

# 🛡️ Rizwan Ahmed — DFIR Portfolio

**Digital Forensics · Incident Response · Secure Engineering**

[![Live Site](https://img.shields.io/badge/Live-portfolio--rho--blue--12.vercel.app-0ea5b7?style=for-the-badge&logo=vercel&logoColor=white)](https://portfolio-rho-blue-12.vercel.app/)
[![Status](https://img.shields.io/badge/Status-In_Progress-f59e0b?style=for-the-badge)](#overview)
[![GitHub](https://img.shields.io/badge/GitHub-Ehram28-0f1a12?style=for-the-badge&logo=github&logoColor=39d353)](https://github.com/Ehram28)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ehram0605)
[![Linktree](https://img.shields.io/badge/Linktree-Links-39d353?style=for-the-badge&logo=linktree&logoColor=white)](https://linktr.ee/RizwanAhmedMughal)

`evidence > assumptions`

</div>

---

## 📌 Overview

Personal portfolio of **Rizwan Ahmed** — BS Software Engineering student at Mirpur University of Science and Technology (MUST), focused on digital forensics, incident response and security-aware engineering. Built with Next.js and deployed on Vercel.

Sections: Hero · About · Current Updates · Skills · Projects / Forensic Case Studies · Training & Practice · Contact · CV page

> 🚧 **Status: In progress** — the portfolio and its featured projects are
> actively being built and refined.

## ✨ Features

- Dark DFIR theme with light-mode toggle (Zustand theme store)
- Interactive 3D visuals (Three.js / React Three Fiber) and Framer Motion animations
- Project case-study carousel with evidence-style cards
- Working contact form with server-side validation, honeypot spam trap and IP rate limiting
- CV page (`/cv`) with embedded PDF viewer and one-click download
- Fully responsive, mobile navigation included

## 🧰 Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 · React 19 · TypeScript |
| Styling | Tailwind CSS · Framer Motion · Lucide icons |
| 3D | Three.js · @react-three/fiber · @react-three/drei |
| State | Zustand |
| Email | Nodemailer (Gmail SMTP) |
| Hosting | Vercel |

## 🔌 API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/contact` | `POST` | Contact form handler — validates name/email/message (subject optional), honeypot `company` field, in-memory IP rate limiting, sends mail via Nodemailer/Gmail, returns JSON success/error |
| `/api/download-resume` | `GET` | Serves `public/resume/rizwan-ahmed-cv.pdf` as a file download (404 JSON if the file is missing) |

## 🚀 Getting Started

```bash
# install
npm install

# development
npm run dev        # http://localhost:3000

# production
npm run build
npm run start

# checks
npm run typecheck  # tsc --noEmit
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in the Gmail credentials used by the contact form:

```bash
cp .env.example .env.local
```

The contact API needs a Gmail account with an **App Password** (Google Account → Security → App passwords). Never commit `.env.local`.

### CV Setup

Replace the placeholder at `public/resume/rizwan-ahmed-cv.pdf` with the final CV PDF — both the `/cv` page and `/api/download-resume` serve that file.

## 🗂️ Project Structure

```
app/            Pages, layout, global styles, /cv page, API routes
components/     layout/ · sections/ · three/ · ui/ · providers/
lib/            content.ts (site content) · rate-limit.ts · utils.ts
store/          theme-store.ts (Zustand)
public/         projects/ · ra/ (profile images) · resume/ (CV PDF)
```

Site content (projects, skills, training, social links) is centralised in `lib/content.ts` — edit there first.

## 📡 Contact

- **Email:** ehram0506@gmail.com
- **GitHub:** [Ehram28](https://github.com/Ehram28)
- **LinkedIn:** [ehram0605](https://www.linkedin.com/in/ehram0605)
- **Location:** Mirpur, AJK, Pakistan

---

<div align="center">

*Chain of custody maintained. 🐠*

</div>
