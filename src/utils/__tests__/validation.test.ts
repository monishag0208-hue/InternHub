import { isValidDate, isValidUrl } from '../validation';

describe('isValidDate', () => {
  it('accepts a real date', () => {
    expect(isValidDate('2026-12-31')).toBe(true);
  });
  it('rejects a wrong format', () => {
    expect(isValidDate('31-12-2026')).toBe(false);
    expect(isValidDate('2026/12/31')).toBe(false);
  });
  it('rejects impossible dates', () => {
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('2026-13-01')).toBe(false);
  });
});

describe('isValidUrl', () => {
  it('accepts http and https links', () => {
    expect(isValidUrl('https://github.com/user/repo')).toBe(true);
    expect(isValidUrl('http://example.com')).toBe(true);
  });
  it('rejects invalid links', () => {
    expect(isValidUrl('abc')).toBe(false);
    expect(isValidUrl('ftp://example.com')).toBe(false);
  });
});