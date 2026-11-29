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

## States missing from Figma

| # | Page | Missing state | What the app does now |
|---|------|---------------|-----------------------|
| 1 | Receptionist › Emergency Visits | **Error** — the list could not be loaded. | Empty State (Error): "Could not load visits" + Retry. |
| 2 | Receptionist › Emergency Visits | **Empty list** — no visits yet. | Empty State: "No patients waiting" (copy reused from the dashboard queue card). |
| 3 | Receptionist › Visit details | **Error** — the visit could not be loaded. | Empty State (Error) with Retry. |
| 4 | Receptionist › Priority queue | **First load failed** (no earlier data to show). "Queue update failed" (`2558:49466`) only covers a failed refresh with a list already on screen. | Empty State (Error) inside the list card, copy reused from the dashboard queue card: "Unable to load priority queue" + Retry. |

## Open questions

- **"Medial" typo:** please confirm the frame it appears in, so we can check the app copy there.
- **Fairness rule:** the Fairness banner says "After 3 consecutive critical cases". The Queue Item note says the number is "not defined yet". The app uses **3** (`src/config/queue.ts`). Please confirm.
- **Critical max wait:** the Priority Badge note gives Urgent ≈ 10–15 min and Normal ≈ 30 min, but no limit for Critical. The app assumes **5 min** and **15 min** for Urgent (`src/config/queue.ts`).
