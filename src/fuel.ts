export interface FuelData {
  readonly regular: number;
  readonly glp: number;
  readonly weekStart: string;
  readonly weekEnd: string;
}

const REGULAR_MIN = 150;
const REGULAR_MAX = 600;
const GLP_MIN = 80;
const GLP_MAX = 300;
const MAX_CHANGE_RATIO = 0.15;

const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const MONTH_TO_NUMBER: Readonly<Record<string, number>> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ANCHOR_RE =
  /precios\s+actualizados\s+correspondientes\s+a\s+la\s+semana\s+del\s+/i;
const WEEK_SAME_MONTH_RE =
  /^(\d{1,2})\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)\s+del?\s+(\d{4})\b/i;
const WEEK_DIFF_MONTH_RE =
  /^(\d{1,2})\s+de\s+([a-záéíóú]+)\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)\s+del?\s+(\d{4})\b/i;
const WEEK_DIFF_YEAR_RE =
  /^(\d{1,2})\s+de\s+([a-záéíóú]+)\s+del?\s+(\d{4})\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)\s+del?\s+(\d{4})\b/i;
const REGULAR_PRICE_RE = /\$\s*([\d,]+(?:\.\d+)?)\s+Gasolina\s+Regular\b/i;
const GLP_PRICE_RE =
  /\$\s*([\d,]+(?:\.\d+)?)\s+Gas\s+Licuado\s+de\s+Petr[oó]le[oó]\s*\(GLP\)/i;

