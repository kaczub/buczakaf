import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

// Pracownia writes JSON arrays with an optional comma before the closing line.
function readList(file, name) {
  const source = readFileSync(join(root, "js", file), "utf8");
  const pattern = new RegExp("^const " + name + " = (\\[[\\s\\S]*?^\\]);", "m");
  const match = pattern.exec(source);
  assert(match, file + " — brak listy " + name);
  return JSON.parse(match[1].replace(/,\s*\]$/, "]"));
}

const portfolio = readList("photos.js", "portfolioEntries");
const archive = readList("archive.js", "archiveEntries");
const albums = readList("archive.js", "archiveAlbums");
const files = new Set(readdirSync(join(root, "images"), { recursive: true })
  .filter(name => name.endsWith(".webp"))
  .map(name => "images/" + name.replaceAll("\\", "/").normalize("NFC")));
const used = new Set();

function checkAsset(url) {
  const path = decodeURIComponent(url).normalize("NFC");
  assert(files.has(path), "Brak pliku lub błędna pisownia ścieżki — " + path);
  used.add(path);
}

for (const photo of [...portfolio, ...archive]) {
  checkAsset(photo.src);
  checkAsset(photo.thumb);
}

const categories = ["koncerty", "wydarzenia"];
for (const photo of portfolio) {
  assert(categories.some(key => Object.hasOwn(photo.orders, key)), photo.src);
}
for (const key of categories) {
  const orders = portfolio.filter(p => Object.hasOwn(p.orders, key))
    .map(p => p.orders[key]).sort((a, b) => a - b);
  assert(orders.length, "Pusta kategoria — " + key);
  orders.forEach((value, i) => assert.equal(value, i, key + " — błędna kolejność przy " + i));
}

const ids = new Set();
for (const album of albums) {
  assert(album.id && !ids.has(album.id), "Błędne ID albumu — " + album.id);
  ids.add(album.id);
  const photos = archive.filter(p => p.category === album.id);
  assert.equal(photos.length, album.count, "Błędny licznik — " + album.id);
  checkAsset(album.cover);
  assert(photos.some(p => p.thumb === album.cover), "Okładka spoza albumu — " + album.id);
}
for (const photo of archive) assert(ids.has(photo.category), "Brak albumu — " + photo.category);

console.log(`OK — portfolio ${portfolio.length}, archiwum ${archive.length}, albumy ${albums.length}, WebP ${used.size}`);
if (process.argv.includes("--unused")) {
  for (const file of [...files].sort()) if (!used.has(file)) console.log(file);
}
