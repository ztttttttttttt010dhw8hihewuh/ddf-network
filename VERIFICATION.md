# Verification log

Only checks that were actually run are listed. Anything only a person can check is marked **needs human check**.

## 2026-12-05 — Step 1 (data)

### Research method
- Web search and page fetch on 2026-12-05. Each funder-to-program claim in `data/ddf_network.js` carries the URL it was read from.
- Pages opened and read (not just search snippets): dorisduke.org/StrengtheningPathways; dorisduke.org/grants/projects/artists-make-technology; dorisduke.org home page; poets.org Artist Relief release; carnegie.org NYC COVID-19 fund launch; philanthropynewyork.org Institutional Challenge Grant 2023; Wikipedia "List of wealthiest charitable foundations".
- All other claims rest on search-result excerpts of the cited page, not a full read. **needs human check** for any claim you plan to quote.

### Could not open
- mozillafoundation.org/en/artists-make-technology/ returned a client error. The MacArthur and Omidyar claims for Artists Make Technology come from search excerpts of that page only.
- ddf-constellation.vercel.app (course reference) blocks automated readers. It was not read, and nothing was copied from it.

### Command run
```
$ node data/verify.js
Programs:               13
Funders (incl. DDF):    80
Funder-program claims:  111
Funders with endowment: 11 / 80
Funders with website:   17 / 80
Programs with amount:   11 / 13
Programs with DDF share: 2 / 13
...
PASS: all schema checks passed
```
(exit code 0; full output lists 5 medium-confidence programs, 6 uncertain program areas, 4 uncertain funder claims, 9 endowments with unknown year)

### Known gaps
- Endowments: found for 11 of 80 funders. Nine come from one Wikipedia list with no per-row year. The other 69 funders were not searched one by one yet; they are null, not "confirmed absent".
- Websites: filled only where the funder's own domain appeared in a source read this session (17 of 80). The rest are null.
- DDF's own share is disclosed for 2 of 13 programs.

### Needs human check
- Humanity AI: which DDF program area it belongs to (not stated on dorisduke.org pages we read).
- Artist Relief: count the launch funders in the press release (we read 24 plus Mellon).
- Artists Make Technology: open Mozilla's page in a browser and confirm whether MacArthur and Omidyar Network are named.
- Institutional Challenge Grant: the first year DDF co-funded (2019 or 2020).

## 2026-12-05 — Step 2 (index.html)

### Data
- Added 9 endowment figures from each funder's Wikipedia page (20 of 80 now have one). `node data/verify.js` -> PASS.
- Correction to the Step 1 summary given in chat: Mellon shares 6 programs with DDF and Ford 5 (the chat said 5 and 4). The data file was right; the hand count was wrong. The test suite caught it.

### Colour check (run)
```
$ node validate_palette.js "#257de0,#f47230,#00b894,#f2a600,#ee7fac" --mode light
[PASS] Lightness band   [PASS] Chroma floor
[PASS] CVD separation   worst adjacent ΔE 11.8 (protan)
[PASS] Normal-vision floor
[WARN] Contrast vs surface below 3:1 for four hues -> relief required
```
Relief provided: every dot has a text label on hover/selection, and the "N funders" / "N programs" lists give the same information as text.

### Headless-browser test (run)
```
$ NODE_PATH=/opt/npm-tools/node_modules node tests/ui-test.js
64 / 64 checks passed      (run three times in a row, same result)
```
Chromium via Playwright 1.63, at 1280x800 (mouse) and 390x844 (touch, 2x). Covers: first screen, legend, node tooltip, DDF-link tooltip, no jitter on hover, funder view, program view, Back, program names on the map, empty-space reset, area filter, program dropdown, year slider, Play (big year, stops itself), empty state, Reset, both list buttons and their sort order, Tab/Enter/Esc, aria-labels, scroll zoom, node drag, 44px control height, phone layout, off-centre tap, About section, console errors.

Test setup note: the sandbox has no internet, so the cdnjs request for D3 7.9.0 was answered with a local copy of the same version. The real CDN load was NOT tested. **needs human check**

### Problems found by the tests or by reading the screenshots, and fixed
1. "$13.7 billion" was displayed as "$14 billion" (rounding in the money formatter).
2. On a phone the map was letterboxed into a small strip; the layout is now computed for the real box (portrait on phones).
3. On a phone the controls filled the whole first screen; header and controls were compacted so the map starts on screen one.
4. On a phone the detail panel was far below the legend, so a tap seemed to do nothing; the panel now sits directly under the map and scrolls into view.
5. Dots were drawn over their own labels; labels moved to a top layer.
6. Program names overlapped each other and ran off the edge; added a de-overlap pass and edge clamping.
7. Selecting a funder in a 25-funder program showed 25 overlapping names; names now appear only when 12 or fewer dots are highlighted (the panel lists them all).
8. A tap on a dot lying under a program name selected the program; the dot now wins.
9. With an area filter on, labels of hidden funders stayed visible; fixed.

10. The layout used unseeded random starting positions, so the map looked slightly different on each load; it now uses a fixed seed.

Test-only fixes (not app bugs): three checks used stale screen coordinates after the page had scrolled, and one hand-written expectation had the wrong program counts for Mellon and Ford.

### Screenshots
`screenshots/desktop-01..07-*.png` and `screenshots/phone-01..07-*.png` (14 files).

### Not verified
- Real phones and real touch gestures (pinch zoom, two-finger pan). **needs human check**
- Screen readers (VoiceOver / NVDA). aria-labels exist but were not listened to. **needs human check**
- Safari and Firefox. Only Chromium was run. **needs human check**
- WCAG AA text contrast was not measured with a tool; text uses #191919 and #666666 on white.
- Whether a first-time visitor understands it in 10 seconds. **needs human check**
- Some name overlaps remain in the dense Artist Relief and NYC clusters until you zoom in.

## 2026-12-05 — Step 3 (wrap-up)

```
$ node data/verify.js            -> PASS: all schema checks passed (13 programs, 80 funders, 111 claims)
$ node scripts/build-how.js      -> how-claude-built-this.html written: 3 prompts
$ node tests/ui-test.js          -> 64 / 64 checks passed
```
- `how-claude-built-this.html` shows the three prompts verbatim from PROMPTS.md. Claude's replies on that page are condensed summaries written at wrap-up (REPLIES.md), not transcripts.
- Added `.nojekyll` so GitHub Pages serves the .md files linked from that page as they are.
- Not pushed to GitHub: no working GitHub login in the session (`gh auth status` reported an invalid token). **needs human action**
- The live GitHub Pages URL has not been opened or tested by Claude. **needs human check**
