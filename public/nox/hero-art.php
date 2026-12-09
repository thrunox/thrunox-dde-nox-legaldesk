<?php
// Render the same illustrations in the landing and interactive views.
$noxHeroPaint = static function (string $prefix): void { ?>
  <defs>
    <linearGradient id="<?= $prefix ?>Paper" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#fff4db"/><stop offset="1" stop-color="#c9b795"/>
    </linearGradient>
    <linearGradient id="<?= $prefix ?>Slate" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#33495d"/><stop offset="1" stop-color="#172637"/>
    </linearGradient>
    <linearGradient id="<?= $prefix ?>Gold" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#eed29a"/><stop offset="1" stop-color="#9c713a"/>
    </linearGradient>
  </defs>
<?php };
$noxHeroArt = static function (int $stage, string $prefix, bool $includeDefs = true) use ($noxHeroPaint): void {
    switch ($stage) {
        case 0: ?>
<svg class="nox-hero-art" viewBox="0 0 208 184" width="208" height="184" aria-hidden="true" focusable="false" fill="none">
  <?php if ($includeDefs) $noxHeroPaint($prefix); ?>
  <g class="nox-hero-annexure">
    <g transform="rotate(-13 85 95)">
      <rect x="42" y="38" width="88" height="119" rx="6" fill="url(#<?= $prefix ?>Slate)" stroke="#607080"/>
      <path d="M55 63h38m-38 10h56m-56 9h48" stroke="#8191a0" stroke-opacity=".55" stroke-linecap="round"/>
    </g>
    <g transform="rotate(12 128 97)">
      <rect x="85" y="29" width="88" height="129" rx="6" fill="url(#<?= $prefix ?>Slate)" stroke="#aa884f"/>
      <path d="M153 55h20v21h-20Z" fill="#bd995c"/>
      <text x="163" y="69" fill="#141c26" font-size="9" font-weight="800" text-anchor="middle">A</text>
    </g>
  </g>
  <path d="M65 23h66l22 22v113a7 7 0 0 1-7 7H65a7 7 0 0 1-7-7V30a7 7 0 0 1 7-7Z" fill="url(#<?= $prefix ?>Paper)" stroke="#f2dfb8"/>
  <path d="M131 23v17a5 5 0 0 0 5 5h17" fill="#b7a17b"/>
  <path d="M73 49h29m-29 33h63m-63 10h56m-56 10h63m-63 10h44m-44 19h64m-64 10h40" stroke="#69593f" stroke-opacity=".42" stroke-linecap="round"/>
  <text x="73" y="69" fill="#253142" font-size="11" font-weight="800">Agreement</text>
</svg>
<?php       break;
        case 1: ?>
<svg class="nox-hero-art" viewBox="0 0 208 184" width="208" height="184" aria-hidden="true" focusable="false" fill="none">
  <rect x="59" y="27" width="92" height="133" rx="7" transform="rotate(-9 104 94)" fill="url(#<?= $prefix ?>Slate)" stroke="#596b7b"/>
  <rect x="55" y="40" width="98" height="119" rx="6" fill="url(#<?= $prefix ?>Paper)" stroke="#f2dfb8"/>
  <path d="M70 113h65m-65 9h53m-53 9h58m-58 9h40" stroke="#69593f" stroke-opacity=".5" stroke-linecap="round"/>
  <g class="nox-hero-stamp">
    <rect x="43" y="52" width="122" height="49" rx="4" fill="#153047" stroke="#dcb67a"/>
    <rect x="47" y="56" width="114" height="41" rx="2" stroke="#b69460" stroke-opacity=".65"/>
    <circle cx="67" cy="76.5" r="13" stroke="#d9b477"/>
    <circle cx="67" cy="76.5" r="9.5" stroke="#d9b477" stroke-dasharray="1 2"/>
    <path d="m67 71 5.5 5.5L67 82l-5.5-5.5Z" fill="#d9b477"/>
    <text x="87" y="75" fill="#f3d39a" font-size="10" font-weight="800">E-STAMP</text>
    <text x="87" y="86" fill="#c5ad84" font-size="6.5" letter-spacing="1">SAMPLE</text>
    <path d="M145 63h9m-9 4h6m-9 20h12m-8 4h8" stroke="#b69460"/>
  </g>
</svg>
<?php       break;
        case 2: ?>
<svg class="nox-hero-art" viewBox="0 0 208 184" width="208" height="184" aria-hidden="true" focusable="false" fill="none">
  <rect x="58" y="29" width="94" height="126" rx="7" transform="rotate(11 105 92)" fill="url(#<?= $prefix ?>Slate)" stroke="#597184"/>
  <rect x="53" y="33" width="101" height="129" rx="6" fill="url(#<?= $prefix ?>Paper)" stroke="#f2dfb8"/>
  <path d="M68 58h33m-33 13h69m-69 9h58m-58 9h66m-66 9h48" stroke="#69593f" stroke-opacity=".52" stroke-linecap="round"/>
  <rect x="66" y="108" width="74" height="32" rx="3" fill="#ad8b51" fill-opacity=".14" stroke="#9b7d4d" stroke-dasharray="2 2"/>
  <path class="nox-hero-ink" pathLength="100" d="M74 129c10 0 23-18 17-15-7 4-10 19-4 16 4-2 8-10 12-9 2 1-2 7 1 7 5 0 10-13 14-12 3 1-1 10 2 10 4 0 8-8 16-7m-44 13 44-5" stroke="#233749" stroke-width="1.7" stroke-linecap="round"/>
  <g class="nox-hero-pen">
    <g transform="rotate(37 159 120)">
      <path d="M155 87a4 4 0 0 1 8 0v48l-4 9-4-9Z" fill="url(#<?= $prefix ?>Gold)" stroke="#e2be83"/>
      <path d="M155 96h8m-8 38h8" stroke="#5d452d"/>
    </g>
  </g>
</svg>
<?php       break;
        case 3: ?>
<svg class="nox-hero-art" viewBox="0 0 208 184" width="208" height="184" aria-hidden="true" focusable="false" fill="none">
  <path d="M47 62a6 6 0 0 1 6-6h35l12 12h56a6 6 0 0 1 6 6v72H47Z" fill="#39495a" stroke="#b69b6c"/>
  <g class="nox-hero-file">
    <rect x="74" y="33" width="67" height="101" rx="5" transform="rotate(-10 107 83)" fill="url(#<?= $prefix ?>Slate)" stroke="#a68c62"/>
    <rect x="88" y="42" width="63" height="97" rx="5" transform="rotate(8 119 90)" fill="url(#<?= $prefix ?>Paper)" stroke="#f2dfb8"/>
    <path d="m100 56 35 5m-36 3 29 4m-30 4 37 5" stroke="#69593f" stroke-opacity=".53" stroke-linecap="round"/>
  </g>
  <path d="M45 87h117a7 7 0 0 1 7 8l-9 56a7 7 0 0 1-7 6H53a7 7 0 0 1-7-6l-8-56a7 7 0 0 1 7-8Z" fill="url(#<?= $prefix ?>Gold)" stroke="#e3c087"/>
  <path d="M44 95h119m-112 54h102" stroke="#f3d7a2" stroke-opacity=".48"/>
  <rect x="82" y="112" width="44" height="24" rx="3" fill="#775a37" fill-opacity=".36" stroke="#8e693e"/>
  <rect x="86" y="116" width="36" height="16" rx="2" fill="#f5deb0"/>
  <path d="M93 122h22m-22 4h16" stroke="#8b714b" stroke-linecap="round"/>
</svg>
<?php       break;
    }
};
