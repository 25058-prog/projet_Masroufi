// Best-effort extraction from a pasted mobile-money notification (SMS text).
// Deliberately conservative: only returns a value when reasonably confident.
// The sender's name is NOT auto-extracted — free-text formats vary too much
// per provider to guess reliably, so that stays a manual field.

export interface ParsedMoneyMessage {
  amount: number | null;
  phone: string | null;
}

const CURRENCY_HINT = /(\d[\d,\s.]*\d|\d)\s*(?:mru|um|أوقية|اوقية|ouguiya)/i;
const PHONE_PATTERN = /(?:\+?222[\s-]?)?(\d{8})\b/;

export function parseMoneyMessage(text: string): ParsedMoneyMessage {
  const phoneMatch = text.match(PHONE_PATTERN);
  const phone = phoneMatch ? phoneMatch[1] : null;

  const currencyMatch = text.match(CURRENCY_HINT);
  if (currencyMatch) {
    const amount = parseFloat(currencyMatch[1].replace(/[,\s]/g, ''));
    if (!isNaN(amount) && amount > 0) {
      return { amount, phone };
    }
  }

  const allNumbers = (text.match(/\d{1,3}(?:[,\s]\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) ?? [])
    .map((m) => parseFloat(m.replace(/[,\s]/g, '')))
    .filter((n) => !isNaN(n) && n > 0 && String(Math.trunc(n)).length !== 8);

  const amount = allNumbers.length > 0 ? Math.max(...allNumbers) : null;
  return { amount, phone };
}
