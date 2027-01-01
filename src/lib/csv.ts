export class CsvError extends Error {
  readonly row: number | undefined;

  constructor(message: string, row?: number) {
    super(message);
    this.name = 'CsvError';
    this.row = row;
  }
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      row.push(cell.trim());
      cell = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }
  if (quoted) throw new CsvError('An opening quote is missing its closing quote.');
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new CsvError('The CSV must contain a header and at least one row.');
  return rows;
}

function protectSpreadsheetFormula(value: unknown) {
  const text = String(value ?? '');
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function escapeCell(value: unknown) {
  const protectedValue = protectSpreadsheetFormula(value);
  return /[",\n\r]/.test(protectedValue)
    ? `"${protectedValue.replaceAll('"', '""')}"`
    : protectedValue;
}

export function serializeCsv<TData extends object>(rows: TData[], columns: (keyof TData)[]) {
  return [
    columns.map((column) => escapeCell(column)).join(','),
    ...rows.map((row) => columns.map((column) => escapeCell(row[column])).join(',')),
  ].join('\n');
}

export function recordsFromCsv<TData extends object>(
  text: string,
  mapRow: (raw: Record<string, string>, rowNumber: number) => TData,
) {
  const [headers, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  if (headers.some((header) => !header)) {
    throw new CsvError('Every CSV column must have a header.');
  }
  return rows.map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new CsvError(
        `Expected ${headers.length} cells but received ${cells.length}.`,
        index + 2,
      );
    }
    const raw = Object.fromEntries(headers.map((header, cellIndex) => [header, cells[cellIndex]]));
    return mapRow(raw, index + 2);
  });
}
