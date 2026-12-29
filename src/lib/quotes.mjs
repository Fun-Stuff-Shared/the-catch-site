// When a quote counts as being in a text. Quote-mark style, whitespace, soft hyphens and a word
// broken across lines do not matter; every other character does.
// skills/catch-record/scripts/quotes.py is the same rule for the record and story checks, and
// scripts/fixtures/quotes.json holds the cases both must pass.
const DOUBLE = '"“”„‟';
const SINGLE = "'‘’‚‛";
const BREAK = "(?:\\u00ad(?:[ \\t]*\\r?\\n\\s*)?|-[ \\t]*\\r?\\n\\s*)?";
const WORD = /[\p{L}\p{N}]/u;

export function fold(text) {
  return text.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'").replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();
}

function pattern(quote, breaks) {
  let out = "", previous = "";
  for (const ch of fold(quote)) {
    if (breaks && WORD.test(ch) && WORD.test(previous)) out += BREAK;
    out += ch === " " ? "\\u00ad?\\s+" : ch === '"' ? `[${DOUBLE}]` : ch === "'" ? `[${SINGLE}]`
      : ch === "-" ? "-(?:[ \\t]*\\r?\\n\\s*)?" : ch.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
    previous = ch;
  }
  return new RegExp(out, "u");
}

// The match for the quote in the text, holding the text's own characters, or null.
export function locate(text, quote) {
  if (!text || !quote || !fold(quote)) return null;
  return pattern(quote, false).exec(text) ?? pattern(quote, true).exec(text);
}
