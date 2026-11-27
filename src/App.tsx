import * as React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/layout';
import { DashboardPage } from '@/pages/dashboard';
import { WorkspacePage } from '@/pages/workspace';
import { AnalyticsPage } from '@/pages/analytics';
import { AuditHistoryPage } from '@/pages/audit-history';
import { PrivacyCenterPage } from '@/pages/privacy-center';
import { SettingsPage } from '@/pages/settings';
import { useTheme } from '@/hooks/useTheme';

function ThemeInitializer() {
  const { mounted } = useTheme();
  if (!mounted) return null;
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeInitializer />
      <Routes>
        <Route path="/" element={<Layout><DashboardPage /></Layout>} />
        <Route path="/dashboard" element={<Layout><DashboardPage /></Layout>} />
        <Route path="/workspace" element={<Layout><WorkspacePage /></Layout>} />
        <Route path="/analytics" element={<Layout><AnalyticsPage /></Layout>} />
        <Route path="/audit" element={<Layout><AuditHistoryPage /></Layout>} />
        <Route path="/privacy" element={<Layout><PrivacyCenterPage /></Layout>} />
        <Route path="/settings" element={<Layout><SettingsPage /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}
