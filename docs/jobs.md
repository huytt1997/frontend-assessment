# Jobs

The product page starts a long-running 360 render job on the backend. The app keeps a client-side
registry of the jobs it started, persisted in `localStorage`. The job status page (`/jobs`) reads
that registry; it arrives in a later plan.

## Creating a job

The job panel sits in the right-hand column of the product page (`CreateJobPanel`).

- The button reads exactly `Create 360° Product View`. It is disabled while `POST /api/jobs` is
  pending, and it sends one request per press.
- The request body is `{"label": "<product name> (<id>)"}`. A long name is cut and marked with `…`
  so the label is at most 100 characters and always ends with the id. On a cold deep link the
  name is not known, so the label is the id alone (`buildJobLabel`).
- On `202 Accepted` the panel shows `Request accepted. Job <id> is queued.` in a status line and a
  `Job accepted` toast. The job is added to the registry.
- On `429` the panel says how long to wait, from `Retry-After`. Any other failure shows
  `Could not start the job` with the reason, and nothing is tracked.
- The panel always links to the job status page with `View job status`.

## Tracked-job registry

- `JobsProvider` (mounted by `AppProviders`) holds the list in a pure reducer, `jobsReducer`:
  newest first, one entry per job id.
- `useTrackedJobs()` returns the list and the dispatch. It throws outside the provider.
- A job is recorded in the mutation's success callback, not in the component. A job is therefore
  tracked even if the user leaves the product page before the answer arrives.
- The server does not echo the label, so `productId`, `productName` and `label` are stored
  client-side with each job.

## Storage format

| Item       | Value                                    |
| ---------- | ---------------------------------------- |
| Key        | `phiro.trackedJobs`                      |
| Value      | `{ "version": 1, "jobs": TrackedJob[] }` |
| Validation | Zod (`storedJobsSchema`), on every read  |

A stored value is discarded, and the list starts empty, when it has an unknown `version`, is not
valid JSON, or fails validation. Each discard logs one `console.warn` with the key and the reason,
never the stored content. A write that fails (for example in private mode) logs a warning and the
registry keeps working in memory.

### Decision: no migration (D-02)

The registry is a disposable client cache rebuilt from the user's own actions, and the server
forgets jobs after 600 seconds anyway. Its data-migrations §1 obligations therefore do not apply.
A new `version` means discarding the old cache. Recorded in `.claude/README.md` under G6.

## Job status page (`/jobs`)

`JobsPage` shows the registry as a ledger: one row per tracked job, newest first. The page has a
heading, a sync notice (only while live updates are impaired), a one-line summary such as
`1 queued · 2 in progress · 3 completed`, and the ledger. With no jobs it shows `No jobs yet` and a
link to the catalog.

- Each row links the product (`/products/<id>`, or `Product <id>` when the name is unknown), shows
  the job id and the start time, a status badge, a progress bar with a `NN%` readout, and an action
  column.
- The ledger is a list with a header row. The header is hidden from assistive technology because
  each row labels its own cells. On phones the cells stack within the row.
- Status is always the word plus an icon. Colour is only an accent (accessibility §1).

| Status (display) | Shown when                                   | Tone    | Icon   | Progress readout   |
| ---------------- | -------------------------------------------- | ------- | ------ | ------------------ |
| Queued           | server status `queued`                       | neutral | clock  | `Waiting to start` |
| In progress      | server status `running`                      | info    | loader | `NN%`              |
| Completed        | server status `done`                         | success | check  | `100%`             |
| Cancelled        | server status `cancelled`                    | warning | ban    | `Stopped at NN%`   |
| Failed           | server status `failed` (the mock never does) | danger  | alert  | `Stopped at NN%`   |
| Status unknown   | active job that the server no longer knows   | neutral | help   | `Last known NN%`   |

## Live updates (D-07)

`useJobLiveUpdates`, mounted by `JobsProvider`, keeps every tracked job current from any page. The
logic is `LiveJobSync` (plain TypeScript, so it runs without React).

- **SSE for the newest three.** Active jobs are live on the server and not finished. The newest
  `MAX_JOB_STREAMS = 3` open a `GET /api/jobs/<id>/events` stream (`subscribeToJob`, event `status`).
  This keeps the browser's 6 connections per host free for images. A job whose stream fails never
  takes a stream slot again.
- **Polling for the rest.** The other active jobs are polled with `GET /api/jobs/<id>` every
  `JOB_POLL_INTERVAL_MS = 5000`, one job after another. A tick is skipped while the previous poll is
  still in flight.
- **Terminal jobs.** A terminal snapshot closes its stream. Finished jobs are not polled.
- **Invalid data.** A stream that sends data that is not valid JSON, or that fails the job schema,
  is closed and the job falls back to polling.
- **429.** Polling pauses until `Retry-After` (5 seconds when the header is missing). The notice
  reads `Live updates paused, retrying in N seconds`.
- **Network failure or timeout.** The notice reads `Live updates unavailable, retrying`. It clears
  on the next successful poll.
- **404.** The job is marked `gone` and keeps its last snapshot. A job that was active shows
  `Status unknown`. A finished job keeps its status. Either way it stays listed, with
  `No longer tracked by the server`.
- **Reducer rules.** Terminal status is sticky, so a late `running` event cannot resurrect a
  cancelled job. Progress never decreases. Snapshots and `gone` for unknown ids are ignored.
- **Announcements.** Only status changes are announced, in a polite live region such as
  `Job job_1 completed`. Progress ticks are silent.
- **Cleanup.** Unmounting the provider closes every stream and clears the poll timer.

## Cancelling

`Cancel job <id>` appears only on live queued or running rows. Each press sends one
`POST /api/jobs/<id>/cancel`, and the button reads `Cancelling…` and is disabled while the request
is pending. The outcomes are:

- `200`: the row shows `Cancel request received` and the job becomes `Cancelled` at the returned
  progress. A toast confirms the request.
- `409`: a toast reads `This job has already finished`. The row refreshes from
  `GET /api/jobs/<id>`.
- `404`: the job is marked `gone`, as above.
- Any other failure: the row shows `Could not cancel the job`, and the job is unchanged.

## Retention

The app never removes a job on its own. Completed, cancelled and failed jobs stay listed, including
after the server purges them (404, after 600 seconds) and after a page reload, because the registry
is in `localStorage`. There is no manual remove action (out of scope).

## Tests

- Unit and integration (Vitest): `src/lib/jobs/` (display status, sync plan, reducer),
  `src/api/jobs/` (job read, cancel and stream API, the live-update hook and its back-off tests,
  the cancel flow), `src/components/jobs/` (row, progress bar, list, sync notice) and
  `src/pages/JobsPage.test.tsx`. `EventSource` and `fetch` are fakes, and timers are faked.
- End to end (Playwright): `e2e/jobs.spec.ts`. The backend is answered by `e2e/support/mockBackend.ts`,
  `mockJobs.ts` (creation) and `mockJobStatus.ts` (status, cancel and the event stream). The test
  owns the job table with `setJob` and `purgeJob`. `page.clock` drives polling, so no fixed sleeps are
  used. The phone and tablet projects check the layout without horizontal overflow.
