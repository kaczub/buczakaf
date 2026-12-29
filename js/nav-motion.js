(() => {
  if (!window.gsap) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 720px)");
  const key = "portfolio-nav-from";

  for (const nav of document.querySelectorAll(".nav")) {
    const dot = document.createElement("span");
    dot.className = "nav-dot";
    dot.setAttribute("aria-hidden", "true");
    nav.append(dot);
    const active = () => nav.querySelector("a[aria-current]");
    const position = link => ({ x: link.offsetLeft, y: link.offsetTop + (link.offsetHeight - 5) / 2 });
    let current;

    function move(animate) {
      const link = active();
      dot.hidden = !link?.offsetWidth;
      if (dot.hidden) return;
      const next = position(link);
      if (current && next.x === current.x && next.y === current.y) return;
      if (current && animate && !reduced.matches) {
        gsap.to(dot, { ...next, duration: 0.4, ease: "power3.out", overwrite: true });
      } else {
        gsap.killTweensOf(dot);
        gsap.set(dot, next);
      }
      current = next;
    }

    function enter() {
      if (!mobile.matches && !nav.matches(".mobile-categories")) {
        try {
          const from = sessionStorage.getItem(key);
          sessionStorage.removeItem(key);
          const source = [...nav.querySelectorAll("a")].find(a => a.dataset.i18n === from);
          if (source) {
            current = position(source);
            gsap.set(dot, { ...current });
          }
        } catch {}
      }
      move(true);
    }

    nav.classList.add("moving-dot");
    enter();
    new MutationObserver(() => move(true)).observe(nav, {
      subtree: true, attributes: true, attributeFilter: ["aria-current"],
    });
    const resize = new ResizeObserver(() => move(false));
    resize.observe(nav);
    nav.querySelectorAll("a").forEach(a => resize.observe(a));
    if (nav.matches(".mobile-categories")) continue;
    addEventListener("pagehide", () => {
      try {
        if (mobile.matches || !active()) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, active().dataset.i18n);
      } catch {}
    });
    addEventListener("pageshow", event => { if (event.persisted) enter(); });
  }
})();
