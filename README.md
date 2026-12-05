<div align="center">

# Trail

**Outdoorowa tarcza dla Amazfit T-Rex 2** · kolor i monochrom · Zepp OS

[![CI](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml/badge.svg)](https://github.com/htomasz/trex-2-trial/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/htomasz/trex-2-trial?sort=semver)](https://github.com/htomasz/trex-2-trial/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

![Trail: kolor, monochrom, tryb nocny, strefy dotyku](docs/images/overview.png)

*Kolor · Monochrom · Tryb nocny · Strefy dotyku (zrzuty z symulatora, z prawdziwych grafik tarczy)*

</div>

---

## Co pokazuje

| | |
| --- | --- |
| **Czas** | Duże, pogrubione HH:MM. Sekundy na pierścieniu z 60 kreskami: kreska bieżącej sekundy jest o 25% dłuższa i zmienia kolor. |
| **Pogoda** | Ikona i temperatura, ciśnienie (hPa), indeks UV, wilgotność, duże godziny wschodu i zachodu słońca obok czasu, faza księżyca |
| **Aktywność** | Kroki, dystans (km), tętno, wysokość n.p.m. |
| **Status** | Bateria, ikona włączonego alarmu z godziną najbliższego alarmu (godzina nad minutami), duża data (`05.12.2026`) |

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

Po wybudzeniu zegarka w nocy widać tylko przyciemnioną godzinę i datę, nic nie razi w oczy.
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
It shows time with a 60-tick seconds bezel, weather, pressure, UV, humidity, sunrise/sunset, moon phase,
steps, distance, heart rate, altitude, battery and the next alarm; every field is a tap shortcut.
A night mode (22:00–06:00) shows only time and date until you tap the screen.
Install: download the release zip, enable developer mode in the Zepp app, run the installer for your OS
and scan the QR code. See [CONTRIBUTING.md](CONTRIBUTING.md) to build from source.

## Licencja

Kod: [MIT](LICENSE). Czcionka Coda: SIL OFL 1.1 ([NOTICE.md](NOTICE.md)).
Projekt niezależny, niezwiązany z Zepp Health ani żadnym producentem zegarków.
