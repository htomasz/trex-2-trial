---
title: Trail · tarcza outdoorowa dla Amazfit T-Rex 2
lang: pl
landing: true
other: /en.html
---

<section class="hero">
  <div>
    <p class="prompt"><span class="user">htomasz@github</span>:<span class="path">~/trail</span>$ ./tarcza --t-rex-2</p>
    <h1>Trail</h1>
    <p class="chip">wersja {{ site.version }} · {{ site.released | date: "%d.%m.%Y" }} · za darmo</p>
    <p class="lead">Tarcza na wyjazd w teren dla zegarka <strong>Amazfit T-Rex 2</strong>. Duże cyfry, pogoda z ostrzeżeniem przed burzą, czas do zmroku i tryb nocny.</p>
    <p class="sub">W kolorze i w monochromie. Wszystko widać od razu, bez czytania instrukcji. Dotknięcie wartości otwiera właściwą aplikację zegarka.</p>
    <ul class="btns">
      <li><a class="btn btn-primary btn-big" href="https://github.com/htomasz/trex-2-trial/releases/latest" rel="noopener noreferrer">Pobierz tarczę</a></li>
      <li><a class="btn btn-big" href="install.html">Jak zainstalować</a></li>
      <li><a class="btn btn-big" href="manual.html">Instrukcja</a></li>
    </ul>
  </div>
  <div class="watch"><img src="images/color-day.png" width="454" height="454" alt="Tarcza Trail w dzień: bateria, ciśnienie, pogoda, godzina, dzień tygodnia z datą, kroki, tętno i wysokość"></div>
</section>

<section class="section" aria-labelledby="co">
  <h2 id="co">Co pokazuje</h2>
  <p class="intro">Wszystko, czego potrzeba na szlaku, na jednym ekranie. Krótkie słowa, bez drobnych napisów.</p>
  <div class="grid">
    <article class="card"><h3>Czas</h3><p>Duże, grube cyfry godziny. Przez 10 sekund po włączeniu ekranu sekundy biegną dookoła tarczy.</p></article>
    <article class="card"><h3>Pogoda i burza</h3><p>Ikona, temperatura i ciśnienie ze strzałką. <strong>Strzałka z dwoma grotami</strong> w dół to szybki spadek ciśnienia: może iść burza.</p></article>
    <article class="card"><h3>Do zmroku</h3><p>Ile zostało do chwili, gdy bez latarki zrobi się ciemno, np. <code>2h57</code>. W nocy: ile do świtu.</p></article>
    <article class="card"><h3>Bateria w dniach</h3><p>Procent i szacunek, na ile dni starczy, np. <code>87% ~9 dni</code>. Poniżej 20% tarcza sama oszczędza prąd.</p></article>
    <article class="card"><h3>Aktywność</h3><p>Kroki, tętno i wysokość nad poziomem morza. Kroki są krótko: <code>8.3K</code> to 8300 kroków. Ikona kompasu otwiera kompas zegarka.</p></article>
    <article class="card"><h3>Tryb nocny</h3><p>Od zmierzchu cała tarcza świeci ciepłym bursztynem, bez niebieskiego światła. Nie oślepia i łatwo ją przeczytać.</p></article>
  </div>
</section>

