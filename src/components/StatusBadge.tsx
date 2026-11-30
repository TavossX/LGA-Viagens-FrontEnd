import { Badge } from '@chakra-ui/react';
import type { PackageStatus } from '../api/types';

const statusConfig: Record<PackageStatus, { label: string; colorScheme: string }> = {
  Draft: { label: 'Rascunho', colorScheme: 'gray' },
  Published: { label: 'Publicado', colorScheme: 'brand' },
  SoldOut: { label: 'Esgotado', colorScheme: 'orange' },
  Cancelled: { label: 'Cancelado', colorScheme: 'red' },
  Archived: { label: 'Arquivado', colorScheme: 'purple' },
};

export default function StatusBadge({ status }: { status: PackageStatus }) {
  const config = statusConfig[status];

  return (
    <Badge colorScheme={config.colorScheme} variant="subtle" borderRadius="full" px={2.5} py={0.5}>
      {config.label}
    </Badge>
  );
}
