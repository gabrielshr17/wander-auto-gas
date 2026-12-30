import { describe, expect, it } from "vitest";
import {
  formatWeekLabel,
  parseFuelPage,
  parseStoredFuel,
  santoDomingoDate,
  validateFuel,
  type FuelData,
} from "./fuel.ts";

function buildFixture(weekText: string, regular = "RD$ 317.50", glp = "RD$ 135.20"): string {
  return `
    <html>
      <body>
        <table>
          <thead><tr><th>Combustible</th><th>Precio</th><th>Anterior</th><th>Cambio</th></tr></thead>
          <tbody>
            <tr>
              <td><a href="/precio-gasolina-hoy">Gasolina Regular</a></td>
              <td class="price">${regular}</td>
              <td>${regular}</td>
              <td class="flat">-</td>
            </tr>
            <tr>
              <td><a href="/precio-glp-hoy">GLP</a></td>
              <td class="price">${glp}</td>
              <td>${glp}</td>
              <td class="flat">-</td>
            </tr>
          </tbody>
        </table>
        <p class="muted">Precios por galón, semana del ${weekText}. Variación semanal.</p>
        <table>
          <tbody>
            <tr><td>Gasolina Regular</td><td class="price">RD$ 999.99</td></tr>
            <tr><td>GLP</td><td class="price">RD$ 888.88</td></tr>
          </tbody>
        </table>
      </body>
    </html>
  `;
}

const baseFuel: FuelData = {
  regular: 317.5,
  glp: 135.2,
  weekStart: "2026-12-26",
  weekEnd: "2027-01-01",
};

describe("parseFuelPage", () => {
  it("parses a year-crossing week and ignores the historical table below", () => {
    const html = buildFixture("26 de diciembre de 2026 al 1 de enero de 2027");
    expect(parseFuelPage(html)).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    });
  });

  it("parses a month-crossing week", () => {
    const html = buildFixture("28 de noviembre al 4 de diciembre de 2026");
    expect(parseFuelPage(html)).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-11-28",
      weekEnd: "2026-12-04",
    });
  });

  it("parses a same-month week", () => {
    const html = buildFixture("19 al 25 de diciembre de 2026");
    expect(parseFuelPage(html)).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    });
  });

  it("handles newlines, extra spaces, and thousands commas", () => {
    const html = buildFixture(
      "26 de diciembre\n   de 2026   al\n 1 de enero de 2027",
      "RD$ 1,234.50",
      "RD$ 1,050.25",
    );
    expect(parseFuelPage(html)).toEqual({
      regular: 1234.5,
      glp: 1050.25,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    });
  });

  it("requires exact fuel row names", () => {
    const html = `
      <table>
        <tbody>
          <tr><td><a href="/a">Gasolina Regular Especial</a></td><td class="price">RD$ 317.50</td></tr>
          <tr><td><a href="/b">GLP</a></td><td class="price">RD$ 135.20</td></tr>
        </tbody>
      </table>
      <p>semana del 19 al 25 de diciembre de 2026</p>
    `;
    expect(() => parseFuelPage(html)).toThrow(/Gasolina Regular/);
  });

  it("throws when table, GLP row, price cell, or week text is missing", () => {
    expect(() => parseFuelPage("<p>sin tabla</p>")).toThrow(/tabla/i);

    const noGlp = `
      <table><tbody>
        <tr><td>Gasolina Regular</td><td class="price">RD$ 317.50</td></tr>
      </tbody></table>
      <p>semana del 19 al 25 de diciembre de 2026</p>
    `;
    expect(() => parseFuelPage(noGlp)).toThrow(/GLP/);

    const noPriceClass = `
      <table><tbody>
        <tr><td>Gasolina Regular</td><td>RD$ 317.50</td></tr>
        <tr><td>GLP</td><td class="price">RD$ 135.20</td></tr>
      </tbody></table>
      <p>semana del 19 al 25 de diciembre de 2026</p>
    `;
    expect(() => parseFuelPage(noPriceClass)).toThrow(/price/);

    const noWeek = `
      <table><tbody>
        <tr><td>Gasolina Regular</td><td class="price">RD$ 317.50</td></tr>
        <tr><td>GLP</td><td class="price">RD$ 135.20</td></tr>
      </tbody></table>
    `;
    expect(() => parseFuelPage(noWeek)).toThrow(/semana/i);
  });

  it("throws on invalid calendar dates in the week range", () => {
    const html = buildFixture("28 al 31 de febrero de 2026");
    expect(() => parseFuelPage(html)).toThrow(/inválida/i);
  });
});

