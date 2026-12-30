import { describe, expect, it } from "vitest";
import {
  formatWeekLabel,
  parseFuelPage,
  parseStoredFuel,
  santoDomingoDate,
  validateFuel,
  type FuelData,
} from "./fuel.ts";

function buildFixture(
  weekText: string,
  options: {
    readonly regular?: string;
    readonly glp?: string;
    readonly glpLabel?: string;
  } = {},
): string {
  const regular = options.regular ?? "$317.50";
  const glp = options.glp ?? "$135.20";
  const glpLabel = options.glpLabel ?? "Gas Licuado de Petroleó (GLP)";
  return `
    <html>
      <body>
        <header>
          <div>$999.99<br><p>Gasolina Regular</p></div>
          <div>$888.88<br><p>Gas Licuado de Petróleo (GLP)</p></div>
        </header>
        <section class="elementor-section">
          <div class="elementor-widget-container">
            <p>Precios actualizados correspondientes a la semana del ${weekText}</p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <text>$111.11 Gasolina Regular</text>
            <path d="M0 0h24v24H0z" />
          </svg>
          <ul class="elementor-icon-list-items">
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">$362.10<br><p style="font-size:13px">Gasolina Premium</p></div></span>
            </li>
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">$322.10<br><p style="font-size:13px">Gasoil Óptimo</p></div></span>
            </li>
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">${glp}<br><p style="font-size:13px">${glpLabel}</p></div></span>
            </li>
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">${regular}<br><p style="font-size:13px">Gasolina Regular</p></div></span>
            </li>
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">$270.80<br><p style="font-size:13px">Gasoil Regular</p></div></span>
            </li>
            <li class="elementor-icon-list-item">
              <span class="elementor-icon-list-text"><div style="margin-top:25px">$43.97<br><p style="font-size:13px">Gas Natural (GNL-GNC)</p></div></span>
            </li>
          </ul>
        </section>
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
  it("parses a year-crossing week with single trailing year and ignores content before the anchor", () => {
    const html = buildFixture("26 de diciembre al 01 de enero del 2027");
    expect(parseFuelPage(html)).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    });
  });

  it("parses a year-crossing week when both dates include the year", () => {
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

  it("parses a same-month week with del or de before the year", () => {
    expect(parseFuelPage(buildFixture("19 al 25 de diciembre del 2026"))).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    });
    expect(parseFuelPage(buildFixture("19 al 25 de diciembre de 2026"))).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    });
  });

  it("accepts both Petroleó and Petróleo spellings for GLP", () => {
    const html = buildFixture("19 al 25 de diciembre del 2026", {
      glpLabel: "Gas Licuado de Petróleo (GLP)",
    });
    expect(parseFuelPage(html)).toEqual({
      regular: 317.5,
      glp: 135.2,
      weekStart: "2026-12-19",
      weekEnd: "2026-12-25",
    });
  });

  it("handles newlines, extra spaces, and thousands commas", () => {
    const html = buildFixture(
      "26 de diciembre\n   al\n 01 de enero   del\n 2027",
      { regular: "$1,234.50", glp: "$1,050.25" },
    );
    expect(parseFuelPage(html)).toEqual({
      regular: 1234.5,
      glp: 1050.25,
      weekStart: "2026-12-26",
      weekEnd: "2027-01-01",
    });
  });

  it("does not confuse Gasolina Regular with Gasoil Regular or GLP with Gas Natural", () => {
    const onlyOtherFuels = `
      <p>Precios actualizados correspondientes a la semana del 19 al 25 de diciembre del 2026</p>
      <span><div>$270.80<br><p>Gasoil Regular</p></div></span>
      <span><div>$43.97<br><p>Gas Natural (GNL-GNC)</p></div></span>
    `;
    expect(() => parseFuelPage(onlyOtherFuels)).toThrow(/Gasolina Regular/);

    const missingGlp = `
      <p>Precios actualizados correspondientes a la semana del 19 al 25 de diciembre del 2026</p>
      <span><div>$317.50<br><p>Gasolina Regular</p></div></span>
      <span><div>$270.80<br><p>Gasoil Regular</p></div></span>
      <span><div>$43.97<br><p>Gas Natural (GNL-GNC)</p></div></span>
    `;
    expect(() => parseFuelPage(missingGlp)).toThrow(/GLP/);
  });

  it("throws when anchor, prices, or week range are missing", () => {
    expect(() => parseFuelPage("<p>sin ancla</p>")).toThrow(/ancla/i);

    const noWeek = `
      <p>Precios actualizados correspondientes a la semana del proximamente</p>
      <span><div>$317.50<br><p>Gasolina Regular</p></div></span>
      <span><div>$135.20<br><p>Gas Licuado de Petroleó (GLP)</p></div></span>
    `;
    expect(() => parseFuelPage(noWeek)).toThrow(/semana/i);

    const noRegular = `
      <p>Precios actualizados correspondientes a la semana del 19 al 25 de diciembre del 2026</p>
      <span><div>$135.20<br><p>Gas Licuado de Petroleó (GLP)</p></div></span>
    `;
    expect(() => parseFuelPage(noRegular)).toThrow(/Gasolina Regular/);
  });

  it("throws on invalid calendar dates in the week range", () => {
    const html = buildFixture("28 al 31 de febrero del 2026");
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
