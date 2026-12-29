---
title: Instalacja krok po kroku
lang: pl
other: /install.en.html
---

# Instalacja Trail krok po kroku

**Polski** · [English](install.en.md) · [Instrukcja obsługi](manual.md)

Ta instrukcja jest dla każdego. Nie trzeba znać gita, programować ani mieć konta na GitHubie.
Za pierwszym razem zajmuje to około 10 minut, kolejne aktualizacje kilka minut.

**Potrzebujesz:**

- komputera z **Windows 10/11**, **macOS** albo **Linuksem** i z internetem,
- telefonu z aplikacją **Zepp** (Android lub iPhone), zalogowanego na Twoje konto Zepp,
- zegarka **Amazfit T-Rex 2** połączonego z tym telefonem (Bluetooth włączony, zegarek obok).

Spis kroków:

1. [Włącz tryb dewelopera w aplikacji Zepp](#1-włącz-tryb-dewelopera-w-aplikacji-zepp-tylko-raz) (tylko raz)
2. [Pobierz paczkę z tarczą](#2-pobierz-paczkę-z-tarczą)
3. [Uruchom instalator](#3-uruchom-instalator): [Windows](#windows) · [macOS](#macos) · [Linux](#linux)
4. [Wybierz wersję i zaloguj się](#4-wybierz-wersję-i-zaloguj-się)
5. [Zeskanuj kod QR telefonem](#5-zeskanuj-kod-qr-telefonem)
6. [Sprawdź, czy działa](#6-sprawdź-czy-działa)

Dalej: [Aktualizacja do nowej wersji](#aktualizacja-do-nowej-wersji) ·
[Usuwanie](#usuwanie) · [Problemy z instalacją](#problemy-z-instalacją) ·
[Instalacja z amazfitwatchfaces.com](#instalacja-z-amazfitwatchfacescom)

---

## 1. Włącz tryb dewelopera w aplikacji Zepp (tylko raz)

1. Otwórz aplikację **Zepp** na telefonie.
2. Wejdź w **Profil** → **Ustawienia** → **O aplikacji**.
3. Stuknij **7 razy szybko** w ikonę Zepp, aż pojawi się komunikat.

Od teraz w **Profil** → **Ustawienia** jest pozycja **Tryb dewelopera** z przyciskiem **Skanuj**.
Przyda się w kroku 5.

## 2. Pobierz paczkę z tarczą

1. Otwórz stronę **[najnowszego wydania](https://github.com/htomasz/trex-2-trial/releases/latest)**.
2. Przewiń do sekcji **Assets** i kliknij plik **`Trail-T-Rex2-X.Y.Z.zip`** (X.Y.Z to numer wersji, np. `1.6.8`).
   Nie pobieraj plików „Source code” ani `…-store.zip`: to nie są instalatory.
3. Rozpakuj pobrany plik:
   - **Windows:** prawy przycisk na pliku → **Wyodrębnij wszystkie…** → **Wyodrębnij**,
   - **macOS:** dwuklik na pliku,
   - **Linux:** prawy przycisk → **Rozpakuj tutaj** (albo `unzip Trail-T-Rex2-X.Y.Z.zip`).

Powstanie folder **`Trail-T-Rex2-X.Y.Z`**. Otwórz go.

## 3. Uruchom instalator

Instalator pobiera dwa narzędzia (Node.js i oficjalne narzędzie Zepp) do **prywatnego folderu** na Twoim
koncie. Nie prosi o hasło administratora i nic nie zmienia w systemie. Za pierwszym razem pobiera kilkadziesiąt MB. Pobrany Node.js jest sprawdzany sumą kontrolną SHA-256.

### Windows

1. Dwuklik na **`Zainstaluj-Windows.bat`**.
2. Jeśli pojawi się niebieskie okno **„System Windows ochronił ten komputer”**: kliknij **Więcej informacji** →
   **Uruchom mimo to**. To normalne dla plików pobranych z internetu bez płatnego podpisu.
3. Otworzy się czarne okno instalatora. **Nie zamykaj go** do końca instalacji.

### macOS

1. **Prawy przycisk** (albo Ctrl + klik) na **`Zainstaluj-macOS.command`** → **Otwórz** → w okienku znowu **Otwórz**.
   Za pierwszym razem trzeba zrobić to prawym przyciskiem; później wystarczy dwuklik.
2. Jeśli macOS pisze, że **nie można otworzyć pliku**: otwórz **Ustawienia systemowe** → **Prywatność i ochrona**,
   przewiń w dół i kliknij **Otwórz mimo to** przy `Zainstaluj-macOS.command`.
3. Otworzy się okno Terminala z instalatorem. **Nie zamykaj go** do końca instalacji.

Jeśli nic nie działa, otwórz **Terminal** (Launchpad → Terminal) i wpisz, zmieniając numer wersji na swój:

```bash
bash ~/Downloads/Trail-T-Rex2-1.6.8/Zainstaluj-macOS.command
```

### Linux

1. Dwuklik na **`zainstaluj-linux.sh`** → **Uruchom w terminalu** (nazwa przycisku zależy od menedżera plików).
2. Jeśli dwuklik otwiera plik w edytorze albo nic się nie dzieje, otwórz terminal i wpisz, zmieniając folder
   i numer wersji na swoje:

```bash
cd ~/Pobrane/Trail-T-Rex2-1.6.8
bash zainstaluj-linux.sh
```

Instalator potrzebuje programów `curl` i `tar`. Prawie każdy Linux je ma; jeśli nie, zainstaluj je, np.
`sudo apt install curl tar` (Ubuntu, Debian, Mint) albo `sudo dnf install curl tar` (Fedora).

## 4. Wybierz wersję i zaloguj się

1. Instalator zapyta: **1 – kolor**, **2 – monochrom**, **3 – Trail Pozycja**. Wpisz cyfrę i naciśnij **Enter**.
   - **Kolor:** kolorowe ikony i strzałki (np. pomarańczowa strzałka burzy, czerwone serce).
   - **Monochrom:** wszystko w ciepłej bieli, spokojniejsze.
   Obie mają te same funkcje i ten sam bursztynowy tryb nocny. Zawsze możesz zainstalować drugą później.
   - **Trail Pozycja** (dodatek, **polecany**): dzięki niemu działa domek na tarczy, czyli kierunek i odległość
     do bazy ([co robi](manual.md#strona-baza)), oraz pozycja GPS pod pinezką. Tarcza sama nie może czytać GPS-u.
     Najpierw zainstaluj tarczę (1 albo 2),
     a potem **uruchom instalator jeszcze raz**, wybierz **3** i zeskanuj drugi kod QR (kroki 4 i 5).
2. Instalator pokaże krótką listę przypomnień. Naciśnij **Enter**.
3. Za pierwszym razem otworzy się **przeglądarka** ze stroną logowania Zepp. Zaloguj się **tym samym kontem**
   co w aplikacji Zepp w telefonie. Jeśli pojawi się pytanie o urządzenie, wybierz **T-Rex 2**.
4. Po chwili w oknie instalatora pojawi się **kod QR** zbudowany ze znaków.
   Jeśli jest ucięty, powiększ okno albo zmniejsz czcionkę w terminalu.

## 5. Zeskanuj kod QR telefonem

1. W aplikacji Zepp wejdź w **Profil** → **Ustawienia** → **Tryb dewelopera** → **Skanuj**.
2. Skieruj aparat na kod QR w oknie instalatora.
3. Zostaw telefon i zegarek blisko siebie, aż Zepp skończy wysyłać tarczę.

## 6. Sprawdź, czy działa

- Tarcza **Trail** pojawi się na zegarku. Jeśli zegarek dalej pokazuje starą tarczę, przytrzymaj palec na tarczy
  i wybierz Trail z listy.
- Przez 10 sekund po wybudzeniu na dole na środku widać numer wersji, np. `v1.17.0`.
- Okno instalatora możesz teraz zamknąć.

Pierwsze godziny: strzałka trendu ciśnienia pojawia się po około 3 godzinach, a szacunek baterii w dniach po
około 6 godzinach noszenia. Dlaczego, wyjaśnia [instrukcja obsługi](manual.md#funkcje-terenowe).

---

## Aktualizacja do nowej wersji

1. Pobierz nową paczkę ze strony **[najnowszego wydania](https://github.com/htomasz/trex-2-trial/releases/latest)**
   i rozpakuj ją (krok 2).
2. Uruchom instalator z nowego folderu (krok 3), wybierz wersję i zeskanuj nowy kod QR (kroki 4 i 5).
   Potem uruchom instalator jeszcze raz i tak samo zaktualizuj dodatek Trail Pozycja (wybierz **3**).
   Od wersji 1.16.0 tarcza i dodatek współpracują, więc powinny mieć ten sam numer. Zapisana baza powinna zostać.
3. Sprawdź numer wersji na dole na środku.

Starej wersji nie trzeba usuwać: nowa ją zastępuje. Tryb dewelopera zostaje włączony, a logowanie zwykle też jest zapamiętane.
Co się zmieniło w każdej wersji, opisuje [lista zmian](https://github.com/htomasz/trex-2-trial/blob/main/CHANGELOG.md).
Żeby dostawać powiadomienia o nowych wersjach, kliknij na GitHubie **Watch** → **Custom** → **Releases**
(wymaga konta GitHub).

## Usuwanie

- **Tarcza z zegarka:** przytrzymaj palec na tarczy, wybierz inną; Trail usuniesz w aplikacji Zepp, w ustawieniach
  tarcz zegarka.
- **Narzędzia z komputera:** skasuj folder `%LOCALAPPDATA%\trail-watchface` (Windows) albo `~/.trail-watchface`
  (macOS, Linux). Pobrany folder `Trail-T-Rex2-X.Y.Z` też możesz skasować.

---

## Problemy z instalacją

| Co widzisz | Co zrobić |
| --- | --- |
| Windows: „System Windows ochronił ten komputer” | **Więcej informacji** → **Uruchom mimo to**. |
| macOS: „nie można otworzyć, bo pochodzi od niezidentyfikowanego dewelopera” | Prawy przycisk → **Otwórz**, albo **Ustawienia systemowe** → **Prywatność i ochrona** → **Otwórz mimo to**. |
| Linux: „Brak uprawnień” (*Permission denied*) albo plik otwiera się w edytorze | W terminalu: `bash zainstaluj-linux.sh` w rozpakowanym folderze. |
| „brakuje programu curl” (albo `tar`) | Zainstaluj go: `sudo apt install curl tar` albo `sudo dnf install curl tar`. |
| „nie ma internetu”, błąd pobierania | Sprawdź połączenie i zaporę. Instalator łączy się z `nodejs.org`, `registry.npmjs.org` i serwerami Zepp. Uruchom go ponownie. |
| Okno instalatora od razu się zamyka | Uruchom go z terminala (polecenia z kroku 3), wtedy widać komunikat błędu. |
| Przeglądarka się nie otworzyła albo logowanie się nie udaje | Zaloguj się tym samym kontem co w telefonie i uruchom instalator ponownie. |
| W Zepp nie ma „Tryb dewelopera” ani „Skanuj” | Wróć do kroku 1: 7 szybkich stuknięć w ikonę w **O aplikacji**. |
| Kod QR jest ucięty lub nieczytelny | Powiększ okno instalatora albo zmniejsz czcionkę. |
| Skanowanie działa, ale tarcza nie trafia na zegarek | Zegarek ma być połączony z telefonem (Bluetooth, zegarek obok), aplikacja Zepp otwarta. Spróbuj jeszcze raz. |
| Na zegarku jest stara wersja | Sprawdź numer na dole na środku. Upewnij się, że uruchamiasz instalator z **nowego** folderu. |

Nadal nie działa? Załóż zgłoszenie w [Issues](https://github.com/htomasz/trex-2-trial/issues) i dopisz system
komputera, numer wersji i treść błędu z okna instalatora. Problemy z samą tarczą (np. brak trendu ciśnienia)
opisuje [instrukcja obsługi](manual.md#rozwiązywanie-problemów).

---

## Instalacja z amazfitwatchfaces.com

Tarcza ma trafić także do serwisu [amazfitwatchfaces.com](https://amazfitwatchfaces.com/). Gdy tam będzie,
pojawi się tu link i opis instalacji z tego serwisu. Do tego czasu jedyną drogą jest instalator z GitHuba opisany
wyżej. Działa zawsze i daje najnowszą wersję.
