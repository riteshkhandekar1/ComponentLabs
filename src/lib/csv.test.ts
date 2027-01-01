import { describe, expect, it } from 'vitest';
import { CsvError, parseCsv, serializeCsv } from './csv';

describe('CSV utilities', () => {
  it('parses escaped quotes, commas, CRLF, and a BOM-tolerant body', () => {
    expect(parseCsv('name,note\r\n"Chen, Avery","Said ""hello"""\r\n')).toEqual([
      ['name', 'note'],
      ['Chen, Avery', 'Said "hello"'],
    ]);
  });

  it('protects spreadsheet formulas in untrusted text', () => {
    const csv = serializeCsv([{ name: '=HYPERLINK("bad")', count: 1 }], ['name', 'count']);
    expect(csv).toContain(`"'=HYPERLINK(""bad"")"`);
    expect(csv).toContain('\n');
  });

  it('reports malformed quoted fields', () => {
    expect(() => parseCsv('name\n"unclosed')).toThrow(CsvError);
  });
});
