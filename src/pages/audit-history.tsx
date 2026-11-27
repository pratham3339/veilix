import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, CheckCircle2 } from 'lucide-react';
import { useAudit } from '@/hooks/useAudit';
import type { SanitizationMode } from '@/types';
import { formatRelativeDate } from '@/utils/analytics';

const MODE_LABELS: Record<SanitizationMode, string> = {
  full: 'Full Mask',
  partial: 'Partial Mask',
  pseudonym: 'Pseudonymization',
};

export function AuditHistoryPage() {
  const {
    history,
    loaded,
    clearHistory,
    filtered,
    sorted,
  } = useAudit();

  const [search, setSearch] = React.useState('');
  const [modeFilter, setModeFilter] = React.useState<SanitizationMode | 'all'>('all');
  const [sortBy, setSortBy] = React.useState<'date' | 'name' | 'entities'>('date');
  const [confirmClear, setConfirmClear] = React.useState(false);

  if (!loaded) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-secondary">Loading audit history…</p>
      </div>
    );
  }

  const filteredList = filtered(search, modeFilter);
  const sortedList = sorted(filteredList, sortBy);

  const handleClear = () => {
    if (confirmClear) {
      clearHistory();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
    }
  };

  const modeBadge = (mode: SanitizationMode) => {
    const colors: Record<SanitizationMode, string> = {
      full: 'bg-red-50 text-red-700 border-red-100',
      partial: 'bg-amber-50 text-amber-700 border-amber-100',
      pseudonym: 'bg-purple-50 text-purple-700 border-purple-100',
    };
    return <Badge variant="outline" className={colors[mode]}>{MODE_LABELS[mode]}</Badge>;
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Audit History</h1>
        <p className="text-sm text-secondary">
          Metadata log of sanitization operations. Original text and PII values
          are never stored.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <Input
            label="Search documents"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by document name…"
            className="w-64"
          />
          <div className="flex border rounded-lg border-input p-1">
            {(['all', 'full', 'partial', 'pseudonym'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  modeFilter === m
                    ? 'bg-accent text-white'
                    : 'text-secondary hover:bg-accent-50 hover:text-accent'
                }`}
              >
                {m === 'all' ? 'All Modes' : MODE_LABELS[m as SanitizationMode]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-secondary font-medium">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm border rounded px-2 py-1.5 bg-background"
          >
            <option value="date">Date (newest)</option>
            <option value="name">Document name</option>
            <option value="entities">Entity count</option>
          </select>
          <button
            onClick={handleClear}
            className="text-xs text-destructive hover:bg-red-50 flex items-center gap-1 px-2 py-1.5 rounded"
          >
            {confirmClear ? (
              <>
                <CheckCircle2 className="h-3 w-3" /> Confirm clear?
              </>
            ) : (
              <>
                <Trash2 className="h-3 w-3 mr-1" /> Clear History
              </>
            )}
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="h-16 w-16 rounded-full bg-secondary/10 flex items-center justify-center text-secondary mb-4">
            <HistoryIcon className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-medium text-foreground">No audit history</h2>
          <p className="text-sm text-secondary">
            Process a document in the Sanitization Workspace to see records
            here.
          </p>
        </div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Records ({sortedList.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left pb-3 text-secondary font-medium">Document</th>
                      <th className="text-left pb-3 text-secondary font-medium">Date</th>
                      <th className="text-center pb-3 text-secondary font-medium">Entities</th>
                      <th className="text-center pb-3 text-secondary font-medium">Sanitized</th>
                      <th className="text-center pb-3 text-secondary font-medium">Mode</th>
                      <th className="text-center pb-3 text-secondary font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedList.map((entry) => (
                      <tr key={entry.id} className="border-b border-border/50 hover:bg-accent-50/50 transition-colors">
                        <td className="py-3">
                          <span className="text-sm font-medium text-foreground truncate max-w-xs block">
                            {entry.documentName}
                          </span>
                          <span className="text-xs text-secondary block mt-0.5">
                            {entry.charCount} chars
                          </span>
                        </td>
                        <td className="py-3 text-sm text-secondary">
                          {formatRelativeDate(entry.processedAt)}
                        </td>
                        <td className="py-3 text-center text-sm font-medium text-foreground">
                          {entry.entityCount}
                        </td>
                        <td className="py-3 text-center text-sm text-foreground">
                          {entry.sanitizedCount}
                        </td>
                        <td className="py-3 text-center">{modeBadge(entry.mode)}</td>
                        <td className="py-3 text-center">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-success" />
                            <span className="text-xs text-success font-medium">
                              Completed
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4 text-xs text-secondary">
            Privacy note: Only document name, date, entity counts, mode, and status
            are stored. No original text, PII values, or sanitized content is saved.
          </div>
        </>
      )}
    </div>
  );
}

function HistoryIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