<section class="section" aria-labelledby="baza">
  <h2 id="baza">Nowość: domek, czyli powrót do bazy</h2>
  <p class="intro">Baza to miejsce, do którego chcesz wrócić: obóz, namiot albo auto na parkingu. Zapisujesz ją raz, a zegarek pokaże, w którą stronę i jak daleko do niej iść. Dotknij <strong>domku</strong> na dole tarczy.</p>
  <ol class="steps">
    <li><strong>W obozie: ZAPISZ BAZĘ TU</strong>Stań pod gołym niebem i poczekaj chwilę na GPS. Robisz to raz. Zegarek pamięta to miejsce także jutro i pojutrze.</li>
    <li><strong>Ruszasz: WYCHODZĘ</strong>Zaczyna się odliczanie. Zegarek policzy, kiedy zawrócić, żebyś wrócił przed zmrokiem. Nie czeka na GPS.</li>
    <li><strong>Pora wracać: WRACAJ TERAZ</strong>Taki duży napis pojawi się na tarczy, a gdy na nią spojrzysz, zegarek zacznie wibrować.</li>
    <li><strong>Którędy? DO BAZY</strong>Zobaczysz kierunek, odległość i ile zostało światła. W obozie dotknij JUŻ W BAZIE.</li>
  </ol>
  <div class="screens">
    <figure><img src="images/base.png" width="454" height="454" alt="Strona BAZA: ciemno za 2h57, przyciski DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU, USUŃ BAZĘ" loading="lazy"><figcaption>Dotknij domku<span>duże przyciski, nic do ustawiania</span></figcaption></figure>
    <figure><img src="images/trip.png" width="454" height="454" alt="Tarcza w drodze: flaga i 0h30 do zawrócenia" loading="lazy"><figcaption>W drodze<span>flaga i czas: za pół godziny zawróć</span></figcaption></figure>
    <figure><img src="images/trip-back.png" width="454" height="454" alt="Tarcza z dużym napisem WRACAJ TERAZ" loading="lazy"><figcaption>WRACAJ TERAZ<span>połowa światła za Tobą, druga połowa na powrót</span></figcaption></figure>
    <figure><img src="images/color-night.png" width="454" height="454" alt="Ekran nocny: bateria 87%, godzina, data i przycisk DO BAZY" loading="lazy"><figcaption>W nocy<span>gdy masz zapisaną bazę: DO BAZY od razu pod godziną</span></figcaption></figure>
  </div>
  <h3>Jak czytać ekran DO BAZY</h3>
  <figure class="wide"><img src="images/position-base.png" width="1876" height="454" alt="DO BAZY: 226°, południowy zachód, 2.2 km, wracaj za 0h30; WRACAJ TERAZ, 1h10 do zmierzchu; NIE ZDĄŻYSZ; w nocy 7h50 do świtu" loading="lazy"><figcaption>Od lewej: spokojnie w drodze, pora wracać, za późno na powrót przed zmrokiem, noc</figcaption></figure>
  <div class="grid gap">
    <article class="card"><h3>226° to kierunek</h3><p>Dotknij ikony kompasu na tarczy i obracaj się, aż kompas pokaże tę samą liczbę. Baza jest przed Tobą. Pod spodem to samo słowami: <strong>południowy zachód</strong>.</p></article>
    <article class="card"><h3>2.2 km to odległość</h3><p>W linii prostej, od miejsca pomiaru. Po kilku minutach marszu dotknij ekranu, a zegarek zmierzy od nowa. Omijaj rzeki i urwiska: zegarek nie zna ścieżek.</p></article>
    <article class="card"><h3>Czas na dole</h3><p>Ile zostało do zawrócenia, do zmierzchu albo do świtu. <strong>! NIE ZDĄŻYSZ</strong> znaczy: zrobi się ciemno, zanim dojdziesz. Przygotuj latarkę.</p></article>
  </div>
  <p class="after"><strong>Baza już niepotrzebna?</strong> Dotknij domku i małego przycisku USUŃ BAZĘ. Zegarek najpierw zapyta, więc nie skasujesz jej przypadkiem. Gdy zmieniasz obóz, wystarczy zapisać nową w nowym miejscu.</p>
  <p class="after">Kierunek i zapis bazy potrzebują darmowego dodatku <strong>Trail Pozycja</strong> z tej samej paczki: uruchom instalator drugi raz i wybierz <strong>3</strong>. Odliczanie działa bez niego. <a href="manual.html#strona-baza">Dokładny opis z przykładem</a></p>
</section>

