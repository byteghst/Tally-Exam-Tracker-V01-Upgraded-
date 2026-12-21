<div align="center">

<img src="design/banner.svg" alt="Tally. A manual-first exam tracker." width="100%" />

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

Tally is an exam tracker that synchronises across the web and Android clients.

All data is entered manually. Nothing is auto-graded, ranked or inferred. Derived views (score trends, comparisons, score extremes) are deterministic functions of the recorded data, with no AI involved.

---

## Features

| Area | Description |
|---|---|
| **Dashboard** | Next-exam card with a live countdown to the start time, data-driven greeting, and comfortable and compact densities. |
| **Exams** | Ledger filterable by daily, weekly and monthly. Create from a reusable config or manually, with a live score preview. The detail view compares against the previous exam of the same type. Upcoming exams display a live countdown. |
| **Exam configs** | Scoring templates defining negative marking and the MCQ and written structure per exam type. |
| **Deadlines** | Due dates with an optional time, priority and a live countdown. Each deadline can be exported as a shareable card. |
| **Calendar** | Month grid with exam markers and a per-day agenda. |
| **Prayer times** | Daily prayer windows and prohibited times by Bangladeshi district (Islamic Foundation Bangladesh method), a prayer tracker with streak, and start, ending and prohibited-time reminders. |
| **Analytics** | Totals and averages; exam score trend with highest and lowest results marked; downloadable monthly report; shareable score-trend image. |
| **Settings** | Theme (light, dark, system), density, notification preferences, account and update controls. |
| **Daily quote** | A morning push notification with a quote and an optional photo card. The card can be downloaded for 24 hours, after which only the quote and author remain. Quotes are scheduled and sent from an admin-only screen. |
| **Reminders** | Native Android notifications that fire while the app is closed, with optional evening-before and morning briefings. |
| **Offline use** | The app opens without a connection and shows the last known data. Changes to exams and deadlines made offline are queued on the device and synchronised in order when a connection returns. |
| **Updates** | In-app detection of newer builds with one-step installation. |

**Data scope.** Exams, configs, deadlines and settings synchronise through Supabase.

**Offline behaviour.** Exams, configs and deadlines are cached on the device after each successful read and cleared on sign-out. Settings keep their own device copy. Offline edits are held in a local outbox, merged per row, and sent oldest first; a pending-changes banner shows what is waiting. A change the server rejects is dropped with a notice so it cannot block the rest of the queue.

---

## Design system

The exercise book: white paper, ink text, ruled lines between rows, a highlighter behind page titles and a red pen for marks and anything late. Days left before an exam are drawn as tally strokes.

Colours are generated from one "ink" seed chosen in Settings → Appearance (default: Fountain pen) by `src/lib/theme/engine.ts`. Surfaces stay near-neutral paper in every palette, in light, dark and true black.

| Face | Use |
|---|---|
| Bricolage Grotesque | Headlines and numbers |
| Lexend | Interface and body text |
| Literata Italic | Quote of the day |
| Caveat | Short handwritten notes |
| Anek Bangla | Bengali |

Fonts are bundled through `@fontsource` and work offline. Share cards and PDF reports keep their own fonts.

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
    features/            exams, deadlines, configs, calendar, analytics, quotes, update
    widgets/             dashboard blocks and the prayer popup
  store/                 Zustand stores
  lib/                   scoring, dates, sorting, countdown, prayer,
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

### Removing tasks and study (one-time, destructive)

Tasks and Study were removed from the app. Their database tables are dropped by
`supabase/migrations/20261206000000_remove_tasks_and_study.sql`, which is **not** applied automatically.

1. Back up first: Supabase Dashboard → Database → Backups (or `pg_dump`), and export the `tasks`, `study_*` tables if you want a copy.
2. Delete the `subject-images` bucket in Dashboard → Storage (empty it, then delete it).
3. Run the migration: paste the file into Dashboard → SQL Editor, or run `supabase db push`.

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

Reminders can be set on exams, with prayer reminders configured in the prayer popup. On Android these are scheduled as local notifications and are delivered while the app is closed. In a browser, notifications are shown through the service worker and fire only while the tab or installed web app is open; this is a platform limitation. The daily quote is the one remote notification; see below.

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
