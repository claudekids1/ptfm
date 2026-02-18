import fs from 'fs';
import Papa from 'papaparse';
import { parseFlexibleNumber, parseNumberWithFormat, NumberFormatOptions } from './number-parser';

export interface CsvImportOptions {
  filePath: string;
  delimiter?: string;
  skipRows?: number;
  numberFormat?: NumberFormatOptions;
}

export interface CsvRow {
  [key: string]: string;
}

/** Parse a CSV file and return rows as objects. */
export function parseCsvFile(opts: CsvImportOptions): CsvRow[] {
  let content = fs.readFileSync(opts.filePath, 'utf-8');

  // Skip leading rows if needed
  if (opts.skipRows && opts.skipRows > 0) {
    const lines = content.split('\n');
    content = lines.slice(opts.skipRows).join('\n');
  }

  const result = Papa.parse<CsvRow>(content, {
    header: true,
    delimiter: opts.delimiter || '',  // empty = auto-detect
    skipEmptyLines: true,
    transformHeader: (h: string) => h.trim(),
  });

  return result.data;
}

/** Extract numeric value from a CSV cell, auto-detecting format. */
export function extractNumber(value: string, format?: NumberFormatOptions): number {
  if (!value || value.trim() === '') return 0;
  if (format && (format.decimalSeparator || format.thousandSeparator)) {
    return parseNumberWithFormat(value, format);
  }
  return parseFlexibleNumber(value);
}

/** Parse a PDF file and return its text content (for basic text-based PDFs). */
export async function parsePdfFile(filePath: string): Promise<string> {
  const pdfParse = require('pdf-parse');
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
}

/**
 * Very basic line-based extraction from PDF text.
 * Returns rows split by newlines with columns split by whitespace runs.
 * Real-world PDF parsing will need custom logic per institution format.
 */
export function extractTableFromPdfText(text: string): string[][] {
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  return lines.map((line) => line.split(/\s{2,}/).map((c) => c.trim()));
}
