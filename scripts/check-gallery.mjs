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
const dimensionsBySrc = new Map();

function checkAsset(url) {
  const path = decodeURIComponent(url).normalize("NFC");
  assert(files.has(path), "Brak pliku lub błędna pisownia ścieżki — " + path);
  used.add(path);
}

for (const photo of [...portfolio, ...archive]) {
  assert.match(photo.src, /^images\/wydarzenia\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?\d{3,}\.webp$/);
  assert.equal(photo.thumb, photo.src.replace(/\.webp$/, "-small.webp"));
  checkAsset(photo.src);
  checkAsset(photo.thumb);
  assert(Number.isInteger(photo.width) && photo.width > 0, "Błędna szerokość — " + photo.src);
  assert(Number.isInteger(photo.height) && photo.height > 0, "Błędna wysokość — " + photo.src);
  const dimensions = photo.width + "x" + photo.height;
  if (dimensionsBySrc.has(photo.src)) {
    assert.equal(dimensions, dimensionsBySrc.get(photo.src), "Niespójne wymiary — " + photo.src);
  }
  dimensionsBySrc.set(photo.src, dimensions);
}

const categories = ["koncerty", "wydarzenia"];
const portfolioSources = new Set();
for (const photo of portfolio) {
  assert(!portfolioSources.has(photo.src), "Duplikat w portfolio — " + photo.src);
  portfolioSources.add(photo.src);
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
  assert.equal(new Set(photos.map(p => p.src)).size, photos.length, "Duplikat — " + album.id);
  assert.equal(photos.length, album.count, "Błędny licznik — " + album.id);
  checkAsset(album.cover);
  assert(photos.some(p => p.thumb === album.cover), "Okładka spoza albumu — " + album.id);
}
for (const photo of archive) assert(ids.has(photo.category), "Brak albumu — " + photo.category);

const unused = [...files].filter(file => !used.has(file)).sort();
if (process.argv.includes("--strict")) assert.equal(unused.length, 0, "WebP poza galeriami — " + unused.length);
console.log(`OK — portfolio ${portfolio.length}, archiwum ${archive.length}, albumy ${albums.length}, zdjęcia ${used.size / 2}, WebP ${used.size}`);
if (process.argv.includes("--unused")) {
  for (const file of unused) console.log(file);
}
