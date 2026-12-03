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
  <style>
    * { box-sizing: border-box }
    body { margin: 0; background: #f8fafc; color: #192338; font: 1rem/1.6 system-ui, sans-serif }
    main { max-width: 40rem; margin: 8vh auto; padding: 1.5rem }
    section { margin-top: 1.5rem; padding: clamp(1.25rem, 5vw, 2.5rem); border: 1px solid #d8dee8; border-radius: 1rem; background: white }
    h1 { line-height: 1.2; margin-top: 0 }
    a { color: #423577 }
    button { padding: .8rem 1.1rem; border: 0; border-radius: .5rem; background: #392b68; color: white; font: inherit; cursor: pointer }
    .estimate { padding: 1rem; background: #fff5d8; border-left: .25rem solid #a66408 }
    strong { font-size: 1.4rem }
  </style>
</head>
<body>
  <main>
    <a href="/#services">← Thrunox services</a>
    <section>
      <h1>E-Stamp test estimate</h1>
      <p><a href="drafts/">Open E-Stamp drafts</a></p>
      <p>Preview pricing for one sample E-Stamp request. This sandbox uses a fixed test amount. No payment is collected or stamp issued.</p>
      <?php if ($showEstimate): ?>
        <div class="estimate">
          <strong>Test price: ₹<?= $mockPriceRupees ?></strong><br>
          This price is for testing only. Actual stamp duty and provider fees may differ.
        </div>
      <?php else: ?>
        <form method="post">
          <button type="submit">Get test estimate</button>
        </form>
      <?php endif; ?>
    </section>
  </main>
</body>
</html>
