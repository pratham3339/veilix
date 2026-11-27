import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  computeAppState,
  getTrendData,
  getCategoryDistributionArray,
  getModeUsageArray,
  formatRelativeDate,
} from '@/utils/analytics';
import { useAudit as useAuditStore } from '@/hooks/useAudit';

const COLORS = ['#4f46e5', '#16a34a', '#d97706', '#7c3aed', '#dc2626', '#be185d'];

export function AnalyticsPage() {
  const { history, loaded } = useAuditStore();

  const state = React.useMemo(() => computeAppState(history), [history]);
  const trendData = getTrendData(history, 7);
  const categoryData = getCategoryDistributionArray(state.categoryDistribution);
  const modeData = getModeUsageArray(state.modeUsage);

  if (!loaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-secondary">Loading analytics…</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-secondary">
          Insights into PII detection and sanitization activity. All metrics are
          calculated from local processing activity only.
        </p>
      </div>

      {/* Top metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Documents Processed" value={state.documentsProcessed} color="bg-blue-50 text-blue-600" />
        <StatCard title="PII Entities Detected" value={state.piiEntitiesDetected} color="bg-purple-50 text-purple-600" />
        <StatCard title="Entities Sanitized" value={state.entitiesSanitized} color="bg-green-50 text-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Processing trend */}
        <Card>
          <CardHeader>
            <CardTitle>Processing Trend (7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category distribution */}
        <Card>
          <CardHeader>
            <CardTitle>PII Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip />
                  <Pie
                    data={categoryData}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    labelLine={false}
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {categoryData.map((entry) => (
                <div key={entry.category} className="flex items-center justify-between py-1">
                  <span className="text-sm text-secondary">{entry.category}</span>
                  <span className="text-sm font-medium text-foreground">
                    {entry.count}
                  </span>
                </div>
              ))}
              {categoryData.length === 0 && (
                <p className="text-sm text-secondary">No data yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mode usage */}
        <Card>
          <CardHeader>
            <CardTitle>Redaction Mode Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modeData}>
                  <XAxis dataKey="mode" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {modeData.map((entry) => (
                <div key={entry.mode} className="flex items-center justify-between py-1">
                  <span className="text-sm text-secondary">{entry.mode}</span>
                  <span className="text-sm font-medium text-foreground">
                    {entry.count}
                  </span>
                </div>
              ))}
              {modeData.length === 0 && (
                <p className="text-sm text-secondary">No data yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity summary */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {state.recentActivity.length > 0 ? (
                state.recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-lg border border-border bg-background"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-secondary">
                        {formatRelativeDate(item.timestamp)}
                      </span>
                    </div>
                    <span className="text-xs text-secondary truncate max-w-[200px]">
                      {item.details}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-secondary text-center py-4">
                  No recent activity.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {state.documentsProcessed === 0 && (
        <div className="mt-8 text-center py-12">
          <p className="text-secondary text-sm">
            No processing activity yet. Visit the Sanitization Workspace to get
            started.
          </p>
        </div>
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  color: string;
}

function StatCard({ title, value, color }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between space-y-0 md:flex-row">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-secondary">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
          </div>
          <div className="h-10 w-10 rounded-lg flex items-center justify-center {color} opacity-50">
            <span className="text-xs">data</span>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
