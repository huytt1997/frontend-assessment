import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { isApiError } from '@/api/errors'
import { useCreateJob } from '@/api/jobs/useCreateJob'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { paths } from '@/routes/paths'

export type CreateJobPanelProps = {
  productId: string
  productName: string | null
}

const BUTTON_TEXT = 'Create 360° Product View'
const RATE_LIMITED_STATUS = 429
const MILLISECONDS_PER_SECOND = 1000

// Starts the 360 job for one product. Every outcome is text (never colour alone): the status
// line for progress and acceptance, an alert for failures, and a link to the job status page.
export function CreateJobPanel({
  productId,
  productName,
}: CreateJobPanelProps) {
  const { create, isPending, acceptedJobId, error } = useCreateJob({
    id: productId,
    name: productName,
  })
  const failure = error ? describeFailure(error) : null

  return (
    <section
      aria-labelledby="create-job-heading"
      className="flex flex-col gap-4 border-t border-border pt-6"
    >
      <h2 id="create-job-heading" className="text-2xl text-foreground">
        360° product view
      </h2>
      <p className="text-sm text-muted-foreground">
        Starts a 360° render of this product on the server. Follow its progress
        on the job status page.
      </p>
      <Button loading={isPending} onClick={create} fullWidth>
        {BUTTON_TEXT}
      </Button>
      <p role="status" className="text-sm text-foreground">
        {statusMessage(isPending, acceptedJobId)}
      </p>
      {failure ? (
        <div role="alert" className="text-sm text-danger">
          <p className="font-medium">{failure.title}</p>
          {failure.detail ? <p>{failure.detail}</p> : null}
        </div>
      ) : null}
      <Link to={paths.jobs} className="w-fit text-sm text-primary underline">
        View job status
      </Link>
      {acceptedJobId !== null ? <AcceptanceToast key={acceptedJobId} /> : null}
    </section>
  )
}

// Mounted only once a job is accepted, so the toast context is needed only then. Keyed by job id,
// so each accepted job announces once; the ref guards a second run in StrictMode.
function AcceptanceToast() {
  const { show } = useToast()
  const announced = useRef(false)
  useEffect(() => {
    if (announced.current) return
    announced.current = true
    show({ title: 'Job accepted', tone: 'success' })
  }, [show])
  return null
}

function statusMessage(
  isPending: boolean,
  acceptedJobId: string | null,
): string {
  if (isPending) return 'Sending request…'
  if (acceptedJobId !== null) {
    return `Request accepted. Job ${acceptedJobId} is queued.`
  }
  return ''
}

type FailureText = { title: string; detail?: string }

const GENERIC_FAILURE_TITLE = 'Could not start the job'

// A 429 tells the user when to retry (Retry-After, in seconds). Other failures show the safe
// reason from the API client; a non-API error shows no reason.
function describeFailure(error: unknown): FailureText {
  if (isApiError(error) && error.status === RATE_LIMITED_STATUS) {
    return { title: busyMessage(error.retryAfterMs) }
  }
  if (isApiError(error)) {
    return { title: GENERIC_FAILURE_TITLE, detail: error.message }
  }
  return { title: GENERIC_FAILURE_TITLE }
}

function busyMessage(retryAfterMs: number | undefined): string {
  if (retryAfterMs === undefined)
    return 'The server is busy. Try again shortly.'
  const seconds = Math.ceil(retryAfterMs / MILLISECONDS_PER_SECOND)
  const unit = seconds === 1 ? 'second' : 'seconds'
  return `The server is busy. Try again in ${seconds} ${unit}.`
}
