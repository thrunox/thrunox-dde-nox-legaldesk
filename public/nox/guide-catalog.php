<?php
// Single inventory for the mobile toolkit and NOX. An empty action is unavailable.
$mobileGroups = [
    'Organize' => ['Organize Documents', [
        ['Merge PDF', 'merge', 'merge', 'combine join'],
        ['Split PDF', 'split', '/nox/split-pdf/', 'separate ranges'],
        ['Rearrange', 'layers', '/nox/organize/?mode=rearrange', 'sort reorder'],
        ['Extract Pages', 'copy', '/nox/organize/?mode=extract', 'separate ranges'],
        ['Delete Pages', 'delete', '/nox/organize/?mode=delete', 'remove'],
        ['Rotate Pages', 'rotate', '/nox/organize/?mode=rotate', 'orientation'],
    ]],
    'Legal' => ['Legal Document Preparation', [
        ['Pagination', 'list', '/nox/prepare/?tool=pagination', 'page numbers'],
        ['Auto Index', 'list', '/nox/prepare/?tool=index', 'legal index indexing contents'],
        ['Annexures', 'pdf', '/nox/prepare/?tool=annexures', 'attachments dividers'],
        ['Bookmarks', 'bookmark', '/nox/prepare/?tool=bookmarks', 'outlines'],
        ['Rebuild Index', 'copy', '/nox/prepare/?tool=rebuild', 'regenerate refresh update ranges'],
        ['Court Formatting', 'legal', '/nox/prepare/?tool=court', 'court filing checks size rotation margins text'],
    ]],
    'Convert' => ['Convert Documents', [
        ['Image to PDF', 'image', '/nox/convert/?tool=image-to-pdf', 'jpg jpeg png webp'],
        ['PDF to Image', 'image', '/nox/convert/?tool=pdf-to-image', 'jpg jpeg png'],
        ['DOC to PDF', 'pdf', '/nox/convert/?tool=doc-to-pdf', 'word docx'],
        ['PDF to DOC', 'pdf', '/nox/convert/?tool=pdf-to-doc', 'word docx'],
    ]],
    'OCR & Search' => ['OCR & Search', [
        ['OCR', 'scan', '/nox/ocr/?tool=ocr', 'recognition scanned extract text word docx'],
        ['Searchable PDF', 'search', '/nox/ocr/?tool=searchable-pdf', 'ocr recognition scanned text'],
    ]],
    'Security' => ['Protect & Unlock PDF', [
        ['Protect PDF', 'lock', '/nox/security/?tool=protect', 'password encrypt lock secure permission'],
        ['Unlock PDF', 'unlock', '/nox/security/?tool=unlock', 'password decrypt unlock remove open'],
    ]],
    'Edit & Optimize' => ['Edit & Optimize', [
        ['Compress PDF', 'layers', '/nox/optimize/?tool=compress', 'size reduce optimize shrink'],
        ['Watermark', 'stamp', '/nox/optimize/?tool=watermark', 'overlay stamp draft edit'],
    ]],
    'Review & Verify' => ['Review & Verify', [
        ['Compare PDF', 'copy', '/nox/review/?tool=compare', 'diff changes revisions review'],
        ['Verify File Hash', 'hash', '/nox/review/?tool=hash', 'sha-256 sha256 checksum integrity'],
    ]],
];

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    $mobileIcon = static fn(string $name): string => '';
    require __DIR__ . '/tool-info.php';
    $items = [];
    foreach ($mobileGroups as $category => [$heading, $tools]) {
        foreach ($tools as [$name, $icon, $action, $keywords]) {
            $items[] = [
                'name' => $name, 'group' => $heading, 'keywords' => $keywords,
                'url' => $action === 'merge' ? '/nox/#tool-merge' : $action,
                'help' => $toolDescriptions[$name] ?? $name
            ];
        }
    }
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-cache');
    echo json_encode($items, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}
