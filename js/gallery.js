const $ = (id) => document.getElementById(id);
const tr = (key, fallback) => getTranslation(key, document.documentElement.lang) || fallback;
const photoLabel = (n) => (document.documentElement.lang === "en" ? "Photo " : "Zdjęcie ") + n;
const mainImg = $("photo"),
  shot = $("open"),
  stage = $("stage"),
  rail = $("rail"),
  titleEl = $("title"),
  countEl = $("count"),
  box = $("box"),
  big = $("big"),
  bigcap = $("bigcap");

const albumIndex = $("albums"),
  artistFilter = $("artist");
const board = $("board"),
  mode = $("mode");
let cleanupBoard,
  lastScroll = 0;
function nameOf(i) {
  return list[i].title;
}
function updateModeLabel() {
  if (!mode) return;
  const en = document.documentElement.lang === "en";
  mode.textContent = board.hidden ? (en ? "canvas" : "plansza") : en ? "grid" : "siatka";
}
const filters = document.querySelector(".filters");
function refreshBoard() {
  cleanupBoard?.();
  cleanupBoard = mountBoard($("plane"), list.map((p) => p.thumb), showPhoto);
}
if (mode) {
  mode.onclick = () => {
    const sheet = $("main");
    if (board.hidden) {
      lastScroll = sheet.scrollTop;
      sheet.hidden = true;
      board.hidden = false;
      if (filters) board.prepend(filters);
      refreshBoard();
    } else {
      cleanupBoard();
      cleanupBoard = null;
      if (filters) sheet.prepend(filters);
      board.hidden = true;
      sheet.hidden = false;
      layoutRows(rows, pictures);
      sheet.scrollTop = lastScroll;
    }
    updateModeLabel();
  };
  document.addEventListener("site:langchange", updateModeLabel);
  updateModeLabel();
}

function selectArchive(items) {
  const [, id, artist] = location.hash.split("/");
  const album = archiveAlbums.find(a => a.id === id);
  albumIndex.hidden = Boolean(album);
  filters.hidden = !album;
  mode.hidden = !album;
  if (!album) return { category: "archive", photos: [] };
  $("albumName").textContent = album.title;
  const selected = items.filter(p => p.category === id);
  artistFilter.length = 1;
  for (const title of new Set(selected.map(p => p.title))) {
    artistFilter.add(new Option(title, encodeURIComponent(title)));
  }
  artistFilter.hidden = artistFilter.length <= 2;
  artistFilter.value = artist || "";
  if (artistFilter.selectedIndex < 0) artistFilter.selectedIndex = 0;
  artistFilter.onchange = () => {
    location.hash = "archiwum/" + id + (artistFilter.value ? "/" + artistFilter.value : "");
  };
  return {
    category: id + "/" + artistFilter.value,
    photos: selected.filter(p => !artistFilter.value || encodeURIComponent(p.title) === artistFilter.value),
  };
}
if (albumIndex) {
  const drawAlbums = () => renderAlbums(albumIndex, archiveAlbums);
  drawAlbums();
  document.addEventListener("site:langchange", drawAlbums);
}
const pad = (n) => String(n).padStart(2, "0"),
  reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false },
  isH = () => innerWidth <= 720;
function normalizePhoto(e) {
  const src = e.src || (e.id != null ? `images/portfolio/${e.id}.webp` : ""),
    thumb = e.thumb || (e.id != null ? `images/portfolio/${e.id}-small.webp` : src);
  return { ...e, title: e.title || "", src, thumb };
}
let resizing = false,
  list = [],
  idx = 0,
  activeCat = null,
  scrollLock = false,
  lockTimer = 0,
  scrollRaf = 0,
  noClick = 0,
  wheelTimer = 0,
  wheelLock = false,
  wheelSum = 0;
