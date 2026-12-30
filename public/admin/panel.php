<?php if(empty($is_authenticated)){http_response_code(403);exit;} ?>
<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Product Intelligence Centre · Thrunox</title>
<link rel="icon" href="/logo.png">
<link rel="stylesheet" href="/shared/fonts.css"><link rel="stylesheet" href="panel.css?v=4"><link rel="stylesheet" href="journey.css"><link rel="stylesheet" href="daily.css?v=2">
<script type="module" src="panel.js?v=8"></script></head>
<body>
<header><div class="wrap bar"><strong><img src="/logo.png" alt="">Thrunox <span>Product Intelligence Centre</span></strong>
<div id="sites" aria-label="Choose a website"><button data-site="LegalDesk" class="on">NOX LegalDesk</button><button data-site="Thrunox">Thrunox Systems</button></div>
<div class="actions"><button id="controls">Controls</button><button id="logout">Sign out</button></div></div></header>
<main class="wrap">
<div class="bar toolbar">
<nav aria-label="Main menu">
<button data-page="today" class="on">Today</button><button data-page="records">Activity</button><button data-page="work">Improvements</button><button data-page="trust">Data Trust Centre</button>
</nav>
<div class="actions"><button id="refresh">↻ Refresh</button><button class="primary" id="report">Create PDF ↓</button></div></div>
<div id="today">
<section class="banner">
<div class="kicker">THE DAILY PRACTICE</div>
<h1>Understand the customer today.<br>Remove one difficulty <em>tomorrow.</em></h1>
<div class="motto">Measure whether their experience improved. <b>Repeat every day.</b></div>
<div class="steps"><button data-go="journey">01 &nbsp; Understand</button><span>→</span><button data-go="priorities">02 &nbsp; Improve</button><span>→</span><button data-page="work">03 &nbsp; Measure</button><span>→</span><button data-go="routine">04 &nbsp; Repeat</button></div>
</section>
</div>
<div class="bar heading"><h2 id="heading">Today's overview</h2><small id="status" role="status">Connecting…</small></div>
<section id="metrics"></section>
<section id="daily" class="pair">
<article id="priorities" class="block"></article>
<article id="journey" class="block"></article>
<article id="popular" class="block"></article>
<article id="progress" class="block"></article>
</section>
<section id="trust" hidden></section>
<section id="work" hidden></section>
<div class="bar subhead"><h2 id="feedTitle">Explore activity</h2><div class="actions"><a href="?insights">Inquiries &amp; health ↗</a><a href="development.php">Screenshots &amp; audit PDF ↗</a> <a href="audit.php">Earlier changes ↗</a></div></div>
<div class="layout" id="records">
<aside><h3>Features</h3><small>Events in the last 24 hours</small><div id="features"></div></aside>
<article><div class="bar tabs"><div><button data-view="events">User activity</button><button data-view="changes">Commits &amp; pushes</button><button data-view="admin">Admin audit</button></div></div>
<div class="bar filters"><input type="search" id="search" placeholder="Search activity…" aria-label="Search records"><select id="period" aria-label="Time range"><option value="0">All available</option><option value="1">Last hour</option><option value="24">Last 24 hours</option><option value="168">Last 7 days</option></select></div>
<button id="people">Visitor journeys ↗</button><div id="summary"></div><div id="rows"></div><button id="more" hidden>Show more</button>
</article></div></main>
<dialog id="modal" aria-labelledby="title"><div class="bar"><h2 id="title"></h2><button id="close" aria-label="Close">✕</button></div><div id="content"></div></dialog>
</body></html>
