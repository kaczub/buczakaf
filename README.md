# buczakaf · portfolio fotograficzne

Pierwszy ekran działa jak stykówka. Kilka zdjęć obok siebie pokazuje, jak fotograf patrzy na scenę, ludzi i ruch. O charakterze strony decydują sąsiedztwo kadrów i odręczny podpis. Osoba przyznająca akredytację może od razu obejrzeć koncerty, a organizator festiwalu przejść prosto do reportaży.

## Co komu wysłać

| Odbiorca | Ścieżka w serwisie | Co zobaczy |
| --- | --- | --- |
| Ktoś, kto poznaje autora | [Portfolio](index.html) | Koncerty |
| Organizator koncertu, zespół | [Koncerty](index.html#koncerty) | Tylko zdjęcia koncertowe, również w podglądzie |
| Organizator wydarzenia | [Wydarzenia](index.html#wydarzenia) | Reportaże, taniec, spotkania i festiwale |
| Ktoś szukający konkretnej realizacji | [Archiwum](archiwum.html) | Albumy z okładkami i filtrem artysty. Wybór zapisuje się w adresie, np. [Medeis na Rock’ n’ Ryk](archiwum.html#archiwum/rnr/Medeis) |
| Potencjalny klient | [O mnie](o-mnie.html) i [Kontakt](kontakt.html) | Biogram, realizacje, sprzęt, e-mail i profile społecznościowe |

Adresy są względne. Do wiadomości skopiuj adres otwartej kategorii z opublikowanej strony. Adres z `127.0.0.1` działa tylko na komputerze z uruchomionym podglądem.

## Kierunek wizualny

Surowa, oszczędna oprawa nawiązuje do fotografii koncertowej i niezależnych wydawnictw. Wpływ Kengo Hino widać w ciasnych rzędach i pasku miniatur, Maca Praeda w bocznej nawigacji, a Toshiego Sendy w zmianie układu po wyborze kategorii.

- **Kompozycja.** Piony i poziomy stoją obok siebie w rzędach o wspólnej wysokości. Odstęp wynosi 3 px. Wysokość zależy od proporcji zdjęć i szerokości ekranu. Ostatni rząd może kończyć się wcześniej.
- **Nawigacja.** Na komputerze lewa kolumna ma szerokość `clamp(170px, 17vw, 270px)`. Zostaje na miejscu podczas przewijania. Do 720 px na stronie głównej pod podpisem widać linki „koncerty” i „wydarzenia”. Menu otwiera pozostałe sekcje i ustawienia. Na podstronach kategorie pozostają w menu. Kropka wskazuje aktualną kategorię.
- **Kolor.** Kolor wnoszą fotografie. Interfejs używa czerni, bieli i szarości. Kliknięcie półkola zmienia motyw. Przeglądarka zapamiętuje motyw i język PL/EN.
- **Ruch.** Zdjęcia wchodzą z naprzemiennych stron przez 640 ms. Przy filtrowaniu zachowane kadry przesuwają się na swoje miejsca przez 360 ms. Po wejściu siatka pozostaje nieruchoma. Ustawienie systemowe ograniczające ruch wyłącza animację podpisu i przejścia siatki.
- **Podgląd.** Kliknięcie otwiera zdjęcie z paskiem miniatur po prawej, na telefonie pod zdjęciem. Kolejne kliknięcie powiększa kadr. Działają strzałki, gest przesunięcia i Escape. Przycisk „← siatka” przywraca miejsce w galerii. „Plansza” to opcjonalny widok z przeciąganiem i zmianą skali.

## Typografia i podpis

Stos systemowy to `"Helvetica Neue", Helvetica, Arial, sans-serif`. Wygląd liter zależy od systemu użytkownika. Strona nie pobiera fontów. Tekst ma zwykle grubość 400. Małe litery w menu i podpisach zdjęć wynikają ze stylu CSS. W danych zachowujemy pisownię nazw własnych.

| Element | Rozmiar | Detal |
| --- | --- | --- |
| Tekst bazowy | 14 px | Interlinia 1,35 |
| Kategorie | 15 px | Aktywny link w kolorze głównym |
| Nazwa zdjęcia i licznik | 11 px | Cyfry o stałej szerokości w liczniku |
| Wstęp „O mnie” | `clamp(1.45rem, 2.85vw, 3rem)` | Interlinia 1,12, odstępy −0,035 em, maks. 35 ch |
| Adres e-mail | `clamp(1.5rem, 3.5vw, 4rem)` | Interlinia 1,05, odstępy −0,045 em. Na telefonie 7,6 vw w granicach 1,5–3 rem |

**Podpis** ma osiem wersji wektorowych z kartki w [js/logo.js](js/logo.js). Nagłówek przełącza trzy odręczne podpisy co 220 ms. [buczakaf.svg](buczakaf.svg) to pierwszy wariant do użytku poza stroną.

**Ekran ładowania** pokazuje napis buczakaf z animowaną linią po 180 ms oczekiwania. Znika po zdarzeniu `load` lub po 4 s. Przy ograniczonym ruchu jest pomijany. Podgląd uruchamia `?intro=1`, a `?intro=0` go wyłącza.

| Zmienna CSS | Jasny | Ciemny |
| --- | --- | --- |
| Tło `--bg` | `#ffffff` | `#000000` |
| Tekst i podpis `--fg` | `#000000` | `#ffffff` |
| Tekst pomocniczy `--muted` | `#686868` | `#999999` |
| Linie `--line` | `#e5e5e5` | `#242424` |

## Gdzie wprowadzać zmiany

| Plik | Odpowiedzialność |
| --- | --- |
| `index.html`, `archiwum.html`, `o-mnie.html`, `kontakt.html`, `ksiega.html` | Pięć stron ze wspólną nawigacją. Przy zmianie menu sprawdź każdą z nich. |
| `css/guestbook.css`, `js/guestbook.js`, `supabase/guestbook.sql` | Księga gości, licznik wizyt i definicje bazy. SQL służy do konfiguracji Supabase. |
| [css/site.css](css/site.css) | Wspólne kolory, typografia, menu, animacja podpisu i układ mobilny |
| [css/gallery.css](css/gallery.css) | Galeria, miniatury, powiększenie, filtry, okładki albumów i plansza |
| [css/pages.css](css/pages.css) | Biogram, kontakt i przesuwające się tło zakładki kontaktu |
| [js/logo.js](js/logo.js) | Osiem wariantów wektorowego podpisu `buczakaf` |
| [js/intro.js](js/intro.js) | Ekran ładowania z napisem buczakaf i animowaną linią |
| [js/main.js](js/main.js) | Animowany podpis w nagłówku, motyw, tłumaczenia i zmiana języka |
| [js/photos.js](js/photos.js) | Lista zdjęć głównego portfolio (koncerty i wydarzenia) |
| [js/archive.js](js/archive.js) | Lista zdjęć archiwum i dane albumów |
| [js/selection.js](js/selection.js) | Kategorie głównego portfolio i obsługa adresów z fragmentem |
| [js/albums.js](js/albums.js) | Lista albumów w archiwum: okładki, tytuły, daty i liczniki zdjęć |
| [js/layout.js](js/layout.js) | Dobór wysokości rzędów, odstępy i przejścia po filtrowaniu |
| [js/gallery.js](js/gallery.js) | Widok albumu i filtr artysty, filtrowanie portfolio, otwieranie fotografii, pasek miniatur, powiększenie i plansza |
| [js/board.js](js/board.js) | Widok planszy, przeciąganie i skala |

## Jak zmienić selekcję

Obecny wybór jest roboczy. Przy porządkowaniu zdjęć patrz na pierwsze dwa rzędy osobno dla koncertów i wydarzeń. Zestaw szeroki plan z detalem, sprawdź rytm jasnych i ciemnych kadrów, unikaj serii niemal identycznych ujęć. Układ zmienia się wraz z szerokością ekranu.

1. Uruchom lokalny edytor `Pracownia/Edytor.command`. Nowe zdjęcia JPG dodaj do `Pracownia/Import` i odśwież edytor.
2. Przypisz zdjęcia do koncertów lub wydarzeń. W widoku Układ ustaw kolejność każdej kategorii.
3. Kliknij „Zapisz stronę”. W `js/photos.js` pole `orders` przechowuje pozycje w kategoriach od zera. Strona główna otwiera koncerty.
4. W zakładce Albumy utwórz album, przypisz zdjęcia i ustaw okładkę. Po zapisie `js/archive.js` zawiera dane albumów i zdjęć. Bezpośredni adres albumu ma postać `archiwum.html#archiwum/rnr`. Puste albumy pozostają w szkicu.
5. Po zmianie sprawdź wszystkie kategorie, miniatury, powiększenie i powrót do siatki na telefonie i komputerze.

**W planach** pozostaje dział Personal na portrety i eksperymenty. Warto go otworzyć, gdy będzie gotowa pierwsza spójna seria.

## Podgląd lokalny

To statyczny HTML, CSS i JavaScript. Otwórz `index.html` w przeglądarce. Do podglądu przez HTTP potrzebne są wszystkie pliki HTML strony oraz katalogi `css/`, `js/` i `images/`. Przy publikacji zachowaj też `.nojekyll` dla GitHub Pages. Oryginały, prywatne załączniki, narzędzia i szkice pozostają lokalne.

## Kontrola przed publikacją

W katalogu projektu uruchom `node scripts/check-gallery.mjs` (Node.js 22 lub nowszy, bez instalowania pakietów). Skrypt sprawdza kolejność w obu kategoriach, ścieżki WebP, przypisania zdjęć do albumów, liczniki i okładki. Czyta format list generowany przez Pracownię.

Opcja `--unused` wypisuje pliki WebP spoza aktualnych list. Opcja `--strict` kończy kontrolę błędem, jeśli są takie pliki. Skrypt niczego nie usuwa.

## Układ zdjęć

W `images/wydarzenia/` każde wydarzenie ma swój folder. Podfoldery artystów są opcjonalne. Przykładowo w `rock-n-ryk-2026/medeis/` plik `001.webp` jest zdjęciem do powiększenia, a `001-small.webp` jego miniaturą. Portfolio i archiwum mogą korzystać z jednej pary. Kolejność na stronie wynika z list JS.

Przed przenoszeniem zdjęć sprawdź także lokalne katalogi Pracowni w `Biblioteka/` i `archiwum.json`. Edytor pamięta ścieżki już opublikowanych plików.
