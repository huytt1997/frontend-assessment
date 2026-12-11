# Layout and page states

Layout primitives, the page scaffold, and the empty and error states. Each lives under `src/components/ui/<Name>/` with an `index.ts` of named exports. Import from the folder, for example `import { Stack } from '@/components/ui/Stack'`.

Every prop that picks a class (`gap`, `align`, `justify`, `cols`, `size`) maps through a static lookup object, so Tailwind sees each class as a literal string. An unsupported value is a type error, not a silently missing class.

`cn` does not resolve conflicting Tailwind utilities. Do not rely on `className` to override a prop's class (for example `className="gap-8"` on a `Stack` with `gap={2}`); use the prop instead.

## Container

Centers content with a max width and a responsive horizontal gutter.

| Prop   | Type                                     | Default | Notes                                                                                                      |
| ------ | ---------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------- |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | `'xl'`  | Max widths: `sm` `max-w-md`, `md` `max-w-3xl`, `lg` `max-w-5xl`, `xl` `max-w-7xl`; `full` removes the cap. |
| `as`   | `'div' \| 'section' \| 'main'`           | `'div'` | Element only; styling is unchanged.                                                                        |

```tsx
<Container size="lg" as="main">
  Page content
</Container>
```

## Stack

A vertical layout with a gap between children.

| Prop    | Type                                                                            | Default | Notes                                     |
| ------- | ------------------------------------------------------------------------------- | ------- | ----------------------------------------- |
| `gap`   | `0 \| 1 \| 2 \| 3 \| 4 \| 6 \| 8 \| 10 \| 12`                                   | `4`     | Maps to `gap-*`.                          |
| `align` | `'start' \| 'center' \| 'end' \| 'stretch'`                                     | none    | Cross-axis alignment (`items-*`).         |
| `as`    | `'div' \| 'section' \| 'ul' \| 'ol' \| 'nav' \| 'main' \| 'header' \| 'footer'` | `'div'` | Use `ul` or `ol` only with `li` children. |

```tsx
<Stack as="ul" gap={2}>
  <li>First</li>
  <li>Second</li>
</Stack>
```

`Gap` is declared once in `Stack/types.ts`.

## PageHeader

The page title and its surrounding slots.

| Prop          | Type        | Default | Notes                                                        |
| ------------- | ----------- | ------- | ------------------------------------------------------------ |
| `title`       | `string`    | none    | Rendered as the page's only `h1`.                            |
| `description` | `ReactNode` | none    | Muted text under the title.                                  |
| `actions`     | `ReactNode` | none    | Buttons aligned to the right on wide screens.                |
| `breadcrumb`  | `ReactNode` | none    | Rendered above the title. Pass a `nav` with an `aria-label`. |

Use one PageHeader per page. Its wrapper is a `div`, so it adds no extra banner landmark.

```tsx
<PageHeader
  title="Invoices"
  description="Recent billing activity"
  actions={<Button size="sm">New invoice</Button>}
/>
```

## EmptyState

Shown when a list or result has no items.

| Prop          | Type        | Default | Notes                                             |
| ------------- | ----------- | ------- | ------------------------------------------------- |
| `title`       | `string`    | none    | Rendered as an `h2`.                              |
| `description` | `ReactNode` | none    | Muted text under the title.                       |
| `icon`        | `ReactNode` | none    | Decorative; wrapped in an `aria-hidden` span.     |
| `action`      | `ReactNode` | none    | For example a button that creates the first item. |

```tsx
<EmptyState
  title="No projects yet"
  description="Create a project to see it here."
  action={<Button>Create project</Button>}
/>
```

## ErrorState

A failure message with an optional retry action.

| Prop         | Type         | Default                  | Notes                                                          |
| ------------ | ------------ | ------------------------ | -------------------------------------------------------------- |
| `title`      | `string`     | `'Something went wrong'` | Rendered as an `h2`.                                           |
| `message`    | `string`     | none                     | Only a human-readable string. Never pass a raw error or stack. |
| `onRetry`    | `() => void` | none                     | The retry button appears only when this is provided.           |
| `retryLabel` | `string`     | `'Try again'`            | Label of the retry button.                                     |

The root has `role="alert"`, so the failure is announced when it appears.

```tsx
<ErrorState
  message="The projects could not be loaded."
  onRetry={() => refetch()}
/>
```

## Recipe: loading, error, empty and success

Every view driven by async data renders all four states (component-design §1):

```tsx
switch (state) {
  case 'loading':
    return (
      <Stack gap={3}>
        <Spinner label="Loading projects" />
      </Stack>
    )
  case 'error':
    return (
      <ErrorState message="The projects could not be loaded." onRetry={retry} />
    )
  case 'empty':
    return (
      <EmptyState
        title="No projects yet"
        action={<Button>Create project</Button>}
      />
    )
  case 'ready':
    return <ProjectList items={items} />
  default:
    return assertNever(state)
}
```

`assertNever` (from `@/lib/assertNever`) makes a missing case a compile error. The Spinner announces loading through its `role="status"` region.
