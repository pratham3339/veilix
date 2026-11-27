import * as React from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar, Header } from '@/components/layout/sidebar';
import { useTheme } from '@/hooks/useTheme';

interface LayoutProps {
  children?: React.ReactNode;
}

const PAGE_CONFIG: Record<string, { title: string; breadcrumb: string }> = {
  '/': { title: 'Overview', breadcrumb: 'Dashboard' },
  '/dashboard': { title: 'Overview', breadcrumb: 'Dashboard' },
  '/workspace': { title: 'Sanitization Workspace', breadcrumb: 'PII Detection & Redaction' },
  '/analytics': { title: 'Analytics', breadcrumb: 'Insights & Reports' },
  '/audit': { title: 'Audit History', breadcrumb: 'Processing Log' },
  '/privacy': { title: 'Privacy Center', breadcrumb: 'Privacy & Security' },
  '/settings': { title: 'Settings', breadcrumb: 'Preferences' },
};

export function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { theme, setTheme, resolved } = useTheme();
  const location = useLocation();

  const activeKey = React.useMemo(() => {
    const path = location.pathname;
    if (path === '/' || path === '/dashboard') return 'dashboard';
    if (path === '/workspace') return 'workspace';
    if (path === '/analytics') return 'analytics';
    if (path === '/audit') return 'audit';
    if (path === '/privacy') return 'privacy';
    if (path === '/settings') return 'settings';
    return 'dashboard';
  }, [location.pathname]);

  const page = PAGE_CONFIG[location.pathname] || PAGE_CONFIG['/'];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        active={activeKey}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title={page.title}
          breadcrumb={page.breadcrumb}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          theme={theme}
          setTheme={setTheme}
          resolved={resolved}
        />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
