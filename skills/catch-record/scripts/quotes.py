"""When a quote counts as being in a text. Quote-mark style, whitespace, soft hyphens and a word
broken across lines do not matter; every other character does. src/lib/quotes.mjs is the same rule
for the site build, and scripts/fixtures/quotes.json holds the cases both must pass."""

import re

DOUBLE, SINGLE = "\"“”„‟", "'‘’‚‛"
SPACE = r"[\t-\r\x1c- \x85\xa0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]"
MARKS = str.maketrans({**dict.fromkeys(DOUBLE, '"'), **dict.fromkeys(SINGLE, "'"), "\u00ad": None})
WRAP = rf"[ \t]*\r?\n{SPACE}*"
BREAK = rf"(?:\u00ad(?:{WRAP})?|-{WRAP})?"


def fold(text):
    return re.sub(f"{SPACE}+", " ", text.translate(MARKS)).strip(" ")


def either_case(ch):
    """A letter's other case, only where each is the other's: languages disagree about the rest (ı, ſ, K)."""
    lower, upper = ch.lower(), ch.upper()
    other, back = (upper, upper.lower()) if lower == ch else (lower, lower.upper())
    return f"[{ch}{other}]" if other != ch and back == ch and len(other) == 1 else None


def pattern(quote, ignore_case=False):
    out, previous = [], ""
    for ch in fold(quote):
        if ch.isalnum() and previous.isalnum():
            out.append(BREAK)
        out.append(rf"\u00ad?{SPACE}+" if ch == " " else f"[{DOUBLE}]" if ch == '"' else f"[{SINGLE}]" if ch == "'"
                   else rf"-(?:{WRAP})?" if ch == "-" else ignore_case and either_case(ch) or re.escape(ch))
        previous = ch
    return re.compile("".join(out))


def locate(text, quote, ignore_case=False, start=0):
    """The first match for the quote in the text, holding the text's own characters, or None."""
    return pattern(quote, ignore_case).search(text, start) if quote and fold(quote) else None
