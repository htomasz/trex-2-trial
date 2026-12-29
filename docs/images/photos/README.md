# Photos of the real watch / Zdjęcia prawdziwego zegarka

Photos of Trail on a real Amazfit T-Rex 2. They show what the screenshots in the README cannot: brightness, glare and
size on the wrist. / Zdjęcia tarczy na prawdziwym zegarku: jasność, odblaski i wielkość na ręce, czego nie pokażą
zrzuty ekranu.

| File / Plik | What / Co |
| --- | --- |
| `dzien.jpg` | Day face on the wrist, daylight / Tarcza w dzień na ręce, światło dzienne |
| `noc-start.jpg` ✓ | Night: first screen after a wake (battery, time, date) / Noc: pierwszy ekran po wybudzeniu |
| `noc-pelna.jpg` ✓ | Night: full amber face after a tap / Noc: cała bursztynowa tarcza po dotknięciu |
| `strona-teren.jpg`, `strona-niebo.jpg`, `strona-baza.jpg` ✓ | The TEREN, NIEBO and BAZA pages at night / Strony TEREN, NIEBO i BAZA nocą |
| `teren.jpg` | Optional: outdoors, in use / Opcjonalnie: w terenie |

Rules / Zasady (checked by `test/watchface.test.js`):

- JPEG, long side at most 1600 px, at most 600 KB. / JPEG, dłuższy bok maks. 1600 px, maks. 600 KB.
- No EXIF or XMP metadata at all (location, phone model, serial number, time). / Bez żadnych metadanych EXIF i XMP
  (lokalizacja, model telefonu, numer seryjny, czas).
- A phone photo in Display P3 is converted to sRGB first, or the colours change. / Zdjęcie w Display P3 najpierw zamień na sRGB,
  inaczej zmienią się kolory.
- Every photo here is shown in `README.md`. / Każde zdjęcie z tego folderu jest pokazane w `README.md`.

Prepare a photo on Linux / Przygotowanie zdjęcia w Linuksie:

```bash
mogrify -auto-orient -strip -resize '1600x1600>' -quality 82 ~/Pobrane/dzien.jpg
```
