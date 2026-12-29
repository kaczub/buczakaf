// Selects photos for the category named in the URL fragment.
// Unknown or missing fragments fall back to concerts ("koncerty").
const DEFAULT_CATEGORY = "koncerty";
const CATEGORIES = new Set(["koncerty", "wydarzenia"]);

function normalizeCategory(value) {
  return String(value).normalize("NFC").trim().toLowerCase();
}

function decodeFragment(hash) {
  if (typeof hash !== "string") {
    return "";
  }
  const raw = hash.replace(/^#/, "").trim();
  try {
    return normalizeCategory(decodeURIComponent(raw));
  } catch {
    return normalizeCategory(raw);
  }
}

// Returns a known category from the final pathname segment, if present.
function categoryFromPath(pathname) {
  if (typeof pathname !== "string") return "";
  const path = pathname.replace(/\/(?:index\.html)?$/i, "");
  const category = decodeFragment(path.slice(path.lastIndexOf("/") + 1));
  return CATEGORIES.has(category) ? category : "";
}

function selectPhotos(entries, hash) {
  const photos = Array.isArray(entries) ? entries : [];
  const fragment = decodeFragment(hash);
  const category = CATEGORIES.has(fragment) ? fragment : DEFAULT_CATEGORY;
  const selected = photos
    .filter(photo => Number.isFinite(photo?.orders?.[category]))
    .sort((a, b) => a.orders[category] - b.orders[category]);
  return { category, photos: selected };
}
