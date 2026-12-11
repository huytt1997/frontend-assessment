# Form controls

Six form controls under `src/components/ui/<Name>/`, plus a shared `Field` building block. Each folder has a component file, its tests and an `index.ts` with named exports. Import from the folder, for example `import { Input } from '@/components/ui/Input'`.

Every control renders a native element (`input`, `textarea`, `select`, `input[type=checkbox]`, `input[type=radio]`, `input[type=search]`), so keyboard behaviour, form submission and `react-hook-form` `register()` work without extra wiring. The showcase demos under `src/pages/showcase/demos/` (`InputDemo`, `ChoiceFieldsDemo`, `SearchInputDemo`) are deletable examples for these components.

## Shared contract

- **Label.** Every control has a programmatic label. Text fields and selects use a `<label htmlFor>`. Checkbox wraps its label text. `hideLabel` keeps the label for assistive technology and hides it visually.
- **Description and error.** `description` and `error` render below the control. The control's `aria-describedby` lists only the messages that are rendered. `error` also sets `aria-invalid="true"` on text fields, selects and checkboxes.
- **Errors are not colour-only.** An error shows an icon and text, and the border or outline changes as well.
- **Required.** `required` sets the native attribute and shows a visible "(required)" marker next to the label.
- **Ids.** Ids come from `useId` unless you pass `id`, so two fields that share a `name` do not collide.

## Input

A native `<input>`. Defaults to `type="text"`.

| Prop          | Type                   | Default  | Notes                                                   |
| ------------- | ---------------------- | -------- | ------------------------------------------------------- |
| `label`       | `ReactNode`            | required | Visible label, or screen-reader only with `hideLabel`.  |
| `description` | `ReactNode`            | none     | Linked through `aria-describedby`.                      |
| `error`       | `string`               | none     | Sets `aria-invalid` and shows the message with an icon. |
| `hideLabel`   | `boolean`              | `false`  | Visually hides the label, keeps it accessible.          |
| `size`        | `'sm' \| 'md' \| 'lg'` | `'md'`   | Height, padding and text size.                          |

`ref`, `name`, `onChange`, `onBlur`, `type`, `disabled` and `required` pass straight to the native element.

## Textarea

Same contract as `Input`, over `<textarea>`. `rows` defaults to 4.

## Select

A native `<select>`.

| Prop                                  | Type                            | Default  | Notes                                                                                       |
| ------------------------------------- | ------------------------------- | -------- | ------------------------------------------------------------------------------------------- |
| `label`                               | `ReactNode`                     | required | Same as `Input`.                                                                            |
| `options`                             | `{ value, label, disabled? }[]` | required | `SelectOption` type in `Select/types.ts`.                                                   |
| `placeholder`                         | `string`                        | none     | A disabled `<option value="">`. Selected while no value is set, and cannot be picked again. |
| `description` / `error` / `hideLabel` | as `Input`                      | none     |                                                                                             |

## Checkbox

A native checkbox wrapped by its label, so clicking the label text toggles it. Space toggles it from the keyboard. Indeterminate state is not supported; it is out of scope for this kit.

## RadioGroup

A `<fieldset>` with a `<legend>`. Arrow keys move the selection through the native radio behaviour.

| Prop            | Type                                          | Default      | Notes                                        |
| --------------- | --------------------------------------------- | ------------ | -------------------------------------------- |
| `name`          | `string`                                      | required     | Shared by every radio in the group.          |
| `legend`        | `ReactNode`                                   | required     | The group's accessible name.                 |
| `options`       | `{ value, label, description?, disabled? }[]` | required     | `RadioOption` type in `RadioGroup/types.ts`. |
| `value`         | `string`                                      | none         | Controlled. Use with `onValueChange`.        |
| `defaultValue`  | `string`                                      | none         | Uncontrolled starting value.                 |
| `onValueChange` | `(value: string) => void`                     | none         | Called on every change.                      |
| `orientation`   | `'vertical' \| 'horizontal'`                  | `'vertical'` | Layout only.                                 |

The group's `error` is linked through the fieldset's `aria-describedby`. `aria-invalid` is not set on the radios, because ARIA does not allow it on the radio role.

## SearchInput

A `<input type="search">` with a search icon, so it has the `searchbox` role. Its label defaults to "Search" and is screen-reader only.

| Prop            | Type                      | Default               | Notes                                                                  |
| --------------- | ------------------------- | --------------------- | ---------------------------------------------------------------------- |
| `label`         | `string`                  | `'Search'`            | Screen-reader label.                                                   |
| `value`         | `string`                  | none                  | Controlled. Use with `onValueChange`.                                  |
| `defaultValue`  | `string`                  | `''`                  | Uncontrolled starting value.                                           |
| `onValueChange` | `(value: string) => void` | none                  | Called on every keystroke.                                             |
| `onSearch`      | `(value: string) => void` | none                  | Called once per settled value after `debounceMs`. Not called on mount. |
| `debounceMs`    | `number`                  | `DEFAULT_DEBOUNCE_MS` | From `@/hooks/useDebounce` (300).                                      |
| `placeholder`   | `string`                  | none                  |                                                                        |

- A clear button (accessible name "Clear search") appears only when the value is not empty. It clears the input, keeps focus in the input and calls `onSearch('')` at once.
- Escape clears a non-empty value in the same way.
- A clear does not trigger a second `onSearch` for the same empty value when the debounce settles.

## Using with react-hook-form

Pass `register()` through the spread. `Input`, `Textarea`, `Select` and `Checkbox` accept the ref, because React 19 passes `ref` as a normal prop.

```tsx
import { useForm } from 'react-hook-form'
import { Input } from '@/components/ui/Input'

type FormValues = { name: string }

export function NameForm({
  onValid,
}: {
  onValid: (values: FormValues) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: '' } })

  return (
    <form onSubmit={handleSubmit(onValid)}>
      <Input
        label="Name"
        error={errors.name?.message}
        {...register('name', {
          validate: (value) => value.trim() !== '' || 'Name is required',
        })}
      />
      <button type="submit">Save</button>
    </form>
  )
}
```

For `RadioGroup`, use `Controller` so `value` and `onValueChange` connect to the form state.

## Out of scope

- Checkbox indeterminate state.
- Custom styled select popups. `Select` is the native element.
- Field-level async validation. Validation is the caller's job, through `error`.
