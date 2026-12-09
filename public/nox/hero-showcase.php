<?php
$showcaseStages = [
    ['PDF Tools', 'Organize pages in your browser', 'Available', 'available', 'layers', 'Merge, split, reorder, extract, delete or rotate PDF pages locally.', '#nox-tools', 'Open PDF Tools', 'Prepare your document', 'Organize the agreement and its supporting pages.'],
    ['E-Stamp', 'Review sample stamp placement', 'Preview', 'preview', 'stamp', 'Simulate stamp placement. Staging does not issue statutory certificates.', '/nox/demo/?mode=create', 'Try the E-Stamp simulation', 'Apply digital stamp', 'Review where a sample e-stamp sits on the agreement.'],
    ['E-Sign', 'Preview the signing experience', 'Upcoming', 'upcoming', 'sign', 'See an illustrated signing step. Digital execution is upcoming.', '/roadmap/', 'View the release roadmap', 'Sign the agreement', 'See a sample signature stroke on the prepared agreement.'],
    ['Contract Management', 'Keep agreements organized', 'Upcoming', 'upcoming', 'folder', 'See how agreements and annexures could be filed together.', '/roadmap/', 'View the release roadmap', 'Manage the contract', 'See how the agreement and annexures could be filed together.'],
];
?>
<div id="noxHeroShowcase" class="nox-showcase" hidden>
  <div class="nox-showcase-toolbar">
    <button type="button" class="nox-showcase-control" data-hero-open="home"><?= $mobileIcon('back') ?> Back to Home</button>
    <div class="nox-showcase-switch" role="group" aria-label="Showcase mode">
      <button type="button" class="nox-showcase-control" data-hero-open="explore" aria-pressed="false">Explore</button>
      <button type="button" class="nox-showcase-control" data-hero-open="workflow" aria-pressed="false">Workflow</button>
    </div>
    <button type="button" class="nox-showcase-control" data-hero-sound aria-pressed="false" aria-label="Interaction sounds" hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path class="nox-showcase-muted" d="M3 3l18 18"/></svg><span data-sound-label>Sound off</span>
    </button>
  </div>
  <h2 id="noxShowcaseTitle" tabindex="-1">Explore NOX LegalDesk</h2>
  <div class="nox-showcase-layout">
    <div class="nox-showcase-navigation">
      <?php foreach (['explore' => 'Product features', 'workflow' => 'Document lifecycle steps'] as $mode => $label): ?>
        <div class="nox-showcase-options" data-hero-options="<?= $mode ?>" role="group" aria-label="<?= $label ?>" hidden>
        <?php foreach ($showcaseStages as $i => [$title, $benefit, $status, $statusKey, $icon, , , , $step, $instruction]): ?>
          <button type="button" data-hero-select="<?= $i ?>" aria-pressed="<?= $i === 0 ? 'true' : 'false' ?>" aria-controls="noxShowcaseFeature<?= $i ?>">
            <span class="nox-showcase-icon"><?= $mobileIcon($icon) ?></span>
            <span class="nox-showcase-option-copy"><strong><?= $mode === 'explore' ? $title : sprintf('%02d. %s', $i + 1, $step) ?></strong><small><?= $mode === 'explore' ? $benefit : $instruction ?></small></span>
            <?php if ($mode === 'explore'): ?><span class="nox-hero-status is-<?= $statusKey ?>"><?= $status ?></span><?php endif; ?>
          </button>
        <?php endforeach; ?>
        </div>
      <?php endforeach; ?>
      <div class="nox-showcase-playback" data-hero-playback hidden>
        <div class="nox-showcase-progress"><progress max="4" value="1" aria-label="Workflow progress"></progress><span data-hero-count>Step 1 of 4</span></div>
        <div class="nox-showcase-controls" role="group" aria-label="Workflow playback">
          <button type="button" class="nox-showcase-control" data-hero-previous>Previous</button>
          <button type="button" class="nox-showcase-control" data-hero-next>Next</button>
          <button type="button" class="nox-showcase-control" data-hero-play>Play</button>
          <button type="button" class="nox-showcase-control" data-hero-replay>Replay</button>
        </div>
      </div>
    </div>
    <div class="nox-showcase-preview">
      <svg class="nox-showcase-paint" width="0" height="0" aria-hidden="true" focusable="false"><?php $noxHeroPaint('noxShowcase'); ?></svg>
      <?php foreach ($showcaseStages as $i => [$title, , $status, $statusKey, , $description, $url, $cta]): ?>
        <article id="noxShowcaseFeature<?= $i ?>" data-hero-feature="<?= $i ?>"<?= $i > 0 ? ' hidden' : '' ?>>
          <div class="nox-showcase-art" aria-hidden="true"><?php $noxHeroArt($i, 'noxShowcase', false); ?></div>
          <div class="nox-showcase-description">
            <span class="nox-hero-status is-<?= $statusKey ?>"><?= $status ?></span>
            <h3><?= $title ?></h3>
            <p><?= $description ?></p>
            <div class="nox-showcase-actions">
              <a class="thx-btn thx-btn--primary" href="<?= htmlspecialchars($url) ?>"><?= $cta ?></a>
              <?php if ($i === 3): ?><a class="thx-btn thx-btn--ghost-dark" href="#nox-tools" data-hero-finish hidden>Start with PDF Tools</a><?php endif; ?>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
      <p class="thx-sr-only" data-hero-announcement role="status" aria-atomic="true"></p>
    </div>
  </div>
  <nav class="nox-showcase-links" aria-label="Product resources">
    <a href="/nox/demo/?mode=create">Sample agreement demo</a>
    <a href="/dde/#faq">FAQs</a>
    <a href="/privacy-policy.pdf">Privacy</a>
    <a href="/terms-and-conditions.pdf">Terms</a>
    <a href="/support/">Contact Enterprise Desk</a>
    <a class="nox-showcase-desktop-link" href="#nox-details">Product details</a>
  </nav>
</div>
