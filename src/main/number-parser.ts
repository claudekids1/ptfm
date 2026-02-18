/**
 * Flexible number parser that handles various international formats:
 *
 *   1,234.56   → US/UK  (comma = thousand, dot = decimal)
 *   1.234,56   → DE/EU  (dot = thousand, comma = decimal)
 *   1 234,56   → FR/RU  (space = thousand, comma = decimal)
 *   1 234.56   → space + dot
 *   1234,56    → no thousands, comma decimal
 *   1234.56    → no thousands, dot decimal
 */

export interface NumberFormatOptions {
  decimalSeparator?: '.' | ',';
  thousandSeparator?: ',' | '.' | ' ' | '';
}

/** Attempt to auto-detect format and parse a number string. */
export function parseFlexibleNumber(raw: string): number {
  const s = raw.trim().replace(/[€$£¥%]/g, '').trim();
  if (s === '' || s === '-') return 0;

  // If it looks like a simple number already, parse directly
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    return parseFloat(s);
  }

  // Count dots and commas to decide the format
  const dots = (s.match(/\./g) || []).length;
  const commas = (s.match(/,/g) || []).length;

  let cleaned: string;

  if (dots === 1 && commas === 0) {
    // 1234.56 → dot is decimal
    cleaned = s;
  } else if (dots === 0 && commas === 1) {
    // 1234,56 → comma is decimal
    cleaned = s.replace(',', '.');
  } else if (dots > 1 && commas === 0) {
    // 1.234.567 → dots are thousands, no decimal
    cleaned = s.replace(/\./g, '');
  } else if (commas > 1 && dots === 0) {
    // 1,234,567 → commas are thousands, no decimal
    cleaned = s.replace(/,/g, '');
  } else if (dots === 1 && commas >= 1) {
    // Figure out which is the decimal by position of last occurrence
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    if (lastDot > lastComma) {
      // 1,234.56 → comma thousand, dot decimal
      cleaned = s.replace(/,/g, '');
    } else {
      // 1.234,56 → dot thousand, comma decimal
      cleaned = s.replace(/\./g, '').replace(',', '.');
    }
  } else if (commas === 1 && dots >= 1) {
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    if (lastComma > lastDot) {
      cleaned = s.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = s.replace(/,/g, '');
    }
  } else {
    // Fallback: remove spaces, replace comma with dot
    cleaned = s.replace(/\s/g, '').replace(',', '.');
  }

  // Remove spaces (for "1 234.56" style)
  cleaned = cleaned.replace(/\s/g, '');

  const result = parseFloat(cleaned);
  return isNaN(result) ? 0 : result;
}

/** Parse with explicit format settings (for saved import mappings). */
export function parseNumberWithFormat(
  raw: string,
  opts: NumberFormatOptions
): number {
  let s = raw.trim().replace(/[€$£¥%]/g, '').trim();
  if (s === '' || s === '-') return 0;

  if (opts.thousandSeparator) {
    const esc = opts.thousandSeparator.replace('.', '\\.');
    s = s.replace(new RegExp(esc, 'g'), '');
  }

  if (opts.decimalSeparator === ',') {
    s = s.replace(',', '.');
  }

  s = s.replace(/\s/g, '');
  const result = parseFloat(s);
  return isNaN(result) ? 0 : result;
}
