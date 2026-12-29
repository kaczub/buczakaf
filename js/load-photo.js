function loadPhoto(image, src) {
  image.classList.add("loading");
  const reveal = () => {
    image.onload = image.onerror = null;
    image.classList.remove("loading");
  };
  image.onerror = reveal;
  image.onload = async () => {
    try { await image.decode(); } catch {}
    reveal();
  };
  image.src = src;
}
