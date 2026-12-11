const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Format numeric value in Indian Rupees (e.g., ₹14,999.00).
 */
export function formatRupees(value, { whole = false } = {}) {
  const num = Number(value || 0);
  return whole ? inrWholeFormatter.format(num) : inrFormatter.format(num);
}

/**
 * Format large Rupee amounts in compact Indian units (Lakhs / Crores) for tight badges.
 */
export function formatCompactRupees(value) {
  const num = Number(value || 0);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return inrWholeFormatter.format(num);
}