function buildStrip(items) {
  const frag = document.createDocumentFragment();
  items.forEach((p, i) => {
    const b = document.createElement("button"),
      im = document.createElement("img");
    b.type = "button";
    b.className = "thumb";
    b.dataset.i = i;
    b.setAttribute(
      "aria-label",
      (document.documentElement.lang === "en" ? "Photo " : "Zdjęcie ") +
        (i + 1) +
        (p.title ? ": " + p.title : ""),
    );
    im.src = p.thumb || p.src;
    im.alt = "";
    im.loading = "lazy";
    im.draggable = false;
    b.append(im);
    frag.append(b);
  });
  rail.replaceChildren(frag);
  rail.scrollTop = rail.scrollLeft = 0;
}
function fitStrip() {
  const h = isH(),
    first = rail.querySelector(".thumb");
  if (!first) {
    rail.style.setProperty("--pad", "0px");
    return;
  }
  const size = h ? rail.clientWidth : rail.clientHeight,
    item = h ? first.offsetWidth : first.offsetHeight;
  const cs = getComputedStyle(rail),
    start = parseFloat(h ? cs.paddingLeft : cs.paddingTop) || 0;
  rail.style.setProperty("--pad", Math.max(0, (size - item) / 2 - start - 3) + "px");
}
function centerStrip(smooth) {
  const el = rail.querySelector(".thumb.on");
  if (!el) return;
  const h = isH(),
    rr = rail.getBoundingClientRect(),
    tr = el.getBoundingClientRect();
  const target = h ? el.offsetLeft + (tr.width - rr.width) / 2 : el.offsetTop + (tr.height - rr.height) / 2;
  const cur = h ? rail.scrollLeft : rail.scrollTop;
  if (Math.abs(target - cur) < 1) return;
  const behavior = smooth && !reduce.matches ? "smooth" : "auto";
  scrollLock = true;
  clearTimeout(lockTimer);
  lockTimer = setTimeout(
    () => {
      scrollLock = false;
    },
    behavior === "smooth" ? 700 : 60,
  );
  if (rail.scrollTo) rail.scrollTo(h ? { left: target, behavior } : { top: target, behavior });
  else if (h) rail.scrollLeft = target;
  else rail.scrollTop = target;
}
function syncFromStrip() {
  if (!viewer.open || resizing || scrollLock || !list.length) return;
  const h = isH(),
    rr = rail.getBoundingClientRect(),
    mid = h ? rr.left + rr.width / 2 : rr.top + rr.height / 2;
  let best = 0,
    bd = Infinity;
  rail.querySelectorAll(".thumb").forEach((el, i) => {
    const r = el.getBoundingClientRect(),
      d = Math.abs((h ? r.left + r.width / 2 : r.top + r.height / 2) - mid);
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  if (best !== idx) setIndex(best);
}
function updateBox() {
  if (!list.length) return;
  const p = list[idx];
  big.src = p.src;
  big.alt = p.title || photoLabel(idx + 1);
  bigcap.textContent = (p.title || tr("untitled", "bez tytułu")) + " — " + pad(idx + 1) + " / " + pad(list.length);
}
function setIndex(i, opt = {}) {
  if (!list.length) return;
  const next = ((i % list.length) + list.length) % list.length,
    changed = next !== idx,
    p = list[next];
  idx = next;
  mainImg.hidden = false;
  if (mainImg.getAttribute("src") !== p.src) mainImg.src = p.src;
  mainImg.alt = p.title || photoLabel(idx + 1);
  titleEl.textContent = p.title || tr("untitled", "bez tytułu");
  countEl.textContent = pad(idx + 1) + " / " + pad(list.length);
  rail.querySelectorAll(".thumb").forEach((b, n) => {
    const on = n === idx;
    b.classList.toggle("on", on);
    on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
  });
  if (changed) {
    mainImg.classList.remove("pic");
    void mainImg.offsetWidth;
    mainImg.classList.add("pic");
  }
  if (opt.center) centerStrip(opt.center === "smooth");
  if (box.open) updateBox();
}
const step = (d) => {
  if (list.length) setIndex(idx + d, { center: "smooth" });
};
const closeBox = () => {
  if (typeof box.close === "function") box.close();
  else box.removeAttribute("open");
};
const rows = $("rows"),
  viewer = $("viewer");
function showPhoto(index) {
  buildStrip(list);
  viewer.showModal();
  fitStrip();
  setIndex(index, { center: true });
}
const pictures = (albumIndex ? archiveEntries : portfolioEntries).map(normalizePhoto);
const photoTiles = new Map();
for (const p of pictures) {
  const tile = document.createElement("button"),
    image = new Image();
  image.loading = rows.childElementCount < 6 ? "eager" : "lazy";
  image.alt = p.title + " · " + (rows.childElementCount + 1);
  if (!albumIndex) image.src = p.thumb;
  tile.append(image);
  tile.onclick = () => showPhoto(list.indexOf(p));
  photoTiles.set(p, tile);
  rows.append(tile);
}
$("back").onclick = () => viewer.close();
new ResizeObserver(() => {
  if (!rows.parentElement.hidden) layoutRows(rows, pictures);
}).observe(rows.parentElement);
function render(animate) {
  if (!albumIndex && /^#archiwum(?:\/|$)/.test(location.hash)) {
    location.replace("archiwum.html" + location.hash);
    return;
  }
  const out = albumIndex ? selectArchive(pictures) : selectPhotos(pictures, location.hash);
  const cat = out.category;
  if (animate && cat === activeCat) return;
  activeCat = cat;
  list = (Array.isArray(out.photos) ? out.photos : []).filter(Boolean);
  if (box.open) box.close();
  if (viewer.open) viewer.close();
  rows.parentElement.scrollTop = 0;
  if (!albumIndex) {
    const visible = new Set(list);
    const ordered = [...list, ...pictures.filter(p => !visible.has(p))];
    pictures.splice(0, pictures.length, ...ordered);
    rows.replaceChildren(...pictures.map(p => photoTiles.get(p)));
    rows._lr = null;
  }
  pictures.forEach((p, i) => {
    const tile = rows.children[i];
    tile.hidden = !list.includes(p);
    if (!tile.hidden && !tile.firstChild.hasAttribute("src")) tile.firstChild.src = p.thumb;
  });
  mode.disabled = !list.length;
  if (!list.length && !board.hidden) {
    cleanupBoard();
    cleanupBoard = null;
    board.hidden = true;
    if (filters) $("main").prepend(filters);
    $("main").hidden = false;
    updateModeLabel();
  }
  if (board.hidden) layoutRows(rows, pictures);
  else {
    lastScroll = 0;
    refreshBoard();
  }
  document.querySelectorAll('.nav a[href^="#"]').forEach((a) => {
    const on = decodeFragment(a.hash) === cat;
    on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  });
  scrollLock = false;
  clearTimeout(lockTimer);
  shot.disabled = !list.length;
  if (!list.length) {
    mainImg.hidden = true;
    mainImg.removeAttribute("src");
    titleEl.textContent = tr("noPhotos", "brak zdjęć");
    countEl.textContent = "00 / 00";
    idx = 0;
    return;
  }
  idx = -1;
  if (animate) {
    stage.classList.remove("swap");
    void stage.offsetWidth;
    stage.classList.add("swap");
  }
}
rail.addEventListener(
  "scroll",
  () => {
    if (scrollLock) return;
    cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(syncFromStrip);
  },
  { passive: true },
);
rail.addEventListener("scrollend", () => {
  if (!scrollLock) return;
  scrollLock = false;
  clearTimeout(lockTimer);
  syncFromStrip();
});
rail.addEventListener("click", (e) => {
  const b = e.target.closest(".thumb");
  if (b) setIndex(+b.dataset.i, { center: "smooth" });
});
stage.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey || box.open || !list.length) return;
    e.preventDefault();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      wheelLock = false;
      wheelSum = 0;
    }, 140);
    if (wheelLock) return;
    wheelSum += e.deltaY * (e.deltaMode ? 30 : 1);
    if (Math.abs(wheelSum) < 30) return;
    wheelLock = true;
    const d = Math.sign(wheelSum);
    wheelSum = 0;
    step(d);
  },
  { passive: false },
);
function addSwipe(el) {
  let x = 0,
    y = 0;
  el.addEventListener(
    "touchstart",
    (e) => {
      const t = e.changedTouches[0];
      x = t.clientX;
      y = t.clientY;
    },
    { passive: true },
  );
  el.addEventListener(
    "touchend",
    (e) => {
      const t = e.changedTouches[0],
        dx = t.clientX - x,
        dy = t.clientY - y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return;
      noClick = performance.now() + 350;
      step(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : -1) : dy < 0 ? 1 : -1);
    },
    { passive: true },
  );
}
addSwipe(stage);
addSwipe(box);
shot.addEventListener("click", () => {
  if (!list.length || performance.now() < noClick) return;
  updateBox();
  if (typeof box.showModal === "function") box.showModal();
  else box.setAttribute("open", "");
});
$("close").addEventListener("click", closeBox);
$("bprev").addEventListener("click", () => step(-1));
$("bnext").addEventListener("click", () => step(1));
$("prev").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
addEventListener("keydown", (e) => {
  if (!viewer.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key,
    back = k === "ArrowLeft" || k === "ArrowUp",
    fwd = k === "ArrowRight" || k === "ArrowDown";
  if (box.open && k === "Escape") {
    e.preventDefault();
    closeBox();
    return;
  }
  if (back) {
    e.preventDefault();
    step(-1);
  } else if (fwd) {
    e.preventDefault();
    step(1);
  }
});
let resizeTimer = 0;
addEventListener("resize", () => {
  resizing = true;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    fitStrip();
    centerStrip(false);
    resizing = false;
  }, 80);
});
addEventListener("hashchange", () => render(true));
render(false);
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("ready")));
