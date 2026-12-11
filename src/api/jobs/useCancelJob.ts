import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { isApiError } from '@/api/errors'
import { cancelJob, getJob } from '@/api/jobs/jobsApi'
import { useToast } from '@/components/ui/Toast'
import { useTrackedJobs } from '@/providers/useTrackedJobs'
import type { JobSnapshot } from '@/types/jobs'

const HTTP_NOT_FOUND = 404
const HTTP_CONFLICT = 409

type CancelOutcome =
  | { kind: 'cancelled'; snapshot: JobSnapshot }
  | { kind: 'finished'; snapshot: JobSnapshot }

export type CancelJobState = {
  cancel: () => void
  isPending: boolean
  acknowledged: boolean
  failed: boolean
}

// Cancels one job, sending at most one request per click (the ref covers a double click before
// React re-renders). 200: acknowledged. 409: the job finished first, so it is refreshed. 404: the
// job is gone, so it is marked gone. Any other failure leaves the row unchanged.
export function useCancelJob(jobId: string): CancelJobState {
  const { dispatch } = useTrackedJobs()
  const toast = useToast()
  const inFlight = useRef(false)
  const mutation = useMutation({
    mutationFn: async (): Promise<CancelOutcome> => {
      try {
        return { kind: 'cancelled', snapshot: await cancelJob(jobId) }
      } catch (error) {
        if (!isApiError(error) || error.status !== HTTP_CONFLICT) throw error
        return { kind: 'finished', snapshot: await getJob(jobId) }
      }
    },
    onSuccess: ({ kind, snapshot }) => {
      dispatch({ type: 'snapshot', snapshot })
      if (kind === 'cancelled') {
        toast.show({ title: 'Cancel request received', tone: 'info' })
      } else {
        toast.show({ title: 'This job has already finished', tone: 'neutral' })
      }
    },
    onError: (error) => {
      if (isNotFound(error)) dispatch({ type: 'gone', jobId })
    },
    onSettled: () => {
      inFlight.current = false
    },
  })

  const cancel = () => {
    if (inFlight.current) return
    inFlight.current = true
    mutation.mutate()
  }

  return {
    cancel,
    isPending: mutation.isPending,
    acknowledged: mutation.data?.kind === 'cancelled',
    failed: mutation.isError && !isNotFound(mutation.error),
  }
}

function isNotFound(error: unknown): boolean {
  return isApiError(error) && error.status === HTTP_NOT_FOUND
}
