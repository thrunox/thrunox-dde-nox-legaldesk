<?php
// Shared descriptions for the workspace, shortcuts, and desktop toolkit.
$toolDescriptions = [
    'Inspect PDF' => 'Check page counts, signature indicators, and the SHA-256 hash of a PDF on your device.',
    'Merge PDF' => 'Combine multiple PDF files into one organized document.',
    'Split PDF' => 'Divide a PDF into separate files using selected pages or page ranges.',
    'Rearrange' => 'Reorder PDF pages using a simple drag-and-drop interface.',
    'Extract Pages' => 'Select specific pages and save them as a separate PDF document.',
    'Delete Pages' => 'Remove unwanted pages from a PDF without changing the remaining content.',
    'Rotate Pages' => 'Correct the orientation of individual or multiple PDF pages.',
    'Pagination' => 'Add sequential page numbers to legal documents, petitions and case bundles.',
    'Auto Index' => 'Automatically generate an organized document index with titles and page references.',
    'Annexures' => 'Organize and label supporting documents as annexures for legal submissions.',
    'Bookmarks' => 'Add navigation bookmarks to quickly access important sections of a PDF.',
    'Rebuild Index' => 'Refresh the open bundle after moving, adding or removing sections. In a new tab, start with your original PDFs.',
    'Court Formatting' => 'Review page sizes, rotation, text and bookmarks. Use margin guides to check the layout against your filing instructions.',
    'Compare PDF' => 'Compare two versions of a PDF to identify changes and differences.',
    'OCR' => 'Recognize printed English text from scanned documents and images, and download it as an editable Word (.docx) file.',
    'Searchable PDF' => 'Convert scanned PDFs into documents with searchable and selectable text.',
    'Protect PDF' => 'Lock a PDF with an AES-256 password and optional print, copy, or edit permissions on your device.',
    'Unlock PDF' => 'Remove the password from a PDF you have permission to open without losing text or layout.',
    'Compress PDF' => 'Reduce PDF file size for easier sharing, uploading and storage.',
    'Watermark' => 'Add text or image watermarks to PDF pages.',
    'Verify File Hash' => 'Generate or compare a file’s digital hash to help verify its integrity.',
    'Image to PDF' => 'Combine images into a PDF in the order you choose.',
    'PDF to Image' => 'Save pages as PNG or JPEG images.',
    'DOC to PDF' => 'Create a reflowed PDF from Word document text.',
    'PDF to DOC' => 'Export editable text or page images to Word (.docx).',
];
$toolDescriptions['Legal Index'] = $toolDescriptions['Auto Index'];
$withToolDescription = static fn(array $tool): array => $tool + ['description' => $toolDescriptions[$tool[0]]];

$toolInfoTooltip = static function (string $name, string $description, string $status) use ($mobileIcon): void {
    static $count = 0;
    $id = 'noxToolDescription' . ++$count;
    $description = match (strtolower($status)) {
        'preview' => 'Preview only. Intended use: ' . $description,
        'upcoming' => 'Upcoming. Intended use: ' . $description,
        default => $description,
    };
    ?>
    <button type="button" class="nox-tool-info" data-tool-info="<?= htmlspecialchars($name) ?>"
      aria-label="<?= htmlspecialchars('About ' . $name) ?>" aria-describedby="<?= $id ?>" aria-expanded="false">
      <?= $mobileIcon('info') ?>
    </button>
    <span id="<?= $id ?>" hidden><?= htmlspecialchars($description) ?></span>
    <?php
};
