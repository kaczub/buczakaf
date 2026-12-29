function createStaticMark() {
  const mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  mark.setAttribute("viewBox", "0 0 350 126");
  mark.setAttribute("fill", "currentColor");
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = LOGO_MARKS[0];
  return mark;
}

(() => {
  const mode = new URLSearchParams(location.search).get("intro");
  if (mode === "0" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const preview = mode === "1";
  const overlay = document.createElement("div");
  overlay.className = "intro";
  overlay.setAttribute("aria-hidden", "true");
  function show() {
    const name = document.createElement("span");
    name.className = "intro-name";
    name.append(createStaticMark());
    overlay.append(name);
    document.body.prepend(overlay);
  }
  const delay = setTimeout(show, preview ? 0 : 180);
  const limit = setTimeout(finish, preview ? 1150 : 4000);
  function finish() {
    clearTimeout(delay);
    clearTimeout(limit);
    if (!overlay.isConnected) return;
    overlay.classList.add("intro-done");
    setTimeout(() => overlay.remove(), 300);
  }
  if (!preview) {
    if (["home", "archive"].includes(document.body.dataset.page)) {
      document.addEventListener("DOMContentLoaded", finish, { once: true });
    } else {
      window.addEventListener("load", finish, { once: true });
    }
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  const footer = document.querySelector(".portfolio-footer");
  if (!footer) return;
  footer.querySelector("small").insertAdjacentHTML("beforeend", LOGO_SVG);
  const sheet = footer.closest("main");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  footer.querySelector("button").onclick = () => {
    sheet.focus({ preventScroll: true });
    sheet.scrollTo({ top: 0, behavior: reduced.matches ? "instant" : "smooth" });
  };
});
