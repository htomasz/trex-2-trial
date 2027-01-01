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
    <article class="card"><h3>Activity</h3><p>Steps, heart rate and altitude. Steps are kept short: <code>8.3K</code> is 8300 steps. The compass icon opens the watch compass.</p></article>
    <article class="card"><h3>Night mode</h3><p>From dusk the whole face glows warm amber, with no blue light. It does not dazzle and stays easy to read.</p></article>
  </div>
</section>

<section class="section" aria-labelledby="base">
  <h2 id="base">New: the house, your way back to base</h2>
  <p class="intro">Your base is the place you want to get back to: a camp, a tent or the car. Save it once and the watch shows which way and how far it is. Tap the <strong>house</strong> at the bottom of the face.</p>
  <ol class="steps">
    <li><strong>At the camp: SAVE BASE HERE</strong>Stand under open sky and wait a moment for GPS. You do this once. The watch remembers the place tomorrow and the day after too.</li>
    <li><strong>Setting off: I'M LEAVING</strong>A countdown starts. The watch works out when to turn back so you are home before dark. It does not wait for GPS.</li>
    <li><strong>Time to return: GO BACK NOW</strong>These big words appear on the face, and when you look at it the watch starts to vibrate.</li>
    <li><strong>Which way? TO BASE</strong>You see the direction, the distance and how much light is left. At the camp tap BACK AT BASE.</li>
  </ol>
  <div class="screens">
    <figure><img src="images/en-base.png" width="454" height="454" alt="BASE page: dark in 2h57, buttons TO BASE, I&#39;M LEAVING, SAVE BASE HERE, DELETE BASE" loading="lazy"><figcaption>Tap the house<span>big buttons, nothing to set up</span></figcaption></figure>
    <figure><img src="images/trip.png" width="454" height="454" alt="The face during a trip: a flag and 0h30 to the turnaround" loading="lazy"><figcaption>On the way<span>a flag and the time: turn back in half an hour</span></figcaption></figure>
    <figure><img src="images/en-trip-back.png" width="454" height="454" alt="The face with a big GO BACK NOW" loading="lazy"><figcaption>GO BACK NOW<span>half of the light is gone, the other half is for the way back</span></figcaption></figure>
    <figure><img src="images/color-night.png" width="454" height="454" alt="Night screen: battery 87%, time, date and the DO BAZY (to base) button" loading="lazy"><figcaption>At night<span>with a saved base: the button to it right under the time (here in Polish)</span></figcaption></figure>
  </div>
  <h3>How to read the TO BASE screen</h3>
  <figure class="wide"><img src="images/en-position-base.png" width="1876" height="454" alt="TO BASE: 226°, south-west, 2.2 km, go back in 0h30; GO BACK NOW, 1h10 to dusk; TOO LATE; at night 7h50 to dawn" loading="lazy"><figcaption>From the left: on the way, time to go back, too late to be back before dark, night</figcaption></figure>
  <div class="grid gap">
    <article class="card"><h3>226° is the direction</h3><p>Tap the compass icon on the face and turn until the compass shows the same number. The base is straight ahead. Below it the same in words: <strong>south-west</strong>.</p></article>
    <article class="card"><h3>2.2 km is the distance</h3><p>In a straight line, from where it was measured. After a few minutes of walking tap the screen to measure again. Go round rivers and cliffs: the watch knows no paths.</p></article>
    <article class="card"><h3>The time at the bottom</h3><p>How long until you turn back, until dusk or until dawn. <strong>! TOO LATE</strong> means it gets dark before you arrive. Get your torch ready.</p></article>
  </div>
  <p class="after"><strong>No longer need the base?</strong> Tap the house and the small DELETE BASE button at the bottom. The watch asks first, so you cannot lose it by accident. When you move camp, just save a new one at the new place.</p>
  <p class="after">The direction and saving the base need the free <strong>Trail Pozycja</strong> add-on from the same package: run the installer a second time and choose <strong>3</strong>. The countdown works without it. <a href="manual.en.html#base-page">Full description with an example</a></p>
</section>

