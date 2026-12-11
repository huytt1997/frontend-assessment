# Layout and page states

Layout primitives, the page scaffold, and the empty and error states. Each lives under `src/components/ui/<Name>/` with an `index.ts` of named exports. Import from the folder, for example `import { Stack } from '@/components/ui/Stack'`.

Every prop that picks a class (`gap`, `align`, `justify`, `cols`, `size`) maps through a static lookup object, so Tailwind sees each class as a literal string. An unsupported value is a type error, not a silently missing class.

`cn` does not resolve conflicting Tailwind utilities. Do not rely on `className` to override a prop's class (for example `className="flex-col"` on a `Flex` with `direction="row"`); use the prop instead.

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

`Gap` is declared once in `Stack/types.ts` and re-exported from the Stack, Flex and Grid indexes.

## Flex

A row or column layout.

| Prop        | Type                                        | Default | Notes                     |
| ----------- | ------------------------------------------- | ------- | ------------------------- |
| `direction` | `'row' \| 'column'`                         | `'row'` | `flex-row` or `flex-col`. |
| `align`     | `'start' \| 'center' \| 'end' \| 'stretch'` | none    | `items-*`.                |
| `justify`   | `'start' \| 'center' \| 'end' \| 'between'` | none    | `justify-*`.              |
| `wrap`      | `boolean`                                   | `false` | Adds `flex-wrap`.         |
| `gap`       | `Gap`                                       | `4`     | Same steps as Stack.      |
| `as`        | `LayoutTag`                                 | `'div'` | Same tags as Stack.       |

```tsx
<Flex justify="between" align="center" wrap>
  <span>Left</span>
  <span>Right</span>
</Flex>
```

## Grid

A CSS grid. `cols` is a number applied at every width, or an object per breakpoint. A missing `base` means one column.

| Prop   | Type                                                       | Default | Notes                                     |
| ------ | ---------------------------------------------------------- | ------- | ----------------------------------------- |
| `cols` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` or `{ base?, sm?, md?, lg? }` | `1`     | Each value is one of the same six counts. |
| `gap`  | `Gap`                                                      | `4`     | Same steps as Stack.                      |
| `as`   | `'div' \| 'section' \| 'ul' \| 'ol'`                       | `'div'` | Use `ul` or `ol` only with `li` children. |

```tsx
<Grid cols={{ base: 1, sm: 2, lg: 4 }} gap={3}>
  <Card>One</Card>
  <Card>Two</Card>
</Grid>
```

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

## PageLayout

The page scaffold: an optional header, an optional sidebar, and the content region.

| Prop           | Type        | Default     | Notes                                      |
| -------------- | ----------- | ----------- | ------------------------------------------ |
| `header`       | `ReactNode` | none        | Usually a `PageHeader`.                    |
| `sidebar`      | `ReactNode` | none        | Rendered in an `aside` only when provided. |
| `sidebarLabel` | `string`    | `'Sidebar'` | The `aside`'s `aria-label`.                |
| `children`     | `ReactNode` | required    | The content region.                        |

Below `lg` the sidebar stacks above the content. From `lg` up it sits beside it, one part of four. PageLayout renders divs only; the app shell owns the single `main` landmark.

```tsx
<PageLayout
  header={<PageHeader title="Projects" />}
  sidebar={<ul>{/* section links */}</ul>}
  sidebarLabel="Project sections"
>
  <Card>Content</Card>
</PageLayout>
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
        <Skeleton shape="rect" />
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

`assertNever` (from `@/lib/assertNever`) makes a missing case a compile error. The Spinner announces loading through its `role="status"` region, and the Skeleton is hidden from assistive technology.

## Showcase demos

`src/pages/showcase/demos/LayoutDemo.tsx`, `PageScaffoldDemo.tsx` and `StatesDemo.tsx` show each piece above. They are deletable usage examples and do not depend on app data. The showcase route that lists them is built in a later plan.
