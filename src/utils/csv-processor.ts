/**
 * VEILIX CSV Processor
 * Lightweight RFC-4180-compliant CSV parser/writer.
 * Handles quoted fields, embedded commas, embedded line breaks,
 * and escaped quotes (""). All processing is client-side.
 */

export interface CSVRow {
  [key: string]: string;
}

export interface CSVParseResult {
  headers: string[];
  rows: CSVRow[];
  rawRowCount: number;
}

/**
 * Parse a CSV string into headers and rows.
 * Correctly handles:
 *   - Quoted fields containing commas
 *   - Quoted fields containing line breaks
 *   - Escaped double-quotes ("") inside quoted fields
 */
export function parseCSV(csvText: string): CSVParseResult {
  if (!csvText || csvText.trim().length === 0) {
    return { headers: [], rows: [], rawRowCount: 0 };
  }

  const headers: string[] = [];
  const rows: CSVRow[] = [];
  let i = 0;
  const len = csvText.length;
  let currentField = '';
  let currentRow: string[] = [];
  let inQuotes = false;
  let isFirstRow = true;

  while (i < len) {
    const ch = csvText[i];

    if (inQuotes) {
      if (ch === '"') {
        // Check for escaped quote ""
        if (i + 1 < len && csvText[i + 1] === '"') {
          currentField += '"';
          i += 2;
          continue;
        }
        // End of quoted field
        inQuotes = false;
        i += 1;
        continue;
      }
      currentField += ch;
      i += 1;
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }

    if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
      i += 1;
      continue;
    }

    if (ch === '\r') {
      // Handle \r\n or \r
      currentRow.push(currentField);
      currentField = '';
      finalizeRow(currentRow, headers, rows, isFirstRow);
      isFirstRow = false;
      currentRow = [];
      i += 1;
      if (i < len && csvText[i] === '\n') i += 1;
      continue;
    }

    if (ch === '\n') {
      currentRow.push(currentField);
      currentField = '';
      finalizeRow(currentRow, headers, rows, isFirstRow);
      isFirstRow = false;
      currentRow = [];
      i += 1;
      continue;
    }

    currentField += ch;
    i += 1;
  }

  // Final field / row
  if (currentField !== '' || currentRow.length > 0) {
    currentRow.push(currentField);
    finalizeRow(currentRow, headers, rows, isFirstRow);
  }

  return { headers, rows, rawRowCount: rows.length };
}

function finalizeRow(
  fields: string[],
  headers: string[],
  rows: CSVRow[],
  isFirstRow: boolean
): void {
  // Skip completely empty rows
  if (fields.every((f) => f.trim() === '')) return;

  if (isFirstRow) {
    headers.length = 0;
    headers.push(...fields.map((f) => f.trim()));
    return;
  }

  const row: CSVRow = {};
  for (let j = 0; j < headers.length; j++) {
    row[headers[j]] = fields[j] !== undefined ? fields[j] : '';
  }
  rows.push(row);
}

import { sanitizeText } from './redaction';

/**
 * Sanitize every cell value in a CSV while preserving structure.
 */
export function sanitizeCSV(
  csvText: string,
  mode: 'full' | 'partial' | 'pseudonym'
): {
  sanitizedCSV: string;
  headers: string[];
  rows: CSVRow[];
  totalEntities: number;
  entitiesByCategory: Record<string, number>;
} {

  const parsed = parseCSV(csvText);
  const entitiesByCategory: Record<string, number> = {};
  let totalEntities = 0;

  const sanitizedRows: string[][] = [];

  // Header row
  sanitizedRows.push([...parsed.headers]);

  for (const row of parsed.rows) {
    const sanitizedFields: string[] = [];
    for (const header of parsed.headers) {
      const cellValue = row[header] !== undefined ? row[header] : '';
      const result = sanitizeText(cellValue, mode);
      totalEntities += result.entityCount;
      for (const entity of result.entities) {
        entitiesByCategory[entity.category] =
          (entitiesByCategory[entity.category] || 0) + 1;
      }
      sanitizedFields.push(result.sanitized);
    }
    sanitizedRows.push(sanitizedFields);
  }

  const sanitizedCSV = stringifyCSV(sanitizedRows);

  return {
    sanitizedCSV,
    headers: parsed.headers,
    rows: parsed.rows,
    totalEntities,
    entitiesByCategory,
  };
}

/**
 * Stringify a 2D string array back to CSV, quoting fields as needed.
 */
export function stringifyCSV(rows: string[][]): string {
  const lines: string[] = [];
  for (const row of rows) {
    lines.push(row.map(quoteField).join(','));
  }
  return lines.join('\n');
}

function quoteField(value: string): string {
  const needsQuotes =
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');

  if (!needsQuotes) return value;

  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}
