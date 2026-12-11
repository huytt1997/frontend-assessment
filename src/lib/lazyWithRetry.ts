import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type ComponentModule<P extends object> = {
  default: ComponentType<P>
}

export type ComponentFactory<P extends object> = () => Promise<
  ComponentModule<P>
>

export type RetryableLazy<P extends object> = {
  Component: LazyExoticComponent<ComponentType<P>>
  // Returns a new wrapper that calls the factory again. React.lazy caches a rejected
  // import for the life of its wrapper, so a retry must never reuse this one.
  retry: () => RetryableLazy<P>
}

export function createRetryableLazy<P extends object>(
  factory: ComponentFactory<P>,
): RetryableLazy<P> {
  return {
    Component: lazy(factory),
    retry: () => createRetryableLazy(factory),
  }
}
