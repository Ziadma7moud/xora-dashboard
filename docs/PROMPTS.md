# Xora Dashboard — Claude Code prompts

> **طريقة الاستخدام:** ابعت لـ Claude Code برومبت واحد بس في المرة. استنى لما يخلّص، وافتح الموقع وبصّ عليه، وبعدها اكتب `/clear` وابعت البرومبت اللي بعده.
> لو الصفحة طلعت مختلفة عن الفيجما، قوله: `Compare with the Figma screenshot again and fix every difference`.

---

## Phase 0 — Project setup + tokens

```
Read CLAUDE.md and docs/figma-index.md first.

Set up the project in this folder:
1. Create a Vite + React + TypeScript app (strict mode).
2. Install and configure: Tailwind CSS v4, React Router, TanStack Query, Zustand, React Hook Form, Zod, lucide-react, @fontsource/inter. ESLint + Prettier.
3. Folder structure: src/{app,routes,layouts,components/ui,features/{auth,reception,radiology,doctor,admin,shared},api,mocks,store,types,styles,assets,demo}.
4. Use the Figma MCP: call get_variable_defs on node 4039:15691, and get_design_context on the Design System sections "color" (11:110) and "Typography" (11:9). Put every color, type style and the cardshadow in src/styles/theme.css with @theme, using the Figma variable names.
5. git init, add a .gitignore, first commit "chore: project setup and design tokens".

Show me the final token list when you are done.
```

## Phase 1 — Component library

```
Read CLAUDE.md. Build the shared UI components listed in CLAUDE.md, in src/components/ui.

Use the Figma Design System page sections 2008:530, 2032:784, 2164:1650 and 4022:2442 (get_design_context, a section at a time). Match every variant, size, state (default, hover, focus, disabled, error) and icon exactly. Use only tokens from theme.css.

Also create /dev/components that shows every component and variant on one page.
After building, compare with get_screenshot of each section and fix differences. Commit.
```

## Phase 2 — App shell, auth, routing, overlays

```
Read CLAUDE.md. Build:
1. AppShell: Sidebar + App Header + content area, exactly like frame 4039:15691 (Doctor dashboard). Check the Receptionist (2295:20700), Radiology (4030:9322) and Admin dashboards in docs/figma-index.md for each role's nav items, user name and title.
2. Header overlays from "Prototype overlays" in the index: notifications panel, account menu, log-out confirmation (4059:32852, 4059:32942, 4059:33328). Click outside closes them.
3. Mock auth with the 4 accounts in CLAUDE.md, a route guard per role, and redirect after login to each role's dashboard.
4. The mock DB (Zustand, persisted) seeded with the patients, visits and staff names that appear in the Figma screens, plus the typed API layer in src/api with fake delay. Paths, field names, enums and envelopes follow docs/api/openapi.yaml.
Commit.
```

## Phase 3 — Login + Forgot / Reset password

```
Read CLAUDE.md. Build the login, forgot-password and reset-password pages.
Frames are in docs/figma-index.md under "login" and "forget password". Start from "login / Empty form" (2102:6720), then implement every listed state: typing, password visible, required fields missing, invalid login, submitting, server unavailable, offline — and all Forgot/Reset password states.
Compare every state with get_screenshot. Commit.
```

## Phase 4 — Shared pages (all roles)

```
Read CLAUDE.md. Build the pages that are identical for all roles, once, and mount them under every role:
Notifications (default, empty, loading, could not load, mark as read / all as read), My Profile, Edit Profile, Change Password — with every state listed in docs/figma-index.md under Receptionist.
Use the Receptionist frames as the reference; then get_screenshot one Doctor and one Admin version to confirm they match. Commit.
```

## Phase 5 — Receptionist (one prompt per group)

Send these one by one:

```
Read CLAUDE.md. Build Receptionist › Dashboard with all its states (docs/figma-index.md → Receptionist → Dashboard). Compare with Figma screenshots. Commit.
```
```
Read CLAUDE.md. Build Receptionist › Patient list (all states) and Patient details (all tabs and states), including Edit Patient (all states). Commit.
```
```
Read CLAUDE.md. Build Receptionist › Register patient — every state in the index (validation, duplicate patient, cancel with unsaved changes, saving, save failed, registered). Commit.
```
```
Read CLAUDE.md. Build Receptionist › Emergency visits, Create ER visit (the full multi-step flow with every state) and Visit details. Confirming a visit puts the patient in the doctor queue (status registered, no priority badge); reception never sends a patient to radiology. Commit.
```
```
Read CLAUDE.md and docs/api/openapi.yaml (GET /queue). Build Receptionist › Priority queue with every state, including the Fairness rule applied state (quota 3) and Offline (last known data). Visits without an AI result are listed under Awaiting priority with no priority badge. Commit.
```

