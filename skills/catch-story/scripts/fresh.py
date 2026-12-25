"""Whether a story's built page still shows its source. build:story saves the hash of every file it
rendered the page from (.story-build/<story>.inputs.json); the page is stale when one of them has
changed. Another build, a commit or a pull that leaves those files alone leaves the page current."""

import hashlib
import json
from pathlib import Path


def stale(story, built):
    """Why the built page cannot be read, or None when it is current."""
    rebuild = f"Run npm run build:story -- {story}, then try again."
    if not Path(built).is_file():
        return f"missing built page {built}. {rebuild}"
    saved = Path(".story-build") / f"{story}.inputs.json"
    if not saved.is_file():
        return f"no story build of {story} in this worktree. {rebuild}"
    changed = [name for name, digest in json.loads(saved.read_text()).items()
               if not Path(name).is_file() or hashlib.sha256(Path(name).read_bytes()).hexdigest() != digest]
    if changed:
        return f"stale built page {built}; changed since it was built:\n" + "\n".join(f"  {name}" for name in changed) + f"\n{rebuild}"
    return None
