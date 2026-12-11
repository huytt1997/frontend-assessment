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
