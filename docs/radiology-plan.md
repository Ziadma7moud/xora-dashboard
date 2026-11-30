# Radiology Technician — build plan

Source: `docs/figma-index.md` › Radiology Technician. Shared pages (Notifications, My Profile,
Edit Profile, Change Password, Account menu, Log out) are already built once for every role and
are **not** part of this plan; they only need a visual check against the Radiology frames.

Routes live under `/radiology/*`. All reads and writes go through `src/api` (TanStack Query),
following `docs/api/openapi.yaml`. X-ray orders from the doctor appear here and every Radiology
action is visible to the Doctor and Admin.

The X-ray Upload page has 57 frames, so it gets a batch of its own. The other six pages are split
into three batches of 2 pages each, in the order a request moves through the department.

| Batch | Pages | Frames | Main frames (Default) |
|-------|-------|--------|-----------------------|
| 1 | Dashboard · Imaging Requests | 5 + 8 = 13 | `4030:9322` · `4032:10040` |
| 2 | Imaging Request Details · Patient Verification | 1 + 5 = 6 | `4033:11088` · `4033:11267` |
| 3 | X-ray Upload | 57 | `4034:11677` |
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

## Batch 3 — X-ray Upload

**X-ray Upload** (`/radiology/requests/:visitId/upload`) — main frame Empty `4034:11677`.
Before building, group the 57 frames (AP / Lateral × selected, uploading, uploaded, failed,
unsupported type, too large, duplicate, replacement) into a state machine and review it.
Key structural frames:
- Empty — `4034:11677`
- File selected — `4034:11844`
- Uploading (progress) — `4034:12025`
- Upload success — `4034:12197`
- Upload failed (retry) — `4034:12380`
- Duplicate image warning — `4034:13068`
- Partial: AP uploaded, Lateral missing — `4204:34899`
- Both views selected (ready to upload) — `4241:45703`
- AP replaced (previous AI analysis cleared) — `4268:43740`
- AP replacement – choose file (current image kept) — `4308:45672`
- Discard AP replacement (confirm) — `4319:47850`

All other frames are listed in `docs/figma-index.md` › X-ray Upload.

## Batch 4 — AI Analysis Status · Imaging History

**AI Analysis Status** (`/radiology/requests/:visitId/ai`)
- Processing — `4035:12781`
- Completed — `4035:12962`
- Failed (retry) — `4035:13130`
- Retry failed (escalate) — `4035:13314`
- Missing information — `4225:37484`
- Escalated to admin — `4413:47501`

**Imaging History** (`/radiology/history`)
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
