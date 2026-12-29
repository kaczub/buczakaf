// Display the intro only while the browser is waiting for the page.
(() => {
  const mode = new URLSearchParams(location.search).get("intro");
  const reducedMotion = typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (mode === "0" || reducedMotion) return;

  const overlay = document.createElement("div");
  overlay.className = "intro";
  overlay.setAttribute("aria-hidden", "true");

  const name = document.createElement("span");
  name.className = "intro-name";
  name.textContent = "buczakaf";
  const line = document.createElement("span");
  line.className = "intro-line";
  name.appendChild(line);
  overlay.appendChild(name);

  function show() {
    if (!document.body || (!preview && document.readyState === "complete")) return;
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
