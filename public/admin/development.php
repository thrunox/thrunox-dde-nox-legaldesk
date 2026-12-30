<?php
ini_set('session.cookie_httponly',1);
ini_set('session.use_only_cookies',1);
session_start();
header('Cache-Control: private, no-store');
if (empty($_SESSION['thrunox_admin_auth']) || time()-($_SESSION['thrunox_admin_time']??0)>=1800) {
    header('Location: ./');
    exit;
}
$_SESSION['thrunox_admin_time']=time();
session_write_close();
?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Development audit · Thrunox</title>
<link rel="stylesheet" href="/shared/fonts.css"><link rel="stylesheet" href="panel.css?v=4"><link rel="stylesheet" href="daily.css?v=2">
<style>
#evidence{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:18px}
#evidence button{display:flex;flex-direction:column;gap:8px;align-items:flex-start;text-align:left;padding:14px;border-radius:14px;overflow-wrap:anywhere;min-width:0}
#evidence img{width:100%;height:220px;object-fit:contain;background:#eef3f7;border-radius:8px}
#evidence button b{font-size:15px}#evidence button small{font-weight:500}
#search{max-width:480px}.line{margin:22px 0}.line span{color:#49617b}
dialog.wide{width:min(96vw,1360px)}dialog img{max-height:65vh;object-fit:contain}
dialog iframe{width:100%;height:68vh;border:0}#filter{max-width:100%}
#intro{padding:26px;background:#132d49;color:white;border-radius:16px;margin-top:22px}
#intro p{font-size:14px;color:#d9e6ec}#intro h1{font-size:27px}
#intro button{color:#12324b}#intro button:disabled{opacity:.6}
</style></head>
<body>
<header><div class="wrap bar"><strong><img src="/logo.png" alt="">Thrunox <span>Development audit</span></strong><div class="actions"><a href="./?report=changes">Custom report</a><a href="audit.php">Earlier changes</a><a href="./">Back to dashboard</a></div></div></header>
<main class="wrap">
<section id="intro" class="bar"><div><div class="kicker">INTERNAL REVIEW</div><h1>Development &amp; test evidence</h1><p id="info" role="status">Opening the private collection…</p></div><button id="preview" disabled>Preview audit PDF →</button></section>
<?php if(preg_match('/^[a-f0-9]{40}$/D',getenv('RENDER_GIT_COMMIT')?:'')): ?>
<p class="line">Running revision · <a href="https://github.com/thrunox/thrunox-dde-nox-legaldesk/commit/<?=getenv('RENDER_GIT_COMMIT')?>" target="_blank" rel="noopener"><?=substr(getenv('RENDER_GIT_COMMIT'),0,12)?> ↗</a></p>
<?php endif; ?>
<div class="bar line"><input type="search" id="search" aria-label="Search evidence" placeholder="Find a feature, check ID or commit…"><select id="filter" aria-label="Group"><option value="">All screenshots</option></select><span id="count"></span></div>
<details id="savedReports" hidden><summary>Saved reports and walkthroughs</summary><div id="savedList"></div></details><section id="evidence"></section>
</main>
<dialog id="viewer" class="wide"><div class="bar"><h2 id="title"></h2><button id="close">Close</button></div><div id="body"></div></dialog>
<script type="module" src="development.js?v=2"></script></body></html>
