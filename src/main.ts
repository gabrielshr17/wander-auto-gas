import { calculateSavings } from "./estimator.ts";
import { formatDop, formatMonths } from "./format.ts";
import {
  buildQuoteMessage,
  buildWhatsAppUrl,
  validateQuote,
} from "./quote.ts";
import type { QuoteField } from "./quote.ts";

const THEME_STORAGE_KEY = "wander-theme";

type Theme = "light" | "dark";

function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    return;
  }
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function requireElement<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function initTheme(): void {
  const root = document.documentElement;
  const toggle = document.querySelector<HTMLButtonElement>(".theme-toggle");
  if (!toggle) {
    return;
  }

  const applyTheme = (theme: Theme): void => {
    root.dataset.theme = theme;
    const isDark = theme === "dark";
    toggle.setAttribute(
      "aria-label",
      isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro",
    );
    toggle.setAttribute("aria-pressed", String(isDark));
  };

  let explicitTheme = readStoredTheme();
  applyTheme(explicitTheme ?? getSystemTheme());

  toggle.addEventListener("click", () => {
    const current: Theme = root.dataset.theme === "dark" ? "dark" : "light";
    const next: Theme = current === "dark" ? "light" : "dark";
    explicitTheme = next;
    writeStoredTheme(next);
    applyTheme(next);
  });

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", (event) => {
    if (explicitTheme === null) {
      applyTheme(event.matches ? "dark" : "light");
    }
  });
}

function initMobileMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>(".nav-mobile");
  if (!menu) {
    return;
  }

  const summary = menu.querySelector<HTMLElement>("summary");
  const links = menu.querySelectorAll<HTMLAnchorElement>("a");

  for (const link of links) {
    link.addEventListener("click", () => {
      menu.open = false;
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      const focusInside = menu.contains(document.activeElement);
      menu.open = false;
      if (focusInside && summary) {
        summary.focus();
      }
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (menu.open && target instanceof Node && !menu.contains(target)) {
      menu.open = false;
    }
  });
}

function parseInputNumber(raw: string, allowEmptyAsZero: boolean): number {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return allowEmptyAsZero ? 0 : Number.NaN;
  }
  return Number(trimmed);
}

function initEstimator(): void {
  const form = requireElement<HTMLFormElement>("estimator-form");
  const kmInput = requireElement<HTMLInputElement>("monthly-km");
  const efficiencyInput = requireElement<HTMLInputElement>("km-per-gallon");
  const gasolineInput = requireElement<HTMLInputElement>("gasoline-price");
  const glpInput = requireElement<HTMLInputElement>("glp-price");
  const extraInput = requireElement<HTMLInputElement>("extra-glp");
  const costInput = requireElement<HTMLInputElement>("conversion-cost");

  const outGasoline = requireElement("out-gasoline");
  const outGlp = requireElement("out-glp");
  const outMonthly = requireElement("out-monthly");
  const outYearly = requireElement("out-yearly");
  const outPayback = requireElement("out-payback");
  const monthlyLabel = requireElement("out-monthly-label");
  const yearlyLabel = requireElement("out-yearly-label");
  const outputBox = requireElement("estimator-output");
  const hint = requireElement("estimator-hint");
  const noSavings = requireElement("estimator-noprice");

  if (
    !form ||
    !kmInput ||
    !efficiencyInput ||
    !gasolineInput ||
    !glpInput ||
    !extraInput ||
    !costInput ||
    !outGasoline ||
    !outGlp ||
    !outMonthly ||
    !outYearly ||
    !outPayback ||
    !monthlyLabel ||
    !yearlyLabel ||
    !outputBox ||
    !hint ||
    !noSavings
  ) {
    return;
  }

  const update = (): void => {
    const result = calculateSavings({
      kmPerMonth: parseInputNumber(kmInput.value, false),
      kmPerGallon: parseInputNumber(efficiencyInput.value, false),
      gasolinePrice: parseInputNumber(gasolineInput.value, false),
      glpPrice: parseInputNumber(glpInput.value, false),
      extraGlpPercent: parseInputNumber(extraInput.value, true),
      conversionCost: parseInputNumber(costInput.value, true),
    });

    if (result.status === "invalid") {
      outGasoline.textContent = "—";
      outGlp.textContent = "—";
      outMonthly.textContent = "—";
      outYearly.textContent = "—";
      outPayback.textContent = "—";
      monthlyLabel.textContent = "Ahorras por mes";
      yearlyLabel.textContent = "Ahorras por año";
      outputBox.classList.remove("is-no-savings");
      hint.hidden = false;
      noSavings.hidden = true;
      return;
    }

    outGasoline.textContent = formatDop(result.gasolineCost);
    outGlp.textContent = formatDop(result.glpCost);
    outMonthly.textContent = formatDop(result.monthlySavings);
    outYearly.textContent = formatDop(result.yearlySavings);
    hint.hidden = true;

    if (result.status === "no-savings") {
      monthlyLabel.textContent = "Diferencia por mes";
      yearlyLabel.textContent = "Diferencia por año";
      outPayback.textContent = "—";
      outputBox.classList.add("is-no-savings");
      noSavings.hidden = false;
      return;
    }

    monthlyLabel.textContent = "Ahorras por mes";
    yearlyLabel.textContent = "Ahorras por año";
    outputBox.classList.remove("is-no-savings");
    noSavings.hidden = true;
    outPayback.textContent =
      result.paybackMonths === null
        ? "Ya recuperado"
        : formatMonths(result.paybackMonths);
  };

  form.addEventListener("input", update);
  update();
}

