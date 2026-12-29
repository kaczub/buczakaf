// Rebuild the static previews after changing the home page.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const home = readFileSync(new URL("index.html", root), "utf8");
const categories = [
  ["koncerty", "Wybrane zdjęcia z koncertów i festiwali w obiektywie buczakaf.", "Siles na Juwenaliach w Jarosławiu", 2000, 1334],
  ["wydarzenia", "Wybrane fotoreportaże z wydarzeń w obiektywie buczakaf.", "Lednica 2026", 1600, 1067],
];

for (const [slug, description, alt, width, height] of categories) {
  const title = slug[0].toUpperCase() + slug.slice(1) + " | buczakaf";
  const html = home
    .replace("<head>", '<head>\n    <base href="../" />')
    .replace('data-page="home"', `data-page="home" data-category="${slug}"`)
    .replace('href="#main"', `href="${slug}/#main"`)
    .replace("<title>buczakaf</title>", `<title>${title}</title>`)
    .replaceAll(/((?:og|twitter):title" content=")buczakaf"/g, `$1${title}"`)
    .replaceAll("Fotograf koncertowy i reportażowy", description)
    .replaceAll('https://kaczub.github.io/buczakaf/"', `https://kaczub.github.io/buczakaf/${slug}/"`)
    .replaceAll("og-image.jpg?v=4", `og-${slug}.jpg`)
    .replaceAll("Biały odręczny podpis buczakaf na czarnym tle.", alt)
    .replace('content="1200"', `content="${width}"`)
    .replace('content="630"', `content="${height}"`);
  mkdirSync(new URL(slug, root), { recursive: true });
  writeFileSync(new URL(slug + "/index.html", root), html);
}
