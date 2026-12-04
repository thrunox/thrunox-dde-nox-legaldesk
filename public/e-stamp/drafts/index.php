<?php
$url = getenv('SUPABASE_URL') ?: '';
$key = getenv('SUPABASE_PUBLISHABLE_KEY') ?: '';
$ready = preg_match('~^https://[a-z0-9-]+\.supabase\.co/?$~D', $url) && str_starts_with($key, 'sb_publishable_');
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>E-Stamp drafts | Thrunox</title>
<meta name="referrer" content="no-referrer"><link rel="stylesheet" href="../feature.css"><link rel="stylesheet" href="../document-preview.css">
</head><body><?php require dirname(__DIR__).'/header.php'; ?><main class="auth">
<p><a href="../">← E-Stamp overview</a></p><div class="card"><p class="eyebrow">Digital document execution</p><h1>E-Stamp drafts</h1>
<?php if (!$ready): ?><p>Draft sign-in is awaiting staging configuration.</p>
<?php else: ?>
<div id="workspace" data-url="<?= htmlspecialchars(rtrim($url, '/'), ENT_QUOTES) ?>" data-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>">
<form id="login"><p>Sign in to create a draft or continue one you’ve saved.</p>
<button type="button" class="secondary" id="google">Continue with Google</button><div class="divider">or use email</div>
<label>Email<input name="email" type="email" autocomplete="username" required></label>
<label>Password<input name="password" type="password" autocomplete="current-password" required></label>
<button>Sign in</button></form>
<section id="editor" hidden><button id="logout">Sign out</button>
<label>Choose a draft<select id="drafts"></select></label>
<form id="save"><label>Draft title<input name="title" maxlength="120" required></label>
<button>Save draft</button></form>
<?php require dirname(__DIR__).'/document-preview.php'; ?>
<p id="draft-review-help">Select a PDF on this device to review your document.</p>
<div id="pricing" hidden><button id="quote">Calculate test price</button>
<p id="price" aria-live="polite"></p></div></section>
<p role="status" id="notice"></p></div><script src="drafts.js" defer></script><script type="module" src="../document-preview.js"></script>
<?php endif; ?></div></main></body></html>
