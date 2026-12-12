# Xora — Smart ER Staff Dashboard (Front-end)

## What this is
Xora is a graduation project: a Smart ER bone-fracture detection system. This repo is the **staff web dashboard** used inside the hospital by 4 roles: **Receptionist, Radiology Technician, Doctor, Admin**.
The goal is to rebuild the Figma UI/UX **exactly** — same layout, spacing, colors, typography, copy and states — as a working React app.

- Language: **English only, LTR**. No Arabic, no RTL, no language toggle.
- Screens: **desktop only**. The design is drawn at **1440×1024**. It must look identical at 1440 wide and adapt cleanly from **1280 to 1920** (content stretches or centers; nothing breaks or overflows). No tablet/mobile layouts.
- The back-end (Node.js + Express + MongoDB) is being built by teammates and is **not ready**. Use mock data behind an API layer so it can be swapped for the real API later.
- The design **may still change**. Keep tokens centralized and components reusable so a Figma change means editing one place.

## Stack (do not add other libraries without asking)
- Vite + React + TypeScript (strict)
- Tailwind CSS v4 — design tokens defined once in `src/styles/theme.css` with `@theme`
- React Router (nested routes per role)
- TanStack Query — every data read/write goes through it, so loading / error / empty states are real
- Zustand — the shared in-memory mock database (persisted to localStorage) so actions in one role show up in the others
- React Hook Form + Zod — all forms and validation messages
- lucide-react — icons (the Figma icon names match Lucide: `Icon/building`, `Icon/bar-chart`, `Icon/history`, `Icon/clipboard`, `Icon/pill`, `Icon/id-card`, `Icon/check-circle`…). If an icon does not visually match, export that SVG from Figma instead.
- Recharts — only for Admin › Reports & Statistics
- `@fontsource/inter` — the only font is **Inter**

## Figma source of truth
- File: `https://www.figma.com/design/0Z5wjAXkuV6RhciIPXdJt6/Xora---Dashboard` · fileKey `0Z5wjAXkuV6RhciIPXdJt6`
- Page **Final design** = `2091:6717` (415 frames). Page **Design System** = `1:2`.
- **`docs/figma-index.md` lists every frame and its node ID, grouped by role → page → state. Always look up IDs there.**

### Figma MCP rules (we have ~200 calls/day, 10/minute — spend them carefully)
1. NEVER call `get_metadata` on `2091:6717` or `1:2` as a whole. They are huge. Use the index file.
2. For each page: call `get_design_context` on its **Default** frame first. Then only fetch the states that look structurally different (a new panel, modal, banner or layout). Simple states (loading skeleton, empty, error alert) usually reuse existing components — fetch one example per pattern, not every copy.
3. After building a page, call `get_screenshot` on the Figma frame and compare with the running app. Fix every visible difference (spacing, size, color, weight, radius, shadow, alignment, copy).
4. The MCP output is a reference to adapt into our components and tokens — never paste generated code with hard-coded values.
5. Download real assets (logo, X-ray images, background bone illustration, avatars) from Figma into `src/assets/`. Do not use placeholder images.

## Design tokens (already defined as Figma variables — mirror the names)
Get the full set with `get_variable_defs` on `4039:15691`. Known values:
- primary: 25 `#E9F4FC` · 50 `#BDDFF5` · 100 `#91C9EE` · 400 `#1F84C7` · 500 `#18679B` · 600 `#114A6E` · 700 `#0A2C42` · 800 `#030F16`
- gray: 25 `#F2F2F2` · 50 `#D9D9D9` · 100 `#BFBFBF` · 300 `#8C8C8C` · 400 `#737373` · 500 `#595959` · 600 `#404040` · 700 `#262626` · 800 `#0D0D0D`
- error: 25 `#FFE8E6` · 50 `#FFBAB3` · 200 `#FE5D4D` · 400 `#E51501` · 500 `#B21101` · 600 `#7F0C01` · 700 `#4C0700`
- warning: 100 `#FFCD80` · 300 `#FFA41A` · 400 `#E68B00` · 600 `#804D00` · 800 `#1A0F00`
- green: 50 `#D4F2BF` · 300 `#7FD840` · 400 `#66BF27` · 500 `#4F941E` · 600 `#386A15` · 700 `#22400D`
- shadow `cardshadow`: `1px 1px 4px 0 #0000001F`
- Type scale (Inter): 12/16 regular·medium·semibold·bold · 14/16 regular·medium·semibold · 16/24 regular·medium·semibold · 20/24 medium·semibold · 28/40 bold · 32/40 bold
Rule: no raw hex, px font sizes or ad-hoc shadows inside components — only tokens.

