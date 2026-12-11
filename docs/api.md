# API layer

Environment config, a typed `fetch` client, typed errors and a TanStack Query client, all under `src/config/` and `src/api/`. The demo service reads a static fixture from `public/mock-api/`, so dev, `vite preview`, Docker and e2e need no real backend. UI code never calls `fetch` directly: it uses a hook built on `apiClient`.

## Configuration

Copy `.env.example` to `.env.local` and change what you need. Only `VITE_*` variables reach the browser, and every value is public, so never put a secret in one.

| Variable              | Default             | Meaning                                                                                                     |
| --------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`   | `/mock-api`         | An absolute `http(s)` URL, or a same-origin path starting with `/`. Protocol-relative `//host` is rejected. |
| `VITE_API_TIMEOUT_MS` | `10000`             | Positive whole number of milliseconds before a request times out.                                           |
| `VITE_APP_NAME`       | `React Starter Kit` | Non-empty display name.                                                                                     |

`src/config/env.ts` parses `import.meta.env` on first use (`getEnv()`), not at import time. An invalid value throws `EnvConfigError`, whose `issues` array names each variable and rule but never the submitted value. The app can therefore render the configuration error rather than crash while modules load.

Declarations for these variables live in `src/config/viteEnv.d.ts`. Add a new variable there, add it to the Zod schema in `env.ts`, and add it to `.env.example` in the same change.

## Calling an API

`apiClient` offers `get`, `post`, `put`, `patch` and `delete`. Each takes a path, a Zod schema for the response and optional call options. The schema is required, so every response is validated at runtime.

```ts
const user = await apiClient.get('/users/1', userSchema, {
  query: { expand: 'roles' },
})
await apiClient.post('/users', userSchema, { body: { name: 'Ada' } })
```

Options: `query` (nullish values are omitted, arrays repeat the key), `body` (JSON, with `Content-Type: application/json`), `headers`, `signal` (an `AbortSignal`) and `timeoutMs` (overrides the configured timeout). A `204 No Content` response resolves to `undefined`, so use `z.undefined()` as the schema for it.

For a different base URL or timeout, `createApiClient({ baseUrl, timeoutMs, fetchFn? })` returns the same surface. `fetchFn` lets a caller supply its own transport, for example a stub in tests.

## Adding a service and a query hook

Copy the demo pattern in `src/api/demo/`:

1. `types.ts`: a Zod schema for the response and `z.infer` of it.
2. `fetchX.ts`: a function that calls `apiClient.get(path, schema, { signal })`.
3. `useX.ts`: `useQuery` with a `queryKey` and `queryFn: ({ signal }) => fetchX(signal)`.
4. `index.ts`: named exports only.

Keep the hook as the only place a component reads the service. Components handle loading, error and empty states explicitly.

## Errors

Every failure rejects with an `ApiError` (`isApiError(value)` narrows an unknown value). Branch on `kind`:

| `kind`             | When                                                                                                          | `status` |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | -------- |
| `http`             | Non-2xx response. The message comes from the JSON `message` field if present, otherwise from the status text. | set      |
| `timeout`          | No response within `timeoutMs`.                                                                               | unset    |
| `aborted`          | The caller's `signal` aborted, or was already aborted before the request was sent.                            | unset    |
| `network`          | `fetch` rejected, for example because the network is down.                                                    | unset    |
| `invalid-response` | The body is not JSON, or it fails the schema. The message lists the failing paths only.                       | unset    |

Messages never include response bodies or submitted values.

## Cancelling a request

Pass an `AbortSignal`. Query hooks already do this: TanStack Query aborts the `signal` it passes to `queryFn` when the component unmounts or the query is superseded. A timeout and a caller abort both abort the same underlying `fetch`, and whichever fires first sets the reported `kind`.

## Query client

`createQueryClient()` (in `src/api/queryClient.ts`) sets a 30 second `staleTime` and a retry policy, `shouldRetry`. It retries up to `MAX_QUERY_RETRIES = 2` times for timeouts, network failures and 5xx responses. It does not retry 4xx responses, `aborted` or `invalid-response`, because repeating those cannot succeed.

## Tests

Stub `fetch` with `vi.stubGlobal('fetch', vi.fn())` returning `new Response(...)`. Use `vi.useFakeTimers()` to drive a timeout. Test each `kind` and each query hook state (loading, error, success). Commands: `pnpm test:run src/api src/config`.
