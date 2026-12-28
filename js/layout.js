function layoutRows(container, items) {
  const GAP = 3,
    reduce = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const all = [...container.children];

  const vis = all.flatMap((el, i) => {
    const it = items[i];
    return !el.hidden && it && it.width > 0 && it.height > 0 ? [{ el, r: it.width / it.height }] : [];
  });
  const cw = container.clientWidth;
  const target = Math.max(175, Math.min(320, cw * (cw < 600 ? 0.42 : 0.25)));
  const prev = container._lr;
  const changed = !!prev && (vis.length !== prev.set.size || vis.some((v) => !prev.set.has(v.el)));
  if (!changed && prev?.width === cw) return;
  all.forEach((el) => el._lrA?.cancel());
  const animate = (!prev || changed) && !reduce;
  const rects = new Map();
  container.style.position = "relative";
  let y = 0,
    i = 0,
    row = 0;
  while (i < vis.length) {
    let sum = 0,
      k = 0;
    while (i + k < vis.length && (sum + vis[i + k].r) * target + GAP * k <= cw + 0.01) {
      sum += vis[i + k].r;
      k++;
    }
    const last = k === vis.length - i;
    let n, h;
    if (last) {
      n = k;
      h = target;
    } else {
      const h0 = k ? (cw - GAP * (k - 1)) / sum : Infinity;
      const h1 = (cw - GAP * k) / (sum + vis[i + k].r);
      if (k && Math.abs(h0 - target) <= Math.abs(h1 - target)) {
        n = k;
        h = h0;
      } else {
        n = k + 1;
        h = h1;
      }
    }
    let x = 0;
    for (let j = 0; j < n; j++, i++) {
      const v = vis[i],
        el = v.el,
        w = v.r * h,
        old = prev?.rects.get(el);
      el.style.position = "absolute";
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.width = w + "px";
      el.style.height = h + "px";
      rects.set(el, { left: x, top: y, width: w, height: h });
      if (animate && prev?.set.has(el) && old) {
        const dx = old.left - x,
          dy = old.top - y,
          sx = old.width / w,
          sy = old.height / h;
        if (Math.abs(dx) + Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01) {
          el.style.transformOrigin = "0 0";
          el._lrA = el.animate?.(
            [{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transform: "none" }],
            { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" },
          );
        }
      } else if (animate) {
        const dx = (row % 2 ? 1 : -1) * cw * 0.21;
        el._lrA = el.animate?.(
          [
            { transform: `translateX(${dx}px)`, opacity: 0 },
            { transform: "translateX(0)", opacity: 1 },
          ],
          {
            duration: 640,
            delay: Math.min(row, 5) * 55 + j * 18,
            easing: "cubic-bezier(.2,.8,.2,1)",
            fill: "backwards",
          },
        );
      }
      x += w + GAP;
    }
    y += h + GAP;
    row++;
  }
  container.style.height = Math.max(0, y - GAP) + "px";
  container._lr = { width: cw, set: new Set(vis.map((v) => v.el)), rects };
}
