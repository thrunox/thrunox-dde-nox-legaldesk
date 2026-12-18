export const MOBILE_BREAKPOINT = '(max-width: 767px)';
const IS_MOBILE = window.matchMedia && window.matchMedia(MOBILE_BREAKPOINT).matches;
const pdfLimits = { maxFileBytes: 40_000_000, maxJobBytes: 100_000_000, maxFiles: 20, maxPages: 300 };
export const MOBILE_LIMITS = { ...pdfLimits, label: 'Mobile' };
export const DESKTOP_LIMITS = { ...pdfLimits, label: 'Desktop' };
export const LIMITS = IS_MOBILE ? MOBILE_LIMITS : DESKTOP_LIMITS;

