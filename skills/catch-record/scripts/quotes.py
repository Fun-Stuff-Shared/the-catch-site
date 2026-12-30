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


def pattern(quote, flags=0):
    out, previous = [], ""
    for ch in fold(quote):
        if ch.isalnum() and previous.isalnum():
            out.append(BREAK)
        out.append(rf"\u00ad?{SPACE}+" if ch == " " else f"[{DOUBLE}]" if ch == '"' else f"[{SINGLE}]" if ch == "'"
                   else rf"-(?:{WRAP})?" if ch == "-" else re.escape(ch))
        previous = ch
    return re.compile("".join(out), flags)


def locate(text, quote, flags=0, start=0):
    """The first match for the quote in the text, holding the text's own characters, or None."""
    return pattern(quote, flags).search(text, start) if quote and fold(quote) else None
