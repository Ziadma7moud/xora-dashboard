# Figma issues — for the designer

Inconsistencies and gaps found while building the dashboard from the Figma file
(`0Z5wjAXkuV6RhciIPXdJt6`, page "Final design"). Each item says what the app does today
until the design is updated. Frame IDs are in `docs/figma-index.md`.

## Inconsistencies

| # | Where | Issue | What the app does now |
|---|-------|-------|-----------------------|
| 1 | Receptionist › Visit details (`2550:50411`, `2550:50506`) | The breadcrumb reads **"Create ER visit"** on the Visit details page. That page is reached from Emergency Visits, the queue and notifications, not only after creating a visit. | Breadcrumb shows **Emergency Visits › Visit details**. |
| 2 | Receptionist › Create ER visit › Cancel with unsaved details (`2549:49344`) | The **"Discard this visit?"** dialog uses a brighter red for its destructive button than the Design System Destructive button (error/500 `#B21101`). | Uses the Design System Destructive button (error/500 `#B21101`). |
| 3 | Copy | Typo **"Medial"** — should be **"Medical"**. | The app spells it "Medical". |
| 4 | Receptionist › Priority queue (all states) vs Design System › Queue Item (`2023:1145`) | On the page, every Queue Item instance has its fill overridden to gray/25 (`#F2F2F2`). The component variants use tinted fills (Overdue = error/25, Called = primary/25, Being Reviewed = primary/50). Only the border colour matches. | The Priority queue page follows the page (gray/25 fill, coloured border). The component keeps its tinted variants for other screens. |
| 5 | Receptionist › Priority queue › Fairness rule applied (`2558:49226`) | The chips say **Awaiting priority (2)**, but the "Awaiting priority" section is not drawn below the list. Youssef Adel is also not counted in **All (6)**. | The Awaiting priority section is shown as in the other queue states. Counts come from the data. |
| 6 | Receptionist › Priority queue (`2554:46854`, `2554:47241`) vs other queue states | The overdue banner ("1 patient has passed the allowed waiting time") shows in Waiting patients and Ready patient selected. It is missing from Awaiting-priority selected, Filtered: Critical and Filtered: Awaiting priority, although Mona Said is still overdue there. | The banner stays until the user closes it. Only one banner shows at a time, in this order: Offline, Queue update failed, Fairness rule applied, Overdue. |
| 7 | Patient ages | The Priority queue shows Nour Hassan **19**, Omar Khaled **52** and Ahmed Samir **41** years. The seed data used by the earlier Reception pages gives **29**, **31** and **50**. | Each patient has one date of birth, so the ages stay as seeded (29, 31, 50). |
| 8 | Radiology › Dashboard (`4030:9322`) and Imaging Requests (`4032:10040`) vs Receptionist › Priority queue | Radiology shows Mona Said `ER-2026-00418`, Nour Hassan `00419`, Omar Khaled `00421` and Adel Ahmed `00425` as **Imaging Pending**. The Receptionist queue shows the same visits already waiting for, or with, the doctor. Karim Fouad is `ER-2026-00412` and Youssef Ali `ER-2026-00415`; in the Reception data those IDs are other patients' closed visits. | One shared data set. Imaging Requests lists the visits whose status is Imaging Pending, Missing Information, AI Processing or AI Failed. With the seed data that is Karim Fouad `00423` (AI failed), Youssef Ali `00422` (AI processing), Laila Mostafa `00428`, plus two visits that have no priority yet. |
| 9 | Radiology › Imaging Requests | Every request row has a priority and "Requested by Dr. …". Visits created at Reception have no priority ("Awaiting priority"), no requesting doctor and no exam yet. | The Priority column shows the Pending Tag "Priority pending". To fit it, Priority is 130px wide and Exam is 180px (Figma: 110 / 200). "Requested by" shows the staff member who created the visit. A missing exam shows "—". |
| 10 | Radiology › Dashboard › Upload alerts | The alert says "chest_pa.jpg for Nour Hassan was not saved", but her visit is already with the doctor. | The seeded alert is for a request that is still pending: "knee_ap.jpg for Laila Mostafa". The text pattern is unchanged. |
| 11 | Radiology › Dashboard › AI processing card | The chip "Avg. 2 min" needs an average analysis time. | **Resolved:** the chip shows the average of today's analyses (`averageAnalysisSeconds`), in seconds under a minute, and "—" when there is none. |
| 12 | Radiology › Imaging Request Details (`4033:11088`) and Patient Verification (`4033:11267` …) | Both pages show Mona Said `ER-2026-00418` as a pending request. In the shared data her X-ray is already uploaded and she is with the doctor (see #8). Requests created at Reception have no body part, clinical note or positioning instructions. | Mona Said's request keeps the Figma exam, body part and notes, and opens from its URL. Pending requests show their own data; missing details show "—". |
| 13 | Radiology › request header › Waiting Timer | "Waiting 18 min" uses the Almost due style. No due time exists before the AI result, so no timer state can apply. | The compact Almost due style as drawn, always "Waiting N min". **Designer must confirm** that the orange colour does not read as a priority. |
| 14 | Radiology › Patient Verification › Mismatch (`4033:11594`) | The scanned ID "PT-004128" in the invalid field is drawn in placeholder gray. | The scanned ID is typed text, so it shows in the normal text color. |
| 15 | Radiology › Patient Verification › Report mismatch (`4033:11758`) | The dialog names Dr. Karim Adel. Requests created at Reception have no requesting doctor yet. | The requesting doctor's name is used when there is one; otherwise "The reception desk and the doctor will be notified…". |
| 16 | Radiology › X-ray Upload › Single view (PA) (`4546:59657`) | The header line starts with the patient ID ("PT-004189 · ER-2026-00425 · …"). The other X-ray Upload frames start with the visit ID. | Every request uses the visit ID line: "ER-2026-00425 · Hand X-ray · PA · Right". |
| 17 | Radiology › X-ray Upload › "Before you upload" | The ticks change without a clear rule: "Uploading" ticks "One view per file", "Partial" and "AP replaced" do not, "Upload success" ticks all four. | "Patient identity verified" is always ticked. "JPG or PNG…" is ticked once a valid file is chosen (red after an unsupported or too-large file). The last two are ticked when every view is uploaded. |
| 18 | Radiology › X-ray Upload › AP replaced (`4268:43740`) | "View analysis status" is disabled although both views are uploaded. It is enabled in the replacement frames before it. | Enabled whenever every view is uploaded and nothing is uploading. |
| 19 | Radiology › X-ray Upload › Partial (`4204:34899`) | The hint "Finish uploading the other view before replacing this image." sits inside the Upload Area's 32px bottom padding. | The hint uses the normal Upload Area spacing, so the card is about 27px taller. |

| 20 | Radiology › AI Analysis Status › Completed (`4035:12962`) | The other five frames carry "Decision support only. It does not replace the doctor’s clinical judgment." Completed does not; it has the role note "Only doctors can view and act on AI findings." No frame shows the suspicion, region or model to the technician. | Follows the frame: role note only, no findings. |
| 21 | Radiology › AI Analysis Status › Missing information (`4225:37484`) | The header action is "Back to history" and the breadcrumb starts at "Imaging Requests". The Sidebar also highlights Imaging Requests. | Built as drawn. "Back to history" opens Imaging History. |
| 22 | Radiology › Imaging History › Reanalysis required (`4268:44120`) | The search field is the 56px Text Input "Search by patient, visit ID or file". The other nine frames draw a 40px field "Search patients". | The 40px "Search patients" field. It matches the patient name, visit ID and file name. |
| 23 | Radiology › Imaging History (all list frames) | Rows are newest upload first. The contract sorts `GET /imaging-requests` by waiting time, and Radiology lists sort by waiting time only. | Longest waiting first, so the Date column is not in time order. **Designer must confirm.** |
| 24 | Radiology › Imaging History (`4035:13494`) | The "Missing Information" and "Reanalysis required" badges are cut off by the 140px AI status column. Karim Fouad's exam reads "Forearm X-ray · 2 views"; other rows list the views. | The badge is shown in full and reaches into the column gap. Every exam lists its views ("AP + Lat"). |
| 25 | Radiology › Imaging History › Loading, Could not load, Offline | These frames have no filter chips. | Built as drawn. Offline lists every saved upload of the date, whatever chip was selected. |
| 26 | Radiology › Imaging Request Details (`4033:11088`) | An **"X-ray request ID"** (`XR-2026-00418-01`). The contract has no such field. | The field is left out; "Emergency visit ID" is shown. |
| 27 | Radiology › X-ray Upload › Empty (`4034:11677`) | The Upload Area border has long dashes. CSS `border-style: dashed` cannot set the dash length. | The browser's dashed border, same colour and radius. |
| 28 | Radiology › AI Analysis Status › Completed (`4035:12962`) vs the X-ray Viewer component | "100%" and "AI overlay: Off" look Regular in the frame; the shared X-ray Viewer uses Medium. | Left as built. **Designer must confirm** the weight. |
| 29 | Radiology › Notifications (`4036:16716`) | "AI analysis failed" has a clock icon, request rows show a "Waiting N min" line, and "Request updated" and "Request cancelled" share a contract type but have different icons. | Only a new request uses the activity icon. The others keep the icon and tag of their notification `type`. |
| 30 | Radiology › Dashboard (`4030:9322`) vs Notifications (`4036:16716`) | The upload alert ends after "was not saved."; the notification adds "Retry the upload." | Both show the notification body, with "Retry the upload." |
| 31 | Radiology › AI Analysis Status › Uploaded images | Two views are listed above one viewer, with no control to switch between them. | The file lines switch the view; the selected one is bold and blue. **Designer must confirm.** |

## States missing from Figma

| # | Page | Missing state | What the app does now |
|---|------|---------------|-----------------------|
| 1 | Receptionist › Emergency Visits | **Error** — the list could not be loaded. | Empty State (Error): "Could not load visits" + Retry. |
| 2 | Receptionist › Emergency Visits | **Empty list** — no visits yet. | Empty State: "No patients waiting" (copy reused from the dashboard queue card). |
| 3 | Receptionist › Visit details | **Error** — the visit could not be loaded. | Empty State (Error) with Retry. |
| 4 | Receptionist › Priority queue | **First load failed** (no earlier data to show). "Queue update failed" (`2558:49466`) only covers a failed refresh with a list already on screen. | Empty State (Error) inside the list card, copy reused from the dashboard queue card: "Unable to load priority queue" + Retry. |
| 5 | Radiology › Imaging Requests | **A filter chip with 0 requests** (for example Critical (0)) while other requests exist. | Empty State (No results): "No requests match this filter" + "Show all requests". |
| 6 | Radiology › Dashboard | **Upload & AI status card could not load.** "Load error" (`4030:10147`) only shows the Pending requests card failing. | Empty State (Error): "Could not load upload status" + Retry, same pattern as the Pending requests card. |
| 7 | Radiology › Imaging Request Details, Patient Verification | **Loading** and **could not load** states. | Card skeletons; Empty State (Error) "Could not load this request" + Retry, as on Receptionist › Visit details. |
| 8 | Radiology › Patient Verification | **Confirm identity or Report mismatch could not be saved.** | Offline and 5xx: error Alert "Could not save" / "Check your connection and try again." (in the dialog for Report mismatch). A 409 from `verify` shows the Mismatch state (`4033:11594`) instead, without the field error when the wristband ID itself is correct. Other refusals show the server message under "Could not save". |
| 9 | Receptionist, Doctor › Notifications | **The notification sent after a mismatch report** ("The reception desk and Dr. Karim Adel will be notified"). | Needs-attention notification "Identity mismatch reported": "{patient} · {visit}: radiology paused the imaging request. Reason: …". An escalation sends "AI analysis escalated" to the requesting doctor and the admin (the admin's text has no patient name). |
| 10 | Radiology › AI Analysis Status | **Loading**, **could not load**, **Retry or Escalate could not be saved**, and **Missing information with no image at all**. | Card skeletons; Empty State (Error) "Could not load this request" + Retry; error Alert "Could not save"; the X-ray Viewer's "No X-ray image yet" state and no "uploaded" timeline row. |
| 11 | Radiology › Imaging History | **A search or filter chip with no match** while the date has uploads. | Empty State (No results): "No uploads match “…”" + "Clear search", or "No uploads match this filter" + "Show all uploads". |

## API contract vs Figma

`docs/api/openapi.yaml` is the source of truth for data and flow. These frames show something the
contract changes or does not have. The designer or the back-end team has to close each one.

### The flow changed

| # | Where | Figma | What the app does now |
|---|-------|-------|-----------------------|
| C1 | Create ER visit (review, result), Priority queue, Visit details | A new visit goes to imaging ("Imaging Pending", "Awaiting imaging and analysis"). | A new visit is `registered` and waits in the doctor queue for a first exam. Copy changed to say so ("Waiting for first exam", "First doctor exam — pending"). |
| C2 | Radiology › Dashboard, Imaging Requests, request header | Priority column, Priority pending tag, Critical / Urgent / Normal chips, "Critical waiting" card, priority-based timer. | All removed: no priority before the AI result (also the "Critical" chip on Radiology Notifications). Lists sort by waiting time; the header shows "Waiting N min"; four stat cards, with "AI failed" as in the updated frame. |
| C3 | Priority Badge note | Max wait Critical not given, Urgent ≈ 10–15 min. | 0 / 15 / 30 min counted from the AI result (`dueAt`). A critical case is overdue at once. |
| C4 | Create ER visit › "Visit created, queue not updated" (`2549:48506`) | Creating and queueing are two writes. | State removed: `POST /visits` queues the patient itself. |
| C5 | Status Badge | No "Cancelled" variant; visit status "Missing Information". | Added a gray "Cancelled" badge. No visit status maps to Missing Information. |

### Missing from the contract

| # | Where | Needed by Figma | What the app does now |
|---|-------|-----------------|-----------------------|
| C6 | Patient Verification › Report mismatch (`4033:11758`, `4413:47645`) | An endpoint to report a mismatch and pause the request. | **Resolved:** `POST /imaging-requests/{id}/mismatch` puts the request on hold, so it reopens as "Mismatch reported" until the patient is verified. The frames have no reason field, so the app writes the reason from the scanned wristband. **Designer may want a reason field.** |
| C7 | Patient Verification | A wristband patient ID. `verify` takes date of birth, visit code and body part only; no "verified by". | The wristband is checked in the browser; the footer reads "Verified at 10:31". |
| C8 | My Profile, Edit profile | Staff ID, shift, preferred language, password last changed, job title, editable email, "Last updated". | **Resolved (Staff ID, shift, password last changed):** from `staffId`, `shift` and `passwordChangedAt`. Language is fixed "English". Job title comes from the role. Email is read-only. "Last updated" is gone. |
| C9 | Notification details | Priority, timer and detail fields; tag "urgent / normal". | Title, body, link button and time. Tag and filter chip follow the notification `type`. **Resolved:** missing notification detail fields are not blocking; leave as is. |
| C10 | Patient details | "Registered by". | The sentence ends after the time. |
| C11 | Patient list | Filter chips, KPI cards, last visit. | Computed in the browser from `GET /patients`, `/visits` and `/patients/{id}/visits`: many requests on a large data set. **Resolved:** client-side filters and stats are acceptable for now; optimize later if there is time. |
| C12 | Emergency Visits, queue, dashboards | "Seen after" time, reason for visit in the queue panel, upload time. | Read from `GET /visits/{id}` per row that needs it. |
| C13 | Imaging Request Details | Mismatch and upload alerts as their own records. | A mismatch is stored as `hold` on the request. Upload alerts are unread `system` notifications linked to an imaging request. |
| C14 | Phone numbers | Masked "01X XXXX XXXX". | The contract needs 11 digits; the seed uses made-up numbers. |
| C15 | Queue and dashboard counts | "Active 6, awaiting 2". | Every open visit is in the queue, so the seed shows 9 active, 5 awaiting. |
| C16 | X-ray Upload › Image details | A "Side" select and a "Technician note". | **Resolved:** both are sent with each upload and filled in again from the saved image. A change after the last upload is saved only by replacing an image, and the field says so. |
| C17 | X-ray Upload › uploaded views | File name, size and picture of an uploaded view. | **Resolved:** `GET /visits/{id}/images` now allows radiographers. In `http` mode the upload cards and the AI Analysis viewer show the saved images. The mock stores no image files, so mock mode keeps the sample tiles. |
| C18 | X-ray Upload › Duplicate image | A check that the same image is already uploaded. The contract has no checksum or duplicate error. | Checked in the browser against the images it knows (same bytes, or same name and size). |
| C19 | X-ray Upload › Replacement (`4268:43740`, `4319:*`) | Replacing a view after the analysis started clears the AI result and starts it again. The contract does not say what a second upload of a view does after `uploaded`, and `DELETE /images/{id}` works only before the analysis. | The mock treats it as a replacement: the image is swapped, the analysis and priority are cleared, and the AI starts again (visit back to `ai_processing`). Allowed only while the visit is `ai_processing` or `waiting_doctor`; otherwise 409. **The back-end must confirm this.** |
| C20 | X-ray Upload › Uploading 62% | Upload progress. `fetch` reports no upload progress. | The bar moves to 90% while the request runs and fills on success. |
| C21 | AI Analysis Status › Escalate (`4413:47501`) | An endpoint to escalate a failed analysis, and an "escalated" value on `Analysis`. | **Resolved:** `POST /imaging-requests/{id}/analysis/escalate`; `Analysis.escalatedAt` keeps the state. The app writes the reason ("The AI analysis failed 2 times."). A retry clears the mark. |
| C22 | AI Analysis Status › Missing information (`4225:37484`) | A reason why the analysis cannot run ("some required information is missing. Review the missing details with the requesting doctor"). The contract has no such status or field. | Shown when `GET /imaging-requests/{id}/analysis` answers 404 (for example, not every view is uploaded). An Imaging History row with an unfinished upload now opens X-ray Upload (or the request details), so this state opens only from its URL. **Designer / back-end must confirm** what "missing information" means. |
| C23 | AI Analysis Status › retry rule and timeline | When a retry stops being offered, and the time of each failure. | "Retry analysis" is offered while `attempts` is 1; from 2 only "Escalate to admin". Failure times come from the visit's `ai_failed` timeline events (else `completedAt`, else "—"). `Analysis.error` is not shown: the frames have fixed text. |
| C24 | Imaging History › File column | File names of the uploaded images. `ImagingRequest` has none. | **Resolved:** read from `GET /visits/{id}/images` per row (see C17). |
| C25 | Imaging History › Date column and date filter | The upload time, and a date filter. `ImagingRequest` has no upload time and `GET /imaging-requests` no date parameter. | `GET /visits/{id}` per row (timeline `xray_uploaded`, as in C12); filtered in the browser. A partial upload shows its verification time. |
| C26 | Imaging History › "Missing Information" (`4197:35103`) | The same undefined condition as C22. | Status `verified` with an uploaded view: not every view is uploaded, so there is no analysis record. |
| C27 | Imaging History › "Reanalysis required" (`4268:44120`) | A status for an analysis that was cleared and not yet restarted. The contract has none. | Shown when the status is `uploaded`, `analysisStatus` is absent and the visit has an `ai_completed` event older than the last upload. The mock restarts the analysis at once (C19), so it never appears there; the chip is hidden at 0. AI Analysis Status would show such a request as "Missing information". **Designer / back-end must confirm.** |
| C28 | Reception › Dashboard and Patient list › "Registered today" | The chip "Since 08:00" names a time the system does not use. | **Resolved:** "Since 00:00 Cairo time", from `todaySince`; the count is `registeredToday`. |
| C29 | Patient details › Documents (`2525:23770`) | A file behind "Open". | **Resolved:** `GET /patients/{id}/registration-form` returns a PDF, opened in a new tab. Mock mode opens a plain text copy. |

### Contract points to confirm

- The `/queue` example gives a `registered` visit the priority `critical`, against the rule that no priority exists before the AI. **Resolved:** the `QueueItem` examples now show `priority: null`, `status: registered`, `dueAt: null`, `fairnessApplied: false`. Prism still answers `priority: critical`: it ignores the `null` example on this field.
- The login example has no user object, so Prism answers every login with role `admin`. **Resolved:** cosmetic in the Prism demo only; ignore.
- `DiagnosisInput` requires `aiComparison` even for a case with no X-ray. **Resolved:** `aiComparison` is nullable and required only when the visit has an AI result.
- `priorityThresholds` (70 / 40) are marked "to confirm after testing the model".

## Doctor section

### Figma frames not built

The contract had no endpoint for them. All four are resolved now.

| # | Where | Needed by Figma | What the app does now |
|---|-------|-----------------|-----------------------|
| D1 | X-ray & AI › Image missing, "Notify radiology" and its confirmation | An endpoint that reminds radiology. | **Resolved:** `POST /imaging-requests/{id}/notify-radiology`. One reminder per upload round; after it the button reads "Radiology notified". |
| D2 | X-ray & AI › Low image quality, "Request new image" | A quality flag on an image and an endpoint to ask for a new one. | **Resolved:** `POST /imaging-requests/{id}/new-image`. Nothing measures the image quality, so the doctor decides: see D20 and D21. |
| D3 | X-ray & AI › "Request analysis" | An endpoint to start an analysis. | **Resolved:** the first analysis starts by itself after the last upload. Asking again is the same action as "Retry analysis", so the app has one button with that text. |
| D4 | X-ray & AI › AI failed, "Retry analysis" and "Escalate" | The doctor may call them. | **Resolved:** a failed analysis no longer stops the case. The doctor can retry, or choose "Continue without AI": see D19. Escalate stays with the radiographer. |

### Fields the contract does not have

| # | Where | Figma | What the app does now |
|---|-------|-------|-----------------------|
| D5 | Patient information, Medical history | Blood type, current medications, pregnancy status, address, previous surgeries, family history, smoking. | **Resolved:** optional fields on the patient. "Not recorded" shows only when a field is empty. |
| D6 | Request X-ray | An X-ray request ID after submit. | Left out of the toast. |
| D7 | Medical report | Four fields. The contract has `findingsAndPlan` and `patientSummary`. | The four fields are saved in `findingsAndPlan` under their headings. `patientSummary` is not drawn, so it is not sent. "Imaging findings" is not required without an X-ray. |
| D8 | Request X-ray, Prescription | Lists of exams, injured areas, doses, frequencies and durations. The contract has free text. | The lists are in the front end. The exams are limbs only, because Figma asks for Right or Left. **A doctor should review them.** |
| D9 | Dashboard › "2 new since 09:00" | A shift start. | "N new since 00:00" (Cairo). |

### The flow changed or was not drawn

| # | Where | Issue | What the app does now |
|---|-------|-------|-----------------------|
| D10 | Assigned Cases, Priority Queue, dashboard | Cases that wait for an X-ray or the AI have a priority and a timer. | "Priority pending" and "Timer set by system" until the AI answers or fails. |
| D11 | Priority Queue › Awaiting priority | The hint names only the X-ray and the AI. | "Waiting for the first exam, X-ray or AI analysis. …" |
| D12 | X-ray & AI | When a view counts as reviewed. | When its image is opened and the AI result exists. "Record diagnosis" is enabled after every view. |
| D13 | Diagnosis | Severity and Disposition are drawn already filled. | No default. Disposition is required: "Select a disposition." |
| D14 | Diagnosis, Report, Prescription | Validation messages of most fields, leaving with unsaved entries, and editing after the final save. | Entries are kept while the doctor changes tabs, and the footer says "You have unsaved changes.". They block completion. "Save draft" is disabled after the final save. |
| D15 | Prescription | No control removes a medication row. | The medication list has a "Remove medication" option. |
| D16 | Complete case | Only "Medical report" is drawn as missing. | Any missing step uses the same red row. A diagnosis saved before the AI answered must be compared with the result first. |
| D17 | Complete case › Completed | What a completed case looks like when it is opened again. | Every tab is read-only. |
| D18 | Assigned Cases › After completion (`4216:36769`) | No "Case completed" message here, but the dashboard and the queue have one. | Follows the frames. |

### Added without a frame

These follow rules the team agreed after the design. The app reuses existing components.
**Designer to draw or confirm them.**

| # | Where | What is missing in Figma | What the app does now |
|---|-------|--------------------------|-----------------------|
| D19 | Priority Queue, dashboard, case header, X-ray & AI, Diagnosis, Complete case | A case that continues after the AI failed. | Priority "Urgent" with a gray "AI unavailable" tag. The failed state has "Retry analysis" and "Continue without AI" (opens Diagnosis) in place of "Escalate". |
| D20 | X-ray & AI | The button and the form behind "Request new image". | A button under "Image details" and a dialog with "Views to retake" and "Reason", both required. |
| D21 | X-ray & AI › after "Request new image" | Figma keeps the AI result on screen. | The AI result and the priority are cleared, because they describe the old image. The old image stays visible as "Low quality" until the new one arrives. |
| D22 | Radiology › Dashboard, Imaging Request Details, X-ray Upload | What radiology sees after a reminder or a request for a new image. | A warning alert "New image requested" with the views and the reason. The dashboard lists both under "Upload alerts" with "Open". The technician verifies the patient again and uploads only the chosen views. |
| D23 | Medical history | How the doctor edits the fields. | An "Edit" link on "Conditions & surgeries" turns the card into a form. It also holds blood type, current medications, pregnancy status and address. It is hidden on a closed case. |
| D24 | Register patient, Edit patient, Patient details | Address. | An optional "Address" field under "Personal details", where the form has room. Patient details shows it only when it is recorded. |

## Admin section

The contract wins where it disagrees with Figma. **Designer / back-end to confirm or add.**

| # | Where | Issue | What the app does now |
|---|-------|-------|-----------------------|
| A1 | User list, Staff Details (`4419:51680`, `4419:51740`) | A "Locked" status and "Unlock account". | Built: `User.lock` shows a Locked badge, the banner and the unlock dialog; `POST /users/{id}/unlock`. The status filter has no "Locked" (`UserStatus` has none). |
| A2 | User list, Activity, Departments, Reports | Exports. The contract has no export endpoint. | The browser builds a CSV file. |
| A3 | Reports & Statistics (`4052:28776`) | A "PDF" format. | Built: the back-end makes it (`GET /stats/pdf`, Arabic and English). CSV stays as the second choice. |
| A4 | Reports & Statistics | A department filter and a free date range. `GET /stats` takes `weeks` and `departmentId`. | The department filter works: it counts visits a staff member of that department worked on, because a visit has no department. **To confirm.** The range lists the last 4, 8 or 12 weeks. |
| A5 | Reports & Statistics | "Overdue visits", "Avg. AI analysis" and "+8% vs Sep". | Both cards show real figures. A Critical visit has a 0 min wait, so it is overdue unless taken at once: **to confirm.** No comparison with the month before; "Patients seen" shows "Last N weeks". |
| A6 | Reports & Statistics | A priority with no waits (the back-end leaves it out). Not drawn. | "—" (chip: "No waits recorded" when there is none at all). |
| A7 | Settings (`4053:29304`, `4053:29765`) | Session timeout, lock after N attempts, password expiry and minimum length. **No "Lock duration" field is drawn.** The helper says "Plus mixed case, number and symbol", but the back-end only checks 8 characters. | The first three are real and editable, with the validation state; "Lock duration" was added to the card. Minimum length is fixed at 8. **Helper wording or back-end rule to confirm.** |
| A8 | Settings | "2-step verification for admins" is drawn on. The back-end keeps it off. | Shown off and read-only. The text "Required at every sign-in." stays: **wording to confirm**. |
| A9 | Settings | A loading and a load-error frame are not drawn. | The shared skeleton and error state. |
| A10 | Add staff (`4048:25226`) | A Staff ID before saving, and an optional invite checkbox. The contract assigns the ID and always sends the invite. | "Assigned on save"; the checkbox is ticked and disabled. |
| A11 | Edit staff (`4049:26158`) | The email looks editable. `UserUpdate` has no email. No Shift field is drawn. | Email is read-only. Shift was added (the task asks for it). |
| A12 | Staff Details | "Created by". | Left out. |
| A13 | Permissions (`4050:26853`) | Many more greyed checkboxes than the contract locks. | Only the contract's locks: admin keeps staff and role management, and gets no medical permission. |
| A14 | Roles | Role descriptions and capability tags are not in the contract. | Copied from Figma into the front-end. |
| A15 | Departments (`4050:28292`) | "Uptime (30 d)", "Open alerts" and the card notes ("All records complete except 2", "Maintenance Friday 02:00") have no data. | Each card shows staff on shift and the two or three figures the back-end sends; the note shows overdue work only. |
| A16 | System Activity (`4052:27872`) | The API has no text search and no user role. | Search filters the day's entries in the browser; the role is looked up in the staff list. Module `auth` is labelled "Security". |
| A17 | System Activity | Long actions from the back-end ("Changed the role of … from receptionist to doctor") do not fit one line. | Cut off with "…"; the full text shows on hover. |
| A18 | Dashboard (`4045:23181`) | "System uptime" has no figure. Alert copy differs. | Uptime shows "—"; locked accounts is `lockedAccounts` from the back-end; alert text comes from the notification. |
| A19 | Notifications (`4053:30414`) | Figma's "Account locked" details (account, role, attempts, "Review account"), and "Urgent" / "Normal" tags on system notifications, have no contract fields. | The shared Notifications page. A locked-account notification opens the staff member, where the details and "Unlock account" are. |
| A20 | My Profile (`4053:31413`) | Staff ID "EMP-0021", shift "Office · 09:00–17:00". | Contract format "STF-0021"; the seeded shift. |
| A21 | Accept invite | The back-end emails a `/accept-invite?token=` link. **No page is drawn.** | Built in the style of Login: "Create your password", asking for 8 characters as the back-end does. **Designer to confirm.** |
| A22 | Login | No frame for a locked account or an expired password. | A locked account reads like a wrong password (on purpose). An expired one shows "Your password has expired" and points to "Forget password?". **Designer to confirm.** |
| A23 | Settings | "Daily summary report … Sent at 07:00 every day." No such email is sent. | The switch is saved only. **Back-end to build or remove.** |

## Open questions

- **"Medial" typo:** please confirm the frame it appears in, so we can check the app copy there.
- **Resolved by the API contract:** the fairness quota is **3**; the maximum waits are 0 / 15 / 30 min (`src/config/queue.ts`). Items 8–13 and 15 above describe the data before the contract.
