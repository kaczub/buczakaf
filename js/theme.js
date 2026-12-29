const systemLight = window.matchMedia?.("(prefers-color-scheme: light)");
let manualTheme;

try {
  const storedTheme = localStorage.getItem("site-theme");
  if (storedTheme === "light" || storedTheme === "dark") {
    manualTheme = storedTheme;
  }
} catch {}

function applyTheme() {
  document.documentElement.dataset.theme =
    manualTheme || (systemLight?.matches ? "light" : "dark");
}

applyTheme();
