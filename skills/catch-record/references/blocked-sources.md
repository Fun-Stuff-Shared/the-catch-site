# When a source refuses capture

Try `capture news --via-archive` first. When that fails, use the route for the host, then the
general ones in order. A page read any of these ways is admitted from a local file, with
`capture_status` saying how it was read and why capture could not.

| Host | What happens | Use instead |
|---|---|---|
| CourtListener dockets | The page answers 403, or an empty shell | `capture docket "<docket url>"`: the docket and its entries as files, with `specs.json` ready to admit |
| Supreme Court dockets | CourtListener lags behind the Court | `https://www.supremecourt.gov/docket/docketfiles/html/public/<no>.html` |
| Senate veto and override counts | They are spread over many roll-call pages | `https://www.senate.gov/legislative/vetoes/vetoCounts.htm` |
| Telegram channels | `t.me/<channel>` shows only a join button | `https://t.me/s/<channel>` |
| X posts | The page needs a login | `bird --plain read <url>`, then `https://api.fxtwitter.com/<user>/status/<id>` |
| FEC filings | `DEMO_KEY` hits its rate limit mid-run | The bulk files and the raw filings |

For any other page:

1. `mcp__parallel__web_fetch`. It has reached pages that answered capture with 402.
2. The browser: `agent-hands`, then `cmux-cua`. "Computer Use not allowed" from `agent-hands` is
   that tool's own rule, so go on to `cmux-cua`.
3. The human, as a link with what you need from it.

A page behind a login or a paywall the site has no subscription to stays unread: cite what is
public and say so in the brief.

## Video and audio

Transcribe a hearing, a speech or a broadcast into the story database. Never use undertone's
default database, which holds the human's own calls:

```bash
/Volumes/4/GitHub/undertone/.venv/bin/undertone \
  --db /Volumes/4/tmp/catch-investigations/undertone.db \
  youtube-ingest "<url>" --engine fluidaudio-hybrid
```

`--db` goes on every command. `load <transcript id> --output-format md` prints the transcript.
Check the words you quote against the recording at their timestamp, and who said them, before
admitting the passage.
