---
title: Trail · outdoor watch face for the Amazfit T-Rex 2
lang: en
landing: true
other: /
---

<section class="hero">
  <div>
    <p class="prompt"><span class="user">htomasz@github</span>:<span class="path">~/trail</span>$ ./face --t-rex-2</p>
    <h1>Trail</h1>
    <p class="chip">version {{ site.version }} · {{ site.released | date: "%Y-%m-%d" }} · free</p>
    <p class="lead">An outdoor watch face for the <strong>Amazfit T-Rex 2</strong>. Big digits, weather with a storm warning, time until dark and a night mode.</p>
    <p class="sub">In colour and in monochrome. Everything is clear at a glance, no manual needed. Tap a value to open the matching watch app.</p>
    <ul class="btns">
      <li><a class="btn btn-primary btn-big" href="https://github.com/htomasz/trex-2-trial/releases/latest" rel="noopener noreferrer">Download</a></li>
      <li><a class="btn btn-big" href="install.en.html">How to install</a></li>
      <li><a class="btn btn-big" href="manual.en.html">Manual</a></li>
    </ul>
  </div>
  <div class="watch"><img src="images/color-day.png" width="454" height="454" alt="Trail by day: battery, pressure, weather, time, weekday and date, steps, heart rate and altitude"></div>
</section>

<section class="section" aria-labelledby="what">
  <h2 id="what">What it shows</h2>
  <p class="intro">Everything you need on the trail, on one screen. Short words, no tiny labels.</p>
  <div class="grid">
    <article class="card"><h3>Time</h3><p>Big, bold hour digits. For 10 seconds after the screen wakes, the seconds run around the rim.</p></article>
    <article class="card"><h3>Weather and storms</h3><p>Icon, temperature and pressure with a trend arrow. A <strong>down arrow with two heads</strong> is a fast pressure drop: a storm may be coming.</p></article>
    <article class="card"><h3>Until dark</h3><p>How long until it gets dark without a torch, e.g. <code>2h57</code>. At night: how long until dawn.</p></article>
    <article class="card"><h3>Battery in days</h3><p>Percent and an estimate of the days left, e.g. <code>87% ~9 days</code>. Below 20 % the face saves power by itself.</p></article>
    <article class="card"><h3>Activity</h3><p>Steps, heart rate and altitude. The compass icon opens the watch compass.</p></article>
    <article class="card"><h3>Night mode</h3><p>From dusk the whole face glows warm amber, with no blue light. It does not dazzle and stays easy to read.</p></article>
  </div>
</section>

<section class="section" aria-labelledby="field">
  <h2 id="field">For the outdoors</h2>
  <p class="intro">Tap the moon or the sun left of the hour to open extra pages. On a watch set to any language other than Polish, all words are in English.</p>
  <div class="screens">
    <figure><img src="images/en-terrain.png" width="454" height="454" alt="TEREN page in English" loading="lazy"><figcaption>TEREN page<span>pressure in words, light until, 3-day forecast, short warnings</span></figcaption></figure>
    <figure><img src="images/en-sky.png" width="454" height="454" alt="NIEBO page in English" loading="lazy"><figcaption>NIEBO page<span>where the sun and shadow are, the moon, Polaris at night</span></figcaption></figure>
    <figure><img src="images/en-trip-back.png" width="454" height="454" alt="Face showing GO BACK NOW" loading="lazy"><figcaption>Flag and GO BACK NOW<span>tap the flag at the start, the face tells you when to turn back before dark</span></figcaption></figure>
    <figure><img src="images/flashlight.png" width="454" height="454" alt="Flashlight: white screen" loading="lazy"><figcaption>Flashlight with SOS<span>dim amber or white, with an SOS signal</span></figcaption></figure>
  </div>
</section>

<section class="section" aria-labelledby="position">
  <h2 id="position">GPS position and the way back to base</h2>
  <p class="intro">The <strong>Trail Pozycja</strong> add-on (installed separately) shows your coordinates in big digits and as an MGRS grid reference. Save a place (car, camp) to see the distance, the bearing back and whether you <strong>make it before dark</strong>. It sends nothing.</p>
  <figure class="wide"><img src="images/en-position-base.png" alt="Trail Pozycja, base: distance, bearing and whether you make it before dark" loading="lazy"><figcaption>Base: distance, bearing and whether you make it before dark</figcaption></figure>
</section>

<section class="section" aria-labelledby="night">
  <h2 id="night">The real watch at night</h2>
  <div class="split">
    <div>
      <p class="intro">From civil dusk the whole face is amber. From 22:00 until dawn a wake shows only the time and date, one tap shows the rest.</p>
      <p>The face never says anything by colour alone, so it also works for colour-blind people and in monochrome.</p>
      <p><a href="manual.en.html#night-mode">More about night mode</a></p>
    </div>
    <figure class="photo"><img src="images/photos/noc-pelna.jpg" alt="Photo of a real T-Rex 2 in the evening: the whole amber face" loading="lazy"></figure>
  </div>
</section>

<section class="section" aria-labelledby="install">
  <h2 id="install">Installed in 10 minutes</h2>
  <p class="intro">No programming and no GitHub account needed. You need a computer, a phone with the Zepp app and the watch nearby.</p>
  <ol class="steps">
    <li><strong>Developer mode</strong>In the Zepp app tap the icon 7 times (once only).</li>
    <li><strong>Download</strong>The <code>Trail-T-Rex2-…zip</code> file from the latest release. Unzip it.</li>
    <li><strong>Run the installer</strong>Double-click the file for your system.</li>
    <li><strong>Scan the QR code</strong>With your phone, in developer mode. Done.</li>
  </ol>
  <div class="os">
    <a class="btn btn-primary btn-big" href="install.en.html">Step-by-step guide</a>
    <a class="btn btn-big" href="install.en.html#windows">Windows</a>
    <a class="btn btn-big" href="install.en.html#macos">macOS</a>
    <a class="btn btn-big" href="install.en.html#linux">Linux</a>
  </div>
</section>

<section class="section" aria-labelledby="docs">
  <h2 id="docs">Documentation</h2>
  <div class="grid grid-4">
    <article class="card"><h3><a href="manual.en.html">User manual</a></h3><p>What is on the face, tap zones, night mode, TEREN, NIEBO, FAQ and troubleshooting.</p></article>
    <article class="card"><h3><a href="install.en.html">Installation</a></h3><p>Windows, macOS and Linux step by step, updating and removing.</p></article>
    <article class="card"><h3><a href="technical.html">For developers</a></h3><p>How the face is built, the tests and what was learned on a real T-Rex 2.</p></article>
    <article class="card"><h3><a href="https://github.com/htomasz/trex-2-trial/issues/new/choose" rel="noopener noreferrer">Report a bug</a></h3><p>Something wrong or an idea? Write on GitHub.</p></article>
  </div>
</section>
