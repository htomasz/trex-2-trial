---
title: Instrukcja obsługi
lang: pl
other: /manual.en.html
---

# Trail · instrukcja obsługi

**Polski** · [English](manual.en.md) · [Strona główna](index.md)

Trail to tarcza na wyjazdy w teren dla zegarka **Amazfit T-Rex 2**. Pokazuje to, co liczy się
na szlaku i przy obozie: czas, pogodę z trendem ciśnienia, ile zostało światła dziennego,
baterię w dniach i aktywność. Wszystko jest duże i czytelne, a każde pole otwiera odpowiednią aplikację zegarka.

Instalacja i aktualizacja: [instrukcja instalacji krok po kroku](install.md).

- [Co jest na tarczy](#co-jest-na-tarczy)
- [Strefy dotyku](#strefy-dotyku)
- [Tryb nocny](#tryb-nocny)
- [Funkcje terenowe](#funkcje-terenowe)
- [Kolor czy monochrom](#kolor-czy-monochrom)
- [Bateria: jak tarcza oszczędza prąd](#bateria-jak-tarcza-oszczędza-prąd)
- [Ustawienia](#ustawienia)
- [Najczęstsze pytania](#najczęstsze-pytania)
- [COFNIJ, czyli powrót do tarczy](#cofnij-czyli-powrót-do-tarczy)
- [Strona BAZA: powrót przed zmrokiem](#strona-baza)
- [Strona TEREN](#strona-teren)
- [Strona NIEBO](#strona-niebo)
- [Czas na świecie](#czas-na-świecie)
- [Pozycja GPS (Trail Pozycja)](#pozycja-gps-trail-pozycja)
- [Diagnostyka](#diagnostyka)
- [Rozwiązywanie problemów](#rozwiązywanie-problemów)

---

## Co jest na tarczy

![Elementy tarczy z numerami](images/anatomy.png)

| Nr | Element | Co pokazuje |
| :-: | --- | --- |
| 1 | Pierścień sekund | 60 kresek. Kreska bieżącej sekundy jest o 25% dłuższa i pomarańczowa (w mono biała), więc widać ją też bez rozróżniania kolorów. Chodzi przez 10 sekund po włączeniu ekranu, potem znika, żeby oszczędzać baterię. |
| 2 | Bateria | Ikona, procent i szacunek **na ile dni** wystarczy (`~9 dni`). |
| 3 | Ciśnienie | Ciśnienie w hPa (bez napisu „hPa” od 1.13.0) i **strzałka trendu** z ostatnich 3 godzin. |
| 4 | Pogoda | Ikona pogody i temperatura. |
| 5 | UV / noc | W dzień indeks UV (0–11+). Po zmierzchu cywilnym zamiast UV: **ikona księżyca, słowo `noc` i najniższa temperatura tej nocy** (`noc -4°`, żeby nie pomylić jej z temperaturą teraz), a gdy spadnie do 0° lub niżej, **płatek śniegu** (przymrozek: woda zamarznie, ubierz się cieplej). Bierze najniższą temperaturę z prognozy dobowej (po zmierzchu z jutrzejszej), więc to przybliżenie. |
| 6 | Do zmierzchu / do świtu | W dzień czas do zmierzchu cywilnego (`2h57`, słońce pod horyzontem), w nocy czas do świtu cywilnego (`14h02` z ikoną wschodzącego słońca). Po dotknięciu **WYCHODZĘ** na [stronie BAZA](#strona-baza): flaga i czas do zawrócenia. |
| 7 | Faza księżyca | Aktualna faza księżyca z zegarka (30 obrazków, zmienia się sama co dzień). Dotknięcie otwiera [stronę TEREN](#strona-teren). [Jak wygląda](#faza-księżyca). |
| 8 | Godziny | Duże, pogrubione cyfry. |
| 9 | Minuty | Duże, pogrubione cyfry. |
| 10 | Alarm | Ikona budzika, gdy alarm jest włączony, a pod nią godzina najbliższego alarmu (godzina nad minutami). |
| 11 | Dzień tygodnia i data | Np. `PN 05/12/26` (`PN WT SR CZ PI SO NE`; na zegarku po angielsku `MO`…`SU`). Od 1.10.0 w miejscu godzin wschodu i zachodu słońca: odliczanie (nr 6) mówi, ile zostało światła, a godziny wschodu i zachodu pokazuje aplikacja Słońce i księżyc (dotknij odliczania). W trakcie wyprawy data przesuwa się w lewo, a za nią jest stoper i czas od startu (`⏱1h57`). Po wybraniu miasta na mapie data jest bez roku, a za nią globus i [czas w tym mieście](#czas-na-świecie). |
| 12 | Kroki | Kroki dzisiaj, w tysiącach: `8.3K` to 8300 kroków, `0.1K` to 100, `1K` to 1000. Poniżej 100 kroków dokładna liczba. Zawsze zaokrąglone w dół, więc nigdy nie pokazuje więcej, niż przeszedłeś. Pełną liczbę pokazuje aplikacja po dotknięciu. |
| 13 | Tętno | Ostatni pomiar tętna (uderzeń na minutę). Bez napisu „bpm”, ikona serca mówi, co to jest. |
| 14 | Wysokość | Wysokość n.p.m. w metrach (bez litery „m”, ikona góry mówi, co to jest), tak jak liczy ją zegarek z ciśnienia. Bez kalibracji może być zła, nawet ujemna: zobacz [Rozwiązywanie problemów](#rozwiązywanie-problemów). Poniżej -30 m na ikonie góry pojawia się **`?` w kółku**: wysokość nie jest skalibrowana. |
| 15 | Wersja | Mały numer wersji na dole na środku, np. `v1.19.0`. Widać go 10 s po wybudzeniu, potem znika. |
| 16 | Kompas | Ikona kompasu na środku pigułki kroków. Dotknięcie otwiera systemową aplikację Kompas. |
| 17 | Słońce na łuku | Pod księżycem, symetrycznie do niego. Łuk nad linią horyzontu, a na nim kropka słońca: rano nisko z lewej, w południe na szczycie, przed zachodem nisko z prawej (ile dnia minęło). Po zachodzie gwiazdka (Gwiazda Polarna). Bez danych pogodowych sam łuk. Dotknięcie otwiera [stronę NIEBO](#strona-niebo). |
| 18 | Domek | Na prawym końcu pigułki kroków. Otwiera [stronę BAZA](#strona-baza): droga powrotna do obozu lub auta i odliczanie, żeby wrócić przed zmrokiem. |

Na brzegu jest tylko litera **N**: oznacza górę tarczy. Od 1.13.0 nie ma liter E, S, W, bo wyglądały jak kompas, a tarcza nie wie, gdzie jest północ.
Tarcza sama nie mierzy kierunku, bo ciągły pomiar magnetometrem zjada baterię. Gdy potrzebujesz kompasu,
dotknij ikony kompasu w pigułce kroków: otworzy się systemowa aplikacja Kompas.

### Faza księżyca

<img src="images/moon-phases.png" width="540" alt="Ikona fazy księżyca przez miesiąc: nów, sierp, I kwadra, pełnia, III kwadra, sierp, nów">

Od lewej: nów, rosnący sierp, I kwadra, garb, **pełnia**, garb, III kwadra, malejący sierp, nów.
Ikona pokazuje prawdziwą fazę z zegarka, bez napisów i procentów. **Przy nowiu wygląda jak puste kółko** z bardzo cienkim
sierpem (albo bez niego): to poprawne, nie błąd. Ile księżyca świeci w procentach, pokazuje strona [NIEBO](#strona-niebo).

## Strefy dotyku

![Strefy dotyku](images/color-zones.png)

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
| kroki (lewa część pigułki) | Aktywność dzisiaj | 160 × 54 |
| ikona kompasu (środek pigułki) | Kompas | 75 × 54 |
| domek (prawy koniec pigułki) | Strona BAZA: powrót do obozu lub auta | 95 × 54 |
| tętno | Tętno | 141 × 62 |
| wysokość | Barometr / wysokościomierz | 141 × 62 |
| fazę księżyca | Strona TEREN, a z niej pozycja GPS, latarka i diagnostyka (powrót: COFNIJ) | 72 × 44 |
| słońce na łuku pod księżycem | Strona NIEBO (powrót: COFNIJ) | 72 × 68 |

Tarcza ma 454 × 454 px. Strefy się nie nakładają, a między sąsiednimi wierszami są najwyżej 2 px przerwy, więc dotyk
między wierszami prawie zawsze coś otwiera. Testy pilnują przy każdej zmianie, że strefy się nie nakładają i że ta tabela zgadza się z kodem.

Strefy na dole (kroki, kompas, domek, tętno, wysokość) są duże i sięgają prawie do brzegu tarczy,
żeby łatwo było w nie trafić w rękawicach. Cienkie wiersze tekstu też mają wysokie strefy (co najmniej 48 px):
UV (pod lewą połową pigułki) to jedna strefa, czas do zmierzchu (pod prawą połową, otwiera Słońce, z godzinami wschodu i zachodu) druga, a cały wiersz z dniem tygodnia i datą trzecia. Ikona alarmu tylko informuje, nie reaguje na dotyk.

## Tryb nocny

| Po wybudzeniu | Po dotknięciu ekranu |
| :-: | :-: |
| ![Tryb nocny](images/color-night.png) | ![Cała tarcza w bursztynie](images/color-night-full.png) |

Od wersji 1.10.0 noc liczy się od słońca, a nie od zegara. Tarcza jest wtedy **bursztynowa** (ciepły pomarańcz, bez niebieskiego światła):

- **Od zmierzchu cywilnego do 22:00**: cała tarcza w bursztynie, ze wszystkimi danymi i strefami dotyku.
  Wieczorem w obozie widzisz wszystko, a oczy przyzwyczajają się do ciemności.
- **Od 22:00 do świtu cywilnego**: po wybudzeniu widać tylko procent baterii, godzinę, datę i, jeśli masz zapisaną bazę, przycisk **DO BAZY**.
  Przycisk od razu pokazuje, w którą stronę iść do bazy ([jak ją zapisać](#strona-baza)).
  **Jedno dotknięcie** ekranu poza przyciskiem pokazuje całą tarczę w tym samym kolorze. Strefy dotyku działają normalnie.
  Gdy ekran zgaśnie, przy następnym wybudzeniu znowu są tylko bateria, czas i data (oraz przycisk DO BAZY).
- **COFNIJ** na każdej stronie wraca do całej bursztynowej tarczy, a nie do ekranu z samą godziną.
- Wszystkie mniejsze napisy w bursztynie są lekko pogrubione, żeby wyglądały tak jasno jak godzina.
- O świcie cywilnym wracają normalne kolory.
- Gdy zegarek nie ma danych pogodowych (brak godzin wschodu i zachodu), działa stary tryb: bursztyn od 22:00 do 6:00.

### Dlaczego bursztyn, a nie czerwień

- **Czytelność przede wszystkim.** Czysta czerwień najlepiej chroni wzrok w ciemności, ale na małym ekranie jest ciemna:
  drobniejsze napisy były nieczytelne, nawet w okularach. Bursztyn jest wielokrotnie jaśniejszy dla oka,
  więc wszystko da się przeczytać, a każda wartość ma pełną jasność.
- **Wzrok w ciemności.** Bursztyn nie ma niebieskiego światła, które najmocniej psuje widzenie po zmroku i rozbudza.
  Oślepia dużo mniej niż biały ekran, choć trochę bardziej niż czysta czerwień.
- **Zwierzęta.** Jelenie, sarny, dziki i lisy widzą najlepiej niebieski i ultrafiolet, dobrze zielony, a czerwień najsłabiej.
  Bursztyn widzą lepiej niż czerwień, ale słabiej niż biel, bo nie ma w nim niebieskiego. Ekran jest mały i świeci kilka sekund.
- **Bateria.** Na AMOLED świeci tylko to, co narysowane. Bursztyn nie zapala niebieskich subpikseli,
  więc cała tarcza nocą zużywa około **30% mniej energii ekranu** niż kolorowa (szacunek z obrazu tarczy),
  a sam ekran z godziną i datą około 60% mniej. W nocy patrzysz po kilka sekund, więc realnie to ułamek procenta baterii.
- **Daltonizm.** Bursztyn jest jasny dla każdego rodzaju daltonizmu, także dla osób z protanopią, które słabo widzą
  czystą czerwień. Tarcza nigdy nie przekazuje informacji samym kolorem: ostrzeżenie burzowe to strzałka z dwoma grotami,
  a bieżąca sekunda to dłuższa kreska.

> Wskazówka: w nocy możesz też wyłączyć w zegarku podnoszenie nadgarstka (Ustawienia → Wyświetlacz),
> wtedy ekran zapala się tylko po naciśnięciu przycisku.

Źródła: [Penn State Deer Research: wzrok jeleni](https://www.deer.psu.edu/the-eyes-have-it/),
[Newman i D'Angelo 2024, *Animals*: wzrok jeleniowatych](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854973).

## Funkcje terenowe

### Trend ciśnienia (nr 3)

| Strzałka | Znaczenie |
| :-: | --- |
| ↑ | Ciśnienie rośnie o 1 hPa lub więcej w 3 godziny. Zwykle poprawa pogody. |
| → | Bez większych zmian. |
| ↓ | Spada o 1–3 hPa w 3 godziny. Pogoda może się pogorszyć. |
| **↓ z dwoma grotami** | Spada o **3 hPa lub więcej** w 3 godziny. Klasyczne ostrzeżenie przed burzą lub silnym wiatrem: znajdź schronienie. Tarcza przy tym nie wibruje: wibrację daje dzwonek w aplikacji Barometr (niżej). |

Zegarek nie podaje tarczy historii ciśnienia, więc tarcza zapisuje odczyty sama, za każdym razem, gdy na nią patrzysz
(nie częściej niż co 10 minut). Przez pierwsze około 3 godziny po instalacji zamiast strzałki widać ikonę barometru.

Uwaga: barometr mierzy też zmianę wysokości. Gdy idziesz pod górę, ciśnienie spada, choć pogoda się nie zmienia.
Dlatego gdy w ostatnich 30 minutach ciśnienie zmieniło się o więcej niż 1,5 hPa (zwykle to marsz pod górę albo w dół),
tarcza zamiast strzałki pokazuje **ikonę barometru**: podejście nie wygląda wtedy jak burza. Strzałka wraca, gdy stoisz
w miejscu. Trend jest najbardziej wiarygodny w obozie.

Ostrzeżenie burzowe to **strzałka z dwoma grotami**, nie tylko inny kolor (w kolorze jest jeszcze pomarańczowa).
Rozpoznasz ją w monochromie, w nocy w bursztynie i przy daltonizmie.

### Czas do zmierzchu i do świtu (nr 6)

Od wersji 1.8.0 tarcza liczy do **zmierzchu cywilnego**, a nie do zachodu słońca. Zmierzch cywilny to chwila,
gdy słońce jest 6° pod horyzontem: na otwartym terenie da się jeszcze iść i pracować bez latarki, potem robi się ciemno.
W Polsce to zwykle 35–60 minut po zachodzie (najdłużej w czerwcu).

| Kiedy | Ikona | Co znaczy |
| --- | --- | --- |
| od świtu do zmierzchu cywilnego | słońce tuż pod linią horyzontu | `2h57` do zmierzchu: ile światła zostało na dojście do obozu, rozbicie namiotu czy zebranie drewna |
| po zmierzchu i przed świtem | wschodzące słońce (pół słońca nad horyzontem) | `14h02` do świtu cywilnego: ile jeszcze potrwa noc |

Zegarek nie podaje tarczy pozycji GPS. Tarcza bierze godziny wschodu i zachodu z danych pogodowych z telefonu,
z długości dnia wylicza przybliżoną szerokość geograficzną, a z niej zmierzch i świt cywilny (dokładność około 1–2 minut).
Przez około 3 tygodnie wokół równonocy (marzec, wrzesień) długość dnia nie zdradza szerokości; wtedy tarcza używa
ostatnio wyliczonej (domyślnie 50°, środek Polski).
W lesie i w dolinach robi się ciemno wcześniej. Za kołem podbiegunowym, gdy słońce nie wschodzi albo nie zachodzi, pole jest puste.

### Bateria w dniach (nr 2)

`~9 dni` to **szacunek** na podstawie tego, jak szybko bateria spadała od ostatniego ładowania
(co najmniej 6 godzin, najwyżej ostatnia doba). Gdy zmienisz sposób używania zegarka (np. włączysz GPS),
szacunek dopasuje się po kilku godzinach. Po naładowaniu liczenie zaczyna się od nowa.
Poniżej 2 dni szacunek się chowa: wtedy patrz na procenty i naładuj zegarek.

## Język

Gdy zegarek jest ustawiony na **polski**, napisy na tarczy są po polsku. Przy **każdym innym języku** są po angielsku:
`GO BACK NOW` zamiast `WRACAJ TERAZ`, `~9 days` zamiast `~9 dni`, a strony TEREN, NIEBO, diagnostyka i latarka po angielsku.
Tarcza sprawdza język przy starcie. Po zmianie języka w zegarku wróć do tarczy albo wybierz ją jeszcze raz.
Ten opis (kroki, nazwy wierszy) używa napisów polskich; angielskie znaczą to samo.

## Kolor czy monochrom

| Kolor | Monochrom |
| :-: | :-: |
| ![Kolor](images/color-day.png) | ![Monochrom](images/mono-day.png) |

Obie wersje mają ten sam układ i te same funkcje. **Kolor** wyróżnia ikony (limonkowe akcenty, czerwone serce,
pomarańczowa sekunda i ostrzeżenie burzowe). **Monochrom** jest spokojniejszy, w odcieniach piasku i bieli.
Wersję wybierasz w instalatorze. Możesz mieć obie i przełączać je w zegarku.

## Bateria: jak tarcza oszczędza prąd

- Czarne tło: na ekranie AMOLED czarne piksele nie świecą i nie zużywają prądu.
- Cienkie kontury zamiast dużych, jasnych powierzchni.
- Pierścień sekund chodzi tylko przez 10 sekund po włączeniu ekranu (w nocy dopiero po dotknięciu), potem znika,
  a czas do zmroku, trend i bateria odświeżają się raz na minutę.
- Dodatkowe dane (trend, zmrok lub wschód, dni baterii) liczone są raz na minutę, tylko gdy ekran jest włączony.
- Kompas tylko jako skrót do aplikacji (magnetometr nie działa w tle) i brak tła z mapą.
- **Poniżej 20% baterii tarcza oszczędza sama**, bez żadnych ustawień: nie ma pierścienia sekund, a strony TEREN i NIEBO
  nie trzymają włączonego ekranu (gasną jak tarcza). Trail Pozycja wyłącza wtedy GPS zaraz po złapaniu pozycji
  i pokazuje `! bateria 18%`.

## Ustawienia

Tarcza nie ma menu ustawień na zegarku. Kilka wartości można zmienić na początku pliku
`src/watchface/index.js`, a potem zbudować i zainstalować tarczę ponownie (opis w [CONTRIBUTING.md](https://github.com/htomasz/trex-2-trial/blob/main/CONTRIBUTING.md)):

| Ustawienie | Domyślnie | Co zmienia |
| --- | --- | --- |
| `NIGHT_START_HOUR`, `NIGHT_END_HOUR` | 22, 6 | Od tej godziny do świtu po wybudzeniu sam czas i data; bez danych o słońcu: godziny całego trybu nocnego |
| `TREND_HOURS` | 3 | Z ilu godzin liczony jest trend ciśnienia |
| `TREND_STEADY_HPA` | 1 | Zmiana, poniżej której trend to → |
| `FAST_FALL_HPA` | 3 | Spadek, od którego strzałka ma dwa groty |
| `STORM_VIBRATE` | `false` | Wibracja tarczy przy nowym ostrzeżeniu burzowym (`true` włącza; lepiej użyć dzwonka w aplikacji Barometr) |
| `SECONDS_RUN_S` | 10 | Ile sekund chodzi pierścień sekund po włączeniu ekranu (`0` = cały czas) |
| `VERSION_SHOW_S` | 10 | Ile sekund po włączeniu ekranu widać numer wersji na dole na środku (`0` = wcale) |
| `BATTERY_MIN_HOURS` | 6 | Po ilu godzinach od ładowania pokazać dni baterii |
| `APPS` | | Aplikacje otwierane przez strefy dotyku |

## Najczęstsze pytania

**Czy zegarek ostrzeże mnie przed burzą, gdy na niego nie patrzę?**
Tarcza nie, ale zegarek tak. Tarcza działa tylko przy włączonym ekranie i liczy ciśnienie z wysokości barometrycznej,
więc pokazuje tylko strzałkę z dwoma grotami i nie wibruje (od 1.9.12; wcześniej zmiana kalibracji wysokości dała
fałszywy alarm przy stałym ciśnieniu 1021 hPa). Wibrację przy burzy daje **alarm burzowy zegarka**: otwórz aplikację **Barometr** (dotknij ciśnienia na tarczy) i włącz **dzwonek** na dole. Ten alarm liczy prawdziwe ciśnienie i działa też przy wygaszonym ekranie.

**Dlaczego pierścień sekund znika?**
Żeby oszczędzać baterię. Chodzi przez 10 sekund po włączeniu ekranu, bo tyle zwykle trwa spojrzenie.
Możesz to zmienić w `SECONDS_RUN_S` (`0` = cały czas).

**Jak sprawdzić, która wersja jest na zegarku?**
Zaraz po włączeniu ekranu (w nocy: po dotknięciu ekranu), przez 10 sekund, na dole na środku widać mały napis,
np. `v1.6.8`. Znika razem z pierścieniem sekund.
Instalator też wypisuje wersję, np. `[Trail Mono - 1.6.8]`.

**Czy tarcza działa bez telefonu?**
Tak. Czas, sekundy, bateria, kroki, tętno, wysokość, ciśnienie i trend działają bez telefonu.
Pogoda, UV, wilgotność, wschód, zachód i czas do zmroku lub wschodu pochodzą z ostatniej synchronizacji z telefonem,
więc na dłuższym wyjeździe bez zasięgu mogą być nieaktualne.

**Czy tarcza zbiera moje dane?**
Nie. Tarcza nie ma dostępu do internetu. Na zegarku zapisuje tylko swoje odczyty ciśnienia i baterii z ostatniej doby.

**Czy działa z Always-On Display?**
Tarcza jest zaprojektowana bez trybu AOD, żeby oszczędzać baterię.

**Czy zadziała na innym zegarku Amazfit?**
Nie bez zmian: układ jest dopasowany do okrągłego ekranu 454×454 T-Rex 2.

**Dlaczego data jest w formacie 05/12/26?**
Przy dużych cyfrach pełna data nie mieści się między godzinami wschodu i zachodu słońca.

## COFNIJ, czyli powrót do tarczy

Na każdej stronie, zawsze w tym samym miejscu (na dole na środku), jest przycisk **← COFNIJ**. Wraca do pełnej tarczy: w dzień
zwykłej, w nocy bursztynowej ze wszystkimi danymi.

- Na stronach tarczy (TEREN, NIEBO, BAZA, diagnostyka, latarka) wystarczy też dotknąć obok przycisków.
- W dodatku Trail Pozycja (pozycja, DO BAZY, zapis i usuwanie bazy) to samo robi **przesunięcie palcem w prawo**.
  Dotknięcie obok przycisku mierzy tam pozycję od nowa.
- Gdy nic nie zrobisz, ekran sam zgaśnie. Przy następnym wybudzeniu widać tarczę, a od 22:00 do świtu ekran nocny.
  Wyjątek: do 5 minut po otwarciu Trail Pozycja z tarczy jest to raz pełna tarcza.

## Strona BAZA

Baza to miejsce, do którego chcesz wrócić: obóz, namiot, auto na parkingu, schronisko. Zapisujesz ją **raz**, a potem
zegarek w każdej chwili powie, w którą stronę do niej iść.

**Dotknij domku** na prawym końcu pigułki kroków. Zobaczysz trzy duże przyciski i jeden mały:

| Przed wyjściem | W drodze | Noc |
| :-: | :-: | :-: |
| <img src="images/base.png" width="240" alt="Strona BAZA: ciemno za 2h57, przyciski DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU, USUŃ BAZĘ"> | <img src="images/base-trip.png" width="240" alt="Strona BAZA w drodze: wracaj za 0h30, przyciski DO BAZY, JUŻ W BAZIE, ZAPISZ BAZĘ TU, USUŃ BAZĘ"> | <img src="images/base-night.png" width="240" alt="Strona BAZA nocą, bursztynowa: świt za"> |

| Przycisk | Kiedy go dotknąć | Co się stanie |
| --- | --- | --- |
| **ZAPISZ BAZĘ TU** | raz, spokojnie, gdy stoisz w obozie albo przy aucie | zegarek łapie GPS i zapamiętuje to miejsce na stałe, także na kolejne dni |
| **WYCHODZĘ** | gdy ruszasz w teren | zaczyna się odliczanie: tarcza powie, kiedy zawrócić, żeby wrócić przed zmrokiem. Działa od razu, nie czeka na GPS |
| **DO BAZY** | gdy chcesz wracać albo nie wiesz, gdzie jest obóz | zegarek łapie GPS i pokazuje kierunek, odległość i czas |
| **JUŻ W BAZIE** | gdy wrócisz (zastępuje WYCHODZĘ) | odliczanie się kończy, zapisana baza zostaje |
| **USUŃ BAZĘ** (mały, pod spodem) | gdy baza nie jest już potrzebna | zegarek zapyta, zanim ją skasuje |

**Przykład.** W piątek rozbijasz namiot: domek, **ZAPISZ BAZĘ TU**. W sobotę idziesz na grzyby: domek, **WYCHODZĘ**.
Tarcza odlicza i w porę powie WRACAJ TERAZ. Zgubiłeś kierunek? Domek, **DO BAZY**. W obozie: domek, **JUŻ W BAZIE**.
W niedzielę baza dalej jest zapisana.

Przyciski **DO BAZY**, **ZAPISZ BAZĘ TU** i **USUŃ BAZĘ** potrzebują dodatku **Trail Pozycja** (tarcza sama nie może czytać GPS-u).
Jeśli po dotknięciu nic się nie otwiera albo widać `brak Trail Pozycja`, zainstaluj go:
[instalacja, wybierz 3](install.md#4-wybierz-wersję-i-zaloguj-się). **WYCHODZĘ** działa bez dodatku.

**← COFNIJ** na dole wraca do tarczy ([na każdej stronie tak samo](#cofnij-czyli-powrót-do-tarczy)).

### Zapisz bazę

<p align="center"><img src="images/position-save.png" width="880" alt="Zapis bazy: szukam GPS, zostań tu chwilę; BAZA ZAPISANA; MASZ JUŻ BAZĘ, zastąpić ją, przyciski ZASTĄP i ZOSTAW; BRAK GPS, baza nie zapisana"></p>

1. Stań na otwartym terenie w miejscu, do którego chcesz wracać. Domek, **ZAPISZ BAZĘ TU**.
2. Poczekaj, aż `szukam GPS` zmieni się w `BAZA ZAPISANA`. Zegarek zapisuje tylko potwierdzoną pozycję.
3. Baza jest jedna i zostaje, dopóki nie zapiszesz nowej. Gdy stara jest w innym miejscu, zegarek najpierw zapyta:
   **ZASTĄP** albo **ZOSTAW**. Przypadkowe dotknięcie jej nie skasuje.
4. `BRAK GPS`: przez 3 minuty nie było sygnału i nic się nie zapisało (stara baza zostaje). Wyjdź spod drzew
   i dotknij ekranu, żeby spróbować jeszcze raz.

### Usuń bazę

<p align="center"><img src="images/base-delete.png" width="220" alt="USUNĄĆ BAZĘ? zegarek ją zapomni, przyciski USUŃ i ZOSTAW"> <img src="images/position-delete.png" width="220" alt="BAZA USUNIĘTA"></p>

Domek, mały przycisk **USUŃ BAZĘ** pod dużymi. Zegarek zapyta: **USUŃ** albo **ZOSTAW**. Nie potrzebuje GPS-u.
Usuniętej bazy nie da się przywrócić. Żeby tylko zmienić miejsce, nie musisz jej usuwać: w nowym miejscu dotknij
ZAPISZ BAZĘ TU.

### Wychodzę: żeby wrócić przed zmrokiem

Po dotknięciu **WYCHODZĘ** zegarek dzieli czas do zmierzchu na pół: połowa na drogę tam, połowa na powrót.

- Na stronie BAZA widać `wracaj za 1h28`. Przed wyjściem było tam `ciemno za 2h57` (w nocy `świt za …`).
- Gdy czas minie, napis zmienia się na `wracaj teraz`.
- Po zmierzchu widać `liczę tylko za dnia`: w nocy nie ma do czego odliczać.

**Na tarczy głównej** widać to bez otwierania strony:

| Przed zawróceniem | Po czasie zawracania |
| :-: | :-: |
| <img src="images/trip.png" width="220" alt="Flaga i 0h30 w rzędzie UV"> | <img src="images/trip-back.png" width="220" alt="WRACAJ TERAZ zamiast ciśnienia i pogody"> |
| w rzędzie UV flaga i czas do zawrócenia (`0h30`) zamiast czasu do zmierzchu, a data przesuwa się w lewo i za nią stoi **stoper i czas od wyjścia** (`⏱2h15`) | pigułka ciśnienia i pogody zmienia się na pełne, jasne **WRACAJ TERAZ**; w rzędzie UV znów czas do zmierzchu (ile światła zostało na powrót) |

Gdy tarcza pierwszy raz pokaże WRACAJ TERAZ, zegarek **zaczyna wibrować i wibruje, dopóki go nie uciszysz**
(tylko raz na wyprawę, tak jak budzik). **Jak wyłączyć wibrację: przytrzymaj palec na tarczy.** Potem wróć do Trail.
Tarcza zegarka nie działa w tle, więc wibracja przychodzi przy pierwszym spojrzeniu na zegarek po czasie zawracania,
a nie dokładnie o tej godzinie.

Odliczanie zakłada, że powrót trwa tyle co droga tam. Po zejściu w dół, z ciężkim plecakiem albo zimą zawróć wcześniej.
Zapomniałeś dotknąć **JUŻ W BAZIE**? O północy odliczanie kończy się samo.

### Do bazy: w którą stronę iść

<p align="center"><img src="images/position-base.png" width="880" alt="DO BAZY: 226°, południowy zachód, 2.2 km, wracaj za 0h30; WRACAJ TERAZ, 1h10 do zmierzchu; 4.2 km, ! NIE ZDĄŻYSZ; w nocy na bursztynowo, 7h50 do świtu"></p>

Domek, **DO BAZY**. W nocy jeszcze szybciej: przycisk **DO BAZY** jest od razu pod godziną i datą,
ale tylko wtedy, gdy masz zapisaną bazę.

> **Przycisk nocny się nie zgadza?** Tarcza nie widzi samej bazy (trzyma ją dodatek Trail Pozycja), więc zapamiętuje, co
> dotknąłeś na stronie BAZA. Baza jest, a przycisku nie ma (np. zapisana w starszej wersji tarczy): dotknij raz domku i DO BAZY.
> Przycisk jest, a bazy nie ma (np. zapis się nie udał, bo nie było GPS): dotknij domku, USUŃ BAZĘ i USUŃ.

| Co widać | Co znaczy |
| --- | --- |
| `226°` | **Azymut**: kierunek do bazy w stopniach. 0° to północ, 90° wschód, 180° południe, 270° zachód. |
| `południowy zachód` | To samo słowami. |
| `2.2 km, zmierzono 14:15` | Odległość w linii prostej i godzina pomiaru. Po kilku minutach marszu **dotknij ekranu**, żeby zmierzyć od nowa. |
| `wracaj za` | Ile zostało do zawrócenia (gdy dotknąłeś WYCHODZĘ). |
| `WRACAJ TERAZ` | Pora zawracać; pod spodem, ile zostało do zmierzchu. |
| `! NIE ZDĄŻYSZ` | Droga do bazy zajmie dłużej, niż zostało światła. Pokazuje się też bez dotknięcia WYCHODZĘ. Przygotuj latarkę. |
| `do świtu` | Po zmierzchu: ile zostało do rana (do północy, gdy dotknąłeś WYCHODZĘ). |
| `jesteś przy bazie` | Jesteś bliżej niż 30 m: tak blisko GPS nie umie wskazać kierunku. |

**Jak iść w tym kierunku.** Dotknij ikony kompasu na tarczy i obracaj się, aż kompas pokaże tę samą liczbę. Idź przed
siebie, omijaj przeszkody i co kilka minut mierz od nowa. Bez kompasu: strona [NIEBO](#strona-niebo) pokazuje kierunek
cienia. To linia prosta, a nie trasa: zegarek nie zna rzek, urwisk ani ścieżek.

Szczegóły: stopnie są od północy geograficznej. W Polsce kompas magnetyczny pokazuje północ około 5–7° na wschód od niej;
na kilku kilometrach to kilkaset metrów różnicy, więc przy kompasie igłowym odejmij tę różnicę od azymutu. Czas dojścia do
ostrzeżenia to odległość razy 1,3 (ścieżki kręcą) w tempie 4 km/h; pod górę będzie dłużej. Zmierzch (cywilny: słońce 6°
pod horyzontem) zegarek liczy z Twojej pozycji.

## Strona TEREN

| Kolor | Noc |
| :-: | :-: |
| <img src="images/terrain.png" width="280" alt="Strona TEREN: ciśnienie 24 h, spada 3.4 hPa, przewyższenie dnia, jasno do, zmierzch za, pogoda na 3 dni, okrągłe przyciski"> | <img src="images/terrain-night.png" width="280" alt="Strona TEREN nocą, bursztynowa"> |

**Dotknij fazy księżyca** (z lewej strony godziny). **← COFNIJ** wraca do tarczy; strona
zamyka się też sama, gdy ekran zgaśnie. Póki strona jest otwarta, ekran nie gaśnie (najwyżej przez minutę, żeby
oszczędzać baterię); po powrocie do tarczy wraca zwykły czas wygaszania z ustawień zegarka. Tak samo strony NIEBO i BAZA.

| Wiersz | Co znaczy |
| --- | --- |
| `ciśnienie 24 h`, pod spodem `spada 3.4 hPa` | O ile zmieniło się ciśnienie od najstarszego zapisanego odczytu (najwyżej sprzed 24 h; w tytule, z ilu godzin), słowami: `spada`, `rośnie` albo `stałe` (mniej niż 1 hPa). Na początku `zbieram odczyty`. Tylko zmiana, bo na T-Rex 2 tarcza liczy ciśnienie z wysokości (patrz niżej), a sama wartość zależy od kalibracji wysokości. Szybki spadek (3 hPa w 3 h i więcej) to klasyczna zapowiedź burzy. Od 1.12.0 nie ma wykresu: miał dziury (tarcza zapisuje ciśnienie tylko przy włączonym ekranie), a pełny wykres jest w aplikacji Barometr. |
| `w górę 412, w dół 380 m` | Przewyższenie dnia z wysokości barometrycznej (liczone przy włączonym ekranie, zmiany od 5 m). Zmiana pogody też zmienia wysokość barometryczną (około 8 m na 1 hPa), więc to szacunek. Gdy siedzisz w miejscu, zostaje 0 m. Do 1.11.0 było na stronie NIEBO. |
| `dziś najwyżej 1245 m` | Najwyższa wysokość dzisiaj, tak jak podaje ją zegarek (ujemna = wysokość nieskalibrowana, patrz Rozwiązywanie problemów). |
| `jasno do 16:14` | Godzina zmierzchu cywilnego; w nocy `jasno od 07:02` (świt cywilny). |
| `zmierzch za 2h57` | Ile światła zostało; w nocy `świt za …`. Kiedy zawrócić, podpowiada [strona BAZA](#strona-baza). |
| `sb nd pn`, `1°/-4°` | Prognoza na dziś i 2 kolejne dni: najwyższa / najniższa temperatura. |
| `! zimno i mokro` | Ostrzeżenie (żółta pigułka z `!`): w prognozie na dziś deszcz, deszcz ze śniegiem albo mokry śnieg, a najwyżej 10°. To najczęstsza droga do wychłodzenia. Tarcza nie umie odczytać obecnej temperatury ani wilgotności jako liczb (to tylko systemowe obrazki), dlatego bierze prognozę dobową. |
| `! w nocy mróz -6°` | Najniższa temperatura tej nocy z prognozy wynosi 0° lub mniej (przed zmierzchem dzisiejsza, po zmierzchu jutrzejsza). |
| `! upał` | Najwyższa temperatura dziś 30° lub więcej (do zmierzchu). |
| `wilgotność 82%` | Gdy nie ma żadnego ostrzeżenia ani starej prognozy: wilgotność powietrza (od 1.13.0 tutaj, nie na tarczy). |
| `stara prognoza (30 h)` | Ostrzeżenie: prognoza nie zmieniła się od 30 godzin (pokazuje się po dobie bez zmian), czyli telefon dawno nie połączył się z zegarkiem i dni prognozy mogą być stare. Przy połączonym telefonie prognoza zmienia się co najmniej raz dziennie. Zegarek nie podaje godziny synchronizacji, więc tarcza liczy od chwili, w której pierwszy raz zobaczyła tę prognozę na stronie TEREN (to przybliżenie, raczej za krótkie niż za długie). Gdy prognoza jest świeża, wiersza nie ma. SpO2 od 1.12.0 nie ma: na T-Rex 2 zwykle pokazywało `--`, a poniżej ~2500 m nie daje żadnej decyzji. |

Ostrzeżenia, stara prognoza i wilgotność są w jednym miejscu, pod pogodą: zawsze jedno naraz, najważniejsze
(najpierw zimno i mokro, potem mróz, potem upał, potem stara prognoza). Bez porad: tylko co się dzieje.

Przyciski (same ikony, bez napisów, żeby nic się nie przewijało):

| Ikona | Co robi |
| --- | --- |
| pinezka (z lewej) | Otwiera dodatek **Trail Pozycja**: Twoja pozycja GPS dużymi cyframi. Dodatek trzeba zainstalować osobno, patrz [Pozycja GPS](#pozycja-gps-trail-pozycja). |
| latarka (z prawej) | Ekran-latarka przez 2 minuty (tarcza nie może otworzyć systemowej latarki, więc rysuje własną). W dzień biały na pełnej jasności; przycisk **NOC** u góry zmienia go na **bursztynowy, przyciemniony do 20%**, a **BIAŁA** z powrotem na biały. Po zmierzchu cywilnym latarka startuje od razu w bursztynie: biały błysk oślepia w ciemności na kilka minut, a bursztyn wystarcza do mapy i plecaka. Przycisk **SOS** (zawsze biały, pełna jasność) miga ekranem `··· — — — ···` w rytmie alfabetu Morse'a, aż dotkniesz ekranu. **COFNIJ** (albo dotknięcie w dowolnym innym miejscu) gasi latarkę i przywraca Twoją jasność; gaśnie też razem z ekranem. Obrazek: [flashlight.png](images/flashlight.png). |
| „i” (na dole, obok COFNIJ) | Otwiera [diagnostykę](#diagnostyka). |

W nocy (od zmierzchu cywilnego) strona jest bursztynowa jak cała tarcza.

## Strona NIEBO

| Kolor | Noc |
| :-: | :-: |
| <img src="images/sky.png" width="280" alt="Strona NIEBO: tarcza kierunków ze słońcem, południe słoneczne, księżyc, całkiem ciemno o"> | <img src="images/sky-night.png" width="280" alt="Strona NIEBO nocą, bursztynowa"> |

Otwierasz ją, dotykając słońca pod księżycem na tarczy (nr 17). Wszystko liczy zegarek z przybliżonego położenia
(z godzin wschodu i zachodu, patrz nr 6), bez GPS.

| Wiersz | Co znaczy |
| --- | --- |
| tarcza kierunków | N u góry. **Słońce z promieniami** = gdzie jest teraz słońce, **puste kółko** = gdzie zajdzie (w nocy: gdzie wzejdzie). Te same znaczki stoją pod tarczą przy liczbach, więc działa też w monochromie i nocą. Ustaw zegarek zgodnie z kompasem. |
| `☀ słońce 214°  ○ zach. 231°` | Azymut słońca teraz i miejsca zachodu (w nocy `wsch.`), w stopniach od północy. Dokładność około 1–2°. Po zachodzie wiersz niżej mówi `słońce pod horyzontem`. |
| `cień na 34° (NE)`, pod spodem `południe 11:52` | W dzień: w którą stronę pada teraz Twój cień (azymut i strona świata), czyli kierunek dokładnie przeciwny do słońca. Bez kompasu: stań tyłem do słońca, patrzysz w stronę z wiersza. W południe słoneczne (podana godzina) cień wskazuje północ. |
| `południe 11:52 (słońce na S)` | W nocy: o tej godzinie słońce stoi dokładnie na południu. Na półkuli południowej `słońce na N`. |
| `38% · ciemno do 02:10` | Ile księżyca jest oświetlone i jaka będzie noc (od zmierzchu do świtu cywilnego): `noc ciemna` (księżyca nie ma albo jest go mniej niż 25%), `noc jasna` (świeci całą noc), `ciemno do …` (wschodzi w nocy), `ciemno od …` (zachodzi w nocy). |
| `wysokość 12° · 1 pięść` | W dzień: jak wysoko jest słońce nad horyzontem. Pięść na wyciągniętej ręce zasłania około 10° nieba, więc łatwo to sprawdzić i ocenić, ile zostało do zachodu (zimą w Polsce słońce opada mniej więcej o pięść na godzinę albo wolniej). Godziny wschodu i zachodu słońca i księżyca pokazuje aplikacja Słońce i księżyc (dotknij odliczania na tarczy). |
| `Gwiazda Polarna 53° nad N` | W nocy: jak wysoko nad północą szukać Gwiazdy Polarnej (kąt = szerokość geograficzna). Na tarczy kierunków gwiazdka pod N. Polarna stoi prawie dokładnie na północy, więc to sposób na północ bez kompasu. Na półkuli południowej wiersz jest pusty. |
| `całkiem ciemno o 16:52` | W dzień: o której kończy się zmierzch żeglarski (słońce 12° pod horyzontem). Po zmierzchu cywilnym (nr 6) da się jeszcze rozróżnić kształty i horyzont; po tej godzinie jest całkiem ciemno, widać tylko gwiazdy. W nocy `szarówka od 06:21`: od tej godziny pierwsze szare światło. Latem na północy (od około 54° N w czerwcu) słońce nie schodzi tak nisko: `bez pełnej ciemności`. Przewyższenie dnia jest od 1.12.0 na stronie TEREN. |

**Globus** z prawej strony tarczy kierunków otwiera [czas na świecie](#czas-na-świecie).
**← COFNIJ** (albo dotknięcie w innym miejscu) wraca do tarczy. Strona zamyka się też sama, gdy ekran zgaśnie.

## Czas na świecie

| Obok daty | Mapa | Noc |
| :-: | :-: | :-: |
| <img src="images/city-mono.png" width="260" alt="Główna tarcza: SO 05/12, globus i 21:17"> | <img src="images/world-mono.png" width="260" alt="Mapa świata: Tokio 21:17, dziś, +8 h, czas japoński, strzałki w lewo i w prawo"> | <img src="images/world-night.png" width="260" alt="Mapa świata nocą, bursztynowa"> |

1. Na stronie [NIEBO](#strona-niebo) dotknij **globusa** (z prawej strony tarczy kierunków).
2. Dotknij miejsca na mapie. Zegarek wybierze najbliższe miasto z listy.
3. Strzałki **<** i **>** przechodzą o jedną strefę na zachód i na wschód.
4. **← COFNIJ** wraca do tarczy. Wybrany czas stoi teraz **obok daty**, za ikoną globusa. Dotknięcie go otwiera mapę.

| Co widać | Co znaczy |
| --- | --- |
| `u ciebie 13:17` | Czas ustawiony w zegarku. |
| jasne kraje na mapie | Wszędzie tam jest teraz ta sama godzina. Pełna kropka to wybrane miasto, kółko to Twoje miejsce (przybliżone, bez GPS). |
| `Tokio`, `21:17` | Miasto i godzina w nim. |
| `dziś, +8 h` | Jaki jest tam dzień (`wczoraj`, `dziś`, `jutro`) i o ile godzin różni się od Twojego czasu. |
| `czas japoński` | Nazwa strefy. |

**Jak usunąć ten czas z tarczy?** Wybierz na mapie swoją strefę (w Polsce Warszawę). Wtedy wraca data z rokiem.

W trakcie wyprawy (WYCHODZĘ) obok daty jest stoper, a czas z miasta wraca po jej zakończeniu. Nie ma go też na nocnym ekranie z samą godziną.

Czas letni jest wpisany w tarczę według reguł z końca 2026 roku. Gdy jakiś kraj zmieni zasady, potrzebna będzie nowa wersja tarczy.
Godzina liczy się z czasu i strefy ustawionych w zegarku, więc muszą być poprawne. Granice na mapie są uproszczone.
Mapa nie ma wszystkich krajów z własnym czasem (np. Kuby i Izraela).

## Pozycja GPS (Trail Pozycja)

<p align="center"><img src="images/position.png" width="660" alt="Trail Pozycja: szukam GPS z kreskami zamiast cyfr, potwierdzona pozycja GPS dużymi cyframi z siatką MGRS, ostatnia pozycja z godziną i napisem: dotknij, odśwież"></p>

Na stronie TEREN dotknij **pinezki** (z lewej). Otworzy się mała aplikacja **Trail Pozycja**, która pokazuje,
gdzie jesteś: szerokość i długość geograficzną dużymi cyframi, a pod spodem to samo w stopniach, minutach i sekundach
oraz w siatce **MGRS** (`34U DA 2393 4600`, dokładność 10 m). MGRS to siatka wojskowa, oparta na tej samej siatce UTM co
polskie mapy topograficzne; podają ją też ratownicy górscy.
Możesz ją przeczytać ratownikom przez telefon (**112**, w górach także GOPR/TOPR **985** lub **601 100 300**).

Jak to działa, krok po kroku:

1. **SZUKAM GPS…** – zamiast cyfr są kreski. Wyjdź na otwarte niebo (z dala od ścian, gęstego lasu, wąwozu). Na dole widać,
   jak długo już szuka. Ekran sam nie gaśnie.
2. **POZYCJA GPS** (zielony napis, białe cyfry) – pozycja jest **potwierdzona**: zegarek podał 3 ważne odczyty pod rząd,
   nie dalej niż 50 m od siebie. Dopiero wtedy pokazują się cyfry. Jeden zły odczyt liczy wszystko od nowa, więc na
   ekranie nigdy nie ma zgadywanej pozycji.
3. **OSTATNIA POZYCJA** – 15 sekund po potwierdzeniu (poniżej 20% baterii od razu, albo gdy zegarek zgubi sygnał)
   GPS się wyłącza, żeby oszczędzać baterię; ekran świeci jeszcze 30 s. Na ekranie zostaje ostatnia potwierdzona pozycja z godziną (`z godz. 16:05`). **Dotknij ekranu**, żeby zmierzyć od nowa.
4. **BRAK GPS** – po 3 minutach bez sygnału aplikacja przestaje szukać. Dotknij ekranu, żeby spróbować jeszcze raz.

**← COFNIJ** na dole albo przesunięcie palcem w prawo wraca do tarczy i od razu wyłącza GPS.

Pinezka pokazuje tylko, **gdzie jesteś**. Wszystko o powrocie do obozu jest pod domkiem: [strona BAZA](#strona-baza).

Co warto wiedzieć:

- Aplikacja **niczego nie wysyła**: nie potrzebuje telefonu ani zasięgu. Zegarek nie umie sam wysłać SMS-a
  (Zepp OS nie daje do tego dostępu), dlatego pozycję podajesz głosem albo przepisujesz do SMS-a w telefonie.
- GPS działa tylko wtedy, gdy aplikacja jest otwarta, najwyżej około 3,5 minuty.
  Poniżej 20% baterii u góry jest `! bateria 18%`, a GPS wyłącza się zaraz po złapaniu pozycji. Wyjście z aplikacji zawsze go wyłącza.
  Tarcza sama nigdy nie włącza GPS.
- Zegarek nie podaje dokładności w metrach, więc aplikacja jej nie pokazuje. Pod gołym niebem GPS zwykle myli się
  o kilka metrów.
- Trail Pozycja to osobna aplikacja (tarcza nie może sama czytać GPS-u), więc instaluje się ją osobno: uruchom
  instalator drugi raz i wybierz **3**, patrz [instalacja](install.md#4-wybierz-wersję-i-zaloguj-się). Bez niej pinezka,
  DO BAZY i ZAPISZ BAZĘ TU nic nie robią. **Po aktualizacji tarczy zaktualizuj też dodatek.**
- Aplikację znajdziesz też na liście aplikacji zegarka. Otwarta stamtąd pokazuje pozycję i mały przycisk **BAZA**
  (droga do bazy, a tam ZAPISZ TU), żeby baza była dostępna także bez tarczy.
- Napisy są po polsku, gdy zegarek jest ustawiony na polski; w każdym innym języku po angielsku
  ([wygląd po angielsku](images/en-position.png)).

## Diagnostyka

<p align="center"><img src="images/diagnostics.png" width="300" alt="Ekran diagnostyki z surowymi danymi czujników"></p>

**Dotknij fazy księżyca, a potem przycisku „i”**, a zobaczysz, co naprawdę podają czujniki zegarka.
**← COFNIJ** (albo dotknięcie w dowolnym miejscu) wraca do tarczy; ekran zamyka się też sam, gdy zgaśnie.

| Wiersz | Co znaczy |
| --- | --- |
| Ciśnienie | Ciśnienie w hPa, tak jak liczy je tarcza. `brak danych` = zegarek nie daje odczytu barometru. |
| czujnik … · wys. | Surowa wartość z czujnika ciśnienia (niektóre wersje oprogramowania podają Pa zamiast hPa) i wysokość, którą zegarek liczy z ciśnienia. Ujemna lub zła wysokość = zegarek wymaga kalibracji (zobacz niżej). |
| 3 h temu, zmiana | Zapisany odczyt sprzed około 3 godzin i różnica. Z niej powstaje strzałka trendu. |
| Słońce z pogody | Wschód i zachód z prognozy pogody w zegarku, dziś i jutro. `brak` = brak synchronizacji z telefonem. |
| Bateria | Procent i szacunek w dniach. |
| odczytów z … h | Ile odczytów baterii jest zapisanych i z jakiego czasu (szacunek wymaga co najmniej 6 h). |

Zrób zdjęcie tego ekranu, gdy coś na tarczy wygląda źle: to najszybszy sposób, żeby sprawdzić, skąd bierze się błąd.

## Rozwiązywanie problemów

<details>
<summary><b>Zegarek wibruje i nie przestaje</b></summary>

Tak działa przypomnienie o zawracaniu (WRACAJ TERAZ): zegarek wibruje, aż je uciszysz,
żeby nie przeoczyć go w marszu. **Przytrzymaj palec na tarczy**, a wibracja się zatrzyma (sprawdzone na T-Rex 2). Potem wróć do Trail.
</details>

<details>
<summary><b>Któraś strefa dotyku nic nie otwiera</b></summary>

Zepp nie publikuje oficjalnie nazw wbudowanych ekranów. Tarcza używa nazw z popularnych edytorów tarcz,
które na niektórych wersjach oprogramowania mogą się różnić.
Zgłoś [błąd](https://github.com/htomasz/trex-2-trial/issues/new/choose) z wersją oprogramowania zegarka.
Nazwy są w jednym miejscu: `src/watchface/index.js`, obiekt `APPS`.
</details>

<details>
<summary><b>Nie widzę strzałki trendu, czasu do zmroku / wschodu albo dni baterii</b></summary>

- **Strzałka trendu** pojawia się po około 3 godzinach noszenia, bo tarcza sama zbiera odczyty ciśnienia.
- **Dni baterii** pojawiają się po co najmniej 6 godzinach od ostatniego ładowania, gdy bateria spadnie o 2% lub więcej.
- **Czas do zmroku i do wschodu** wymaga aktualnych danych pogodowych (zsynchronizuj zegarek z telefonem).

Ciśnienie na tarczy (cyfry hPa) podaje system. Strzałkę, ostrzeżenie burzowe i zmianę ciśnienia na stronie TEREN tarcza liczy
sama. T-Rex 2 nie podaje tarczom ciśnienia, tylko wysokość z barometru, więc tarcza przelicza wysokość z powrotem na
ciśnienie (od wersji 1.8.3; w diagnostyce widać wtedy „(z wys.)”). Zmiany są prawdziwe, ale wartość może się różnić
o kilka hPa od cyfr na tarczy, zależnie od kalibracji wysokości. Po zmianie wysokości (kalibracja, także z GPS, winda, auto, podejście: skok o ponad 1,5 hPa szybciej niż 1,5 hPa na godzinę)
tarcza zaczyna zbierać odczyty od nowa, żeby nie było fałszywego alarmu burzy. Jeśli strona TEREN pisze
„brak odczytu”, otwórz **diag.** i zrób zdjęcie.

Jeśli po dniu noszenia nadal nie ma strzałki lub czasu do zmroku, Twoje oprogramowanie zegarka może nie udostępniać
tych danych tarczom. Zgłoś to w [Issues](https://github.com/htomasz/trex-2-trial/issues/new/choose).
</details>

<details>
<summary><b>Wysokość jest zła albo ujemna (np. −82 m)</b></summary>

Wysokość liczy **zegarek**, nie tarcza: z ciśnienia powietrza. Tarcza pokazuje dokładnie tę liczbę, którą podaje system.
Ciśnienie zmienia się jednak także z pogodą: **wzrost o 1 hPa obniża pokazaną wysokość o około 8 m**. Przy wyżu
(np. 1028 hPa) zegarek, który dawno nie był kalibrowany, pokazuje kilkadziesiąt metrów za mało, a nisko nad morzem
nawet wartość poniżej zera. To nie jest błąd tarczy ani czujnika.

Jak to poprawić:

1. **Dotknij wysokości na tarczy.** Otworzy się aplikacja **Barometr** (wysokościomierz) zegarka.
2. Znajdź w niej **kalibrację** (zwykle niżej na ekranie; dokładna nazwa zależy od wersji oprogramowania).
3. Wybierz jedno:
   - **wpisz znaną wysokość**, np. z mapy turystycznej, tabliczki na szlaku albo szczytu; to najdokładniejsze;
   - **użyj pozycji (GPS)**: stań na zewnątrz, pod otwartym niebem, i poczekaj, aż zegarek złapie sygnał.
4. Kalibruj ponownie **przed wyjściem w teren** i gdy pogoda się zmienia: wysokość „pływa” razem z ciśnieniem,
   ok. 8 m na każdy 1 hPa.
</details>

<details>
<summary><b>Strzałka trendu pokazuje spadek, choć pogoda jest ładna</b></summary>

Szedłeś pod górę? Barometr nie odróżnia zmiany pogody od zmiany wysokości. Patrz na trend, gdy stoisz w miejscu.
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

<details>
<summary><b>Chcę zgłosić błąd lub pomysł</b></summary>

[Otwórz zgłoszenie](https://github.com/htomasz/trex-2-trial/issues/new/choose). Najbardziej pomaga zdjęcie tarczy
i wersja oprogramowania zegarka (Zepp → zegarek → Informacje o urządzeniu).
</details>
