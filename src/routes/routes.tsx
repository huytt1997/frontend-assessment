import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { CatalogPage } from '@/pages/CatalogPage'
import { JobsPage } from '@/pages/JobsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { paths } from './paths'

// Every page renders inside AppLayout (header, nav, main, footer).
// A page that throws renders RouteErrorPage instead of a blank screen.
export const routes: RouteObject[] = [
  {
    path: paths.catalog,
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <CatalogPage /> },
      { path: paths.product, element: <ProductDetailPage /> },
      { path: paths.jobs, element: <JobsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
