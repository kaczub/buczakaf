function mountBoard(el, urls, openPhoto) {
  const events = new AbortController();
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
  let x = 0,
    y = 0,
    z = 1,
    drag = null;
  const tiles = new Map();
  const mod = (a, b) => ((a % b) + b) % b;
  function draw() {
    const w = Math.min(410, Math.max(190, el.clientWidth / 3.6)) * z,
      h = w * 0.86;
    const keep = new Set();
    for (let col = Math.floor(-x / w); col < (el.clientWidth - x) / w; col++) {
      const top = y + mod(col, 2) * h * 0.42;
      for (let row = Math.floor(-top / h); row < (el.clientHeight - top) / h; row++) {
        const key = col + "," + row;
        keep.add(key);
        let img = tiles.get(key);
        if (!img) {
          const idx = mod(col + 6 * row, urls.length);
          img = new Image();
          img.src = urls[idx];
          img.alt = nameOf(idx);
          img.dataset.index = idx;
          img.draggable = false;
          img.style.cssText = "position:absolute;object-fit:contain;user-select:none;cursor:zoom-in";
          tiles.set(key, img);
          el.append(img);
        }
        img.style.width = w * 0.91 + "px";
        img.style.height = h * 0.93 + "px";
        img.style.transform =
          "translate(" + (x + (col + 0.045) * w) + "px," + (top + (row + 0.035) * h) + "px)";
      }
    }
    for (const [key, img] of tiles)
      if (!keep.has(key)) {
        img.remove();
        tiles.delete(key);
      }
  }
  function zoom(f, cx = el.clientWidth / 2, cy = el.clientHeight / 2) {
    const next = Math.max(0.6, Math.min(3, z * f));
    x = cx + ((x - cx) * next) / z;
    y = cy + ((y - cy) * next) / z;
    z = next;
    draw();
  }
  on(el, "wheel", (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY - el.getBoundingClientRect().top);
  });
  on(el, "pointerdown", (e) => {
    if (drag || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: x, top: y, idx: e.target.dataset.index };
    el.setPointerCapture(e.pointerId);
  });
  on(el, "pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    x = drag.left + dx;
    y = drag.top + dy;
    draw();
  });
  on(el, "pointerup", (e) => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.moved && drag.idx !== undefined) openPhoto(+drag.idx);
    drag = null;
  });
  on(el, "lostpointercapture", (e) => {
    if (drag?.id === e.pointerId) drag = null;
  });
  on(document.querySelector("#plus"), "click", () => zoom(1.25));
  on(document.querySelector("#minus"), "click", () => zoom(0.8));
  const observer = new ResizeObserver(draw);
  observer.observe(el);
  draw();
  return () => {
    observer.disconnect();
    events.abort();
    el.replaceChildren();
  };
}
