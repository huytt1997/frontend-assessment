import {
  Ban,
  Check,
  CircleHelp,
  Clock,
  Loader,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import {
  describeJobStatus,
  type JobDisplayStatus,
  type JobStatusIcon,
} from '@/lib/jobs/jobStatus'

export type JobStatusBadgeProps = { status: JobDisplayStatus }

const STATUS_ICONS: Record<JobStatusIcon, LucideIcon> = {
  clock: Clock,
  loader: Loader,
  check: Check,
  ban: Ban,
  alert: TriangleAlert,
  help: CircleHelp,
}

// The word and the icon carry the status; the tone only adds colour (accessibility §1).
export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  const { label, tone, icon } = describeJobStatus(status)
  const Icon = STATUS_ICONS[icon]
  return (
    <Badge tone={tone} size="sm">
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </Badge>
  )
}
