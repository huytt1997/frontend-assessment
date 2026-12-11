# Form controls

The only form control the app uses is `SearchInput` under `src/components/ui/SearchInput/`. It is built on the shared `Field` building block in `src/components/ui/Field/`. Import it from the folder, for example `import { SearchInput } from '@/components/ui/SearchInput'`.

It renders a native `input type="search"`, so it has the `searchbox` role, keyboard behaviour and an Escape key that clears the value without extra wiring.

## SearchInput

- **Label.** `label` defaults to `Search`. It is a programmatic `<label>`, visible or not.
- **Value.** Uncontrolled by default (`defaultValue`). Pass `value` and `onValueChange` to control it.
- **Debounce.** `onSearch` fires once per settled value after `debounceMs` (default `DEFAULT_DEBOUNCE_MS`, 300 ms). Clearing the field searches at once, and the debounced value for the cleared text is not reported a second time.
- **Mounting.** The initial value does not trigger a search.

## Shared building block: Field

`Field` supplies the label, description and error wiring. Its ids come from `useId` unless an `id` is passed, so two fields that share a `name` do not collide. Errors are text and an icon, not colour alone, and the control's `aria-describedby` lists only the messages that are rendered.

## Out of scope

- Custom styled select popups and checkbox indeterminate state (no such controls exist).
- Field-level async validation. Validation is the caller's job.
