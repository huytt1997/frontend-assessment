# Documentation index

These pages describe how the Phiro Furniture Catalog is built and how its parts work. Start with the [project README](../README.md) for setup, the test procedure and commands.

## Architecture and infrastructure

- [App structure](app-structure.md): routes, layouts, providers, error handling and the end-to-end setup.
- [API layer](api.md): environment config, the typed fetch client, typed errors and the TanStack Query client.
- [Docker](docker.md): the production image, Compose, the nginx SPA fallback and the build-time configuration limitation.
- [Accessibility](accessibility.md): focus management, keyboard support and the route announcement pattern.

## Hooks, utilities and forms

- [Hooks](hooks.md): the general-purpose hooks, plus a pointer to hooks documented with their feature.
- [Utilities](utilities.md): formatting, file helpers, data helpers and the `cn` class-name helper.
- [Keyboard shortcuts](shortcuts.md): the `useHotkeys` hook, the shortcuts registry and the help dialog.

## Pages

- [Catalog](catalog.md): the product grid at `/`, with search in `?q=`, infinite scroll, virtualization and lazy images.
- [Product viewer](product-viewer.md): the detail page at `/products/:productId`, the 360-degree view, its preloading and states.
- [Jobs](jobs.md): the create-job panel on the product page, the tracked-job registry and its `localStorage` format.

## Components

Each file covers one group of components in `src/components/ui/`, and each component folder is named in one of them.

- [Primitives](components/primitives.md): Button, Spinner and Badge.
- [Layout and page states](components/layout.md): Container, Stack, PageHeader, EmptyState and ErrorState.
- [Form controls](components/forms.md): SearchInput and the shared Field building block.
- [Overlays](components/overlays.md): Modal and Toast.
- [Media](components/media.md): Image, with lazy loading and fallbacks.
