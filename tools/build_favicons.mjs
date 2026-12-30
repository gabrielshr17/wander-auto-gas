import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";

const source = fs.readFileSync(path.resolve("../assets/logo/logo-icon-square.svg"), "utf8");
const outDir = path.resolve("../assets/logo/favicon");
fs.mkdirSync(outDir, { recursive: true });

const jobs = [
  ["favicon-16x16.png", 16, undefined],
  ["favicon-32x32.png", 32, undefined],
  ["favicon-48x48.png", 48, undefined],
  ["apple-touch-icon.png", 180, "#FFFFFF"],
  ["android-chrome-192x192.png", 192, undefined],
  ["android-chrome-512x512.png", 512, undefined],
];

for (const [name, size, background] of jobs) {
  const options = { fitTo: { mode: "width", value: size } };
  if (background) options.background = background;
  const png = new Resvg(source, options).render().asPng();
  fs.writeFileSync(path.join(outDir, name), png);
  console.log("rendered", name, `${size}x${size}`);
}
