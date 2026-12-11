import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { PageLayout } from '@/components/ui/PageLayout'

// Showcase only: a deletable usage example for the page scaffold. See docs/components/layout.md.
export default function PageScaffoldDemo() {
  return (
    <PageLayout
      header={
        <PageHeader
          title="Projects"
          description="The standard page: one title, actions, a breadcrumb and an optional sidebar."
          breadcrumb={
            <nav aria-label="Breadcrumb">
              <ol className="flex gap-2 text-sm text-muted-foreground">
                <li>
                  <a href="/">Home</a>
                </li>
                <li aria-current="page">Projects</li>
              </ol>
            </nav>
          }
          actions={<Button size="sm">New project</Button>}
        />
      }
      sidebar={
        <ul className="flex flex-col gap-1 text-sm">
          <li>
            <a href="#overview">Overview</a>
          </li>
          <li>
            <a href="#members">Members</a>
          </li>
        </ul>
      }
      sidebarLabel="Project sections"
    >
      <Card as="section" aria-label="Project content">
        <CardContent>
          <p className="text-sm">Main content renders in the content region.</p>
        </CardContent>
      </Card>
    </PageLayout>
  )
}
