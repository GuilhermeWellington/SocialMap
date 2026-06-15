'use client';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  children?: string;
}

const variantMap: Record<string, string> = {
  default: 'bg-white/5 text-gray',
  success: 'bg-green-500/10 text-green-500',
  warning: 'bg-yellow-500/10 text-yellow-500',
  danger: 'bg-red-500/10 text-red-500',
  APPROVED: 'bg-green-500/10 text-green-500',
  PENDING: 'bg-yellow-500/10 text-yellow-500',
  REJECTED: 'bg-red-500/10 text-red-500',
  ACTIVE: 'bg-green-500/10 text-green-500',
  CANCELED: 'bg-red-500/10 text-red-500',
  EXPIRED: 'bg-gray-500/10 text-gray-400',
  TRIAL: 'bg-blue-500/10 text-blue-500',
  ADMIN: 'bg-primary/10 text-primary',
  USER: 'bg-white/5 text-gray',
  ESTABLISHMENT_OWNER: 'bg-blue-500/10 text-blue-500',
};

export default function StatusBadge({ status, variant, children }: StatusBadgeProps) {
  const className = variantMap[variant || status] || variantMap.default;

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${className}`}>
      {children || status}
    </span>
  );
}