## Components (build once in `src/components/ui`, named like the Figma components)
Button · Text Input · Select · Text Area · Checkbox · Radio Button · Switch · Tab · Filter Chip · Stepper · Pagination · Alert · Toast · Modal · Empty State · Skeleton Row · Priority Badge · Status Badge · Account Status Badge · Pending Tag · Waiting Timer · Stat Card · Info Field · Upload Area · X-ray Viewer · AI Result Card · Queue Item · Notification Item · Notification Bell · User Menu Trigger · Sidebar · App Header · table rows (Patient Table Row, Imaging Request Row, Case Row, Staff Row, Activity Row, Imaging History Row).
Their Figma definitions are on the Design System page, sections `2008:530`, `2032:784`, `2164:1650`, `4022:2442`. Use `get_design_context` on a component's section or on a screen that uses it.
Keep a dev-only page `/dev/components` that renders every component and variant.

## App structure
- `AppShell` = Sidebar (left, dark primary, Xora logo + role nav) + App Header (search, notification bell, user menu) + content area. Same shell for all roles; only the nav items differ.
- Routes: `/login`, `/forgot-password`, `/reset-password`, then `/reception/*`, `/radiology/*`, `/doctor/*`, `/admin/*`. Each role also has `notifications`, `profile`, `profile/edit`, `profile/password`.
- Header overlays (Notifications panel, Account menu, Log out confirmation) — see "Prototype overlays" in the index. Click outside closes them.
- Shared pages (Notifications, My Profile, Edit Profile, Change Password, Account menu, Log out) are identical across roles: build them once and reuse.
- Route guard: each role can only open its own routes; unknown or unauthorized → redirect to its dashboard.

## API contract
- **`docs/api/openapi.yaml` is the source of truth** for every path, field name, enum, status code and response envelope (`{ success, data, meta }` / `{ success, error }`). The team agreed it. Where Figma and the contract disagree on data or flow, the contract wins; record the gap in `docs/figma-issues.md`.
- Never rename a field or a path, and never add one, without changing the contract first (the team agrees on Discord). `docs/api/README.md` has the process; `docs/api/ai-service.yaml` is the internal AI service (back-end only).
- After the contract changes, run `npm run api:types` (openapi-typescript writes `src/types/api.d.ts`; never edit it by hand). App types in `src/types/` derive from it.
- Mode is set in `.env` (see `.env.example`): `VITE_API_MODE=mock` (default) or `http`. In `http` mode requests go to `VITE_API_URL` with `Authorization: Bearer <token>`; a 401 logs the user out.
  - Prism mock: `npx @stoplight/prism-cli mock docs/api/openapi.yaml -p 4010` → `VITE_API_URL=http://localhost:4010`
  - Real back-end: `VITE_API_URL=http://localhost:5000/api`

## Mock data & API layer
- `src/api/` exposes typed functions (`getPatientList`, `createVisit`, `uploadXray`, `getQueue`, …). All of them go through `request()` in `src/api/client.ts`, so mock and http mode share the same code. Keep the function signatures stable and put types in `src/types/`.
- In mock mode, `src/mocks/server/` answers the contract from the Zustand mock DB (`src/store/db.ts`) with a 600–1200 ms delay, the same status codes, envelopes and role checks. A new endpoint is mocked there with the contract's path. Bump the DB `version` when the seed shape changes.
- "Today" is the day in Cairo (`cairoMidnight` in `src/lib/dates.ts`). Show server figures such as `registeredToday`; do not count them again in the browser.
- File endpoints (PDF) answer with the file, not the envelope: use `requestFile` from `src/api/client.ts`.
- Seed data must reuse the names, IDs and values shown in Figma (e.g. Dr. Karim Adel, Mona Said `ER-2026-00418`, Nour Hassan, Omar Khaled, Adel Ahmed, Youssef Ali, Karim Fouad). Visit IDs look like `ER-2026-00418`.
- Mock accounts (password for all: `Xora@2026`):
  - `reception@xora.com` → Receptionist
  - `radiology@xora.com` → Radiology Technician
  - `doctor@xora.com` → Doctor (Dr. Karim Adel)
  - `admin@xora.com` → Admin
  Take the other display names and job titles from each role's App Header in Figma.