## Phase 6 — Radiology Technician

```
Read CLAUDE.md. Build Radiology › Dashboard and Imaging Requests (all states). Requests come only from a doctor's X-ray order. No priority badge, column, filter or counter: lists sort by waiting time only. Commit.
```
```
Read CLAUDE.md. Build Radiology › Imaging Request Details and Patient Verification (all states). No priority badge: show the waiting time since the doctor ordered the X-ray. Commit.
```
```
Read CLAUDE.md and the Imaging paths in docs/api/openapi.yaml. Build Radiology › X-ray Upload. This page has many states for the AP and Lateral views (selected, uploading, failed, replaced, duplicate, unsupported type, too large, partial uploads). Upload every view the doctor requested; the visit moves to ai_processing when the last one is saved. No priority badge. First list all X-ray Upload frames from docs/figma-index.md, group them into a state machine, show me the state machine, then build it. Commit.
```
```
Read CLAUDE.md and docs/api/openapi.yaml. Build Radiology › AI Analysis Status (all states incl. escalated to admin) and Imaging History (all filters and states). The AI result sets priority and dueAt and sends the visit back to the doctor queue; radiology screens show no priority. Where a frame needs data or an action the API does not have, stop and ask. Commit.
```

## Phase 7 — Doctor

```
Read CLAUDE.md and docs/api/openapi.yaml. Build Doctor › Dashboard (all states) and Priority Queue + Patient Priority Details (all states). The queue also holds registered patients waiting for the first exam (no priority yet). The doctor takes a case, and orders an X-ray only if needed (POST /visits/{id}/imaging-requests). The doctor cannot change a priority. Commit.
```
```
Read CLAUDE.md. Build Doctor › Assigned Cases (all filters and states) and Case Details (all tabs and states). Commit.
```
```
Read CLAUDE.md. Build Doctor › X-ray Review and AI Analysis Results (overlay on/off, processing, failed, escalated, low quality, image unavailable, new image requested, radiology notified). Commit.
```
```
Read CLAUDE.md and docs/api/openapi.yaml. Build Doctor › Diagnosis, Medical Report and Prescription (all states incl. AI comparison required and allergy conflict). A case without an X-ray goes straight to diagnosis after the first exam. Commit.
```
```
Read CLAUDE.md. Build Doctor › Case Completion (review, missing step, confirm, completing, completed, failure) and make sure the completed case disappears from Assigned Cases / Dashboard / Queue like the "After completion" frames. The X-ray is optional: a case without one completes with no priority. Commit.
```

## Phase 8 — Admin

```
Read CLAUDE.md. Build Admin › Dashboard and User Management (search, filters, pagination, all states) + Staff Details. Commit.
```
```
Read CLAUDE.md. Build Admin › Add Staff and Edit Staff (all states incl. duplicate email and deactivate confirmation). Commit.
```
```
Read CLAUDE.md. Build Admin › Role Management, Permissions Management, Roles & Permissions, Department Overview and Departments (all states). Commit.
```
```
Read CLAUDE.md. Build Admin › System Activity, Reports & Statistics (use Recharts, incl. exporting states) and Settings (all states). Commit.
```

## Phase 9 — Demo mode + end-to-end check

```
Read CLAUDE.md. Implement Demo mode exactly as described in CLAUDE.md (auto-advance, keyboard state keys, floating demo panel, ?demo=1).
Then run the full patient journey with the mock accounts: Receptionist creates a visit (doctor queue, no priority) → Doctor does the first exam and orders an X-ray → Radiology verifies the patient and uploads AP + Lateral → AI sets priority and due time → Doctor takes the case, reviews, diagnoses, writes report and prescription, completes it → Admin sees it in System Activity. Also run the journey without an X-ray: the doctor diagnoses and completes with no priority. Fix anything that breaks. Commit.
```

## Phase 10 — Final visual QA

```
Read CLAUDE.md. For every page in docs/figma-index.md, take get_screenshot of its Default frame and compare with the running app at 1440×1024, then at 1280 and 1920 widths. Make a checklist of differences, fix them all, and give me the final checklist. Commit.
```

## When the designer changes something in Figma

```
The Figma frame <NODE-ID> was updated. Fetch it again with get_design_context, compare with our current implementation, and update only what changed. If tokens changed, update theme.css. Commit.
```
