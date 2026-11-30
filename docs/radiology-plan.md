# Radiology Technician — build plan

Source: `docs/figma-index.md` › Radiology Technician. Shared pages (Notifications, My Profile,
Edit Profile, Change Password, Account menu, Log out) are already built once for every role and
are **not** part of this plan; they only need a visual check against the Radiology frames.

Routes live under `/radiology/*`. All reads and writes go through `src/api` (TanStack Query),
following `docs/api/openapi.yaml`. X-ray orders from the doctor appear here and every Radiology
action is visible to the Doctor and Admin.

The X-ray Upload page has 51 frames, so it gets a batch of its own. The other six pages are split
into three batches of 2 pages each, in the order a request moves through the department.

| Batch | Pages | Frames | Main frames (Default) |
|-------|-------|--------|-----------------------|
| 1 | Dashboard · Imaging Requests | 5 + 8 = 13 | `4030:9322` · `4032:10040` |
| 2 | Imaging Request Details · Patient Verification | 1 + 5 = 6 | `4033:11088` · `4033:11267` |
| 3 | X-ray Upload | 51 | `4034:11677` |
| 4 | AI Analysis Status · Imaging History | 6 + 10 = 16 | `4035:12781` · `4035:13494` |

Batch 2 has fewer frames, but Patient Verification adds a confirm dialog and the mismatch
report flow, so the work is close to batches 1 and 4.

## Batch 1 — Dashboard · Imaging Requests (done)

**Dashboard** (`/radiology`)
- Default — `4030:9322`
- Loading — `4030:9611`
- Empty (no requests) — `4030:9910`
- Load error — `4030:10147`
- Offline — `4030:10378`

**Imaging Requests** (`/radiology/requests`)
- Default — `4032:10040`
- Search results — `4032:10401`
- Filtered: Critical — `4032:10538`
- No results — `4032:10700`
- Empty (no requests) — `4032:10821`
- Loading — `4032:10940`
- Could not load — `4032:11094`
- Offline — `4032:11215`

Data: `GET /imaging-requests`. A request exists only after a doctor orders an X-ray; analyzed
requests leave the list. No priority anywhere: sorted by waiting time. Opening a request goes to
Imaging Request Details (batch 2).

## Batch 2 — Imaging Request Details · Patient Verification (done)

**Imaging Request Details** (`/radiology/requests/:visitId`)
- Default — `4033:11088`

**Patient Verification** (`/radiology/requests/:visitId/verify`)
- Default — `4033:11267`
- Verified (success) — `4033:11421`
- Mismatch (failure) — `4033:11594`
- Report mismatch (confirm) — `4033:11758`
- Mismatch reported (success) — `4413:47645`

Data: verifying calls `POST /imaging-requests/{id}/verify`. The API has no endpoint for
reporting a mismatch yet: the mock only notifies Reception and the Doctor
(`docs/figma-issues.md`). Demo key **E** on Patient Verification scans another patient's
wristband.

## Batch 3 — X-ray Upload (done)

**X-ray Upload** (`/radiology/requests/:requestId/upload`) — 51 frames, main frame Empty
`4034:11677`. The page shows one upload slot per view the doctor requested (`request.views`:
AP, Lateral, PA, Oblique); Figma draws AP + Lateral and one single-view request. Every screen
state is a combination of per-slot states, so the 51 frames are built as one state machine
(`src/features/radiology/upload/slots.ts`):
- First upload: empty → file selected → uploading → uploaded; errors: upload failed (retry),
  unsupported file type, file too large, duplicate image, required (validation).
- Replacement, once every view is uploaded: choose file → replacement selected → replacement
  uploading → replaced (previous AI analysis cleared, re-analysis starts); errors: replacement
  failed, rejected, duplicate; "Keep current image" with a chosen file asks to discard it.

Key structural frames:
- Empty — `4034:11677`
- File selected — `4034:11844`
- Uploading (progress) — `4034:12025`
- Upload success — `4034:12197`
- Upload failed (retry) — `4034:12380`
- Validation (no file) — `4034:12902`
- Duplicate image warning — `4034:13068`
- Partial: AP uploaded, Lateral missing — `4204:34899`
- Both views selected (ready to upload) — `4241:45703`
- AP replaced (previous AI analysis cleared) — `4268:43740`
- AP replacement – choose file (current image kept) — `4308:45672`
- Discard AP replacement (confirm) — `4319:47850`
- Single view (PA) — `4546:59657`

All other frames are listed in `docs/figma-index.md` › X-ray Upload.

Data: `GET /imaging-requests/{id}`, then `POST /imaging-requests/{id}/images` once per view
(`image` + `view`). When the last view is saved the request becomes `uploaded`, the visit
`ai_processing`, and the AI starts; the mock does the same. An unverified request opens Patient
Verification instead. Demo keys: **L** loading · **O** offline · **F** next upload fails ·
**E** required views · **T** file too large · **D** duplicate image.

## Batch 4 — AI Analysis Status · Imaging History

**AI Analysis Status** (`/radiology/requests/:requestId/ai`) (done)
- Processing — `4035:12781`
- Completed — `4035:12962`
- Failed (retry) — `4035:13130`
- Retry failed (escalate) — `4035:13314`
- Missing information — `4225:37484`
- Escalated to admin — `4413:47501`

Data: `GET /imaging-requests/{id}/analysis`, polled every 3 s while `pending` or `processing`;
`POST …/analysis/retry`. 404 → Missing information. Escalate is mock-only
(`docs/figma-issues.md` C21–C23). In the mock, every analysis completes about 3 s after it
starts (a seeded one starts when its status page is opened), except Karim Fouad
`ER-2026-00423`, which fails on every retry. Demo keys: **L** loading · **O** offline ·
**F** next save fails.

**Imaging History** (`/radiology/history`) (done)
- Default — `4035:13494`
- Filtered: AI failed — `4035:13770`
- Empty — `4035:13904`
- Filtered: Missing information — `4197:35103`
- Loading — `4230:37758`
- Could not load — `4230:38051`
- Offline — `4230:38178`
- Reanalysis required — `4268:44120`
- AI completed (5) — `4428:57442`
- Processing (1) — `4428:57576`

Data: `GET /imaging-requests?uploadedBy=me` (a filter chip adds `status`), plus `GET /visits/{id}`
per row for the upload time. Counts, date and search are computed in the browser. A row opens AI
Analysis Status. Gaps: `docs/figma-issues.md` C24–C27. Demo keys: **L** loading · **E** error ·
**0** empty · **O** offline.
