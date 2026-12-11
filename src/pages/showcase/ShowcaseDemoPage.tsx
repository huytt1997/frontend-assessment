import { Link, useParams } from 'react-router'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { LazySection } from '@/components/LazySection'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { paths } from '@/routes/paths'
import { findDemo } from './demoRegistry'

// Each demo loads and renders in its own LazySection, so a failed demo leaves the page chrome usable.
export function ShowcaseDemoPage() {
  const { demoId } = useParams()
  const demo = findDemo(demoId ?? '')

  if (!demo) {
    return (
      <Container>
        <EmptyState
          title="Demo not found"
          description="No component demo matches this address."
          action={
            <Link to={paths.components} className="text-primary underline">
              All components
            </Link>
          }
        />
      </Container>
    )
  }

  return (
    <Container className="flex flex-col gap-6">
      <PageHeader
        title={demo.title}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Home', to: paths.home },
              { label: 'Components', to: paths.components },
              { label: demo.title },
            ]}
          />
        }
      />
      <LazySection
        key={demo.id}
        load={demo.load}
        errorTitle="This demo could not be shown"
      />
    </Container>
  )
}
