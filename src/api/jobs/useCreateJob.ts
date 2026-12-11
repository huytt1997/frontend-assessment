import { useMutation } from '@tanstack/react-query'
import { useRef } from 'react'
import { createJob } from '@/api/jobs/jobsApi'
import { buildJobLabel } from '@/lib/jobs/buildJobLabel'
import { useTrackedJobs } from '@/providers/useTrackedJobs'
import type { TrackedJob } from '@/types/jobs'

export type CreateJobProduct = { id: string; name: string | null }

type CreateJobVariables = {
  productId: string
  productName: string | null
  label: string
}

// Starts one 360 job for a product. The job is recorded in onSuccess, a mutation-level callback,
// so it is tracked even when the component unmounts while the request is in flight.
export function useCreateJob(
  product: CreateJobProduct,
  now: () => Date = () => new Date(),
) {
  const { dispatch } = useTrackedJobs()
  // A synchronous guard: a second press before React re-renders must not send a second request.
  const inFlight = useRef(false)
  const mutation = useMutation({
    mutationFn: ({ label }: CreateJobVariables) => createJob(label),
    onSuccess: ({ jobId }, variables) => {
      dispatch({ type: 'tracked', job: toTrackedJob(jobId, variables, now()) })
    },
    onSettled: () => {
      inFlight.current = false
    },
  })

  const create = () => {
    if (inFlight.current) return
    inFlight.current = true
    mutation.mutate({
      productId: product.id,
      productName: product.name,
      label: buildJobLabel(product),
    })
  }

  return {
    create,
    isPending: mutation.isPending,
    acceptedJobId: mutation.data?.jobId ?? null,
    error: mutation.error,
  }
}

// The 202 answer carries only the id, so the status is queued and the acceptance time is used.
function toTrackedJob(
  jobId: string,
  variables: CreateJobVariables,
  acceptedAt: Date,
): TrackedJob {
  return {
    jobId,
    status: 'queued',
    progress: 0,
    createdAt: acceptedAt.toISOString(),
    error: null,
    productId: variables.productId,
    productName: variables.productName,
    label: variables.label,
    serverState: 'live',
  }
}