function initQuoteForm(): void {
  const form = requireElement<HTMLFormElement>("quote-form");
  const nameInput = requireElement<HTMLInputElement>("quote-name");
  const phoneInput = requireElement<HTMLInputElement>("quote-phone");
  const vehicleInput = requireElement<HTMLInputElement>("quote-vehicle");
  const serviceInput = requireElement<HTMLSelectElement>("quote-service");
  const messageInput = requireElement<HTMLTextAreaElement>("quote-message");
  const successBox = requireElement("quote-success");
  const whatsappLink = requireElement<HTMLAnchorElement>("whatsapp-link");

  const errorName = requireElement("error-name");
  const errorPhone = requireElement("error-phone");
  const errorVehicle = requireElement("error-vehicle");
  const errorService = requireElement("error-service");

  if (
    !form ||
    !nameInput ||
    !phoneInput ||
    !vehicleInput ||
    !serviceInput ||
    !messageInput ||
    !successBox ||
    !whatsappLink ||
    !errorName ||
    !errorPhone ||
    !errorVehicle ||
    !errorService
  ) {
    return;
  }

  const errorMap: Record<QuoteField, { input: HTMLElement; error: HTMLElement }> = {
    name: { input: nameInput, error: errorName },
    phone: { input: phoneInput, error: errorPhone },
    vehicle: { input: vehicleInput, error: errorVehicle },
    service: { input: serviceInput, error: errorService },
  };

  const fields: readonly QuoteField[] = ["name", "phone", "vehicle", "service"];
  const whatsappNumber = form.dataset.whatsapp ?? "";
  const businessName = form.dataset.businessName ?? "";

  const hideSuccess = (): void => {
    successBox.hidden = true;
  };
  form.addEventListener("input", hideSuccess);
  form.addEventListener("change", hideSuccess);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const validation = validateQuote({
      name: nameInput.value,
      phone: phoneInput.value,
      vehicle: vehicleInput.value,
      service: serviceInput.value,
      message: messageInput.value,
    });

    const invalidSet = new Set<QuoteField>(
      validation.valid ? [] : validation.errors,
    );

    for (const field of fields) {
      const isInvalid = invalidSet.has(field);
      errorMap[field].input.setAttribute("aria-invalid", String(isInvalid));
      errorMap[field].error.hidden = !isInvalid;
    }

    if (!validation.valid) {
      successBox.hidden = true;
      const firstField = validation.errors[0];
      if (firstField) {
        errorMap[firstField].input.focus();
      }
      return;
    }

    const message = buildQuoteMessage(validation.quote, businessName);
    whatsappLink.href = buildWhatsAppUrl(whatsappNumber, message);
    successBox.hidden = false;
  });
}

initTheme();
initMobileMenu();
initEstimator();
initQuoteForm();
