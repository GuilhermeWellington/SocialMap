'use client';

import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  color?: string;
  formatter?: (value: number) => string;
}

export default function StatCard({ label, value, icon: Icon, color = 'text-primary', formatter }: StatCardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray text-sm">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{formatter ? formatter(value) : value}</p>
        </div>
        <div className={`bg-white/5 rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}
