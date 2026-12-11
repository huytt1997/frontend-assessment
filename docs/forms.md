# Forms: React Hook Form with Zod

The kit's canonical form pattern is a Zod schema, a `useZodForm` hook, the form controls in `src/components/ui/`, and a submit handler that reports success or failure. The working example is the contact form at `/examples/form` (`src/pages/examples/`). Copy it for a new form; do not build a new validation style.

## The recipe

1. **Schema.** Write one Zod schema for the form's input. It is the only source of validation messages, so give every rule a user-facing English message. Trim strings before length checks. See `src/pages/examples/formExampleSchema.ts`.
2. **Hook.** Call `useZodForm(schema, { defaultValues })` from `src/hooks/useZodForm.ts`. It wraps `useForm` with `zodResolver(schema)` and defaults to `mode: 'onTouched'`. `handleSubmit` receives the parsed output (trimmed, typed), not the raw input.
3. **Controls.** Pass `form.register('field')` to a native-backed control (`Input`, `Textarea`, `Select`, `Checkbox`). Pass the field's `error` message from `formState.errors` to the same control. The control links the error to its input through `aria-describedby` and sets `aria-invalid`.
4. **Radio groups.** `RadioGroup` has no ref and no native `register` support, so wire it with `Controller`. See `src/pages/examples/FormExampleFields.tsx`.
5. **Submit.** Use `<form noValidate onSubmit={form.handleSubmit(onValid)}>`. `noValidate` keeps the browser from showing its own messages, so the Zod messages are the only ones shown.
6. **Feedback.** Put `loading={form.formState.isSubmitting}` on the submit `Button`. Show a toast on success, then `form.reset()`.

## Error and loading states

- **Field errors:** shown from `formState.errors` as soon as a submit fails, and on blur or change after that (`mode: 'onTouched'`). On a failed submit, RHF focuses the first invalid field (`shouldFocusError` is on by default). For a radio group, the Controller ref in `FormExampleFields.tsx` focuses the first radio.
- **Submit in progress:** `isSubmitting` disables the button and sets `aria-busy`. A second click cannot start a second submit.
- **Server error:** catch the rejection inside `onValid`, store a boolean, and render a form-level `role="alert"` message. Do not display or log the error object, because it may carry request details (`security.md`, §2). Keep the values, so the user can retry, and do not call `reset()`.
- **Unmount during submit:** React 19 does not warn when a pending promise resolves after unmount. `FormExamplePage.test.tsx` checks that no console error is logged.

## Testing a form

- Test the schema on its own: each rule at its boundary, plus the trimmed and empty inputs (`formExampleSchema.test.ts`).
- Test the hook with a small local schema (`useZodForm.test.tsx`).
- Test the page with an injected `submit` prop that you control: resolve, reject, or stay pending (`FormExamplePage.test.tsx`).
- Test the keyboard path end to end in `e2e/form.spec.ts`.

## Keyboard notes

- Native `<select>` elements behave differently by platform. Arrow keys open the list on macOS but change the value on Windows and Linux. The e2e test types a letter to choose a topic, which works on every platform.
- Radio groups use arrow keys to move the selection. Tab moves focus out of the group.

## Demo submit

`FormExamplePage` defaults to a simulated submit that sends nothing and waits `DEMO_SUBMIT_DELAY_MS` (800 ms). It exists so the loading state is visible in the demo. To connect a real endpoint, add a function in `src/api/` (see `docs/api.md`) with the signature `(values: ContactRequest) => Promise<void>`, then pass it as the `submit` prop or replace the default. Treat the response as untrusted data and validate it at the boundary (`data-integrity.md`, §1).

## Bundle impact

React Hook Form and Zod are imported by the eager `routes.tsx` import, so they join the main bundle. Measured with `pnpm build` before and after this change: the main chunk (`dist/assets/index-*.js`) went from 466.43 kB (gzip 144.69 kB) to 519.18 kB (gzip 162.39 kB). The Vite chunk-size warning (> 500 kB) is shown again. `docs/lazy-loading.md` has the current chunk sizes and the trade-off. Page routes are not lazy yet, which is why the cost lands in the main chunk. Lazy page routes are the fix, once `RouteFocusManager` waits for the new page's heading.
