export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function isValidUrl(value: string): boolean {
  return /^https?:\/\/\S+\.\S+/.test(value.trim());
}