# Verification

- **Dependency install:** clean `npm ci` completed for client and server.
- **Production build:** `npm run build` in client completed.
- **Rule tests:** three Node tests passed for transitions, priority-based deadlines and elapsed time.
- **Integration:** a real local MongoDB 7 instance ran the Express test. Registration and duplicate handling, invalid credentials and ticket payloads, record scope, assignment, transition guards, database persistence and dashboard counts passed.
- **Browser walkthrough:** Chromium ran the React UI against the real API and MongoDB. A requester registered and submitted a ticket; an administrator assigned it and toggled the past-target filter; an employee started and resolved it; the requester refreshed and saw all four activity events. A 390px mobile viewport opened ticket detail without page-level horizontal overflow. No uncaught page errors were recorded in that walkthrough.
- **Not performed:** Code0 extension use, public GitHub publication, hosted deployment, or GitHub-hosted CI. The worksheet has blank activity rows for the applicant's real work.

## Actual UI captures (synthetic demo data)

[Landing](landing.png) · [Registration](register.png) · [Dashboard](dashboard.png) · [New ticket](new-ticket.png) · [Admin queue](admin-queue.png) · [Ticket detail / timeline](ticket-timeline.png) · [Mobile ticket](mobile-ticket.png).
