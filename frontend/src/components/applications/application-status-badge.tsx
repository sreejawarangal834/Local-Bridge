import { Badge } from '@/components/ui/badge';
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_TONES } from '@/lib/types';
import type { ApplicationStatus } from '@/lib/types';

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge tone={APPLICATION_STATUS_TONES[status]}>
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}
