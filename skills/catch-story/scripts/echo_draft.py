#!/usr/bin/env python3
USAGE = """Get Echo's first draft of a story, once.

echo_draft.py <story> [<notes.md>] [--dry-run]

Run from the worktree root once the plan is agreed and every claim has held. It sends the brief's
three sentences and plan, the claim ledger, WRITING.md and your notes for this story, and saves the
draft to /Volumes/4/CF/echo-feedback/<story>/draft.md. A story gets one draft: a second call is
refused. --dry-run writes what would be sent and sends nothing. The key comes from setec.
"""

import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

OUT = Path("/Volumes/4/CF/echo-feedback")
RULES = Path(__file__).resolve().parent.parent / "assets/echo-rules.md"
URL = "https://api.slashy.com/v1/chat/completions"
SECRET = "agents/catch-site/SLASHY_API_KEY"


def section(brief, heading):
    found = re.search(rf"^## {re.escape(heading)}\n(.*?)(?=^## |\Z)", brief, re.MULTILINE | re.DOTALL)
    if not found or not found.group(1).strip():
        sys.exit(f"the brief has no '## {heading}' section")
    return re.sub(r' ?\[[a-z0-9-]+: (?:"(?:\\.|[^"\\])+"|“[^”]+”)\]', "", found.group(1)).strip()


def line(claim):
    text = f"- [{claim['id']}] ({claim['status']}) {claim['says']}"
    if claim.get("scope"):
        text += f" (scope: {claim['scope']})"
    if claim.get("by"):
        text += f" [said by: {claim['by']}]"
    if claim.get("rests_on"):
        text += f" [rests on: {', '.join(claim['rests_on'])}]"
    return text


def messages(root, story, notes):
    brief = (root / f"checks/records/{story}.md").read_text()
    claims = json.loads((root / f"checks/claims/{story}.json").read_text())["claims"]
    parts = [
        "Write the first draft of this story.",
        "THE STORY IN THREE SENTENCES (what a stranger should be able to repeat after reading)\n\n" + section(brief, "The story"),
        "THE PLAN\n\n" + section(brief, "The plan"),
        "THE AUTHOR'S NOTES FOR THIS STORY\n\n" + (notes.strip() or "None."),
        "THE CLAIMS (the only facts you may state)\n\n" + "\n".join(map(line, claims)),
        "After the story, end with the two closing sections the rules ask for.",
    ]
    return [{"role": "system", "content": RULES.read_text() + (root / "WRITING.md").read_text()},
            {"role": "user", "content": "\n\n".join(parts) + "\n"}]


def main():
    args = [a for a in sys.argv[1:] if a != "--dry-run"]
    if not 1 <= len(args) <= 2 or args[0].startswith("-"):
        sys.exit(USAGE)
    story = args[0]
    out = OUT / story
    if (out / "request-sent").exists():
        sys.exit(f"Echo already has this story: see {out}")
    body = json.dumps({"model": "echo", "temperature": 0.3, "max_tokens": 8000,
                       "messages": messages(Path.cwd(), story, Path(args[1]).read_text() if len(args) == 2 else "")}, ensure_ascii=False)
    out.mkdir(parents=True, exist_ok=True)
    if "--dry-run" in sys.argv:
        (out / "request.json").write_text(body)
        print(f"{out / 'request.json'}: {len(body)} characters, not sent")
        return
    key = subprocess.run([str(Path.home() / ".local/bin/setec"), "-s", "https://secrets.tailb77c8a.ts.net", "get", SECRET], capture_output=True, text=True, check=True).stdout.strip()
    try:
        (out / "request-sent").touch(exist_ok=False)
    except FileExistsError:
        sys.exit(f"Echo already has this story: see {out}")
    (out / "request.json").write_text(body)
    request = urllib.request.Request(URL, data=body.encode(), headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"})
    with urllib.request.urlopen(request, timeout=900) as response:
        raw = response.read()
    (out / "response.json").write_bytes(raw)
    choice = json.loads(raw)["choices"][0]
    (out / "draft.md").write_text(choice["message"]["content"])
    print(f"{out / 'draft.md'} ({choice.get('finish_reason')})")


if __name__ == "__main__":
    main()
