# Documentation index

These pages describe how to use the kit. Start with the [project README](../README.md) for setup and commands.

## Architecture and infrastructure

- [App structure](app-structure.md): routes, layouts, providers, error handling and the end-to-end setup.
- [API layer](api.md): environment config, the typed fetch client, typed errors and the TanStack Query client.
- [Docker](docker.md): the production image, Compose, the nginx SPA fallback and the build-time configuration limitation.
- [Lazy loading](lazy-loading.md): `LazySection` with retry, and the current main-bundle chunk size.
- [Accessibility](accessibility.md): focus management, keyboard support and the route announcement pattern.

## Hooks, utilities and forms

- [Hooks](hooks.md): the general-purpose hooks, plus a pointer to hooks documented with their feature.
- [Utilities](utilities.md): formatting, file helpers, data helpers and the `cn` class-name helper.
- [Forms](forms.md): React Hook Form with Zod, and the form controls it uses.
- [Keyboard shortcuts](shortcuts.md): the `useHotkeys` hook, the shortcuts registry and the help dialog.

## Pages

- [Catalog](catalog.md): the product grid at `/`, with search in `?q=`, infinite scroll, virtualization and lazy images.
- [Product viewer](product-viewer.md): the detail page at `/products/:productId`, the 360-degree view, its preloading and states.
- [Jobs](jobs.md): the create-job panel on the product page, the tracked-job registry and its `localStorage` format.

## Components

Each file covers one group of components in `src/components/ui/`, and each component folder is named in one of them.

- [Primitives](components/primitives.md): Button, Badge, Avatar, Card, Spinner, Skeleton and related elements.
- [Layout and page states](components/layout.md): Container, Stack, Flex, Grid, PageHeader, PageLayout, EmptyState and ErrorState.
- [Form controls](components/forms.md): Input, Textarea, Select, Checkbox, RadioGroup and SearchInput.
- [Overlays](components/overlays.md): Modal, ConfirmDialog, Dropdown and Toast.
- [Navigation](components/navigation.md): Tabs, Pagination and Breadcrumb.
- [Data table](components/data-table.md): sortable DataTable with loading, error and empty states, and FilterBar.
- [Media](components/media.md): Image and ImageGrid, with lazy loading and fallbacks.
- [Image viewer](components/image-viewer.md): ImagePreview lightbox and the canvas-based CanvasImageViewer.
- [Virtual list](components/virtual-list.md): VirtualList for long lists rendered by window.
- [Drag and drop](components/drag-drop.md): SortableList with pointer and keyboard reordering, and FileDropzone.
- [Upload](components/upload.md): FileUploader with per-file progress, cancel, retry and remove.
