export const roles = [['buyer', 'Buyer'], ['seller', 'Seller'], ['admin', 'Owner']];

export function slugify(value) {
  return String(value || 'tool').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tool';
}

export function downloadCSV(rows, filename, pushToast) {
  if (!rows.length || !URL.createObjectURL) return;
  const csv = rows.map((row) => Object.values(row).map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  pushToast('✓ CSV downloaded');
}
