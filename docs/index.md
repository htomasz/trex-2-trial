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
    <article class="card"><h3>Aktywność</h3><p>Kroki, tętno i wysokość nad poziomem morza. Ikona kompasu otwiera kompas zegarka.</p></article>
    <article class="card"><h3>Tryb nocny</h3><p>Od zmierzchu cała tarcza świeci ciepłym bursztynem, bez niebieskiego światła. Nie oślepia i łatwo ją przeczytać.</p></article>
  </div>
</section>

<section class="section" aria-labelledby="teren">
  <h2 id="teren">Na wyjazd w teren</h2>
  <p class="intro">Dotknij księżyca albo słońca z lewej strony godziny. Otworzą się dodatkowe strony.</p>
  <div class="screens">
    <figure><img src="images/terrain.png" width="454" height="454" alt="Strona TEREN: zmiana ciśnienia, przewyższenie, jasno do, pogoda na 3 dni, przyciski" loading="lazy"><figcaption>TEREN<span>ciśnienie słowami, jasno do, pogoda na 3 dni, krótkie ostrzeżenia</span></figcaption></figure>
    <figure><img src="images/sky.png" width="454" height="454" alt="Strona NIEBO: kierunek słońca, cień, południe, księżyc" loading="lazy"><figcaption>NIEBO<span>gdzie jest słońce i cień, księżyc, nocą Gwiazda Polarna</span></figcaption></figure>
    <figure><img src="images/trip-back.png" width="454" height="454" alt="Tarcza z napisem WRACAJ TERAZ" loading="lazy"><figcaption>Flaga i WRACAJ TERAZ<span>dotknij flagi na starcie, tarcza powie, kiedy zawrócić przed zmrokiem</span></figcaption></figure>
    <figure><img src="images/flashlight.png" width="454" height="454" alt="Latarka: biały ekran" loading="lazy"><figcaption>Latarka z SOS<span>bursztynowa przyciemniona albo biała, z sygnałem SOS</span></figcaption></figure>
  </div>
</section>

<section class="section" aria-labelledby="pozycja">
  <h2 id="pozycja">Pozycja GPS i powrót do bazy</h2>
  <p class="intro">Dodatek <strong>Trail Pozycja</strong> (instalowany osobno) pokazuje współrzędne dużymi cyframi i w siatce MGRS. Zapisz miejsce (auto, obóz), a zobaczysz odległość, kierunek powrotu i czy <strong>zdążysz przed zmrokiem</strong>. Niczego nie wysyła.</p>
  <figure class="wide"><img src="images/position-base.png" width="1876" height="454" alt="Trail Pozycja, baza: brak bazy; 2.2 km, zdążysz przed zmrokiem; 10.8 km, nie zdążysz przed zmrokiem; już ciemno" loading="lazy"><figcaption>Baza: odległość, azymut i czy zdążysz przed zmrokiem</figcaption></figure>
</section>

<section class="section" aria-labelledby="noc">
  <h2 id="noc">Prawdziwy zegarek nocą</h2>
  <div class="split">
    <div>
      <p class="intro">Od zmierzchu cywilnego cała tarcza jest bursztynowa. Od 22:00 do świtu po wybudzeniu widać tylko godzinę i datę, a jedno dotknięcie pokazuje resztę.</p>
      <p>Tarcza nigdy nie mówi czegoś samym kolorem, więc działa też dla osób z daltonizmem i w wersji monochromatycznej.</p>
      <p><a href="manual.html#tryb-nocny">Więcej o trybie nocnym</a></p>
    </div>
    <figure class="photo"><img src="images/photos/noc-pelna.jpg" alt="Zdjęcie prawdziwego T-Rex 2 wieczorem: cała bursztynowa tarcza" loading="lazy"></figure>
  </div>
</section>

<section class="section" aria-labelledby="instalacja">
  <h2 id="instalacja">Instalacja w 10 minut</h2>
  <p class="intro">Nie trzeba programować ani mieć konta na GitHubie. Potrzebujesz komputera, telefonu z aplikacją Zepp i zegarka obok.</p>
  <ol class="steps">
    <li><strong>Tryb dewelopera</strong>W aplikacji Zepp stuknij 7 razy w ikonę (tylko raz).</li>
    <li><strong>Pobierz paczkę</strong>Plik <code>Trail-T-Rex2-…zip</code> z najnowszego wydania. Rozpakuj go.</li>
    <li><strong>Uruchom instalator</strong>Dwuklik w pliku dla swojego systemu.</li>
    <li><strong>Zeskanuj kod QR</strong>Telefonem, w trybie dewelopera. Gotowe.</li>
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
    <article class="card"><h3><a href="manual.html">Instrukcja obsługi</a></h3><p>Co jest na tarczy, strefy dotyku, tryb nocny, TEREN, NIEBO, pytania i problemy.</p></article>
    <article class="card"><h3><a href="install.html">Instalacja</a></h3><p>Windows, macOS i Linux krok po kroku, aktualizacja i usuwanie.</p></article>
    <article class="card"><h3><a href="technical.html">Dla programistów</a></h3><p>Budowa tarczy, testy i co sprawdzono na prawdziwym T-Rex 2 (po angielsku).</p></article>
    <article class="card"><h3><a href="https://github.com/htomasz/trex-2-trial/issues/new/choose" rel="noopener noreferrer">Zgłoś błąd</a></h3><p>Coś nie działa albo masz pomysł? Napisz na GitHubie.</p></article>
  </div>
</section>
