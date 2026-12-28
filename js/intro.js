// Display the signatures only while the browser is waiting for the page.
(() => {
  const mode = new URLSearchParams(location.search).get("intro");
  if (mode === "0" || typeof LOGO_MARKS === "undefined" || !LOGO_MARKS.length) return;

  const overlay = document.createElement("div");
  overlay.className = "intro";
  overlay.setAttribute("aria-hidden", "true");

  function show() {
    if (!document.body || (!preview && document.readyState === "complete")) return;
    const symbols = LOGO_MARKS.map((mark, i) =>
      `<symbol id="signature-${i}" viewBox="0 0 350 126">${mark}</symbol>`
    ).join("");
    const rows = [22, 18, 24, 20, 26, 19].map((duration, row) => {
      const marks = LOGO_MARKS.map((_, i) => {
        const id = (i * 3 + row * 5) % LOGO_MARKS.length;
        return `<svg class="intro-mark" viewBox="0 0 350 126"><use href="#signature-${id}"/></svg>`;
      }).join("");
      const track = `<div class="intro-track">${marks}</div>`;
      const invert = row === 1 || row === 4 ? " invert" : "";
      const direction = row % 2 ? "reverse" : "normal";
      return `<div class="intro-row${invert}" data-dir="${direction}" style="--dur:${duration}s">${track}${track}</div>`;
    }).join("");

    overlay.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>${symbols}</defs></svg>
      <div class="intro-rows">${rows}</div>`;
    document.body.prepend(overlay);
  }

  function finish() {
    clearTimeout(delay);
    clearTimeout(limit);
    window.removeEventListener("load", finish);
    if (!overlay.isConnected) return;
    overlay.classList.add("intro-done");
    setTimeout(() => overlay.remove(), 300);
  }

  const preview = mode === "1";
  const delay = setTimeout(show, preview ? 0 : 180);
  const limit = setTimeout(finish, preview ? 1600 : 4000);
  if (!preview) window.addEventListener("load", finish, { once: true });
})();
