const DOMINICAN_AREA_CODES = ["809", "829", "849"] as const;

export interface QuoteInput {
  readonly name: string;
  readonly phone: string;
  readonly vehicle: string;
  readonly service: string;
  readonly message: string;
}

export type QuoteField = "name" | "phone" | "vehicle" | "service";

export interface ValidatedQuote {
  readonly name: string;
  readonly phone: string;
  readonly vehicle: string;
  readonly service: string;
  readonly message: string;
}

export type QuoteValidationResult =
  | { readonly valid: true; readonly quote: ValidatedQuote }
  | { readonly valid: false; readonly errors: readonly QuoteField[] };

export function normalizeDominicanPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const local =
    digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;

  if (local.length !== 10) {
    return null;
  }

  const hasValidAreaCode = DOMINICAN_AREA_CODES.some((code) =>
    local.startsWith(code),
  );
  return hasValidAreaCode ? local : null;
}

export function validateQuote(input: QuoteInput): QuoteValidationResult {
  const name = input.name.trim();
  const phone = normalizeDominicanPhone(input.phone);
  const vehicle = input.vehicle.trim();
  const service = input.service.trim();
  const message = input.message.trim();

  const errors: QuoteField[] = [];
  if (name.length === 0) {
    errors.push("name");
  }
  if (phone === null) {
    errors.push("phone");
  }
  if (vehicle.length === 0) {
    errors.push("vehicle");
  }
  if (service.length === 0) {
    errors.push("service");
  }

  if (errors.length > 0 || phone === null) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    quote: { name, phone, vehicle, service, message },
  };
}

export function buildQuoteMessage(
  quote: ValidatedQuote,
  businessName: string,
): string {
  const lines = [
    `Hola ${businessName}, quiero una cotización.`,
    `Nombre: ${quote.name}`,
    `Teléfono: ${quote.phone}`,
    `Vehículo: ${quote.vehicle}`,
    `Servicio: ${quote.service}`,
  ];

  if (quote.message.length > 0) {
    lines.push(`Mensaje: ${quote.message}`);
  }

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string,
): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