<section class="section" aria-labelledby="teren">
  <h2 id="teren">Na wyjazd w teren</h2>
  <p class="intro">Dotknij księżyca albo słońca z lewej strony godziny. Otworzą się dodatkowe strony. Na każdej, zawsze na dole, jest przycisk <strong>← COFNIJ</strong>: wraca do tarczy.</p>
  <div class="screens">
    <figure><img src="images/terrain.png" width="454" height="454" alt="Strona TEREN: zmiana ciśnienia, przewyższenie, jasno do, pogoda na 3 dni, przyciski" loading="lazy"><figcaption>TEREN<span>ciśnienie słowami, jasno do, pogoda na 3 dni, krótkie ostrzeżenia</span></figcaption></figure>
    <figure><img src="images/sky.png" width="454" height="454" alt="Strona NIEBO: kierunek słońca, cień, południe, księżyc" loading="lazy"><figcaption>NIEBO<span>gdzie jest słońce i cień, księżyc, nocą Gwiazda Polarna</span></figcaption></figure>
    <figure><img src="images/world.png" width="454" height="454" alt="Czas na świecie: mapa, Tokio 21:17, dziś, +8 h, czas japoński" loading="lazy"><figcaption>Czas na świecie<span>dotknij globusa na NIEBO i miejsca na mapie; czas stoi potem obok daty</span></figcaption></figure>
    <figure><img src="images/flashlight.png" width="454" height="454" alt="Latarka: biały ekran" loading="lazy"><figcaption>Latarka z SOS<span>bursztynowa przyciemniona albo biała, z sygnałem SOS</span></figcaption></figure>
  </div>
</section>

<section class="section" aria-labelledby="pozycja">
  <h2 id="pozycja">Gdzie jestem? Pozycja GPS dużymi cyframi</h2>
  <p class="intro">Na stronie TEREN dotknij <strong>pinezki</strong>. Zobaczysz swoje współrzędne tak duże, żeby łatwo je przeczytać komuś przez telefon, na przykład ratownikom. Zegarek pokazuje je dopiero, gdy jest pewny pozycji. Niczego nie wysyła.</p>
  <figure class="wide"><img src="images/position.png" width="1402" height="454" alt="Trail Pozycja: szukam GPS, pozycja GPS dużymi cyframi, ostatnia pozycja z godziną" loading="lazy"><figcaption>Szukam sygnału, pozycja potwierdzona, ostatnia pozycja z godziną pomiaru</figcaption></figure>
</section>

<section class="section" aria-labelledby="noc">
  <h2 id="noc">Prawdziwy zegarek nocą</h2>
  <p class="intro">Od zmierzchu cywilnego cała tarcza jest bursztynowa. Od 22:00 do świtu po wybudzeniu widać tylko procent baterii, godzinę, datę i przycisk DO BAZY (jeśli masz zapisaną bazę), a jedno dotknięcie obok niego pokazuje resztę.</p>
  <div class="photos">
    <figure><img src="images/photos/noc-start.jpg" width="1200" height="1200" alt="Zdjęcie prawdziwego T-Rex 2 w nocy: bateria 85%, godzina 00:39, data SR 30/12/26" loading="lazy"><figcaption>Zaraz po wybudzeniu<span>od 22:00 do świtu: bateria, godzina i data (tu bez przycisku DO BAZY)</span></figcaption></figure>
    <figure><img src="images/photos/noc-pelna.jpg" width="1200" height="1200" alt="Zdjęcie prawdziwego T-Rex 2 w nocy: cała bursztynowa tarcza, 00:39, 6 stopni, do świtu 6h41" loading="lazy"><figcaption>Po jednym dotknięciu<span>cała tarcza w bursztynie, wersja 1.18.1</span></figcaption></figure>
    <figure><img src="images/photos/strona-teren.jpg" width="1200" height="1200" alt="Zdjęcie strony TEREN na prawdziwym zegarku: ciśnienie stałe, jasno od 07:20, pogoda na 3 dni, ostrzeżenie zimno i mokro, przycisk COFNIJ" loading="lazy"><figcaption>TEREN<span>ciśnienie bez zmian, świt za 6h40, ostrzeżenie: zimno i mokro</span></figcaption></figure>
    <figure><img src="images/photos/strona-niebo.jpg" width="1200" height="1200" alt="Zdjęcie strony NIEBO na prawdziwym zegarku: tarcza kierunków, słońce pod horyzontem, Gwiazda Polarna 53 stopnie nad północą, przycisk COFNIJ" loading="lazy"><figcaption>NIEBO<span>słońce pod horyzontem, Gwiazda Polarna, księżyc oświetlony w 59%</span></figcaption></figure>
    <figure><img src="images/photos/strona-baza.jpg" width="1200" height="1200" alt="Zdjęcie strony BAZA na prawdziwym zegarku: świt za 6h40, przyciski DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU, USUŃ BAZĘ, COFNIJ" loading="lazy"><figcaption>BAZA<span>świt za 6h40, duże przyciski do trafienia palcem</span></figcaption></figure>
  </div>
  <p class="after">Zdjęcia z 30 grudnia 2026, tuż po północy, zrobione telefonem i tylko przycięte. Zegarek jest ustawiony na polski.</p>
  <p class="after">Tarcza nigdy nie mówi czegoś samym kolorem, więc działa też dla osób z daltonizmem i w wersji monochromatycznej.</p>
  <p><a href="manual.html#tryb-nocny">Więcej o trybie nocnym</a></p>
