import { describe, it, expect } from 'vitest';
import { parseCSV, stringifyCSV, sanitizeCSV } from '@/utils/csv-processor';
import type { SanitizationMode } from '@/types';

describe('CSV Processor', () => {
  describe('parseCSV', () => {
    it('parses simple CSV with headers', () => {
      const result = parseCSV('name,email\nJohn,john@test.com');
      expect(result.headers).toEqual(['name', 'email']);
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].name).toBe('John');
      expect(result.rows[0].email).toBe('john@test.com');
    });

    it('handles quoted fields with commas', () => {
      const result = parseCSV('name,note\nJohn,"Hello, World"');
      expect(result.rows[0].note).toBe('Hello, World');
    });

    it('handles escaped quotes', () => {
      const result = parseCSV('name,note\nJohn,"He said ""hi"""');
      expect(result.rows[0].note).toBe('He said "hi"');
    });

    it('handles line breaks in quoted fields', () => {
      const csv = 'name,note\nJohn,"Line1\nLine2"';
      const result = parseCSV(csv);
      expect(result.rows[0].note).toBe('Line1\nLine2');
    });

    it('returns empty for empty input', () => {
      const result = parseCSV('');
      expect(result.headers).toEqual([]);
      expect(result.rows).toEqual([]);
    });
  });

  describe('stringifyCSV', () => {
    it('stringifies simple rows', () => {
      const rows = [
        ['name', 'email'],
        ['John', 'john@test.com'],
      ];
      const result = stringifyCSV(rows);
      expect(result).toBe('name,email\nJohn,john@test.com');
    });

    it('quotes fields containing commas', () => {
      const rows = [['name', 'note'], ['John', 'Hello, World']];
      const result = stringifyCSV(rows);
      expect(result).toContain('"Hello, World"');
    });
  });

  describe('sanitizeCSV', () => {
    it('sanitizes cell values while preserving structure', () => {
      const csv = 'name,email\nJohn,john@test.com';
      const result = sanitizeCSV(csv, 'full');
      expect(result.sanitizedCSV).not.toContain('john@test.com');
      expect(result.sanitizedCSV).toContain('[REDACTED]');
      expect(result.headers).toEqual(['name', 'email']);
      expect(result.totalEntities).toBe(1);
    });

    it('preserves CSV structure with quoted fields', () => {
      const csv = 'name,note\nJohn,"Contact: john@test.com, hello"';
      const result = sanitizeCSV(csv, 'full');
      expect(result.sanitizedCSV).toContain('"Contact: [REDACTED], hello"');
    });

    it('reports entity counts by category', () => {
      const csv = 'email\njohn@test.com';
      const result = sanitizeCSV(csv, 'full');
      expect(result.entitiesByCategory.email).toBe(1);
    });
  });
});
