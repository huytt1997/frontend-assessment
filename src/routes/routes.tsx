import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { DataExamplePage } from '@/pages/examples/DataExamplePage'
import { FormExamplePage } from '@/pages/examples/FormExamplePage'
import { ShowcaseDemoPage } from '@/pages/showcase/ShowcaseDemoPage'
import { ShowcaseIndexPage } from '@/pages/showcase/ShowcaseIndexPage'
import { paths } from './paths'

// Every page renders inside AppLayout (header, nav, main, footer).
// A page that throws renders RouteErrorPage instead of a blank screen.
export const routes: RouteObject[] = [
  {
    path: paths.home,
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: paths.components, element: <ShowcaseIndexPage /> },
      { path: paths.componentDemo, element: <ShowcaseDemoPage /> },
      { path: paths.dataExample, element: <DataExamplePage /> },
      { path: paths.formExample, element: <FormExamplePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
