# Xora staff dashboard — front-end handoff

## Summary

The Radiology Technician and Doctor sections are fully built, and the Receptionist screens exist
from earlier work. The Admin section is **not** built: it belongs to the other front-end teammate. Data goes through `src/api` and follows the contract in
`docs/api/openapi.yaml`, which is the source of truth. By default the app runs on an in-browser
mock database; HTTP mode points it at Prism or the real back-end. The full patient flow (reception, first exam, X-ray,
AI result, diagnosis, report, prescription, completion) was run in the browser against the real
back-end with the AI mock. The open design and back-end questions are listed at the
end of this file, with details in `docs/figma-issues.md`.

## 1. Status

| Section | State |
| --- | --- |
| Auth | Login, Forgot password, Reset password. |
| Radiology Technician | **Built:** Dashboard, Imaging Requests, Imaging Request Details, Patient Verification, X-ray Upload, AI Analysis Status, Imaging History. |
| Receptionist | **Built earlier:** Dashboard, Patient list and search, Register patient, Patient details, Edit patient, Emergency Visits, Create ER visit, Visit details, Priority queue. |
| Shared (all roles) | Notifications, My Profile, Edit profile, Change password, Account menu, Log out. |
| Doctor | **Built:** Dashboard, Priority Queue, patient priority details, Assigned Cases, and the case page: Overview, Patient information, Medical history, Request X-ray, X-ray & AI, Diagnosis, Medical report, Prescription, Complete case. |
| Admin | **Not built** (placeholder pages). Other teammate. |

## 2. API contract

- `docs/api/openapi.yaml` — the main API. **Source of truth** for paths, field names, enums,
  status codes and envelopes.
- `docs/api/ai-service.yaml` — the internal AI service (back-end only).
- View it: open <https://editor.swagger.io>, then **File → Import file** → `openapi.yaml`.
- Mock server (from the repo root): `npx @stoplight/prism-cli mock docs/api/openapi.yaml -p 4010`
- Changing it: agree on Discord first, edit the YAML (see `docs/api/README.md`), then run
  `npm run api:types`. Never edit `src/types/api.d.ts` by hand.

## 3. Running the app

```bash
npm install
cp .env.example .env     # then edit, and restart the dev server after any change
npm run dev
npm run build            # run both before each commit
npm run lint
```

| `.env` | Data comes from |
| --- | --- |
| `VITE_API_MODE=mock` (default) | The in-app Zustand mock DB. No server needed. |
| `VITE_API_MODE=http`, `VITE_API_URL=http://localhost:4010` | Prism |
| `VITE_API_MODE=http`, `VITE_API_URL=http://localhost:5000/api` | The real back-end |

- Mock accounts (password `Xora@2026`): `reception@xora.com`, `radiology@xora.com`,
  `doctor@xora.com`, `admin@xora.com`.
- HTTP mode is proven at client level against Prism for the Radiology screens. Prism answers every
  login with role `admin`, so signing in through the UI against Prism does not open Radiology.
- The registration form is a real PDF only in HTTP mode; mock mode opens a plain text copy.
- Demo keys work in dev or with `?demo=1` (the Radiology pages list their keys in a code
  comment). The floating Demo panel described in `CLAUDE.md` does not exist yet.

- `npm run dev` of the back-end uses `node --watch`. The first completed case after a start loads a
  PDF library file, and the watcher restarts the server in the middle of the request. The app shows
  "Could not complete the case"; **Retry** works. `npm start` does not watch. Back-end to fix, for
  example with `--watch-path=src`.

## 4. Code map (for the Admin teammate)

