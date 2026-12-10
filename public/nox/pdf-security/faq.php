<?php

function renderNoxPdfSupportFaq(bool $landing = false): void
{
    $questions = [
        ['Can I work with regular and scanned PDFs?',
            'Yes. You can inspect, merge, split, rearrange, rotate, extract or delete pages in supported PDFs. Scanned PDFs work without OCR for these operations.'],
        ['Can I edit a digitally signed or e-stamped PDF?',
            'Yes, if the PDF’s permissions allow the operation. You must acknowledge the warning before creating a copy. Changes can invalidate or remove signatures and can affect e-stamp verification. If the toolkit misses an e-stamp, select “This document is e-stamped.” Keep the original for official use.'],
        ['Can I open a password-protected or encrypted PDF?',
            'Yes, for supported encryption. Enter the PDF password to unlock it on your device. An open password can let you view the PDF. If the file has use or editing restrictions, creating an unencrypted output requires the owner password. You must agree to create an unencrypted copy before an encrypted PDF is exported.'],
        ['Which PDFs are blocked from editing?',
            'Certified PDFs and PDFs with locked form fields can be reviewed in Inspect PDF when they can be opened. The toolkit blocks page edits and exports when certification or field locks apply, permissions cannot be determined, or the required owner password is unavailable. Invalid, damaged, oversized, and unsupported files are rejected as applicable. Examples include public-key encryption and PDFs with unsafe document actions.'],
    ];

    foreach ($questions as [$question, $answer]): ?>
      <details<?= $landing ? ' class="dde-faq-item"' : '' ?>>
        <summary><span><?= htmlspecialchars($question) ?></span><?php if ($landing): ?><span aria-hidden="true">+</span><?php endif; ?></summary>
        <p><?= htmlspecialchars($answer) ?></p>
      </details>
    <?php endforeach;
}
