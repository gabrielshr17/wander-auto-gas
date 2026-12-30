import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";

const logoDir = path.resolve("../assets/logo");
const outDir = path.resolve("../assets/logo/preview");
fs.mkdirSync(outDir, { recursive: true });

const jobs = [
  ["logo.svg", "#FFFFFF"],
  ["logo-horizontal.svg", "#FFFFFF"],
  ["logo-icon.svg", "#FFFFFF"],
  ["logo-flat.svg", "#FFFFFF"],
  ["logo-mono.svg", "#FFFFFF"],
  ["logo-white.svg", "#071C45"],
];

for (const [name, background] of jobs) {
  const svg = fs.readFileSync(path.join(logoDir, name), "utf8");
  const renderer = new Resvg(svg, { fitTo: { mode: "width", value: 1200 }, background });
  const png = renderer.render().asPng();
  fs.writeFileSync(path.join(outDir, name.replace(".svg", ".png")), png);
  console.log("rendered", name);
}
