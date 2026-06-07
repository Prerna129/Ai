export function formatInr(amount) {
  if (amount == null || Number.isNaN(Number(amount))) return '₹0';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}
