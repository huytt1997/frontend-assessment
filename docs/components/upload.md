# Upload

Multi-file upload with per-file progress, cancel, retry and remove. The pieces are transport-agnostic, so any backend can be wired in. An XHR transport for multipart `POST` endpoints is included.

| Piece         | Location                                        | Role                                             |
| ------------- | ----------------------------------------------- | ------------------------------------------------ |
| Transport     | `src/api/upload.ts`, `src/api/uploadTypes.ts`   | `UploadFn` type and `createXhrUploader`          |
| Queue hook    | `src/hooks/useUploadQueue.ts`                   | Concurrency, status, cancel, retry, remove       |
| Reducer       | `src/hooks/uploadQueueReducer.ts`               | Pure status transitions                          |
| Component     | `src/components/ui/FileUploader/`               | `FileUploader`, built on `FileDropzone`          |
| Showcase demo | `src/pages/showcase/demos/FileUploaderDemo.tsx` | Deletable example at `/components/file-uploader` |

## Wiring a real endpoint

`createXhrUploader` sends one `multipart/form-data` `POST` per file. The file is appended under `fieldName` (default `file`).

```tsx
import { createXhrUploader } from '@/api/upload'
import { FileUploader } from '@/components/ui/FileUploader'

const upload = createXhrUploader({
  url: '/api/files',
  fieldName: 'file',
  headers: { Authorization: `Bearer ${token}` },
})

<FileUploader upload={upload} rules={{ maxSizeBytes: 5 * 1024 * 1024 }} />
```

The transport maps every failure to an `ApiError`:

| Event                    | `ApiError.kind` | Notes                                   |
| ------------------------ | --------------- | --------------------------------------- |
| Non-2xx response         | `http`          | `status` holds the HTTP status          |
| Network error            | `network`       |                                         |
| `timeout` event          | `timeout`       | Only fires if the XHR has a timeout set |
| Abort through the signal | `aborted`       | Used for cancel and unmount             |

Progress is reported as a fraction in `[0, 1]`. It is ignored while the browser cannot compute the total size. Error messages never include response bodies.

Pass `createXhr` to inject a test double. Production code does not need it.

## Custom transports

`UploadFn` is the only contract a transport must meet:

```ts
type UploadFn = (
  file: File,
  options: { signal: AbortSignal; onProgress: (fraction: number) => void },
) => Promise<void>
```

Resolve when the file is accepted. Reject with an `ApiError` otherwise, and honour `signal` by rejecting with kind `aborted`. A fetch-based transport cannot report upload progress, so it reports none, and the bar stays at 0 until it finishes.

## FileUploader

| Prop          | Type                         | Notes                                                              |
| ------------- | ---------------------------- | ------------------------------------------------------------------ |
| `upload`      | `UploadFn`                   | Required. The transport.                                           |
| `rules`       | `FileValidationRules`        | Files that fail validation are listed as rejected, never uploaded. |
| `accept`      | `string`                     | Passed to the file input.                                          |
| `multiple`    | `boolean`                    | Default `true`.                                                    |
| `concurrency` | `number`                     | Maximum uploads in flight. Default 3.                              |
| `onComplete`  | `(item: UploadItem) => void` | Called once per successful upload.                                 |

### Statuses and actions

Each row shows its status as text. The progress bar is a native `<progress>` with an accessible name, `Upload progress for <file>`.

| Status      | Text      | Buttons       |
| ----------- | --------- | ------------- |
| `queued`    | Queued    | Cancel        |
| `uploading` | Uploading | Cancel        |
| `success`   | Uploaded  | Remove        |
| `error`     | Failed    | Retry, Remove |
| `canceled`  | Canceled  | Retry, Remove |

Each button is named after its file, for example `Cancel report.pdf`. All controls are native buttons, so they work with Tab, Enter and Space.

### Behaviour

- Cancel aborts an in-flight upload and marks it `canceled`. A canceled upload is never reported as `error`.
- Retry re-queues an `error` or `canceled` item and uploads it again from the start.
- Remove deletes only finished items. Active uploads cannot be removed, so an orphaned request cannot run.
- Unmounting aborts every in-flight upload. Late events from an aborted run are ignored.
- Screen readers hear each finish, not each tick. A visually hidden `role="status"` region (`aria-live="polite"`) announces `<file>: Uploaded`, `<file>: Failed: <reason>` or `<file>: Canceled` once per transition. Progress updates never enter the region, so the region changes exactly once per finished upload.

## useUploadQueue

```ts
const { items, addFiles, cancel, retry, remove, clearCompleted } =
  useUploadQueue({ upload, concurrency, createId, onComplete })
```

`createId` defaults to a per-instance counter. Pass your own to get stable ids in tests.

## Limitations

- No resumable or chunked uploads. Each file is one request. A failed request restarts from zero.
- Retry is manual. There is no automatic backoff.
- The rejection list belongs to the last drop or pick. It is not cumulative.
- The demo transport is for the showcase only. Delete `fakeUploadTransport.ts` and `FileUploaderDemo.tsx` together.
