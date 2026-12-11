# Drag and drop

Accessible drag and drop under `src/components/ui/`. Both pieces are hand-rolled on native HTML5 drag events, with a full keyboard path. No drag library is used.

## SortableList

A reorderable list in `src/components/ui/SortableList/`. Import it from the folder: `import { SortableList } from '@/components/ui/SortableList'`.

The showcase demo `src/pages/showcase/demos/SortableListDemo.tsx` is a deletable example. It is served at `/components/sortable-list`.

The list does not own its order. It calls `onReorder` with the new array, and the parent stores it. The pure helper `moveItem` in `src/lib/data/moveItem.ts` builds that array without mutating the input.

### Usage

```tsx
<SortableList
  label="Sprint tasks"
  items={tasks}
  getKey={(task) => task.id}
  getLabel={(task) => task.title}
  renderItem={(task) => <span>{task.title}</span>}
  onReorder={setTasks}
/>
```

| Prop         | Type                     | Notes                                                                                    |
| ------------ | ------------------------ | ---------------------------------------------------------------------------------------- |
| `items`      | `readonly T[]`           | The current order. A change to this prop while a keyboard move is active keeps the move. |
| `getKey`     | `(item: T) => string`    | Stable per item. Used as the React key and to track the picked row.                      |
| `getLabel`   | `(item: T) => string`    | Human name used in the handle's accessible name and in announcements.                    |
| `renderItem` | `(item: T) => ReactNode` | Row content, placed after the drag handle.                                               |
| `onReorder`  | `(items: T[]) => void`   | Called once per committed move (pointer drop or keyboard drop). Never called on cancel.  |
| `label`      | `string`                 | Accessible name of the list.                                                             |

### Keyboard

Each row has a drag handle button named `Reorder <label>`. Tab to a handle, then:

| Key                 | State      | Effect                                                              |
| ------------------- | ---------- | ------------------------------------------------------------------- |
| Space or Enter      | Not moving | Picks the row up. The handle sets `aria-pressed="true"`.            |
| ArrowUp / ArrowDown | Moving     | Moves the row one position. Stops at the first and last positions.  |
| Space or Enter      | Moving     | Drops the row and calls `onReorder` if the position changed.        |
| Escape              | Moving     | Cancels and restores the original order. `onReorder` is not called. |

Focus stays on the handle of the moved row for the whole move, including after the DOM reorders.

Every step is announced through an `aria-live="assertive"` region, for example "Picked up Alpha. Position 1 of 3.", "Alpha moved to position 2 of 3.", "Alpha dropped." or "Reorder cancelled.".

### Pointer

Drag a row by its `li` onto another row. Dropping on the row it started from does nothing. Dropping a row elsewhere on the page does nothing extra.

## FileDropzone

A drop area for files in `src/components/ui/FileDropzone/`. Import it from the folder: `import { FileDropzone } from '@/components/ui/FileDropzone'`.

The showcase demo `src/pages/showcase/demos/FileDropzoneDemo.tsx` is a deletable example. It is served at `/components/file-dropzone`.

The zone does not store files. It calls `onFiles` with the accepted files, and the parent decides what to do with them.

### Usage

```tsx
<FileDropzone
  label="Upload attachments"
  multiple
  accept="image/*,.pdf"
  rules={{ maxSizeBytes: 1024 * 1024, acceptedTypes: ['image/*', '.pdf'] }}
  onFiles={(files) => upload(files)}
  onReject={(rejections) => showErrors(rejections)}
/>
```

| Prop          | Type                                    | Notes                                                                                             |
| ------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `onFiles`     | `(files: File[]) => void`               | Called with the accepted files. Not called when no file was accepted.                             |
| `onReject`    | `(rejections: FileRejection[]) => void` | Called with each refused file, its `reason` (`empty`, `too-large`, `invalid-type`) and `message`. |
| `accept`      | `string`                                | Passed to the hidden file input, which limits the Browse picker.                                  |
| `multiple`    | `boolean`                               | Default `false`. When off, only the first dropped or picked file is used.                         |
| `disabled`    | `boolean`                               | Ignores drops and disables the Browse button. The zone says uploads are turned off.               |
| `rules`       | `FileValidationRules`                   | Checked with `validateFile` from `@/lib/file`. Rules that are not given do not restrict.          |
| `label`       | `string`                                | Accessible name of the region. Default "Upload files".                                            |
| `description` | `ReactNode`                             | Instructions text shown while idle.                                                               |

### Ways to add files

- Drag files over the zone. The zone shows "Drop files to upload" and a stronger border while files are over it. Both change the text, so the state does not depend on color alone.
- Activate the "Browse files" button with Enter or Space. This opens the system file picker. It is the keyboard path and the path for users who cannot drag.

Dropping files anywhere else on the page does nothing extra. Drops on the zone are always handled, so the browser never navigates to a dropped file.

A rejected file shows its name and reason in an `role="alert"` message inside the zone. Rejections from the next drop or pick replace that message.

## Files

- `SortableList.tsx`: list, pointer drag handling, keyboard session wiring.
- `SortableItem.tsx`: one row, the handle, and the focus retention.
- `useKeyboardReorder.ts`: the keyboard move session state.
- `keyboardActions.ts`: maps a key press to a reorder action (pure).
- `announcements.ts`: live region messages and instructions text.
- `FileDropzone/FileDropzone.tsx`: the drop area, Browse button, and rejection message.
- `FileDropzone/partitionFiles.ts`: keeps the first file when `multiple` is off, and validates each file (pure).
- `FileDropzone/useDragActive.ts`: the drag-over state, with a depth counter for child elements.
- `FileDropzone/types.ts`: the `FileRejection` type.

## Limitations

- A keyboard move has no blur cancel. If focus leaves a picked handle with Tab or a mouse click, the move stays active until Space, Enter or Escape is pressed on that handle. Blur-cancel would be a behaviour change and is not implemented.
- The rejection alert of `FileDropzone` is replaced only by the next drop or pick. It is not cleared when the zone becomes `disabled`, so a stale message can stay visible while uploads are off.
- With `multiple` off, extra files in one drop or pick are dropped silently. Only the first is used, and no message is shown for the rest.
- Pointer reordering uses native HTML5 drag and drop, which is not guaranteed on every touch browser. This was not tested on touch devices. The keyboard path covers every move.
