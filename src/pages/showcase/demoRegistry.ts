import type { ComponentType } from 'react'

export type DemoModule = { default: ComponentType }

export type DemoImporter = () => Promise<unknown>

export type DemoEntry = {
  id: string
  title: string
  load: () => Promise<DemoModule>
}

const DEMO_SUFFIX_PATTERN = /Demo\.tsx$/
const PATH_SEPARATOR = '/'
const KEBAB_BOUNDARY_PATTERN = /([a-z0-9])([A-Z])/g

// Lazy importers: each demo's code is fetched only when its own section renders.
const importers: Record<string, DemoImporter> = import.meta.glob(
  './demos/*Demo.tsx',
)

export function demoTitleFromPath(path: string): string {
  const fileName = path.split(PATH_SEPARATOR).pop() ?? path
  return fileName.replace(DEMO_SUFFIX_PATTERN, '')
}

export function demoIdFromPath(path: string): string {
  return demoTitleFromPath(path)
    .replace(KEBAB_BOUNDARY_PATTERN, '$1-$2')
    .toLowerCase()
}

export function isDemoModule(value: unknown): value is DemoModule {
  return (
    typeof value === 'object' &&
    value !== null &&
    'default' in value &&
    typeof value.default === 'function'
  )
}

// Glob results are untyped at runtime, so each loaded module is checked here. A failed check
// rejects the load, which LazySection shows as an error with a Retry action.
function createDemoLoader(path: string, importer: DemoImporter) {
  return async (): Promise<DemoModule> => {
    const module = await importer()
    if (!isDemoModule(module)) {
      throw new Error(
        `[demoRegistry] ${path}: default export is not a component`,
      )
    }
    return module
  }
}

// Discovered from the filename: ConfirmDialogDemo.tsx -> title ConfirmDialog, id confirm-dialog.
export function collectDemos(
  source: Record<string, DemoImporter>,
): DemoEntry[] {
  return Object.entries(source)
    .map(([path, importer]) => ({
      id: demoIdFromPath(path),
      title: demoTitleFromPath(path),
      load: createDemoLoader(path, importer),
    }))
    .sort((a, b) => a.title.localeCompare(b.title, 'en'))
}

export const demos: readonly DemoEntry[] = collectDemos(importers)

export function findDemo(id: string): DemoEntry | undefined {
  return demos.find((demo) => demo.id === id)
}
