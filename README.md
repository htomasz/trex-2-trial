<div align="center">

# Trail

**Outdoorowa tarcza dla Amazfit T-Rex 2** · kolor i monochrom · Zepp OS

[![CI](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/htomasz/trex-2-trial?sort=semver)](https://github.com/htomasz/trex-2-trial/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/htomasz/trex-2-trial/badge)](https://scorecard.dev/viewer/?uri=github.com/htomasz/trex-2-trial)
[![CodeQL](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/codeql.yml)

![Trail: kolor, monochrom, tryb nocny, strefy dotyku](docs/images/overview.png)

*Kolor · Monochrom · Tryb nocny · Strefy dotyku (zrzuty z symulatora, z prawdziwych grafik tarczy)*

</div>

---

## Co pokazuje

| | |
| --- | --- |
| **Czas** | Duże, pogrubione HH:MM. Sekundy na pierścieniu z 60 kreskami: kreska bieżącej sekundy jest o 25% dłuższa i zmienia kolor. |
| **Pogoda** | Ikona i temperatura, ciśnienie (hPa) ze **strzałką trendu**, indeks UV, wilgotność, **czas do zmroku** (`☾ 2h15`), duże godziny wschodu i zachodu słońca obok czasu, faza księżyca |
| **Aktywność** | Kroki, dystans (km), tętno, wysokość n.p.m. |
| **Status** | Bateria w procentach i **w dniach** (`87% ~9 dni`), ikona włączonego alarmu z godziną najbliższego alarmu (godzina nad minutami), duża data (`05/12/26`) |

### Na wyjazd w teren

- **Trend ciśnienia.** Przed „hPa” stoi strzałka: ↑ rośnie, ↓ spada, → bez zmian (porównanie z odczytem sprzed około 3 godzin).
  **Pomarańczowa strzałka w dół** to spadek o 3 hPa lub więcej w 3 godziny, klasyczny znak nadchodzącej burzy.
  Zegarek nie podaje historii ciśnienia tarczy, więc tarcza zapisuje odczyty sama, przy każdym spojrzeniu na zegarek.
  Przez pierwsze około 3 godziny po instalacji zamiast strzałki widać ikonę barometru.
- **Czas do zmroku.** `☾ 2h15` to czas do zachodu słońca, czyli ile światła zostało na rozbicie obozu.
  Po zachodzie napis znika. Godzina zachodu pochodzi z danych pogodowych zegarka (wymaga połączenia z telefonem co jakiś czas).
- **Bateria w dniach.** `~9 dni` to **szacunek** z tempa rozładowania w ostatniej dobie (co najmniej 6 godzin danych).
  Po naładowaniu liczenie zaczyna się od nowa, a do tego czasu widać same procenty. Poniżej 2 dni szacunek się chowa.
- **Duże strefy dotyku na dole.** Kroki, dystans, tętno i wysokość mają duże pola dotyku, łatwe do trafienia w rękawicach.

### Strefy dotyku

| Dotknij | Otwiera |
| --- | --- |
| godziny | Alarm |
| minuty | Odliczanie (timer) |
| datę | Kalendarz |
| baterię | Bateria |
| ciśnienie, wysokość | Barometr / wysokościomierz |
| pogodę, UV, wilgotność | Pogoda |
| wschód / zachód | Słońce i księżyc |
| kroki, dystans | Aktywność dziś |
| tętno | Tętno |

### Tryb nocny (22:00–6:00)

Po wybudzeniu zegarka w nocy widać tylko **czerwoną** godzinę i datę. Czerwone światło nie psuje widzenia w ciemności.
**Jedno dotknięcie ekranu** pokazuje całą tarczę. Gdy ekran zgaśnie, wraca widok nocny.

### Oszczędzanie baterii

Czarne tło (na AMOLED czarne piksele nie zużywają prądu), cienkie kontury zamiast wypełnień,
sekundy liczone tylko przy włączonym ekranie, brak obciążającego kompasu.

| Kolor | Monochrom |
| :---: | :---: |
| <img src="docs/images/color-day.png" width="300"> | <img src="docs/images/mono-day.png" width="300"> |

---

## Instalacja

Nie trzeba nic umieć. Potrzebny jest komputer (Windows, Mac albo Linux), telefon z aplikacją **Zepp**
i zegarek połączony z telefonem.

### 1. Pobierz paczkę

Wejdź w **[Releases → najnowsza wersja](https://github.com/htomasz/trex-2-trial/releases/latest)**,
pobierz plik `Trail-T-Rex2-….zip` i rozpakuj go (prawy przycisk → *Wyodrębnij wszystkie* / dwuklik na Macu).

### 2. Włącz tryb dewelopera w aplikacji Zepp (jednorazowo)

Zepp → **Profil** → **Ustawienia** → **O aplikacji** → stuknij **7 razy** w logo Zepp.

### 3. Uruchom instalator

| System | Co zrobić |
| --- | --- |
| **Windows** | Dwuklik na **`Zainstaluj-Windows.bat`**. Jeśli pojawi się „System Windows ochronił komputer”, kliknij *Więcej informacji → Uruchom mimo to*. |
| **macOS** | Prawy przycisk na **`Zainstaluj-macOS.command`** → *Otwórz* → *Otwórz* (tylko za pierwszym razem). |
| **Linux** | Dwuklik na **`zainstaluj-linux.sh`** → *Uruchom w terminalu* (albo w terminalu: `./zainstaluj-linux.sh`). |

Instalator:

1. pobierze potrzebne narzędzia do prywatnego folderu (bez hasła administratora, nic nie zmienia w systemie),
2. zapyta, którą wersję chcesz: **1 – kolor**, **2 – monochrom**,
3. otworzy przeglądarkę, żeby zalogować się **kontem Zepp** (tym samym co w telefonie),
4. pokaże **kod QR**.

### 4. Zeskanuj kod QR

Zepp → **Profil** → **Ustawienia** → **Tryb dewelopera** → **Skanuj** i zeskanuj kod z okna instalatora.
Tarcza zainstaluje się na zegarku. Gotowe!

> **Usuwanie narzędzi:** skasuj folder `%LOCALAPPDATA%\trail-watchface` (Windows) albo `~/.trail-watchface` (Mac, Linux).

---

## Problemy

<details>
<summary><b>Któraś strefa dotyku nic nie otwiera</b></summary>

Zepp nie publikuje oficjalnie nazw wbudowanych ekranów. Tarcza używa nazw z popularnych edytorów tarcz.
Zgłoś [błąd](https://github.com/htomasz/trex-2-trial/issues/new/choose) z wersją oprogramowania zegarka.
Nazwy są w jednym miejscu: `src/watchface/index.js`, obiekt `APPS`.
</details>

<details>
<summary><b>Chcę inne godziny nocne</b></summary>

Zmień `NIGHT_START_HOUR` i `NIGHT_END_HOUR` na początku `src/watchface/index.js`, uruchom `npm run sync`
i zainstaluj ponownie.
</details>

<details>
<summary><b>Nie widzę strzałki trendu, czasu do zmroku albo dni baterii</b></summary>

- **Strzałka trendu** pojawia się po około 3 godzinach noszenia, bo tarcza sama zbiera odczyty ciśnienia.
- **Dni baterii** pojawiają się po co najmniej 6 godzinach od ostatniego ładowania, gdy bateria spadnie o 2% lub więcej.
- **Czas do zmroku** znika po zachodzie słońca i wymaga aktualnych danych pogodowych (zsynchronizuj zegarek z telefonem).

Progi (3 godziny, 3 hPa, 6 godzin) są na początku `src/watchface/index.js`: `TREND_HOURS`, `FAST_FALL_HPA`, `BATTERY_MIN_HOURS`.
</details>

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
cd faces/color && npx zeus preview
```

```
src/                 kod tarczy (jedyne miejsce do edycji logiki)
tools/               generator grafik, synchronizacja wariantów, podglądy, symulator
faces/color|mono/    gotowe projekty Zepp OS (generowane, w repo dla instalatora)
install/             instalatory dla Windows / macOS / Linux
test/                testy node:test
```

Szczegóły w [CONTRIBUTING.md](CONTRIBUTING.md). Zmiany: [CHANGELOG.md](CHANGELOG.md).

---

## English

**Trail** is an outdoor watch face for the Amazfit T-Rex 2 (Zepp OS, 454×454 AMOLED) in colour and monochrome.
It shows time with a 60-tick seconds bezel, weather, pressure with a 3-hour trend arrow (orange on a fast fall),
UV, humidity, time left until sunset, sunrise/sunset, moon phase, steps, distance, heart rate, altitude,
battery with an estimate in days, the next alarm and the date (DD/MM/YY); every field is a tap shortcut, with
large zones at the bottom for gloves. A red night mode (22:00–06:00) shows only time and date until you tap.
The pressure trend and battery days are computed by the face from its own saved readings, so they appear
after a few hours of use.
Install: download the release zip, enable developer mode in the Zepp app, run the installer for your OS
and scan the QR code. See [CONTRIBUTING.md](CONTRIBUTING.md) to build from source.

## Licencja

Kod: [MIT](LICENSE). Czcionka Coda: SIL OFL 1.1 ([NOTICE.md](NOTICE.md)).
Projekt niezależny, niezwiązany z Zepp Health ani żadnym producentem zegarków.