describe("validateFuel", () => {
  it("accepts valid prices within bounds, change limit, and active week", () => {
    expect(() => validateFuel(baseFuel, baseFuel, "2026-12-30")).not.toThrow();
    expect(() => validateFuel(baseFuel, baseFuel, "2026-12-26")).not.toThrow();
    expect(() => validateFuel(baseFuel, baseFuel, "2027-01-01")).not.toThrow();
  });

  it("accepts boundary price values and exact 15% changes", () => {
    const prevLow: FuelData = {
      regular: 150,
      glp: 80,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    };
    const nextLow: FuelData = {
      regular: 172.5,
      glp: 92,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    };
    expect(() => validateFuel(nextLow, prevLow, "2026-12-30")).not.toThrow();

    const prevHigh: FuelData = {
      regular: 600,
      glp: 300,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    };
    const nextHigh: FuelData = {
      regular: 600,
      glp: 300,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    };
    expect(() => validateFuel(nextHigh, prevHigh, "2026-12-30")).not.toThrow();
  });

  it("rejects out-of-range prices", () => {
    expect(() =>
      validateFuel({ ...baseFuel, regular: 149.99 }, { ...baseFuel, regular: 150 }, "2026-12-30"),
    ).toThrow(/Gasolina Regular/);
    expect(() =>
      validateFuel({ ...baseFuel, regular: 600.01 }, { ...baseFuel, regular: 600 }, "2026-12-30"),
    ).toThrow(/Gasolina Regular/);
    expect(() =>
      validateFuel({ ...baseFuel, glp: 79.99 }, { ...baseFuel, glp: 80 }, "2026-12-30"),
    ).toThrow(/GLP/);
    expect(() =>
      validateFuel({ ...baseFuel, glp: 300.01 }, { ...baseFuel, glp: 300 }, "2026-12-30"),
    ).toThrow(/GLP/);
  });

  it("rejects changes greater than 15%", () => {
    expect(() =>
      validateFuel({ ...baseFuel, regular: 317.5 * 1.16 }, baseFuel, "2026-12-30"),
    ).toThrow(/15%/);
    expect(() =>
      validateFuel({ ...baseFuel, regular: 317.5 * 0.84 }, baseFuel, "2026-12-30"),
    ).toThrow(/15%/);
    expect(() =>
      validateFuel({ ...baseFuel, glp: 135.2 * 1.16 }, baseFuel, "2026-12-30"),
    ).toThrow(/15%/);
    expect(() =>
      validateFuel({ ...baseFuel, glp: 135.2 * 0.84 }, baseFuel, "2026-12-30"),
    ).toThrow(/15%/);
  });

  it("rejects weeks that do not include today", () => {
    expect(() => validateFuel(baseFuel, baseFuel, "2026-12-25")).toThrow(/semana/i);
    expect(() => validateFuel(baseFuel, baseFuel, "2027-01-02")).toThrow(/semana/i);
  });
});

describe("santoDomingoDate", () => {
  it("formats dates in America/Santo_Domingo (UTC-4)", () => {
    expect(santoDomingoDate(new Date("2026-12-26T03:59:59Z"))).toBe("2026-12-25");
    expect(santoDomingoDate(new Date("2026-12-26T04:00:00Z"))).toBe("2026-12-26");
  });
});

describe("formatWeekLabel", () => {
  it("formats same-month, cross-month, and cross-year weeks", () => {
    expect(formatWeekLabel("2026-12-19", "2026-12-25")).toBe(
      "19 al 25 de diciembre de 2026",
    );
    expect(formatWeekLabel("2026-11-28", "2026-12-04")).toBe(
      "28 de noviembre al 4 de diciembre de 2026",
    );
    expect(formatWeekLabel("2026-12-26", "2027-01-01")).toBe(
      "26 de diciembre de 2026 al 1 de enero de 2027",
    );
  });

  it("rejects invalid dates or inverted ranges", () => {
    expect(() => formatWeekLabel("2026-12-26", "2026-12-20")).toThrow(/inválido/i);
    expect(() => formatWeekLabel("2026-02-30", "2026-03-01")).toThrow(/válida/i);
  });
});

describe("parseStoredFuel", () => {
  it("accepts a valid stored object", () => {
    expect(parseStoredFuel(baseFuel)).toEqual(baseFuel);
  });

  it("rejects malformed values", () => {
    expect(() => parseStoredFuel(null)).toThrow();
    expect(() => parseStoredFuel([])).toThrow();
    expect(() => parseStoredFuel({ ...baseFuel, regular: "317.50" })).toThrow();
    expect(() => parseStoredFuel({ ...baseFuel, glp: Number.NaN })).toThrow();
    expect(() => parseStoredFuel({ ...baseFuel, weekStart: "26/12/2026" })).toThrow();
    expect(() =>
      parseStoredFuel({ ...baseFuel, weekStart: "2027-01-02", weekEnd: "2027-01-01" }),
    ).toThrow();
  });
});
