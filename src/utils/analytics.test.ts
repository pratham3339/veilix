import { describe, it, expect } from 'vitest';
import {
  computeAppState,
  getTrendData,
  getCategoryDistributionArray,
  getModeUsageArray,
  formatRelativeDate,
} from '@/utils/analytics';
import type { AuditEntry, SanitizationMode } from '@/types';

const baseEntry = (overrides: Partial<AuditEntry> = {}): AuditEntry => ({
  id: '1',
  documentName: 'test.txt',
  processedAt: new Date().toISOString(),
  entityCount: 3,
  sanitizedCount: 3,
  mode: 'full',
  status: 'completed',
  charCount: 100,
  categoryDistribution: {
    email: 1,
    phone: 1,
    ipv4: 0,
    pan: 1,
    aadhaar: 0,
    credit_card: 0,
  },
  ...overrides,
});

describe('Analytics', () => {
  describe('computeAppState', () => {
    it('computes document count', () => {
      const state = computeAppState([baseEntry(), baseEntry({ id: '2' })]);
      expect(state.documentsProcessed).toBe(2);
    });

    it('sums entity counts', () => {
      const state = computeAppState([
        baseEntry({ entityCount: 3 }),
        baseEntry({ id: '2', entityCount: 2 }),
      ]);
      expect(state.piiEntitiesDetected).toBe(5);
    });

    it('tracks category distribution', () => {
      const state = computeAppState([
        baseEntry({ categoryDistribution: { email: 2, phone: 1, ipv4: 0, pan: 0, aadhaar: 0, credit_card: 0 } }),
      ]);
      expect(state.categoryDistribution.email).toBe(2);
      expect(state.categoryDistribution.phone).toBe(1);
    });

    it('tracks mode usage', () => {
      const state = computeAppState([
        baseEntry({ mode: 'full' }),
        baseEntry({ id: '2', mode: 'partial' }),
      ]);
      expect(state.modeUsage.full).toBe(1);
      expect(state.modeUsage.partial).toBe(1);
    });
  });

  describe('getTrendData', () => {
    it('returns 7 days of data', () => {
      const data = getTrendData([], 7);
      expect(data.length).toBe(7);
    });

    it('counts entries per day', () => {
      const today = new Date().toISOString().split('T')[0];
      const data = getTrendData([baseEntry({ processedAt: today + 'T10:00:00Z' })], 7);
      const todayEntry = data.find((d) => d.date === today);
      expect(todayEntry?.count).toBe(1);
    });
  });

  describe('getCategoryDistributionArray', () => {
    it('converts distribution to array', () => {
      const dist = {
        email: 5,
        phone: 3,
        ipv4: 0,
        pan: 0,
        aadhaar: 0,
        credit_card: 0,
      };
      const arr = getCategoryDistributionArray(dist);
      expect(arr.find((a) => a.category === 'Email')?.count).toBe(5);
      expect(arr.find((a) => a.category === 'Phone')?.count).toBe(3);
    });
  });

  describe('getModeUsageArray', () => {
    it('converts mode usage to array', () => {
      const usage: Record<SanitizationMode, number> = {
        full: 2,
        partial: 1,
        pseudonym: 0,
      };
      const arr = getModeUsageArray(usage);
      expect(arr.find((a) => a.mode === 'Full Mask')?.count).toBe(2);
    });
  });

  describe('formatRelativeDate', () => {
    it('returns Just now for recent dates', () => {
      const now = new Date().toISOString();
      expect(formatRelativeDate(now)).toBe('Just now');
    });
  });
});

describe('Audit storage', () => {
  it('filterAuditHistory filters by search', () => {
    // Imported inline to avoid side effects
    const { filterAuditHistory } = require('./audit.ts');
    const history = [
      baseEntry({ documentName: 'alpha.txt' }),
      baseEntry({ id: '2', documentName: 'beta.csv' }),
    ];
    const filtered = filterAuditHistory(history, 'alpha', 'all');
    expect(filtered.length).toBe(1);
    expect(filtered[0].documentName).toBe('alpha.txt');
  });
});
