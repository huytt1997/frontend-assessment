# Forms: React Hook Form with Zod

The app's canonical form pattern is a Zod schema, a `useZodForm` hook, the form controls in `src/components/ui/`, and a submit handler that reports success or failure. The form example page was removed in plan 01 (T-20261211-1021). The recipe below still applies, so do not build a new validation style.

## The recipe

1. **Schema.** Write one Zod schema for the form's input. It is the only source of validation messages, so give every rule a user-facing English message. Trim strings before length checks.
2. **Hook.** Call `useZodForm(schema, { defaultValues })` from `src/hooks/useZodForm.ts`. It wraps `useForm` with `zodResolver(schema)` and defaults to `mode: 'onTouched'`. `handleSubmit` receives the parsed output (trimmed, typed), not the raw input.
3. **Controls.** Pass `form.register('field')` to a native-backed control (`Input`, `Textarea`, `Select`, `Checkbox`). Pass the field's `error` message from `formState.errors` to the same control. The control links the error to its input through `aria-describedby` and sets `aria-invalid`.
4. **Radio groups.** `RadioGroup` has no ref and no native `register` support, so wire it with `Controller`.
5. **Submit.** Use `<form noValidate onSubmit={form.handleSubmit(onValid)}>`. `noValidate` keeps the browser from showing its own messages, so the Zod messages are the only ones shown.
6. **Feedback.** Put `loading={form.formState.isSubmitting}` on the submit `Button`. Show a toast on success, then `form.reset()`.

## Error and loading states

- **Field errors:** shown from `formState.errors` as soon as a submit fails, and on blur or change after that (`mode: 'onTouched'`). On a failed submit, RHF focuses the first invalid field (`shouldFocusError` is on by default). For a radio group, the Controller ref focuses the first radio.
- **Submit in progress:** `isSubmitting` disables the button and sets `aria-busy`. A second click cannot start a second submit.
- **Server error:** catch the rejection inside `onValid`, store a boolean, and render a form-level `role="alert"` message. Do not display or log the error object, because it may carry request details (`security.md`, §2). Keep the values, so the user can retry, and do not call `reset()`.
- **Unmount during submit:** React 19 does not warn when a pending promise resolves after unmount.

## Testing a form

- Test the schema on its own: each rule at its boundary, plus the trimmed and empty inputs.
- Test the hook with a small local schema (`useZodForm.test.tsx`).
- Test a page with an injected `submit` prop that you control: resolve, reject, or stay pending.

## Keyboard notes

- Native `<select>` elements behave differently by platform. Arrow keys open the list on macOS but change the value on Windows and Linux.
- Radio groups use arrow keys to move the selection. Tab moves focus out of the group.