| What | Where |
| --- | --- |
| Routes | `src/routes/roleRoutes.tsx`, `src/routes/doctorPages.tsx`; guard in `src/routes/guards.tsx` |
| Sidebar items, role settings | `src/config/navigation.ts`, `src/config/roles.ts` |
| Figma frame IDs | `docs/figma-index.md` |
| Design tokens | `src/styles/theme.css` |
| Shared components | `src/components/ui/` (catalogue at `/dev/components`) |
| Shared features | `src/features/shared/` (dashboard card, notifications, profile, log out) |
| Hooks and helpers | `src/hooks/`, `src/lib/` |
| API functions, query keys | `src/api/`, `src/api/queryKeys.ts` |
| Mock server | `src/mocks/server/` |
| Mock DB and seed | `src/store/db.ts`, `src/mocks/seed/` |

**Copy the Radiology pattern** (`src/features/radiology/`):

1. A page component plus a `use…` hook that holds the TanStack Query calls and page state
   (`request/PatientVerificationPage.tsx` + `request/usePatientVerification.ts`). For a large
   state machine, see `upload/`.
2. Add the page to `rolePages.admin` in `roleRoutes.tsx`. It replaces the
   placeholder with the same path. Add the dashboard to `dashboards`. Breadcrumbs use
   `handle.breadcrumb`.
3. Read and write only through `src/api`. Keep files under about 300 lines.

**Mock DB:** one Zustand store saved to `localStorage` (`xora-db`) and synced across tabs, so one
role's actions show up in the others. Bump `version` in `src/store/db.ts` when the seed shape
changes. The Doctor endpoints in the contract are already mocked. The Admin write, roles,
departments, activity, stats, settings and dashboard endpoints, `accept-invite` and the patient
app are not mocked: add them under `src/mocks/server/` with the contract's paths (`GET /users`
and `GET /users/{id}` exist).

## 5. Open questions

Numbers refer to `docs/figma-issues.md`.

### Designer / back-end

- **Missing information** (AI analysis, C22 / C26): the contract has no status or reason field.
  Confirm what is missing and who fixes it.
- **Reanalysis required** (C27): the contract has no such status. Confirm whether a new status is
  needed.
- **Replacing a view after upload** (C19): back-end to confirm the clear-and-reanalyze behaviour.
- **`verify` 409:** the app treats every 409 as an identity mismatch, as the contract says. The
  mock also answers 409 when the X-ray is already uploaded. Back-end to confirm what 409 covers.
- **AI priority thresholds** (70 / 40) are marked "to confirm after testing the model".
- Designer to confirm: the orange "Waiting N min" timer does not read as a priority (#13);
  Imaging History is sorted longest waiting first, not by date (#23); X-ray Viewer text weight
  (#28).
- Designer to name the frame with the **"Medial"** typo.

- **Doctor section** (D1–D18): frames with no endpoint (notify radiology, request a new image), the
  doctor has no way forward after a failed AI analysis (D4), and lists that a doctor should
  review (D8).

### Contract gaps for the back-end

| # | Gap |
| --- | --- |
| C7 | No wristband patient ID or "verified by" on `verify`. |
| C8 | Profile: no language, job title or editable email. |
| C10 | Patient details: no "registered by". |
| C12 | Lists and queue: "seen after", visit reason and upload time need `GET /visits/{id}` per row. |
| C13 | No records for upload alerts. |
| C18 | No checksum or duplicate-image error. |
| C19 | Second upload of a view after `uploaded` is undefined. |
| C20 | Upload progress is simulated (`fetch` reports none; front-end limit, listed for awareness). |
| C22 | No "missing information" status or reason. |
| C23 | No retry limit and no time for each failure. |
| C25 | No upload time on `ImagingRequest`, no date filter on `GET /imaging-requests`. |
| C26 | "Missing Information" history rows rest on the same undefined condition as C22. |
| C27 | No "reanalysis required" status. |

- Resolved, no action: C6 (report mismatch), C9, C11, C16 (side and technician note), C17 and C24
  (radiographers can read `GET /visits/{id}/images`), C21 (escalate), C28 ("registered today") and
  C29 (registration form).
- Data differences, see the file: C14 (phone numbers), C15 (queue counts).
- C1–C5 are places where the contract changed the Figma flow: for the designer.
