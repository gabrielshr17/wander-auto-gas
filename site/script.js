const STORAGE_KEY = "wander-theme";
const WHATSAPP_NUMBER = "18095550100";

const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");

function applyTheme(theme) {
  if (theme === "dark") {
    root.dataset.theme = "dark";
    themeToggle.textContent = "Claro";
    themeToggle.setAttribute("aria-label", "Cambiar a modo claro");
    themeToggle.setAttribute("aria-pressed", "true");
  } else {
    delete root.dataset.theme;
    themeToggle.textContent = "Oscuro";
    themeToggle.setAttribute("aria-label", "Cambiar a modo oscuro");
    themeToggle.setAttribute("aria-pressed", "false");
  }
}

const storedTheme = window.localStorage.getItem(STORAGE_KEY);
applyTheme(storedTheme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  window.localStorage.setItem(STORAGE_KEY, next);
  applyTheme(next);
});

const money = new Intl.NumberFormat("es-DO", { maximumFractionDigits: 0 });

function formatMoney(value) {
  return "RD$ " + money.format(Math.round(value));
}

const estimatorForm = document.getElementById("estimator-form");
const outGasoline = document.getElementById("out-gasoline");
const outGlp = document.getElementById("out-glp");
const outMonthly = document.getElementById("out-monthly");
const outYearly = document.getElementById("out-yearly");
const outPayback = document.getElementById("out-payback");
const estimatorHint = document.getElementById("estimator-hint");
const estimatorNoPrice = document.getElementById("estimator-noprice");

function updateEstimator() {
  const km = parseFloat(document.getElementById("monthly-km").value);
  const consumption = parseFloat(document.getElementById("consumption").value);
  const gasolinePrice = parseFloat(document.getElementById("gasoline-price").value);
  const glpPrice = parseFloat(document.getElementById("glp-price").value);
  const conversionCost = parseFloat(document.getElementById("conversion-cost").value) || 0;

  if (!(km > 0 && consumption > 0 && gasolinePrice > 0 && glpPrice > 0)) {
    outGasoline.textContent = "—";
    outGlp.textContent = "—";
    outMonthly.textContent = "—";
    outYearly.textContent = "—";
    outPayback.textContent = "—";
    estimatorHint.hidden = false;
    estimatorNoPrice.hidden = true;
    return;
  }

  const litres = (km * consumption) / 100;
  const gasolineCost = litres * gasolinePrice;
  const glpCost = litres * glpPrice;
  const monthlySavings = gasolineCost - glpCost;

  outGasoline.textContent = formatMoney(gasolineCost);
  outGlp.textContent = formatMoney(glpCost);
  outMonthly.textContent = formatMoney(monthlySavings);
  outYearly.textContent = formatMoney(monthlySavings * 12);

  if (monthlySavings <= 0) {
    outPayback.textContent = "—";
    estimatorHint.hidden = true;
    estimatorNoPrice.hidden = false;
    return;
  }

  estimatorHint.hidden = true;
  estimatorNoPrice.hidden = true;
  outPayback.textContent =
    conversionCost > 0 ? (conversionCost / monthlySavings).toFixed(1) + " meses" : "Ya recuperado";
}

estimatorForm.addEventListener("input", updateEstimator);
updateEstimator();

const quoteForm = document.getElementById("quote-form");
const quoteSuccess = document.getElementById("quote-success");
const whatsappLink = document.getElementById("whatsapp-link");

function setFieldError(inputId, errorId, isInvalid) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  input.setAttribute("aria-invalid", String(isInvalid));
  error.hidden = !isInvalid;
  return !isInvalid;
}

function normalizePhone(raw) {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
}

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("quote-name").value.trim();
  const phoneRaw = document.getElementById("quote-phone").value;
  const phone = normalizePhone(phoneRaw);
  const vehicle = document.getElementById("quote-vehicle").value.trim();
  const service = document.getElementById("quote-service").value;
  const message = document.getElementById("quote-message").value.trim();

  const results = [
    setFieldError("quote-name", "error-name", name.length === 0),
    setFieldError("quote-phone", "error-phone", !(phone.length === 10 && phone.startsWith("8"))),
    setFieldError("quote-vehicle", "error-vehicle", vehicle.length === 0),
    setFieldError("quote-service", "error-service", service.length === 0),
  ];

  if (results.includes(false)) {
    quoteSuccess.hidden = true;
    const firstInvalid = quoteForm.querySelector('[aria-invalid="true"]');
    if (firstInvalid) {
      firstInvalid.focus();
    }
    return;
  }

  const lines = [
    "Hola Wander Auto Gas, quiero una cotización.",
    "Nombre: " + name,
    "Teléfono: " + phone,
    "Vehículo: " + vehicle,
    "Servicio: " + service,
  ];
  if (message.length > 0) {
    lines.push("Mensaje: " + message);
  }

  whatsappLink.href =
    "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  quoteSuccess.hidden = false;
});
