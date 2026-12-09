<?php require __DIR__ . "/hero-art.php"; ?>
<section id="noxDesktopHero" data-hero-mode="home" class="nox-v-hero" aria-labelledby="noxDesktopHomeTitle">
  <?php require __DIR__ . '/hero-atmosphere.php'; ?>

  <div class="nox-v-container nox-hero-home">
    <div class="nox-v-hero-head">
      <p class="nox-v-eyebrow">NOX LegalDesk by Thrunox</p>
      <h1 id="noxDesktopHomeTitle" tabindex="-1">From first draft<br><span>to signed agreement.</span></h1>
      <p class="nox-v-hero-sub">Prepare PDFs privately today. Preview digital stamping and see what’s ahead for signing and contract management.</p>
      <div class="nox-v-hero-ctas">
        <button type="button" class="thx-btn thx-btn--primary" data-hero-open="explore">Explore NOX LegalDesk</button>
        <button type="button" class="thx-btn thx-btn--ghost-dark" data-hero-open="workflow">See how it works</button>
      </div>
    </div>

    <div class="nox-hero-ecosystem">
      <svg class="nox-hero-connections" viewBox="0 0 1200 184" preserveAspectRatio="none" aria-hidden="true" focusable="false" fill="none">
        <defs>
          <path id="noxHeroTrack" d="M150 99C246 99 245 135 300 135S354 99 450 99"/>
        </defs>
        <use href="#noxHeroTrack"/>
        <use href="#noxHeroTrack" x="300"/>
        <use href="#noxHeroTrack" x="600"/>
        <path class="nox-hero-trail" pathLength="100" d="M150 99C246 99 245 135 300 135S354 99 450 99"/>
        <path class="nox-hero-trail" pathLength="100" d="M450 99C546 99 545 135 600 135S654 99 750 99"/>
        <path class="nox-hero-trail" pathLength="100" d="M750 99C846 99 845 135 900 135S954 99 1050 99"/>
        <path class="nox-hero-joints" d="m300 132 3 3-3 3-3-3Zm300 0 3 3-3 3-3-3Zm300 0 3 3-3 3-3-3Z"/>
      </svg>

      <ol class="nox-hero-stages" aria-label="NOX LegalDesk document workflow">
        <li class="nox-hero-stage">
          <?php $noxHeroArt(0, "noxHero"); ?>
          <h2>Document Preparation</h2>
          <span class="nox-hero-status is-available">Available</span>
        </li>

        <li class="nox-hero-stage">
          <?php $noxHeroArt(1, "noxHero"); ?>
          <h2>E-Stamp</h2>
          <span class="nox-hero-status is-preview">Preview</span>
        </li>

        <li class="nox-hero-stage">
          <?php $noxHeroArt(2, "noxHero"); ?>
          <h2>E-Sign</h2>
          <span class="nox-hero-status">Upcoming</span>
        </li>

        <li class="nox-hero-stage">
          <?php $noxHeroArt(3, "noxHero"); ?>
          <h2>Contract Management</h2>
          <span class="nox-hero-status">Upcoming</span>
        </li>
      </ol>

      <div class="nox-hero-motion-controls">
        <button type="button" id="noxBgAnimToggle" class="nox-bg-toggle" hidden>
          <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" fill="none">
            <path class="nox-motion-pause" d="M6 4v8m4-8v8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
            <path class="nox-motion-play" d="m6 4 6 4-6 4Z" fill="currentColor"/>
          </svg>
          <span>Pause animation</span>
        </button>
      </div>
    </div>
  </div>
  <?php require __DIR__ . '/hero-showcase.php'; ?>
</section>