<section class="section" aria-labelledby="field">
  <h2 id="field">For the outdoors</h2>
  <p class="intro">Tap the moon or the sun left of the hour to open extra pages. Each one has a <strong>← BACK</strong> button, always at the bottom: it returns to the face. On a watch set to any language other than Polish, all words are in English.</p>
  <div class="screens">
    <figure><img src="images/en-terrain.png" width="454" height="454" alt="TEREN page in English" loading="lazy"><figcaption>TEREN page<span>pressure in words, light until, 3-day forecast, short warnings</span></figcaption></figure>
    <figure><img src="images/en-sky.png" width="454" height="454" alt="NIEBO page in English" loading="lazy"><figcaption>NIEBO page<span>where the sun and shadow are, the moon, Polaris at night</span></figcaption></figure>
    <figure><img src="images/en-world.png" width="454" height="454" alt="World time: a map, Tokyo 21:17, today, +8 h, Japan Time" loading="lazy"><figcaption>World time<span>tap the globe on NIEBO and a place on the map; that time is then next to the date</span></figcaption></figure>
    <figure><img src="images/flashlight.png" width="454" height="454" alt="Flashlight: white screen" loading="lazy"><figcaption>Flashlight with SOS<span>dim amber or white, with an SOS signal</span></figcaption></figure>
  </div>
</section>

<section class="section" aria-labelledby="position">
  <h2 id="position">Where am I? GPS position in big digits</h2>
  <p class="intro">On the TEREN page tap the <strong>pin</strong>. You see your coordinates, big enough to read out to someone on the phone, for example to rescuers. The watch shows them only once it is sure of the position. It sends nothing.</p>
  <figure class="wide"><img src="images/en-position.png" width="1402" height="454" alt="Trail Pozycja: searching GPS, GPS position in big digits, last position with its time" loading="lazy"><figcaption>Searching for a signal, position confirmed, last position with the time it was measured</figcaption></figure>
</section>

<section class="section" aria-labelledby="night">
  <h2 id="night">The real watch at night</h2>
  <p class="intro">From civil dusk the whole face is amber. From 22:00 until dawn a wake shows only the battery percentage, the time, the date and a TO BASE button (with a saved base), one tap next to it shows the rest.</p>
  <div class="photos">
    <figure><img src="images/photos/noc-start.jpg" width="1200" height="1200" alt="Photo of a real T-Rex 2 at night: battery 85%, time 00:39, date SR 30/12/26" loading="lazy"><figcaption>Right after a wake<span>from 22:00 to dawn: battery, time and date (here without the TO BASE button)</span></figcaption></figure>
    <figure><img src="images/photos/noc-pelna.jpg" width="1200" height="1200" alt="Photo of a real T-Rex 2 at night: the whole amber face, 00:39, 6 degrees, 6h41 to dawn" loading="lazy"><figcaption>After one tap<span>the whole face in amber, version 1.18.1</span></figcaption></figure>
    <figure><img src="images/photos/strona-teren.jpg" width="1200" height="1200" alt="Photo of the TEREN page on a real watch, in Polish: steady pressure, light from 07:20, 3-day forecast, a cold and wet warning, the COFNIJ (back) button" loading="lazy"><figcaption>TEREN<span>steady pressure, dawn in 6h40, a warning: cold and wet</span></figcaption></figure>
    <figure><img src="images/photos/strona-niebo.jpg" width="1200" height="1200" alt="Photo of the NIEBO page on a real watch, in Polish: a compass dial, the sun below the horizon, Polaris 53 degrees above north, the COFNIJ (back) button" loading="lazy"><figcaption>NIEBO<span>the sun below the horizon, Polaris, the moon 59% lit</span></figcaption></figure>
    <figure><img src="images/photos/strona-baza.jpg" width="1200" height="1200" alt="Photo of the BASE page on a real watch, in Polish: dawn in 6h40, buttons DO BAZY, WYCHODZĘ, ZAPISZ BAZĘ TU, USUŃ BAZĘ, COFNIJ" loading="lazy"><figcaption>BASE (BAZA)<span>dawn in 6h40, big buttons that are easy to hit</span></figcaption></figure>
  </div>
  <p class="after">Taken with a phone on 30 December 2026, just after midnight, only cropped. This watch is set to Polish; yours shows English unless it is set to Polish.</p>
  <p class="after">The face never says anything by colour alone, so it also works for colour-blind people and in monochrome.</p>
  <p><a href="manual.en.html#night-mode">More about night mode</a></p>
</section>

<section class="section" aria-labelledby="install">
  <h2 id="install">Installed in 10 minutes</h2>
  <p class="intro">No programming and no GitHub account needed. You need a computer, a phone with the Zepp app and the watch nearby.</p>
  <ol class="steps">
    <li><strong>Developer mode</strong>In the Zepp app tap the icon 7 times (once only).</li>
    <li><strong>Download</strong>The <code>Trail-T-Rex2-…zip</code> file from the latest release. Unzip it.</li>
    <li><strong>Run the installer</strong>Double-click the file for your system.</li>
    <li><strong>Scan the QR code</strong>With your phone, in developer mode. The face is ready.</li>
    <li><strong>Add Trail Pozycja</strong>Run the installer again and choose 3. It makes the way back to base work.</li>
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
