import { describe, expect, it } from "vitest";
import {
  buildQuoteMessage,
  buildWhatsAppUrl,
  normalizeDominicanPhone,
  validateQuote,
} from "./quote.ts";

describe("normalizeDominicanPhone", () => {
  it("accepts plain 10-digit 809 numbers", () => {
    expect(normalizeDominicanPhone("8095550100")).toBe("8095550100");
  });

  it("accepts formatted +1 numbers with 829 and 849 area codes", () => {
    expect(normalizeDominicanPhone("+1 (829) 555-0100")).toBe("8295550100");
    expect(normalizeDominicanPhone("1-849-555-0199")).toBe("8495550199");
  });

  it("rejects numbers that are too short or too long", () => {
    expect(normalizeDominicanPhone("80955501")).toBeNull();
    expect(normalizeDominicanPhone("180955501001")).toBeNull();
    expect(normalizeDominicanPhone("")).toBeNull();
  });

  it("rejects non-Dominican prefixes like 888", () => {
    expect(normalizeDominicanPhone("8885550100")).toBeNull();
    expect(normalizeDominicanPhone("+1 (888) 555-0100")).toBeNull();
  });
});

describe("validateQuote", () => {
  it("reports missing required fields and invalid phone", () => {
    const result = validateQuote({
      name: "   ",
      phone: "8885550100",
      vehicle: "",
      service: " ",
      message: "hola",
    });

    expect(result.valid).toBe(false);
    if (result.valid) {
      return;
    }

    expect(result.errors).toEqual(["name", "phone", "vehicle", "service"]);
  });

  it("trims values and normalizes the phone when valid", () => {
    const result = validateQuote({
      name: "  Carlos Pérez  ",
      phone: " +1 (829) 555-0100 ",
      vehicle: "  Toyota Hilux 2020 ",
      service: " Conversión a GLP ",
      message: "  Recorro 2,500 km al mes  ",
    });

    expect(result.valid).toBe(true);
    if (!result.valid) {
      return;
    }

    expect(result.quote).toEqual({
      name: "Carlos Pérez",
      phone: "8295550100",
      vehicle: "Toyota Hilux 2020",
      service: "Conversión a GLP",
      message: "Recorro 2,500 km al mes",
    });
  });
});

describe("buildQuoteMessage and buildWhatsAppUrl", () => {
  it("includes the optional message when provided", () => {
    const message = buildQuoteMessage(
      {
        name: "Ana Díaz",
        phone: "8095550100",
        vehicle: "Honda Civic 2019",
        service: "Diagnóstico",
        message: "Enciende luz de motor",
      },
      "Wander Auto Gas",
    );

    expect(message).toBe(
      [
        "Hola Wander Auto Gas, quiero una cotización.",
        "Nombre: Ana Díaz",
        "Teléfono: 8095550100",
        "Vehículo: Honda Civic 2019",
        "Servicio: Diagnóstico",
        "Mensaje: Enciende luz de motor",
      ].join("\n"),
    );

    const url = buildWhatsAppUrl("18095550100", message);
    expect(url).toBe(
      `https://wa.me/18095550100?text=${encodeURIComponent(message)}`,
    );
  });

  it("omits the message line when empty", () => {
    const message = buildQuoteMessage(
      {
        name: "Luis Mejía",
        phone: "8495550100",
        vehicle: "Hyundai Sonata 2018",
        service: "Mantenimiento",
        message: "",
      },
      "Wander Auto Gas",
    );

    expect(message).not.toContain("Mensaje:");
  });
});
