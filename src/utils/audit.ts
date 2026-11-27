/**
 * VEILIX Audit History Storage
 * Stores only non-sensitive metadata in localStorage.
 * NEVER stores original text, matched PII values, sanitized content,
 * or pseudonym mappings.
 */

import type { AuditEntry, SanitizationMode, PIICategory } from '@/types';

const STORAGE_KEY = 'veilix_audit_history_v1';

export function loadAuditHistory(): AuditEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AuditEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAuditHistory(history: AuditEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Storage quota or private mode - silently ignore
  }
}

export function addAuditEntry(
  history: AuditEntry[],
  entry: Omit<AuditEntry, 'id' | 'processedAt'> & {
    categoryDistribution: Record<PIICategory, number>;
  }
): AuditEntry[] {
  const newEntry: AuditEntry = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`,
    processedAt: new Date().toISOString(),
    ...entry,
    status: entry.status ?? 'completed',
  };
  const updated = [newEntry, ...history];
  saveAuditHistory(updated);
  return updated;
}

export function clearAuditHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function filterAuditHistory(
  history: AuditEntry[],
  search: string,
  modeFilter: SanitizationMode | 'all'
): AuditEntry[] {
  return history.filter((entry) => {
    const matchesSearch =
      search === '' ||
      entry.documentName.toLowerCase().includes(search.toLowerCase());
    const matchesMode = modeFilter === 'all' || entry.mode === modeFilter;
    return matchesSearch && matchesMode;
  });
}

export function sortAuditHistory(
  history: AuditEntry[],
  sortBy: 'date' | 'name' | 'entities'
): AuditEntry[] {
  return [...history].sort((a, b) => {
    if (sortBy === 'date') {
      return b.processedAt.localeCompare(a.processedAt);
    }
    if (sortBy === 'name') {
      return a.documentName.localeCompare(b.documentName);
    }
    return b.entityCount - a.entityCount;
  });
}
