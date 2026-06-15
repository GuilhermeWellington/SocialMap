'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Building2, Star, DollarSign, FileText, CreditCard, LogOut, Menu, X } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/users', label: 'Usuários', icon: Users },
  { href: '/dashboard/establishments', label: 'Estabelecimentos', icon: Building2 },
  { href: '/dashboard/reviews', label: 'Avaliações', icon: Star },
  { href: '/dashboard/finance', label: 'Financeiro', icon: DollarSign },
  { href: '/dashboard/plans', label: 'Planos', icon: CreditCard },
  { href: '/dashboard/reports', label: 'Relatórios', icon: FileText },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:block fixed lg:sticky top-0 left-0 z-40 w-64 h-screen bg-card border-r border-border`}>
        <div className="p-6 border-b border-border">
          <h1 className="text-2xl font-bold text-white">BGT</h1>
          <p className="text-sm text-gray">Admin Panel</p>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-gray hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <button
            onClick={() => {
              localStorage.removeItem('accessToken');
              localStorage.removeItem('refreshToken');
              router.push('/');
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray hover:text-danger hover:bg-danger/10 w-full transition-all"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 right-4 z-50 bg-card border border-border rounded-xl p-2"
      >
        {sidebarOpen ? <X size={20} className="text-white" /> : <Menu size={20} className="text-white" />}
      </button>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="flex-1 p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
