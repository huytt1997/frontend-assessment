import { Link } from 'react-router'
import { JobList } from '@/components/jobs/JobList'
import { JobSummary } from '@/components/jobs/JobSummary'
import { JobSyncNotice } from '@/components/jobs/JobSyncNotice'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { useTrackedJobs } from '@/providers/useTrackedJobs'
import { paths } from '@/routes/paths'

const INTRO = 'Jobs you start from a product page. Finished jobs stay listed.'

// The tracked-jobs ledger: a live summary and table, or an empty state with a way to the catalog.
export function JobsPage() {
  const { jobs, syncIssue } = useTrackedJobs()
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader title="Jobs" description={INTRO} />
      <JobSyncNotice issue={syncIssue} />
      {jobs.length === 0 ? (
        <EmptyState
          title="No jobs yet"
          description="Start a 360° product view from a product page to see it here."
          action={
            <Link to={paths.catalog} className="text-sm text-primary underline">
              Browse the catalog
            </Link>
          }
        />
      ) : (
        <>
          <JobSummary jobs={jobs} />
          <JobList jobs={jobs} />
        </>
      )}
    </Container>
  )
}
