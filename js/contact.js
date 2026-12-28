const film = document.querySelector(".contact-film");
for (let row = 0; row < 3; row++) {
  const strip = document.createElement("div");
  strip.className = "contact-strip";
  const photos = portfolioEntries.slice(row * 4, row * 4 + 4);
  for (const photo of [...photos, ...photos]) {
    const image = new Image();
    image.alt = "";
    image.decoding = "async";
    image.src = photo.thumb || `images/portfolio/${photo.id}-small.webp`;
    strip.append(image);
  }
  film.append(strip);
}