</section>

<section class="section" aria-labelledby="instalacja">
  <h2 id="instalacja">Instalacja w 10 minut</h2>
  <p class="intro">Nie trzeba programować ani mieć konta na GitHubie. Potrzebujesz komputera, telefonu z aplikacją Zepp i zegarka obok.</p>
  <ol class="steps">
    <li><strong>Tryb dewelopera</strong>W aplikacji Zepp stuknij 7 razy w ikonę (tylko raz).</li>
    <li><strong>Pobierz paczkę</strong>Plik <code>Trail-T-Rex2-…zip</code> z najnowszego wydania. Rozpakuj go.</li>
    <li><strong>Uruchom instalator</strong>Dwuklik w pliku dla swojego systemu.</li>
    <li><strong>Zeskanuj kod QR</strong>Telefonem, w trybie dewelopera. Tarcza gotowa.</li>
    <li><strong>Dodaj Trail Pozycja</strong>Uruchom instalator jeszcze raz i wybierz 3. Dzięki temu działa powrót do bazy.</li>
  </ol>
  <div class="os">
    <a class="btn btn-primary btn-big" href="install.html">Instrukcja krok po kroku</a>
    <a class="btn btn-big" href="install.html#windows">Windows</a>
    <a class="btn btn-big" href="install.html#macos">macOS</a>
    <a class="btn btn-big" href="install.html#linux">Linux</a>
  </div>
</section>

<section class="section" aria-labelledby="docs">
  <h2 id="docs">Dokumentacja</h2>
  <div class="grid grid-4">
    <article class="card"><h3><a href="manual.html">Instrukcja obsługi</a></h3><p>Co jest na tarczy, strefy dotyku, tryb nocny, BAZA, TEREN, NIEBO, pytania i problemy.</p></article>
    <article class="card"><h3><a href="install.html">Instalacja</a></h3><p>Windows, macOS i Linux krok po kroku, aktualizacja i usuwanie.</p></article>
    <article class="card"><h3><a href="technical.html">Dla programistów</a></h3><p>Budowa tarczy, testy i co sprawdzono na prawdziwym T-Rex 2 (po angielsku).</p></article>
    <article class="card"><h3><a href="https://github.com/htomasz/trex-2-trial/issues/new/choose" rel="noopener noreferrer">Zgłoś błąd</a></h3><p>Coś nie działa albo masz pomysł? Napisz na GitHubie.</p></article>
  </div>
</section>
