/**
 * VEILIX Analytics calculations
 * All metrics derived from actual application activity only.
 */

import type {
  AuditEntry,
  AppState,
  SanitizationMode,
  PIICategory,
} from '@/types';

export function computeAppState(
  auditHistory: AuditEntry[]
): AppState {
  const documentsProcessed = auditHistory.length;
  const piiEntitiesDetected = auditHistory.reduce(
    (sum, entry) => sum + entry.entityCount,
    0
  );
  const entitiesSanitized = auditHistory.reduce(
    (sum, entry) => sum + entry.sanitizedCount,
    0
  );

  const categoryDistribution: Record<PIICategory, number> = {
    email: 0,
    phone: 0,
    ipv4: 0,
    pan: 0,
    aadhaar: 0,
    credit_card: 0,
  };
  for (const entry of auditHistory) {
    for (const [cat, count] of Object.entries(entry.categoryDistribution)) {
      categoryDistribution[cat as PIICategory] =
        (categoryDistribution[cat as PIICategory] || 0) + count;
    }
  }

  const modeUsage: Record<SanitizationMode, number> = {
    full: 0,
    partial: 0,
    pseudonym: 0,
  };
  for (const entry of auditHistory) {
    modeUsage[entry.mode] = (modeUsage[entry.mode] || 0) + 1;
  }

  const recentActivity = auditHistory
    .slice()
    .sort((a, b) => b.processedAt.localeCompare(a.processedAt))
    .slice(0, 10)
    .map((entry) => ({
      id: entry.id,
      action: 'Sanitized document',
      timestamp: entry.processedAt,
      details: `${entry.documentName} • ${entry.entityCount} entities • ${entry.mode}`,
    }));

  return {
    documentsProcessed,
    piiEntitiesDetected,
    entitiesSanitized,
    categoryDistribution,
    modeUsage,
    recentActivity,
  };
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hr ago`;
  if (diffDays < 7) return `${diffDays} day(s) ago`;
  return date.toLocaleDateString();
}

export function getTrendData(
  auditHistory: AuditEntry[],
  days: number = 7
): { date: string; count: number }[] {
  const now = new Date();
  const data: { date: string; count: number }[] = [];

  for (let d = days - 1; d >= 0; d--) {
    const target = new Date(now);
    target.setDate(target.getDate() - d);
    const dateStr = target.toISOString().split('T')[0];

    const count = auditHistory.filter((entry) => {
      const entryDate = entry.processedAt.split('T')[0];
      return entryDate === dateStr;
    }).length;

    data.push({ date: dateStr, count });
  }
  return data;
}

export function getCategoryDistributionArray(
  distribution: Record<PIICategory, number>
): { category: string; count: number }[] {
  const categoryLabels: Record<PIICategory, string> = {
    email: 'Email',
    phone: 'Phone',
    ipv4: 'IPv4',
    pan: 'PAN',
    aadhaar: 'Aadhaar',
    credit_card: 'Credit Card',
  };

  return Object.entries(distribution).map(([category, count]) => ({
    category: categoryLabels[category as PIICategory] || category,
    count,
  }));
}

export function getModeUsageArray(
  usage: Record<SanitizationMode, number>
): { mode: string; count: number }[] {
  const modeLabels: Record<SanitizationMode, string> = {
    full: 'Full Mask',
    partial: 'Partial Mask',
    pseudonym: 'Pseudonymization',
  };
  return Object.entries(usage).map(([mode, count]) => ({
    mode: modeLabels[mode as SanitizationMode] || mode,
    count,
  }));
}
