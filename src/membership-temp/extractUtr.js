// Pulls a UPI UTR (12-digit reference) out of OCR text from a payment
// screenshot. This is a convenience for pre-filling the form, NOT proof of
// payment: an admin still matches the UTR against the bank statement.
//
// App labels seen in the wild:
//   Google Pay  -> "UPI transaction ID"
//   PhonePe     -> "UTR"
//   Paytm/BHIM  -> "UPI Ref No" / "UPI Reference ID"

const LABEL =
  /\b(?:UTR|UPI\s*(?:transaction\s*ID|txn\s*ID|Ref(?:erence)?\.?\s*(?:No\.?|Number|ID)?)|Ref(?:erence)?\.?\s*(?:No\.?|Number|ID)|RRN|Transaction\s*ID)\b/i;

// OCR often reads digits as look-alike letters inside a number.
const fixDigitLookalikes = (value) =>
  value
    .replace(/[Oo]/g, "0")
    .replace(/[Il|]/g, "1")
    .replace(/[Ss]/g, "5")
    .replace(/B/g, "8");

// Turn "3254 1122 3344" or "325411 223344" into "325411223344".
const twelveDigitRuns = (text) => {
  const found = [];
  const pattern = /(?<![\dA-Za-z])[\dOoIl|SsB](?:[ \u00a0]?[\dOoIl|SsB]){11,13}(?![\dA-Za-z])/g;

  for (const match of text.matchAll(pattern)) {
    const digits = fixDigitLookalikes(match[0]).replace(/\s/g, "");
    // Must be mostly real digits, so a word like "Sl" isn't read as a number.
    const realDigits = (match[0].match(/\d/g) || []).length;
    if (/^\d{12}$/.test(digits) && realDigits >= 10) found.push(digits);
  }

  return found;
};

/**
 * @param {string} ocrText
 * @returns {{ utr: string, confidence: "high" | "medium" } | null}
 */
export const extractUtr = (ocrText) => {
  if (typeof ocrText !== "string" || !ocrText.trim()) return null;

  const lines = ocrText.split(/\r?\n/).map((line) => line.trim());

  // 1. Labelled value: same line after the label, or the next non-empty line.
  for (let i = 0; i < lines.length; i += 1) {
    const labelMatch = lines[i].match(LABEL);
    if (!labelMatch) continue;

    const afterLabel = lines[i].slice(labelMatch.index + labelMatch[0].length);
    const nextLine = lines.slice(i + 1).find(Boolean) || "";

    const candidate =
      twelveDigitRuns(afterLabel)[0] || twelveDigitRuns(nextLine)[0];

    if (candidate) return { utr: candidate, confidence: "high" };
  }

  // 2. No label found: accept only if exactly one distinct 12-digit number exists.
  const unique = [...new Set(twelveDigitRuns(ocrText))];
  if (unique.length === 1) return { utr: unique[0], confidence: "medium" };

  return null;
};
