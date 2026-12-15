import { Badge } from '@/components/ui/badge';
import { JOB_STATUS_LABELS, JOB_STATUS_TONES } from '@/lib/types';
import type { JobStatus } from '@/lib/types';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge tone={JOB_STATUS_TONES[status]}>
      {JOB_STATUS_LABELS[status]}
    </Badge>
  );
}
