export const PHONE_PATTERN = /^1[3-9]\d{9}$/;
export function inTimeRange(value, range, now = new Date()) {
  if (range === 'all') return true;
  const date = new Date(String(value).replace(' ', 'T'));
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  if (range !== 'today') start.setDate(start.getDate() - (range === '7d' ? 6 : 29));
  return Number.isFinite(+date) && date >= start && date <= now;
}
export function downloadCsv(name, rows) {
  const cell = value => {
    let text = String(value ?? '');
    if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.map(row => row.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