interface DateParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function parseIsoDate(value: string, fieldName: string): DateParts {
  const match = ISO_DATE_RE.exec(value);
  if (!match) {
    throw new Error(`${fieldName} debe tener formato YYYY-MM-DD`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!isValidCalendarDate(year, month, day)) {
    throw new Error(`${fieldName} no es una fecha válida: ${value}`);
  }
  return { year, month, day };
}

function toIsoDate(year: number, month: number, day: number, label: string): string {
  if (!isValidCalendarDate(year, month, day)) {
    throw new Error(`Fecha inválida en ${label}: ${year}-${month}-${day}`);
  }
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${String(year).padStart(4, "0")}-${mm}-${dd}`;
}

function monthFromName(name: string): number {
  const normalized = name.toLowerCase();
  const month = MONTH_TO_NUMBER[normalized];
  if (month === undefined) {
    throw new Error(`Mes no reconocido en la semana: "${name}"`);
  }
  return month;
}

function monthName(month: number): string {
  const name = MONTH_NAMES[month - 1];
  if (!name) {
    throw new Error(`Número de mes inválido: ${month}`);
  }
  return name;
}

function stripTagsAndNormalize(fragment: string): string {
  return fragment
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function parsePriceMatch(
  section: string,
  pattern: RegExp,
  fuelName: string,
): number {
  const match = pattern.exec(section);
  const raw = match?.[1];
  if (!raw) {
    throw new Error(`No se encontró el precio de "${fuelName}" en la página`);
  }
  const numeric = Number(raw.replaceAll(",", ""));
  if (!Number.isFinite(numeric) || numeric <= 0) {
    throw new Error(`Precio inválido para "${fuelName}": "${raw}"`);
  }
  return numeric;
}

function parseWeekRange(section: string): { weekStart: string; weekEnd: string } {
  const diffYear = WEEK_DIFF_YEAR_RE.exec(section);
  if (diffYear) {
    const startDay = Number(diffYear[1]);
    const startMonth = monthFromName(diffYear[2] ?? "");
    const startYear = Number(diffYear[3]);
    const endDay = Number(diffYear[4]);
    const endMonth = monthFromName(diffYear[5] ?? "");
    const endYear = Number(diffYear[6]);
    const weekStart = toIsoDate(startYear, startMonth, startDay, "inicio de semana");
    const weekEnd = toIsoDate(endYear, endMonth, endDay, "fin de semana");
    if (weekStart > weekEnd) {
      throw new Error(`Rango de semana inválido: ${weekStart} > ${weekEnd}`);
    }
    return { weekStart, weekEnd };
  }

  const diffMonth = WEEK_DIFF_MONTH_RE.exec(section);
  if (diffMonth) {
    const startDay = Number(diffMonth[1]);
    const startMonth = monthFromName(diffMonth[2] ?? "");
    const endDay = Number(diffMonth[3]);
    const endMonth = monthFromName(diffMonth[4] ?? "");
    const endYear = Number(diffMonth[5]);
    const startYear = startMonth > endMonth ? endYear - 1 : endYear;
    const weekStart = toIsoDate(startYear, startMonth, startDay, "inicio de semana");
    const weekEnd = toIsoDate(endYear, endMonth, endDay, "fin de semana");
    if (weekStart > weekEnd) {
      throw new Error(`Rango de semana inválido: ${weekStart} > ${weekEnd}`);
    }
    return { weekStart, weekEnd };
  }

  const sameMonth = WEEK_SAME_MONTH_RE.exec(section);
  if (sameMonth) {
    const startDay = Number(sameMonth[1]);
    const endDay = Number(sameMonth[2]);
    const month = monthFromName(sameMonth[3] ?? "");
    const year = Number(sameMonth[4]);
    const weekStart = toIsoDate(year, month, startDay, "inicio de semana");
    const weekEnd = toIsoDate(year, month, endDay, "fin de semana");
    if (weekStart > weekEnd) {
      throw new Error(`Rango de semana inválido: ${weekStart} > ${weekEnd}`);
    }
    return { weekStart, weekEnd };
  }

  throw new Error("No se encontró el rango de semana en la página");
}

export function parseFuelPage(html: string): FuelData {
  const normalized = stripTagsAndNormalize(html);
  const anchorMatch = ANCHOR_RE.exec(normalized);
  if (!anchorMatch) {
    throw new Error(
      'No se encontró el ancla "Precios actualizados correspondientes a la semana del"',
    );
  }

  const section = normalized.slice(anchorMatch.index + anchorMatch[0].length);
  const { weekStart, weekEnd } = parseWeekRange(section);
  const regular = parsePriceMatch(section, REGULAR_PRICE_RE, "Gasolina Regular");
  const glp = parsePriceMatch(section, GLP_PRICE_RE, "GLP");

  return {
    regular,
    glp,
    weekStart,
    weekEnd,
  };
}

export function validateFuel(
  next: FuelData,
  previous: FuelData,
  today: string,
): void {
  parseIsoDate(today, "today");
  parseIsoDate(next.weekStart, "weekStart");
  parseIsoDate(next.weekEnd, "weekEnd");

  if (!Number.isFinite(next.regular) || next.regular < REGULAR_MIN || next.regular > REGULAR_MAX) {
    throw new Error(
      `Gasolina Regular fuera de rango (${REGULAR_MIN}–${REGULAR_MAX}): ${next.regular}`,
    );
  }
  if (!Number.isFinite(next.glp) || next.glp < GLP_MIN || next.glp > GLP_MAX) {
    throw new Error(`GLP fuera de rango (${GLP_MIN}–${GLP_MAX}): ${next.glp}`);
  }

  if (!Number.isFinite(previous.regular) || previous.regular <= 0) {
    throw new Error(`Precio previo de Gasolina Regular inválido: ${previous.regular}`);
  }
  if (!Number.isFinite(previous.glp) || previous.glp <= 0) {
    throw new Error(`Precio previo de GLP inválido: ${previous.glp}`);
  }

  const regularChange = Math.abs(next.regular - previous.regular) / previous.regular;
  if (regularChange > MAX_CHANGE_RATIO) {
    throw new Error(
      `Cambio de Gasolina Regular (${(regularChange * 100).toFixed(1)}%) supera el máximo de 15%`,
    );
  }

  const glpChange = Math.abs(next.glp - previous.glp) / previous.glp;
  if (glpChange > MAX_CHANGE_RATIO) {
    throw new Error(
      `Cambio de GLP (${(glpChange * 100).toFixed(1)}%) supera el máximo de 15%`,
    );
  }

  if (next.weekStart > next.weekEnd) {
    throw new Error(`Rango de semana inválido: ${next.weekStart} > ${next.weekEnd}`);
  }
  if (next.weekStart > today || today > next.weekEnd) {
    throw new Error(
      `La semana (${next.weekStart} a ${next.weekEnd}) no incluye la fecha de hoy (${today})`,
    );
  }
}

export function santoDomingoDate(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santo_Domingo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("No se pudo obtener la fecha en zona America/Santo_Domingo");
  }

  return `${year}-${month}-${day}`;
}

export function formatWeekLabel(weekStart: string, weekEnd: string): string {
  const start = parseIsoDate(weekStart, "weekStart");
  const end = parseIsoDate(weekEnd, "weekEnd");

  if (weekStart > weekEnd) {
    throw new Error(`Rango de semana inválido: ${weekStart} > ${weekEnd}`);
  }

  if (start.year !== end.year) {
    return `${start.day} de ${monthName(start.month)} de ${start.year} al ${end.day} de ${monthName(end.month)} de ${end.year}`;
  }
  if (start.month !== end.month) {
    return `${start.day} de ${monthName(start.month)} al ${end.day} de ${monthName(end.month)} de ${end.year}`;
  }
  return `${start.day} al ${end.day} de ${monthName(end.month)} de ${end.year}`;
}

export function parseStoredFuel(value: unknown): FuelData {
  if (!isRecord(value)) {
    throw new Error("data/fuel.json debe contener un objeto JSON");
  }

  const regular = value["regular"];
  const glp = value["glp"];
  const weekStart = value["weekStart"];
  const weekEnd = value["weekEnd"];

  if (typeof regular !== "number" || !Number.isFinite(regular) || regular <= 0) {
    throw new Error('data/fuel.json: "regular" debe ser un número finito positivo');
  }
  if (typeof glp !== "number" || !Number.isFinite(glp) || glp <= 0) {
    throw new Error('data/fuel.json: "glp" debe ser un número finito positivo');
  }
  if (typeof weekStart !== "string") {
    throw new Error('data/fuel.json: "weekStart" debe ser una cadena ISO');
  }
  if (typeof weekEnd !== "string") {
    throw new Error('data/fuel.json: "weekEnd" debe ser una cadena ISO');
  }

  parseIsoDate(weekStart, "data/fuel.json: weekStart");
  parseIsoDate(weekEnd, "data/fuel.json: weekEnd");

  if (weekStart > weekEnd) {
    throw new Error(`data/fuel.json: weekStart (${weekStart}) es posterior a weekEnd (${weekEnd})`);
  }

  return {
    regular,
    glp,
    weekStart,
    weekEnd,
  };
}
