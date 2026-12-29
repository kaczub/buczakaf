function renderAlbums(container, albums) {
  if (!container) {
    return;
  }

  const list = document.createElement("ul");
  const entries = Array.isArray(albums) ? albums : [];

  entries.forEach(album => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "album";
    link.href = `archiwum/#archiwum/${album.id}`;

    const cover = document.createElement("img");
    loadPhoto(cover, album.cover);
    cover.alt = "";

    const title = document.createElement("h3");
    title.textContent = album.title;

    const date = document.createElement("span");
    date.textContent = album.date;

    const count = document.createElement("p");
    const n = album.count;
    const suffix = document.documentElement.lang === "en"
      ? (n === 1 ? "photo" : "photos")
      : (n === 1 ? "zdjęcie" : ([2,3,4].includes(n%10) && ![12,13,14].includes(n%100) ? "zdjęcia" : "zdjęć"));
    count.textContent = n + " " + suffix;

    link.appendChild(cover);
    link.appendChild(title);
    link.appendChild(date);
    link.appendChild(count);

    item.appendChild(link);
    list.appendChild(item);
  });

  container.textContent = "";
  container.appendChild(list);
}
