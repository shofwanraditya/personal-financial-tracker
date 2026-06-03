export function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function formatCompactCurrency(value) {
  const number = Number(value || 0);
  if (Math.abs(number) >= 1_000_000) {
    return `Rp ${(number / 1_000_000).toFixed(1)} jt`;
  }
  if (Math.abs(number) >= 1_000) {
    return `Rp ${(number / 1_000).toFixed(0)} rb`;
  }
  return `Rp ${number.toFixed(0)}`;
}

export function formatPercent(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function toInputDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getCategoryLabel(category, labels) {
  return labels[category] || category;
}