## Patient workflow (final)
1. **Reception** registers the patient and opens a visit. Confirming the visit puts the patient in the **doctor queue** (status `registered`, no priority). Reception never sends a patient to radiology.
2. **Doctor** does a first exam and, **only if needed**, orders the X-ray (`POST /visits/{id}/imaging-requests`, status `waiting_xray`).
3. **Radiographer** verifies the patient and uploads every requested view (status `ai_processing`).
4. **AI** sets `priority` and `dueAt` (status `waiting_doctor`). If the AI fails, the visit also moves to `waiting_doctor`: see "When the AI fails".
5. **Doctor** takes the case, reviews it, writes diagnosis, report and prescription, and completes it (`called` → `in_review` → `completed`).

If no X-ray is needed, the doctor goes straight to diagnosis and completes the case **with no priority**.

**When the AI fails**, the doctor is never blocked:
- The visit gets priority `urgent` by default and `aiUnavailable: true`. The queue and the case show "AI unavailable".
- The doctor can retry the analysis, or continue without AI and write the diagnosis as usual (no AI comparison).
- A retry that works sets the real priority and clears `aiUnavailable`. A retry that fails changes nothing.

**Doctor and radiology**: the doctor can remind radiology (`notify-radiology`) before the upload, or send the request back for a new image (`new-image`, with views and a reason). A new image clears the AI result and the priority, and the visit returns to `waiting_xray`.
Hand-offs in the shared mock DB: visit created → doctor queue → X-ray ordered → Radiology Imaging Requests → upload → AI result, doctor notified → doctor queue → case completed → Admin System Activity.

## Domain rules the UI must respect
- **No priority exists before the AI answers or fails**: no priority badge on any visit or imaging request until then ("Priority pending" / "Awaiting priority" only). Radiology lists have no priority at all and sort by waiting time only.
- **Only the AI sets the priority** (the system sets `urgent` when the AI fails); the doctor cannot change it.
- Priority levels: **Critical (red) · Urgent (yellow/orange) · Normal (green)**. AI suspicion ≥ 70 → critical (overdue after 5 min without a doctor) · ≥ 40 → urgent (15 min) · otherwise normal (30 min).
- The timer counts down to `dueAt`; when it passes, the case shows as **Overdue** (red, `Overdue +mm:ss`) and the doctor sees an overdue alert.
- Fairness rule: quota **3**. After 3 critical cases in a row, the next slot goes to the longest-waiting case so nobody is starved (see frame "Priority queue / Fairness rule applied").
- X-rays: the doctor chooses the views (`AP`, `Lateral`, `PA`, `Oblique`); Figma draws **AP** and **Lateral**. Upload, replacement, failure and duplicate rules are drawn in detail under Radiology › X-ray Upload — follow them exactly.
- AI results are **decision support only**; the doctor makes the final decision (keep that disclaimer text wherever Figma shows it).

## Demo mode (for the graduation presentation)
Enabled when `?demo=1` is in the URL or in dev mode. Implements the Figma prototype guide:
- Loading, saving, uploading, AI processing and exporting advance automatically after 1.5–3 s.
- Keyboard state keys on the main screen of each page: **L** Loading · **E** Error/validation · **O** Offline · **0** Empty · **F** Failure during save/upload/export · **D** Duplicate · **T** File too large · **A** Overdue alert · **Q** Patient already in queue · **R** Fairness rule applied (priority queue) · **N / U / M** notifications panel / account menu / log-out confirmation.
- A small floating "Demo" panel (bottom-right, dev/demo only) to switch role and force a state with the mouse.
- Never active in a normal production build.

## Working rules
- One page at a time: read the index → fetch Figma → build → all states → compare screenshots → commit.
- Copy every text exactly as in Figma (titles, labels, placeholders, error messages, button text).
- Do not invent screens, fields or features that are not in Figma. If something is missing or contradictory, stop and ask.
- Keep components small; no file over ~300 lines.
- Run `npm run build` and `npm run lint` before each commit; fix all errors.
- Git: commit after each finished page with a clear message (e.g. `feat(doctor): case details page`). **Never add "Co-Authored-By: Claude" or "Generated with Claude Code" to commits or PRs.**
