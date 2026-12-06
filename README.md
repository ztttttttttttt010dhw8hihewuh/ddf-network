# Who funds alongside the Doris Duke Foundation?

An interactive network showing which foundations pooled or co-funded grant programs together with the Doris Duke Foundation (DDF). Built for a data-visualization class assignment using Claude Code.

- **13 programs, 79 co-funders**, 1999–2026.
- Dot = funder. Colour = DDF program area. Size = endowment. Line = shares a program.
- Click a dot, a line or a program name for details and sources.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site: HTML, CSS and JavaScript in one file |
| `data/ddf_network.js` | The dataset (`window.DDF_DATA`), with a source URL for every funder-to-program link |
| `data/verify.js` | Data checker: `node data/verify.js` |
| `tests/ui-test.js` | Headless-browser test of every interaction |
| `screenshots/` | Test screenshots at 1280x800 and 390x844 |
| `how-claude-built-this.html` | Every prompt in full, with Claude's replies collapsed |
| `PROMPTS.md`, `REPLIES.md` | Sources for that page (`node scripts/build-how.js` rebuilds it) |
| `VERIFICATION.md` | Log of checks that were actually run, and what was not checked |
| `AI-STATEMENT.md` | AI statement for the assignment |
| `CLAUDE.md` | Working rules given to Claude |

## Run locally

No server and no build step. Open `index.html` in a browser. An internet connection is needed once to load D3 7.9.0 from cdnjs.

Checks:

```
node data/verify.js
NODE_PATH=<folder with playwright> node tests/ui-test.js
```

The UI test answers the cdnjs request with a local copy of D3. Set `D3_LOCAL=/path/to/d3.min.js` if yours is elsewhere.

## Data sources

Foundation press releases and program pages (dorisduke.org, macfound.org, mellon.org, wtgrantfoundation.org, carnegie.org, nefa.org and others), news coverage, and Wikipedia and ProPublica for endowment figures. Researched on 2026-12-05. Each program's panel in the site lists its sources; the full list is in `data/ddf_network.js`.

No code or data was copied from any other visualization.

## Limitations

- **Funder lists may be incomplete.** Some programs name only launch-day funders or mention unnamed partners.
- **Amounts are not comparable.** A pledge, a fundraising goal, money raised and one funder's lead grant are different things; each amount is labelled. DDF's own share is known for 2 of 13 programs.
- **Endowments are known for 20 of 80 funders**, from different years, mostly via Wikipedia. Missing means "not found", not "small".
- **Area labels.** "Cross-program" is this project's label, not DDF's. The DDF area for Humanity AI is inferred.
- **One conflict is unresolved:** DDF and Mozilla list different funders for Artists Make Technology. Both versions are kept and flagged.
- **Testing.** Only headless Chromium was run. Real phones, Safari, Firefox and screen readers were not tested. See `VERIFICATION.md`.
