// ৳ precedes the amount with no space, thousands separated by commas.
// Numerals stay Western Arabic in both locales.
export function formatBDT(amount) {
  const n = Math.round(Number(amount) || 0);
  return `৳${n.toLocaleString('en-US')}`;
}

export function t(strings, lang) {
  // strings: { en: '...', bn: '...' }
  if (typeof strings === 'string') return strings;
  return strings[lang] || strings.en || '';
}
