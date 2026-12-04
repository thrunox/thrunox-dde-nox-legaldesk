<?php
// Fixed fixture for staging until the provider supplies its pricing sandbox.
$mockPriceRupees = 125;
$showEstimate = $_SERVER['REQUEST_METHOD'] === 'POST';
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>E-Stamp test estimate | Thrunox Systems</title>
  <link rel="stylesheet" href="feature.css">
</head><body>
<?php require __DIR__.'/header.php'; ?>
<main>
  <section class="hero">
    <div class="intro">
      <p class="eyebrow">Digital document execution</p>
      <h1>Your E-Stamp starts here.</h1>
      <p>Give your request a title, preview its test price, and return to the same draft when you’re ready.</p>
      <a class="cta" href="drafts/">Continue to E-Stamp →</a>
    </div>
    <div class="sample"><div class="paper">
      <p class="eyebrow">E-Stamp · Sandbox</p>
      <h2>Sample estimate</h2>
      <?php if ($showEstimate): ?>
      <strong>₹<?= $mockPriceRupees ?></strong><p>This price is for testing only.</p>
      <?php else: ?>
      <form method="post"><button class="secondary">Preview test price</button></form>
      <?php endif; ?>
      <p class="rule">Try the estimate before signing in. No payment is collected or stamp issued.</p>
    </div></div>
  </section>
  <section class="steps" aria-label="How E-Stamp drafts work">
    <article><h2>Create your draft</h2><p>Sign in and name the document you’re preparing. You can edit the title later.</p></article>
    <article><h2>Review the test price</h2><p>Save an estimate against your draft. After an edit, request a fresh estimate.</p></article>
    <article><h2>Pick up where you left off</h2><p>Sign back in with the same account to reopen your saved request.</p></article>
  </section>
</main></body></html>
