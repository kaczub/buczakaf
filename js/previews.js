(() => {
  const card = document.createElement("div");
  const image = new Image();
  image.alt = "";
  card.className = "preview";
  card.append(image);
  document.body.append(card);
  let current;
  function hide() {
    current = null;
    card.classList.remove("visible");
  }
  function show(link) {
    current = link;
    const rect = link.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const left = Math.max(12, Math.min(center - card.offsetWidth / 2, innerWidth - card.offsetWidth - 12));
    const above = rect.top >= card.offsetHeight + 20;
    card.style.left = left + "px";
    card.style.top = (above ? rect.top - card.offsetHeight - 12 : rect.bottom + 12) + "px";
    card.style.setProperty("--arrow", Math.max(16, Math.min(center - left, card.offsetWidth - 16)) + "px");
    card.classList.toggle("below", !above);
    card.classList.toggle("illustration", link.dataset.preview.endsWith(".svg"));
    if (image.getAttribute("src") !== link.dataset.preview) image.src = link.dataset.preview;
    card.classList.add("visible");
  }
  for (const link of document.querySelectorAll("a[data-preview]")) {
    link.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") show(link); });
    link.addEventListener("pointerleave", () => { if (current === link) hide(); });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) show(link); });
    link.addEventListener("blur", hide);
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  document.addEventListener("scroll", () => {
    if (!current) return;
    if (current.matches(":hover, :focus-visible")) show(current);
    else hide();
  }, true);
  window.addEventListener("resize", hide);
})();
