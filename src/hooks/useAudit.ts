/**
 * VEILIX Audit Hook
 * Manages audit history (metadata only) persisted in localStorage.
 */

import { useState, useCallback } from 'react';
import type { AuditEntry, SanitizationMode } from '@/types';
import {
  loadAuditHistory,
  addAuditEntry,
  clearAuditHistory as clearStoredHistory,
  filterAuditHistory,
  sortAuditHistory,
} from '@/utils/audit';

export function useAudit() {
  const [history, setHistory] = useState<AuditEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useState(() => {
    const stored = loadAuditHistory();
    setHistory(stored);
    setLoaded(true);
  });

  const addEntry = useCallback(
    (entry: Omit<AuditEntry, 'id' | 'processedAt'> & { categoryDistribution: Record<string, number> }) => {
      const updated = addAuditEntry(history, entry as any);
      setHistory(updated);
      return updated;
    },
    [history]
  );

  const clearHistory = useCallback(() => {
    clearStoredHistory();
    setHistory([]);
  }, []);

  const filtered = useCallback(
    (search: string, modeFilter: SanitizationMode | 'all') => {
      return filterAuditHistory(history, search, modeFilter);
    },
    [history]
  );

  const sorted = useCallback(
    (items: AuditEntry[], sortBy: 'date' | 'name' | 'entities') => {
      return sortAuditHistory(items, sortBy);
    },
    []
  );

  return {
    history,
    loaded,
    setHistory,
    addEntry,
    clearHistory,
    filtered,
    sorted,
  };
}
