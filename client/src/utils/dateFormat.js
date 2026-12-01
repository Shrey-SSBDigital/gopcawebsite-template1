export const formatDateDDMMYYYY = (date, fallback = '—') => {
  if (date === null || date === undefined || date === '') return fallback;
  const s = String(date).trim();
  if (!s) return fallback;
  if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return s;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s.replace(/\//g, '-');

  const n = Number(date);
  const d = Number.isFinite(n) && n >= 20000 && n <= 70000
    ? new Date(Math.floor(n - 25569) * 86400 * 1000)
    : new Date(s);

  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-GB').replace(/\//g, '-');
};

export const formatDate = formatDateDDMMYYYY;
