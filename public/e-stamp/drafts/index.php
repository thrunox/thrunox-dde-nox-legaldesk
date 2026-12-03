<?php
$url = getenv('SUPABASE_URL') ?: '';
$key = getenv('SUPABASE_PUBLISHABLE_KEY') ?: '';
$ready = preg_match('~^https://[a-z0-9-]+\.supabase\.co/?$~D', $url) && str_starts_with($key, 'sb_publishable_');
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>E-Stamp drafts | Thrunox</title>
<style>
body {max-width:38rem; margin:4rem auto; padding:0 1rem; font:1rem/1.6 system-ui; color:#192338}
label,input {display:block} input,button,select {font:inherit; padding:.5rem; margin:.3rem 0 1rem; max-width:100%; box-sizing:border-box}
button {cursor:pointer} [role=status]{min-height:1.6em}
</style></head><body><main>
<a href="../">← E-Stamp test estimate</a><h1>E-Stamp drafts</h1>
<?php if (!$ready): ?><p>Draft sign-in is awaiting staging configuration. The test estimate is available above.</p>
<?php else: ?>
<div id="workspace" data-url="<?= htmlspecialchars(rtrim($url, '/'), ENT_QUOTES) ?>" data-key="<?= htmlspecialchars($key, ENT_QUOTES) ?>">
<form id="login"><p>Sign in with your staging test account.</p>
<label>Email<input name="email" type="email" autocomplete="username" required></label>
<label>Password<input name="password" type="password" autocomplete="current-password" required></label>
<button>Sign in</button></form>
<section id="editor" hidden><button id="logout">Sign out</button>
<label>Choose a draft<select id="drafts"></select></label>
<form id="save"><label>Draft title<input name="title" maxlength="120" required></label>
<button>Save draft</button></form>
<div id="pricing" hidden><button id="quote">Get test estimate for saved draft</button>
<p id="price" aria-live="polite"></p></div></section>
<p role="status" id="notice"></p></div><script src="drafts.js" defer></script>
<?php endif; ?></main></body></html>
