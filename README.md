<div align="center">

# Trail

**Outdoorowa tarcza dla Amazfit T-Rex 2** · kolor i monochrom · Zepp OS

[![CI](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml)
[![CodeQL](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml)
[![Pages](https://github.com/htomasz/trex-2-trial/actions/workflows/pages.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/pages.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/htomasz/trex-2-trial/badge)](https://scorecard.dev/viewer/?uri=github.com/htomasz/trex-2-trial)
[![Release](https://img.shields.io/github/v/release/htomasz/trex-2-trial?sort=semver)](https://github.com/htomasz/trex-2-trial/releases/latest)
<br>
[![Amazfit T-Rex 2](https://img.shields.io/badge/device-Amazfit%20T--Rex%202-orange)](https://www.amazfit.com/)
[![Zepp OS API 1.0](https://img.shields.io/badge/Zepp%20OS%20API-1.0-blue)](faces/color/app.json)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](.nvmrc)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-025E8C?logo=dependabot)](.github/dependabot.yml)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org/)
[![Postaw kawę](https://img.shields.io/badge/Postaw_kaw%C4%99-cuplink.to-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=white)](https://cuplink.to/htomasz)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**Polski** · [English](README.en.md) · **[Jak zainstalować](docs/install.md)** · [Instrukcja obsługi](docs/manual.md) · [Strona projektu](https://htomasz.github.io/trex-2-trial/)

![Trail: kolor, monochrom, tryb nocny, cała tarcza nocą](docs/images/overview.png)

*Kolor · Monochrom · Noc · Noc po dotknięciu (zrzuty z symulatora, z prawdziwych grafik tarczy)*

</div>

---

## Co pokazuje

<p align="center"><img src="docs/images/anatomy.png" width="420" alt="Elementy tarczy z numerami"></p>

Szczegóły w [instrukcji obsługi](docs/manual.md#co-jest-na-tarczy).

| Nr | Element | Dotknięcie otwiera |
| :-: | --- | --- |
| 1 | Pierścień sekund (bieżąca sekunda dłuższa, przez 10 s po włączeniu ekranu) | |
| 2 | Bateria: procent i `~9 dni` | Bateria |
| 3 | Ciśnienie ze strzałką trendu (dwa groty = burza) | Barometr |
| 4 | Pogoda i temperatura | Pogoda |
| 5 | UV, po zmierzchu najniższa temperatura nocy (płatek śniegu = przymrozek) | Pogoda |
| 6 | Do zmierzchu cywilnego, w nocy do świtu | Słońce i księżyc |
| 7 | Faza księżyca | Strona TEREN (zmiana ciśnienia, przewyższenie, jasno do, zawracanie, pogoda na 3 dni, przyciski: flaga, latarka z SOS, diagnostyka, pinezka z pozycją GPS) |
| 8 | Godziny | Alarm |
| 9 | Minuty | Odliczanie (timer) |
| 10 | Najbliższy alarm (godzina nad minutami) | |
| 11 | Dzień tygodnia i data, np. `PN 05/12/26`; w trakcie wyprawy przesunięte w lewo, a za nimi stoper i czas od startu (`⏱1h57`) | Kalendarz |
| 12 | Kroki | Aktywność dziś |
| 13 | Tętno | Tętno |
| 14 | Wysokość (`?` w kółku = nieskalibrowana) | Barometr / wysokościomierz |
| 15 | Numer wersji (przez 10 s po wybudzeniu) | |
| 16 | Ikona kompasu w pigułce kroków | Kompas |
| 17 | Słońce na łuku pod księżycem: kropka pokazuje, ile dnia minęło (od wschodu z lewej do zachodu z prawej), po zachodzie gwiazdka | Strona NIEBO |

| | |
| --- | --- |
| **Czas** | Duże, pogrubione HH:MM. Sekundy na pierścieniu z 60 kreskami: kreska bieżącej sekundy jest o 25% dłuższa i zmienia kolor. |
| **Pogoda** | Ikona i temperatura, ciśnienie (hPa, bez napisu) ze **strzałką trendu**, indeks UV, **czas do zmierzchu cywilnego**, a w nocy **do świtu** (`2h57`), po zmierzchu zamiast UV `noc -6°`, najniższa temperatura nocy (płatek śniegu przy przymrozku); wilgotność na stronie TEREN, faza księżyca (prawdziwa, z zegarka; przy nowiu puste kółko, [jak wygląda](docs/manual.md#faza-księżyca)) |
| **Aktywność** | Kroki, tętno, wysokość n.p.m. (`?` w kółku, gdy wysokość nie jest skalibrowana) |
| **Status** | Bateria w procentach i **w dniach** (`87% ~9 dni`), ikona włączonego alarmu z godziną najbliższego alarmu (godzina nad minutami), duży dzień tygodnia i data (`PN 05/12/26`, w trakcie wyprawy ze stoperem i czasem od startu), przez 10 s po włączeniu ekranu mały numer wersji na dole na środku |

### Na wyjazd w teren

- **Trend ciśnienia.** Przed ciśnieniem stoi strzałka: ↑ rośnie, ↓ spada, → bez zmian (porównanie z odczytem sprzed około 3 godzin).
  **Strzałka w dół z dwoma grotami** (w kolorze pomarańczowa) to spadek o 3 hPa lub więcej w 3 godziny, klasyczny znak nadchodzącej burzy.
  Tarcza nie wibruje przy burzy (liczy ciśnienie z wysokości, więc zmiana kalibracji mogłaby dać fałszywy alarm).
  Wibrację przy burzy daje **alarm burzowy zegarka**: otwórz aplikację **Barometr** (dotknij ciśnienia na tarczy) i włącz **dzwonek** na dole. Ten alarm liczy prawdziwe ciśnienie i działa też przy wygaszonym ekranie.
  Zegarek nie podaje historii ciśnienia tarczy, więc tarcza zapisuje odczyty sama, przy każdym spojrzeniu na zegarek.
  Przez pierwsze około 3 godziny po instalacji zamiast strzałki widać ikonę barometru.
- **Czas do zmierzchu i do świtu.** W dzień `2h57` (ikona: słońce tuż pod horyzontem) to czas do **zmierzchu cywilnego**,
  czyli do chwili, gdy bez latarki robi się naprawdę ciemno (słońce 6° pod horyzontem, zwykle 35–60 min po zachodzie).
  Po zmierzchu pojawia się ikona wschodzącego słońca i czas do **świtu cywilnego**, np. `14h02`.
  Tarcza liczy to sama z godzin wschodu i zachodu z danych pogodowych zegarka (wymaga połączenia z telefonem co jakiś czas).
- **Strona TEREN.** Dotknij fazy księżyca: zmiana ciśnienia słowami („ciśnienie 24 h: spada 3.4 hPa”), przewyższenie dnia,
  „jasno do 16:14”, **„zawracaj o 13:47”** po dotknięciu flagi na starcie (żeby wrócić przed zmierzchem), pogoda na 3 dni
  i jedno krótkie ostrzeżenie naraz: `! zimno i mokro`, `! w nocy mróz -6°`, `! upał` albo stara prognoza (telefon dawno
  się nie łączył); bez ostrzeżenia w tym miejscu jest wilgotność. Okrągłe przyciski: start wyprawy, latarka
  (bursztynowa przyciemniona albo biała, z **SOS** alfabetem Morse'a), diagnostyka i pinezka.
- **Pozycja GPS** (dodatek Trail Pozycja, instalowany osobno): pinezka na stronie TEREN pokazuje współrzędne dużymi
  cyframi i w siatce **MGRS** (`34U DA 2393 4600`), dopiero po potwierdzonym sygnale GPS.
  **BAZA**: zapisz miejsce (auto, obóz), a potem zobacz odległość i azymut powrotu (`2.2 km`, `azymut 226° (SW)`) i czy
  **zdążysz przed zmrokiem** (albo `! NIE ZDĄŻYSZ PRZED ZMROKIEM`, `! JUŻ CIEMNO`). Poniżej 20% baterii `! bateria 18%`.
  GPS działa tylko, gdy aplikacja jest otwarta (15 s po złapaniu pozycji się wyłącza); niczego nie wysyła. [Więcej](docs/manual.md#pozycja-gps-trail-pozycja).
  <img src="docs/images/position.png" width="480" alt="Trail Pozycja: szukam GPS, pozycja GPS z siatką MGRS, ostatnia pozycja">
  <img src="docs/images/position-base.png" width="640" alt="Trail Pozycja, baza: brak zapisanej bazy; 2.2 km, zdążysz przed zmrokiem; 10.8 km, nie zdążysz przed zmrokiem; już ciemno">
- **Strona NIEBO.** Kierunek słońca na tarczy kierunków i w stopniach, miejsce zachodu, kierunek cienia, południe słoneczne
  (słońce na S), oświetlenie księżyca i czy noc będzie ciemna, wysokość słońca (w pięściach), a nocą Gwiazda Polarna, o której będzie całkiem ciemno (zmierzch żeglarski).
  Otwierasz ją słońcem pod księżycem na tarczy.
- **Bateria w dniach.** `~9 dni` to **szacunek** z tempa rozładowania w ostatniej dobie (co najmniej 6 godzin danych).
  Po naładowaniu liczenie zaczyna się od nowa, a do tego czasu widać same procenty. Poniżej 2 dni szacunek się chowa.
- **Duże strefy dotyku.** Kroki, ikona kompasu, tętno i wysokość mają duże pola dotyku, łatwe do trafienia w rękawicach.
  Cienkie wiersze (UV, czas do zmierzchu, dzień tygodnia z datą) mają strefy wysokie na co najmniej 48 px, bez przerw między nimi.

### Strona TEREN

Dotknij fazy księżyca (z lewej strony godziny). Opis wierszy: [instrukcja, Strona TEREN](docs/manual.md#strona-teren).

| Kolor | Monochrom | Noc |
| :-: | :-: | :-: |
| <img src="docs/images/terrain.png" width="260" alt="Strona TEREN w kolorze: spada 3.4 hPa, przewyższenie dnia, jasno do, zawracaj o, pogoda na 3 dni, okrągłe przyciski"> | <img src="docs/images/terrain-mono.png" width="260" alt="Strona TEREN w monochromie"> | <img src="docs/images/terrain-night.png" width="260" alt="Strona TEREN nocą, bursztynowa, jasno od świtu cywilnego"> |

**Flaga (zawracanie przed zmrokiem).** Na starcie dotknij flagi: strona pokaże `zawracaj o …` (połowa czasu do zmierzchu
cywilnego), a po tej godzinie `wracaj teraz`. Drugie dotknięcie kończy wyprawę. Na tarczy głównej, w rzędzie UV,
widać wtedy flagę i czas do zawrócenia. Po tym czasie pigułka ciśnienia i pogody zmienia się na duże **WRACAJ TERAZ**,
a zegarek wibruje, aż przytrzymasz palec na tarczy. Krok po kroku: [instrukcja, Flaga](docs/manual.md#flaga-zawracanie-przed-zmrokiem).

| <img src="docs/images/flag-off.png" width="56" alt="Pusta flaga w cienkim kółku"> | <img src="docs/images/flag-on.png" width="56" alt="Pełne jasne koło z czarną flagą"> |
| :-: | :-: |
| wyprawa wyłączona | wyprawa trwa |

| Przed zawróceniem | Wracaj teraz | Monochrom | Noc |
| :-: | :-: | :-: | :-: |
| <img src="docs/images/trip.png" width="200" alt="Tarcza w trakcie wyprawy: flaga i 0h30 do zawrócenia w rzędzie UV"> | <img src="docs/images/trip-back.png" width="200" alt="Po czasie zawracania: pełna pigułka WRACAJ TERAZ zamiast ciśnienia i pogody"> | <img src="docs/images/trip-back-mono.png" width="200" alt="WRACAJ TERAZ w monochromie"> | <img src="docs/images/trip-back-night.png" width="200" alt="WRACAJ TERAZ nocą, bursztynowo"> |

Słońce pod księżycem na tarczy otwiera stronę NIEBO: [instrukcja, Strona NIEBO](docs/manual.md#strona-niebo).

| Kolor | Monochrom | Noc |
| :-: | :-: | :-: |
| <img src="docs/images/sky.png" width="260" alt="Strona NIEBO w kolorze: tarcza kierunków ze słońcem, południe, księżyc, całkiem ciemno o"> | <img src="docs/images/sky-mono.png" width="260" alt="Strona NIEBO w monochromie"> | <img src="docs/images/sky-night.png" width="260" alt="Strona NIEBO nocą, bursztynowa"> |

### Język napisów

Napisy na zegarku (TEREN, NIEBO, diagnostyka, latarka, WRACAJ TERAZ, „~9 dni”) są po polsku, gdy zegarek jest
ustawiony na polski, a przy każdym innym języku po angielsku. Tarcza sprawdza to sama przy starcie, nic nie trzeba ustawiać.
Po zmianie języka w zegarku wystarczy wrócić do tarczy (albo wybrać ją ponownie).

| Tarcza | TEREN | NIEBO | Diagnostyka |
| :-: | :-: | :-: | :-: |
| <img src="docs/images/en-trip-back.png" width="200" alt="Tarcza po angielsku: GO BACK NOW i ~9 days"> | <img src="docs/images/en-terrain.png" width="200" alt="TEREN in English"> | <img src="docs/images/en-sky.png" width="200" alt="NIEBO in English"> | <img src="docs/images/en-diagnostics.png" width="200" alt="Diagnostics in English"> |

### Strefy dotyku

| Dotknij | Otwiera | Strefa (szer. × wys., px) |
| --- | --- | --- |
| baterię | Ustawienia baterii | 222 × 46 |
| ciśnienie | Barometr / wysokościomierz | 146 × 52 |
| pogodę i temperaturę | Pogoda | 146 × 52 |
| UV (wieczorem „noc -6°”), pod lewą połową pigułki | Pogoda | 173 × 50 |
| czas do zmierzchu lub świtu, pod prawą połową | Słońce i księżyc (godziny wschodu i zachodu) | 173 × 50 |
| godziny | Alarm | 132 × 84 |
| minuty | Odliczanie (timer) | 152 × 84 |
| cały wiersz z dniem tygodnia i datą | Kalendarz | 342 × 48 |
| kroki (pigułka bez ikony kompasu) | Aktywność dzisiaj | 226 × 54 |
| ikona kompasu (prawy koniec pigułki kroków) | Kompas | 104 × 54 |
| tętno | Tętno | 141 × 62 |
| wysokość | Barometr / wysokościomierz | 141 × 62 |
| fazę księżyca | Strona TEREN, a z niej start wyprawy, NIEBO, latarka i diagnostyka (dotknij poza przyciskami, by zamknąć) | 72 × 44 |
| słońce na łuku pod księżycem | Strona NIEBO (dotknij, by zamknąć) | 72 × 68 |

Tarcza ma 454 × 454 px. Strefy się nie nakładają, a między sąsiednimi wierszami są najwyżej 2 px przerwy, więc dotyk
między wierszami prawie zawsze coś otwiera. Testy pilnują przy każdej zmianie, że strefy się nie nakładają i że ta tabela zgadza się z kodem.

<p align="center"><img src="docs/images/color-zones.png" width="320" alt="Strefy dotyku zaznaczone kolorami"></p>

### Tryb nocny (od zmierzchu cywilnego)

| Po wybudzeniu | Po dotknięciu ekranu |
| :-: | :-: |
| <img src="docs/images/color-night.png" width="260" alt="Tryb nocny: bursztynowa godzina i data"> | <img src="docs/images/color-night-full.png" width="260" alt="Cała tarcza w kolorze bursztynu"> |

Od **zmierzchu cywilnego** cała tarcza jest **bursztynowa** (ciepły pomarańcz, bez niebieskiego światła), ze wszystkimi danymi.
Od **22:00 do świtu cywilnego** po wybudzeniu widać tylko godzinę i datę, a **jedno dotknięcie** pokazuje całą tarczę
w tym samym kolorze, żeby oko nie traciło przyzwyczajenia do ciemności. O świcie cywilnym wracają normalne kolory.
Bez danych pogodowych (brak godzin wschodu i zachodu) tryb nocny trwa jak dawniej od 22:00 do 6:00.

<p align="center"><img src="docs/images/photos/noc-pelna.jpg" width="320" alt="Zdjęcie prawdziwego T-Rex 2 wieczorem: cała bursztynowa tarcza od zmierzchu, wersja 1.12.5"></p>

*Prawdziwy zegarek, 18:38 wieczorem (po zmierzchu, przed 22:00), wersja 1.12.5: cała tarcza od razu, bez dotykania. Zdjęcie z telefonu, tylko przycięte.*

#### Dlaczego bursztyn, a nie czerwień

- **Czytelność przede wszystkim.** Czysta czerwień najlepiej chroni wzrok w ciemności, ale na małym ekranie jest ciemna:
  drobniejsze napisy były nieczytelne, nawet w okularach. Bursztyn jest wielokrotnie jaśniejszy dla oka,
  więc wszystko da się przeczytać, a każda wartość ma pełną jasność.
- **Wzrok w ciemności.** Bursztyn nie ma niebieskiego światła, które najmocniej psuje widzenie po zmroku i rozbudza.
  Oślepia dużo mniej niż biały ekran, choć trochę bardziej niż czysta czerwień.
- **Zwierzęta.** Jelenie, sarny, dziki i lisy widzą najlepiej niebieski i ultrafiolet, dobrze zielony, a czerwień najsłabiej.
  Bursztyn widzą lepiej niż czerwień, ale słabiej niż biel, bo nie ma w nim niebieskiego. Ekran jest mały i świeci kilka sekund.
  Źródła: [Penn State Deer Research](https://www.deer.psu.edu/the-eyes-have-it/),
  [Newman i D'Angelo 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854973).
- **Bateria.** Na AMOLED świeci tylko to, co narysowane. Bursztyn nie zapala niebieskich subpikseli,
  więc cała tarcza nocą zużywa około **30% mniej energii ekranu** niż kolorowa (szacunek z obrazu tarczy),
  a sam ekran z godziną i datą około 60% mniej. W nocy patrzysz po kilka sekund, więc realnie to ułamek procenta baterii.

### Czytelność i daltonizm

Duże cyfry, wysoki kontrast i brak drobnych podpisów, żeby tarczę czytały osoby w każdym wieku.
Tarcza **nigdy nie mówi czegoś samym kolorem**: ostrzeżenie burzowe to strzałka z dwoma grotami,
a bieżąca sekunda to dłuższa kreska. Dzięki temu wszystko działa w monochromie, w nocy w bursztynie
i dla osób z daltonizmem. Bursztyn jest jasny dla każdego rodzaju daltonizmu, także dla osób z protanopią,
które słabo widzą czystą czerwień.

### Oszczędzanie baterii

Czarne tło (na AMOLED czarne piksele nie zużywają prądu), cienkie kontury zamiast wypełnień,
pierścień sekund chodzi tylko przez **10 sekund** po włączeniu ekranu (w nocy dopiero po dotknięciu), potem dane odświeżają się
raz na minutę; bursztynowa tarcza w nocy, kompas tylko jako skrót do aplikacji (tarcza sama nie mierzy kierunku).

| Kolor | Monochrom |
| :---: | :---: |
| <img src="docs/images/color-day.png" width="300"> | <img src="docs/images/mono-day.png" width="300"> |

---

## Instalacja

> **[Pełna instrukcja instalacji krok po kroku →](docs/install.md)** Windows, macOS i Linux, aktualizacja do nowej
> wersji, usuwanie i rozwiązania typowych problemów. Nie trzeba znać gita ani mieć konta na GitHubie.

Potrzebny jest komputer (Windows, Mac albo Linux), telefon z aplikacją **Zepp** i zegarek połączony z telefonem.
W skrócie:

1. **Tryb dewelopera (raz):** Zepp → **Profil** → **Ustawienia** → **O aplikacji** → stuknij **7 razy** w ikonę Zepp.
2. **Pobierz:** ze strony **[najnowszego wydania](https://github.com/htomasz/trex-2-trial/releases/latest)** plik
   `Trail-T-Rex2-X.Y.Z.zip` (w sekcji *Assets*) i rozpakuj go.
3. **Uruchom instalator** z rozpakowanego folderu:

   | System | Co zrobić |
   | --- | --- |
   | **Windows** | Dwuklik na **`Zainstaluj-Windows.bat`**. Przy „System Windows ochronił komputer”: *Więcej informacji → Uruchom mimo to*. |
   | **macOS** | Prawy przycisk na **`Zainstaluj-macOS.command`** → *Otwórz* → *Otwórz* (tylko za pierwszym razem). |
   | **Linux** | Dwuklik na **`zainstaluj-linux.sh`** → *Uruchom w terminalu*, albo w terminalu: `bash zainstaluj-linux.sh`. |

4. **Wybierz wersję** (1 – kolor, 2 – monochrom), zaloguj się w przeglądarce **kontem Zepp** (tym samym co w telefonie).
5. **Zeskanuj kod QR:** Zepp → **Profil** → **Ustawienia** → **Tryb dewelopera** → **Skanuj**. Gotowe!
   Przez 10 s po wybudzeniu na dole na środku widać numer wersji.

**Aktualizacja:** pobierz nowy plik `.zip`, uruchom instalator z nowego folderu i zeskanuj nowy kod QR.
Starej wersji nie trzeba usuwać.

> **Usuwanie narzędzi:** skasuj folder `%LOCALAPPDATA%\trail-watchface` (Windows) albo `~/.trail-watchface` (Mac, Linux).

---

## Problemy

Pełna lista pytań i rozwiązań jest w [instrukcji obsługi](docs/manual.md#rozwiązywanie-problemów)
(zła lub ujemna wysokość, brak strzałki trendu, dni baterii, czasu do zmroku lub wschodu, strefa dotyku nic nie otwiera, inne godziny nocne).
Tu tylko problemy z instalacją:

<details>
<summary><b>Instalator pisze, że nie ma internetu</b></summary>

Instalator pobiera Node.js z `nodejs.org` i narzędzie Zepp z `npmjs.com`. Sprawdź połączenie lub zaporę i spróbuj ponownie.
</details>

<details>
<summary><b>Kod QR się nie pojawia / błąd logowania</b></summary>

Upewnij się, że logujesz się tym samym kontem co w aplikacji Zepp na telefonie, a zegarek jest połączony.
Uruchom instalator jeszcze raz.
</details>

---

## Dla programistów

```bash
npm ci
python3 -m pip install -r tools/requirements.txt
npm run build:faces    # grafiki → faces/color, faces/mono → podglądy w docs/images
npm run check          # ESLint + testy (symulator Zepp OS w Node)
npm run pack:store     # paczki .zab i device.zip do sklepów z tarczami → dist/store
cd faces/color && npx zeus preview
```

```
src/                 kod tarczy (jedyne miejsce do edycji logiki)
tools/               generator grafik, synchronizacja wariantów, podglądy, symulator
faces/color|mono/    gotowe projekty Zepp OS (generowane, w repo dla instalatora)
install/             instalatory dla Windows / macOS / Linux
test/                testy node:test
docs/                instrukcja PL/EN, dokumentacja techniczna, strona GitHub Pages, zrzuty
```

Szczegóły w [CONTRIBUTING.md](CONTRIBUTING.md) i [dokumentacji technicznej](docs/technical.md). Zmiany: [CHANGELOG.md](CHANGELOG.md).

---

## English

Full English documentation: **[README.en.md](README.en.md)** and the [user manual](docs/manual.en.md).

## Licencja

Kod: [MIT](LICENSE). Czcionka Coda: SIL OFL 1.1 ([NOTICE.md](NOTICE.md)).
Projekt niezależny, niezwiązany z Zepp Health ani żadnym producentem zegarków.
