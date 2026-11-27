import { useNavigate } from 'react-router-dom';
import { cn } from '@/utils/cn';
import type { Theme } from '@/types';
import {
  Shield,
  Home,
  Edit3,
  BarChart3,
  History,
  ShieldAlert,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';

export const NAV_ITEMS: { key: string; label: string; href: string; icon: React.ComponentType<any> }[] = [
  { key: 'dashboard', label: 'Overview', href: '/', icon: Home },
  { key: 'workspace', label: 'Sanitization Workspace', href: '/workspace', icon: Edit3 },
  { key: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { key: 'audit', label: 'Audit History', href: '/audit', icon: History },
  { key: 'privacy', label: 'Privacy Center', href: '/privacy', icon: ShieldAlert },
  { key: 'settings', label: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  active: string;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  active,
  isOpen,
  onClose,
}: SidebarProps) {
  const navigate = useNavigate();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 h-full z-50 w-64 bg-white border-r border-border transition-transform duration-300 dark:bg-slate-900',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between h-12 px-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-veilix-600" />
            <span className="font-bold text-xl tracking-tight">VEILIX</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-secondary hover:bg-veilix-50"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  navigate(item.href);
                  onClose();
                }}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-veilix-50 text-veilix-600'
                    : 'text-secondary hover:bg-veilix-50 hover:text-veilix-600'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <p className="text-xs text-secondary mb-3">
            Privacy Without Compromise
          </p>
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:bg-veilix-50 hover:text-veilix-600"
          >
            <Settings className="h-5 w-5" />
            Settings
          </button>
        </div>
      </aside>
    </>
  );
}

interface HeaderProps {
  title: string;
  breadcrumb: string;
  onToggleSidebar: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  resolved: 'light' | 'dark';
}

export function Header({
  title,
  breadcrumb,
  onToggleSidebar,
  theme,
  setTheme,
  resolved,
}: HeaderProps) {
  const isDark = resolved === 'dark';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-border dark:bg-slate-900/95">
      <div className="flex items-center justify-between h-12 px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-md p-1.5 text-secondary hover:bg-veilix-50"
            aria-label="Toggle navigation"
          >
            <div
              className={`w-5 h-5 ${isDark ? 'invert' : ''}`}
            >
              <Menu className="h-5 w-5" />
            </div>
          </button>
          <div className="hidden md:flex flex-col">
            <h1 className="text-sm font-semibold text-foreground">
              {title}
            </h1>
            <p className="text-xs text-secondary">{breadcrumb}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-background dark:bg-slate-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-secondary font-medium">
              Local Processing Active
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-border bg-background dark:bg-slate-800 px-1">
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-1.5 rounded-md text-secondary hover:bg-accent-50"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>

          <div className="ml-2 flex h-8 w-8 items-center justify-center rounded-full bg-secondary/10">
            <span className="text-[10px] font-medium text-secondary">
              U
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
