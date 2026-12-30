// When a quote counts as being in a text. Quote-mark style, whitespace, soft hyphens and a word
// broken across lines do not matter; every other character does.
// skills/catch-record/scripts/quotes.py is the same rule for the record and story checks, and
// scripts/fixtures/quotes.json holds the cases both must pass.
const DOUBLE = '"“”„‟';
const SINGLE = "'‘’‚‛";
const SPACE = "[\\t-\\r\\x1c- \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000\\ufeff]";
const SPACES = new RegExp(`${SPACE}+`, "g");
const WRAP = `[ \\t]*\\r?\\n${SPACE}*`;
const BREAK = `(?:\\u00ad(?:${WRAP})?|-${WRAP})?`;
const WORD = /[\p{L}\p{N}]/u;

export function fold(text) {
  return text.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'").replace(/\u00ad/g, "").replace(SPACES, " ").replace(/^ | $/g, "");
}

// V8 refuses a pattern as long as a long quote's, so the quote is matched a chunk at a time. Every
// token matches in only one way, so where the chunks are cut never changes the result.
const CHUNK = 100;

// A letter's other case, only where each is the other's: languages disagree about the rest (ı, ſ, K).
function eitherCase(ch) {
  const lower = ch.toLowerCase(), upper = ch.toUpperCase();
  const other = lower === ch ? upper : lower;
  const back = lower === ch ? other.toLowerCase() : other.toUpperCase();
  return other !== ch && back === ch && [...other].length === 1 ? `[${ch}${other}]` : null;
}

function patterns(quote, ignoreCase) {
  const chars = [...fold(quote)];
  const tokens = chars.map((ch, i) => (i && WORD.test(ch) && WORD.test(chars[i - 1]) ? BREAK : "")
    + (ch === " " ? `\\u00ad?${SPACE}+` : ch === '"' ? `[${DOUBLE}]` : ch === "'" ? `[${SINGLE}]`
      : ch === "-" ? (chars[i + 1] === " " ? "-" : `-(?:${WRAP})?`) : (ignoreCase && eitherCase(ch)) || ch.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")));
  const chunks = [];
  for (let i = 0; i < tokens.length; i += CHUNK) {
    chunks.push(new RegExp(tokens.slice(i, i + CHUNK).join(""), i ? "uy" : "gu"));
  }
  return chunks;
}

// The first match for the quote in the text, holding the text's own characters, or null.
export function locate(text, quote, { ignoreCase = false } = {}) {
  if (!text || !quote || !fold(quote)) return null;
  const [first, ...rest] = patterns(quote, ignoreCase);
  for (let match; (match = first.exec(text)); first.lastIndex = match.index + (text.codePointAt(match.index) > 0xffff ? 2 : 1)) {
    let end = first.lastIndex;
    if (rest.every((chunk) => {
      chunk.lastIndex = end;
      const found = chunk.test(text);
      end = chunk.lastIndex;
      return found;
    })) return Object.assign([text.slice(match.index, end)], { index: match.index });
  }
  return null;
}
