import React from 'react';
import type {
  DiningSessionStatus,
  OrderStatus,
  PaymentStatus,
  TableStatus,
} from '../../types/pos';

type BadgeVariant = OrderStatus | PaymentStatus | TableStatus | DiningSessionStatus | 'Edited';

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  'Pending Approval': 'bg-amber-600 text-white',
  Accepted: 'bg-purple-700 text-white',
  Preparing: 'bg-purple-900 text-white',
  Ready: 'bg-green-600 text-white',
  Served: 'bg-gray-700 text-white',
  Rejected: 'bg-red-600 text-white',
  Cancelled: 'bg-gray-500 text-white',
  Unpaid: 'bg-amber-600 text-white',
  Paid: 'bg-green-600 text-white',
  Available: 'bg-green-600 text-white',
  Occupied: 'bg-purple-700 text-white',
  Active: 'bg-purple-700 text-white',
  Closed: 'bg-gray-500 text-white',
  Edited: 'bg-purple-700 text-white',
};

interface StatusBadgeProps {
  status: BadgeVariant;
  label?: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  className = '',
}) => {
  const style = VARIANT_STYLES[status] ?? 'bg-gray-600 text-white';
  return (
    <span
      className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${style} ${className}`}
    >
      {label ?? status}
    </span>
  );
};
