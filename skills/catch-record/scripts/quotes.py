"""When a quote counts as being in a text. Quote-mark style, whitespace, soft hyphens and a word
broken across lines do not matter; every other character does. src/lib/quotes.mjs is the same rule
for the site build, and scripts/fixtures/quotes.json holds the cases both must pass."""

import re

DOUBLE, SINGLE = "\"“”„‟", "'‘’‚‛"
MARKS = str.maketrans({**dict.fromkeys(DOUBLE, '"'), **dict.fromkeys(SINGLE, "'"), "\u00ad": None})
BREAK = r"(?:\u00ad(?:[ \t]*\r?\n\s*)?|-[ \t]*\r?\n\s*)?"


def fold(text):
    return " ".join(text.translate(MARKS).split())


def pattern(quote, flags=0):
    out, previous = [], ""
    for ch in fold(quote):
        if ch.isalnum() and previous.isalnum():
            out.append(BREAK)
        out.append(r"\u00ad?\s+" if ch == " " else f"[{DOUBLE}]" if ch == '"' else f"[{SINGLE}]" if ch == "'"
                   else r"-(?:[ \t]*\r?\n\s*)?" if ch == "-" else re.escape(ch))
        previous = ch
    return re.compile("".join(out), flags)


def locate(text, quote, flags=0):
    """The match for the quote in the text, holding the text's own characters, or None."""
    return pattern(quote, flags).search(text) if quote and fold(quote) else None
