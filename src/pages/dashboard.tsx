import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Activity,
  ShieldCheck,
  Cpu,
  LayoutGrid,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  computeAppState,
  formatRelativeDate,
  getCategoryDistributionArray,
  getModeUsageArray,
} from '@/utils/analytics';
import { useAudit } from '@/hooks/useAudit';

const COLORS = ['#4f46e5', '#16a34a', '#d97706', '#7c3aed', '#dc2626', '#be185d'];

export function DashboardPage() {
  const { history, loaded } = useAudit();
  const navigate = useNavigate();

  const state = React.useMemo(() => computeAppState(history), [history]);

  const categoryData = getCategoryDistributionArray(state.categoryDistribution);
  const modeData = getModeUsageArray(state.modeUsage);

  const handleStartSanitization = () => {
    navigate('/workspace');
  };

  if (!loaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-veilix-600 border-t-transparent animate-spin" />
          <p className="text-sm text-secondary">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="flex-1 px-6 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Overview</h2>
            <p className="text-sm text-secondary">
              Monitor PII detection and sanitization activity. All processing is
              local to your browser.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <WorkspaceButton onClick={handleStartSanitization}>
              Start Sanitization
            </WorkspaceButton>
          </div>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Documents Processed"
            value={state.documentsProcessed}
            icon={LayoutGrid}
            trend="+12% vs last period"
            color="bg-blue-50 text-blue-600 border-blue-100"
          />
          <MetricCard
            title="PII Entities Detected"
            value={state.piiEntitiesDetected}
            icon={ShieldCheck}
            trend="Across all categories"
            color="bg-purple-50 text-purple-600 border-purple-100"
          />
          <MetricCard
            title="Entities Sanitized"
            value={state.entitiesSanitized}
            icon={Cpu}
            trend="Redacted or masked"
            color="bg-green-50 text-green-600 border-green-100"
          />
          <MetricCard
            title="Local Privacy Status"
            value="Active"
            icon={Activity}
            trend="Client-side only"
            color="bg-emerald-50 text-emerald-600 border-emerald-100"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category distribution */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>PII Category Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip />
                    <Pie
                      data={categoryData}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={100}
                      fill="#8884d8"
                      labelLine={false}
                    >
                      {categoryData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 space-y-3">
                {categoryData.map((entry) => (
                  <div
                    key={entry.category}
                    className="flex items-center justify-between py-1.5"
                  >
                    <span className="text-sm text-secondary">
                      {entry.category}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {entry.count}
                    </span>
                  </div>
                ))}
                {categoryData.length === 0 && (
                  <p className="text-sm text-secondary">
                    No data yet. Process a document to see distribution.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Mode usage */}
          <Card>
            <CardHeader>
              <CardTitle>Redaction Mode Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modeData}>
                    <Tooltip />
                    <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-6 space-y-3">
                {modeData.map((entry) => (
                  <div
                    key={entry.mode}
                    className="flex items-center justify-between py-1.5"
                  >
                    <span className="text-sm text-secondary">{entry.mode}</span>
                    <span className="text-sm font-medium text-foreground">
                      {entry.count}
                    </span>
                  </div>
                ))}
                {modeData.length === 0 && (
                  <p className="text-sm text-secondary">
                    No data yet. Process a document to see mode usage.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {state.recentActivity.length > 0 ? (
                state.recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-background"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-veilix-50 flex items-center justify-center text-veilix-600">
                        <Activity className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.action}
                        </p>
                        <p className="text-xs text-secondary">
                          {formatRelativeDate(item.timestamp)}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-secondary">{item.details}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-10">
                  <p className="text-secondary text-sm">
                    No recent activity. Start by sanitizing a document.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: React.ComponentType<any>;
  trend: string;
  color: string;
}

function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  color,
}: MetricCardProps) {
  return (
    <Card className="border border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between space-y-0 md:space-y-2 md:flex-row">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-secondary">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
          </div>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center {color}">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="text-xs text-secondary mt-2 md:mt-0">{trend}</p>
      </CardHeader>
    </Card>
  );
}

function WorkspaceButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center justify-center rounded-md border border-veilix-600 bg-veilix-600 text-white px-4 py-2 text-sm font-medium transition-colors hover:bg-veilix-700"
    >
      {children}
    </button>
  );
}
