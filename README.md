<div align="center">

<img src="design/banner.svg" alt="Tally. A manual-first exam, task and study tracker." width="100%" />

<br />

[![Latest build](https://img.shields.io/github/v/release/byteghst/Tally-Exam-Tracker-V01-Upgraded-?label=latest%20build&color=FE5018&style=flat-square)](https://github.com/byteghst/Tally-Exam-Tracker-V01-Upgraded-/releases/latest)
[![Android build](https://img.shields.io/github/actions/workflow/status/byteghst/Tally-Exam-Tracker-V01-Upgraded-/android-build.yml?label=android%20build&style=flat-square)](https://github.com/byteghst/Tally-Exam-Tracker-V01-Upgraded-/actions/workflows/android-build.yml)
![React](https://img.shields.io/badge/React-18-1C1814?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1C1814?style=flat-square&logo=typescript&logoColor=3178C6)
![Vite](https://img.shields.io/badge/Vite-5-1C1814?style=flat-square&logo=vite&logoColor=FFC517)
![Tailwind](https://img.shields.io/badge/Tailwind-3-1C1814?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-1C1814?style=flat-square&logo=supabase&logoColor=3ECF8E)
![Capacitor](https://img.shields.io/badge/Capacitor-Android-1C1814?style=flat-square&logo=capacitor&logoColor=119EFF)

**[Download for Android](https://github.com/byteghst/Tally-Exam-Tracker-V01-Upgraded-/releases/latest/download/tally.apk)** ·
[Features](#features) ·
[Daily quote](#daily-quote) ·
[Design system](#design-system) ·
[Development](#development) ·
[Releases](#releases-and-updates) ·
[License](#license)

</div>

---

## Overview

Tally is an exam, task and study tracker that synchronises across the web and Android clients.

All data is entered manually. Nothing is auto-graded, ranked or inferred. Derived views (Daily Mission, Momentum, Milestones, score extremes) are deterministic functions of the recorded data, with no AI involved.

---

## Features

| Area | Description |
|---|---|
| **Dashboard** | Next-exam card with a live countdown to the start time, data-driven greeting, Daily Mission, seven-day Momentum, today's tasks and study time. Widgets are hideable and reorderable; comfortable and compact densities. |
| **Exams** | Ledger filterable by daily, weekly and monthly. Create from a reusable config or manually, with a live score preview. The detail view compares against the previous exam of the same type. Upcoming exams display a live countdown. |
| **Exam configs** | Scoring templates defining negative marking and the MCQ and written structure per exam type. |
| **Tasks** | One-off and recurring (daily, weekdays, weekly, custom days) tasks with subtasks, priority, category, notes and reminders. |
| **Deadlines** | Due dates with an optional time, priority and a live countdown. Each deadline can be exported as a shareable card. |
| **Calendar** | Month grid with exam and task markers and a per-day agenda. |
| **Study** | Per-subject timers with custom colours and pictures. Elapsed time is derived from stored timestamps, so timing continues with the screen off or the app closed. Sessions can also be logged manually with start and end times, labelled with user-managed tags (for example self study, class, practice), and edited afterwards. |
| **Prayer times** | Daily prayer windows and prohibited times by Bangladeshi district (Islamic Foundation Bangladesh method), a prayer tracker with streak, and start, ending and prohibited-time reminders. |
| **Analytics** | Totals, averages and completion rate; exam score trend with highest and lowest results marked; task completion chart; milestones; downloadable monthly report; shareable score-trend image. |
| **Settings** | Theme (light, dark, system), dashboard layout and density, notification preferences, account and update controls. |
| **Daily quote** | A morning push notification with a quote and an optional photo card. The card can be downloaded for 24 hours, after which only the quote and author remain. Quotes are scheduled and sent from an admin-only screen. |
| **Reminders** | Native Android notifications that fire while the app is closed, with optional evening-before and morning briefings. |
| **Offline use** | The app opens without a connection and shows the last known data. Changes to exams, tasks and deadlines made offline are queued on the device and synchronised in order when a connection returns. |
| **Updates** | In-app detection of newer builds with one-step installation. |

**Data scope.** Exams, tasks, configs, deadlines, study subjects (with pictures) and sessions, and settings synchronise through Supabase. A running study timer exists on the device only until it is stopped and saved.

**Offline behaviour.** Exams, tasks, configs and deadlines are cached on the device after each successful read and cleared on sign-out. Study data and settings keep their own device copy. Offline edits are held in a local outbox, merged per row, and sent oldest first; a pending-changes banner shows what is waiting. A change the server rejects is dropped with a notice so it cannot block the rest of the queue.

---

## Design system

A soft tonal system on warm paper. Surfaces are distinguished by fill, corner radius and a diffuse shadow; the interface uses no outlines or divider lines. Form fields are filled, not underlined. There is no blur or translucency, and no blue or purple in the palette.

### Palette

| Role | Light | Dark | |
|---|---|---|---|
| Surface | `#F0EADE` | `#100E0C` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-F0EADE?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-100E0C?style=flat-square) |
| Surface, raised | `#FDFBF7` | `#1F1C18` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-FDFBF7?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-1F1C18?style=flat-square) |
| Ink | `#1C1814` | `#F5EEE3` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-1C1814?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-F5EEE3?style=flat-square) |
| **Persimmon** (primary accent) | `#D94F2D` | `#FF7A54` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-D94F2D?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-FF7A54?style=flat-square) |
| Persimmon, soft | `#F9E3D8` | `#3E2118` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-F9E3D8?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-3E2118?style=flat-square) |
| Forest (done, success) | `#2F7D5B` | `#5FC092` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-2F7D5B?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-5FC092?style=flat-square) |
| Saffron (weekly, medium priority) | `#C98B12` | `#F2B84B` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-C98B12?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-F2B84B?style=flat-square) |
| Rose (lowest result) | `#C9486B` | `#F07496` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-C9486B?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-F07496?style=flat-square) |
| Crimson (destructive, high priority) | `#A82038` | `#FF6B7D` | ![](https://img.shields.io/badge/-%20%20%20%20%20%20-A82038?style=flat-square) ![](https://img.shields.io/badge/-%20%20%20%20%20%20-FF6B7D?style=flat-square) |

Colours, radii and shadow tones are CSS variables in `src/styles/globals.css`, exposed to Tailwind through `tailwind.config.ts`.

### Components

| Primitive | Behaviour |
|---|---|
| `GlassCard` | Raised, borderless panel with a soft shadow. The `accented` variant uses the soft accent fill. (The name is retained from an earlier design.) |
| `Section` | Titled block; `card` wraps the content in a raised panel. |
| `Input`, `Select`, `Textarea` | Filled fields with a focus ring in the accent colour. |
| `Segmented` | Tinted track with a sliding raised selection. |
| `Sheet` | Bottom sheet on mobile, dialog on desktop. |
| `LiveCountdown` | Inline or tiled countdown driven by a single shared one-second clock (`useNow`). |

### Typography

| Face | Use |
|---|---|
| Instrument Serif | Display type: greetings, countdowns, page and sheet titles |
| Fraunces | Secondary headings, subject names, share and report images |
| Plus Jakarta Sans | Interface and body text |
| Space Grotesk | Numerals: scores, timers, statistics |

Fonts are bundled through `@fontsource` and work offline. Tiro Bangla is the Bengali fallback in every stack.

### Motion

Framer Motion. Screens reveal sequentially, counters animate, and the active navigation pill slides between tabs. Only `transform` and `opacity` are animated. Reduced-motion system preferences are honoured.

### Identity

The logo, Android adaptive-icon layers and launch screen are generated from a single drawing by `scripts/build-icons.mjs` before each build. On Android the system bars follow the app's surface colour and invert for dark mode. The animated Tally mark serves as the loading indicator, including the boot screen shown before the app's code has loaded.

---

## Architecture

| Layer | Technology |
|---|---|
| UI | React 18, TypeScript, Vite |
| Styling | Tailwind CSS driven by CSS variables |
| Motion | Framer Motion |
| State | Zustand |
| Data and auth | Supabase (Postgres with Row Level Security, storage, email and password authentication, realtime) |
| Charts | Recharts |
| Validation | Zod |
| Native | Capacitor 6 (Android), local notifications |
| Push | Firebase Cloud Messaging (HTTP v1), sent by a Supabase Edge Function on a `pg_cron` schedule |
| Web app | `vite-plugin-pwa` |
| Build tooling | `sharp` for icon generation |

### Repository layout

```text
src/
  pages/                 route-level screens
  components/
    ui/                  design-system primitives
    motion/              shared reveal and check animations
    layout/              app shell, bottom bar, sidebar, toasts
    features/            exams, tasks, deadlines, configs, calendar, analytics, quotes, update
    widgets/             dashboard blocks and the prayer popup
  store/                 Zustand stores
  lib/                   scoring, dates, countdown, momentum, milestones, prayer,
                         notifications, push, daily quote, offline cache and outbox, report and
                         share-card rendering, update check
  hooks/                 theme, system bars, shared clock, notification and push sync
scripts/build-icons.mjs  icon and launch-screen generation
ci/                      native Android patches applied in CI, Firebase client config
supabase/                migrations and the dispatch-quotes Edge Function
design/                  logo master and README banner
.github/workflows/       Android build and release pipeline
```

---

## Development

```bash
npm install
npm run dev                  # development server
npm run build                # generate icons, type-check, production build
npm run preview -- --host    # serve the production build
npm run test                 # run the test suite
npm run android:sync         # build and sync into the Capacitor Android project
```

### Sorting convention

Always use the helpers in `src/lib/sort.ts` (`compareText`, `compareNumber`, `compareDate`); never call `localeCompare` directly in a comparator. The helpers treat missing values as empty, so a briefly incomplete row can never crash a screen.

### Environment

Copy `.env.example` to `.env`:

```bash
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

The key is Supabase's publishable key and is intended to be public; data access is enforced by Row Level Security. A `service_role` key must never be placed in this file.

If email confirmation is enabled under **Authentication → Providers → Email**, new accounts must confirm their address before signing in.

---

## Releases and updates

Each push to `master` builds a signed Android APK and publishes it as a GitHub Release. The installed app compares its build number with the latest release and offers the update.

```mermaid
flowchart TD
  A["Push to master"] --> B["Build web app"]
  B --> C["Generate icons"]
  C --> D["Add Android project and native patches"]
  D --> E["Sign with key from repository secrets"]
  E --> F["Build APK"]
  F --> G["Publish release build-N with tally.apk"]
  G --> H["App detects the release and offers the update"]
```

- **Latest APK:** `https://github.com/byteghst/Tally-Exam-Tracker-V01-Upgraded-/releases/latest/download/tally.apk`
- **Update check:** on launch and on return to the foreground, at most once every six hours. Settings provides a manual check. Updates install over the existing app and preserve data.
- **Versioning:** the Android `versionCode` and the `build-N` release tag are both derived from the workflow run number, so each build is strictly newer than the previous one.

### Signing

Android installs an update over an existing app only when both carry the same signing key. The key is not committed; it is held in repository secrets (Settings → Secrets and variables → Actions):

| Secret | Contents |
|---|---|
| `TALLY_KEYSTORE_B64` | Base64-encoded keystore |
| `TALLY_KEYSTORE_PASSWORD` | Keystore password |
| `TALLY_KEY_ALIAS` | Key alias |

Retain an offline backup of the keystore. If it is lost, installed copies can no longer be updated and must be reinstalled.

---

## Notifications

Reminders can be set on exams and tasks, with prayer reminders configured in the prayer popup. On Android these are scheduled as local notifications and are delivered while the app is closed. In a browser, notifications are shown through the service worker and fire only while the tab or installed web app is open; this is a platform limitation. The daily quote is the one remote notification; see below.

---

## Daily quote

A motivational quote is pushed to Android devices each morning. Tapping the notification opens a popup with the photo card and a download button. Twenty-four hours after sending, the card is deleted from the server and the popup shows only the quote and its author. There is no history of earlier days.

```mermaid
flowchart LR
  A["Quote studio (admin)"] --> B[("daily_quotes, quote-cards")]
  C["pg_cron, every minute"] -->|"only when something is due"| D["dispatch-quotes Edge Function"]
  B --> D
  D -->|"FCM HTTP v1"| E["Android devices"]
  E -->|"tap"| F["Popup: card and download"]
  D -->|"24 h after sending"| G["Card deleted"]
```

### Quote studio

Settings, then **Quote studio**. The entry is shown only to accounts listed in the `admins` table, and the route and database rules enforce the same restriction.

| Field | Notes |
|---|---|
| Quote, Author | Shown to users. |
| Source | Required. Book, speech or interview. Visible to the admin only, so each quote can be verified. |
| Photo card | Optional. Portrait 4:5 (1080 × 1350) works best. Re-encoded under 900 KB so it fits inside the notification. |
| Send at | Scheduled for a time, or **Send now**. |

### Behaviour

- Due quotes go out within a minute. A quote more than 12 hours overdue is marked failed instead of being sent late.
- Users can switch the notification off in Settings. Signing out removes the device from the list; tokens that Firebase reports as invalid are removed automatically.
- The web app has no push. It shows the popup when a new quote has arrived and the app is opened.

### Security

- Signed-in users can read only quotes that were already sent. Only admins can write quotes or upload cards.
- Device tokens are reachable only through two `security definer` functions and the service role.
- Cards are stored in a public bucket, because the notification image needs a plain URL, under random file names. Only admins can write to it.
- The Edge Function takes no input and acts only on rows that are due or expired.

### Setup

1. Apply `supabase/migrations/20261122000000_daily_quotes_push.sql`.
2. Deploy `supabase/functions/dispatch-quotes` with JWT verification off.
3. Set the Edge Function secret `FIREBASE_SERVICE_ACCOUNT` to the Firebase service-account key JSON.
4. Add the admin: `insert into public.admins (user_id) values ('<user id>');`
5. Enable `pg_cron` and `pg_net`, then schedule the job (SQL at the end of the migration).
6. Register an Android app with package `com.tally.app` in Firebase and commit its `google-services.json` as `ci/google-services.json`. CI copies it into the Android project at build time.

---

## License

The source code is released under the [MIT License](LICENSE). The Tally name, logo and branding are not covered by that license; see [BRANDING.md](BRANDING.md).
