const integerFormatter = new Intl.NumberFormat("es-DO", {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("es-DO", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

export function formatDop(value: number): string {
  return "RD$ " + integerFormatter.format(normalizeZero(Math.round(value)));
}

export function formatDopDecimal(value: number): string {
  return "RD$ " + decimalFormatter.format(normalizeZero(value));
}

export function formatInteger(value: number): string {
  return integerFormatter.format(normalizeZero(Math.round(value)));
}

export function formatMonths(months: number): string {
  return months.toFixed(1) + " meses";
}

export function formatTelHref(phone: string): string {
  const cleaned = phone.trim().replace(/(?!^\+)\D/g, "");
  return "tel:" + cleaned;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
