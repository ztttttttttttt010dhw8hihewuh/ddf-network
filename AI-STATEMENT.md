# AI Statement — Assignment 3

Site: https://ztttttttttttt010dhw8hihewuh.github.io/ddf-network/
How Claude built this: https://ztttttttttttt010dhw8hihewuh.github.io/ddf-network/how-claude-built-this.html

## 1. Software tools used

- **Claude** (Anthropic), model Claude Fable 5.2, running as an agent in a harness built on Claude Code: web research, dataset, code, tests, bug fixes and this draft.
- **D3.js 7.9.0** from cdnjs: force layout, zoom and pan, drag, SVG rendering.
- **Plain HTML, CSS and JavaScript** in one file, so the site runs with no server and no build step.
- **Node.js**: runs `data/verify.js`, the data checker.
- **Playwright 1.63 with headless Chromium**: automated interaction tests and screenshots at 1280x800 and 390x844.
- **A palette validator script** (from Claude's data-visualization skill): colour-blind separation check for the five area colours.
- **git** for commits; **GitHub Pages** as the hosting platform. ChatGPT assisted with deployment preparation and independently reran the schema checker.

## 2. Key prompts

I gave Claude one long brief and then two short approvals. These are the lines from the brief that most shaped the design. The full text is on the "How Claude built this" page.

1. *"A first-time visitor should understand it in 10 seconds... The first screen must make clear what this is, how to use it, and what size, color and lines mean."*
   Led to the question-style title, the one-line hint, the "How to read this map" panel shown by default, and a legend with one block each for colour, size and lines.

2. *"STEP 1 - DATA FIRST (stop for my review before any UI)"* and *"Never invent data. Unknown = null / 'not found'."*
   Claude delivered a table of 13 programs with a low-confidence list before writing any interface code. Unknown endowments are null and drawn small and faint instead of being guessed.

3. *"Every funder-to-program claim needs a source URL. If sources disagree, keep both and flag it."*
   All 111 links carry a URL. The Artists Make Technology conflict (four funders on DDF's page, six on Mozilla's) is shown in the panel as a flagged note.

4. *"total amount plus what the number means (pledge / goal / raised / first round)"*
   Every amount is displayed with its meaning, for example "$500 million pledged" or "$10 million fundraising goal", so different kinds of numbers are not read as the same thing.

5. *"Anything hover shows must also be reachable by tap or click."* and *"tap targets of at least 44 px"*
   Clicking selects the nearest dot within 22 px instead of requiring a hit on a 5 px circle, and the panel repeats everything the tooltip shows. All buttons are 44 px tall.

6. *"the panel never covers the graph on a phone"*
   On phones the panel sits directly under the map and scrolls into view after a tap.

7. *"Year filter: slider plus Play. While playing, show the year large in light gray at the top left. Respect prefers-reduced-motion."*
   Built as written; Play steps through the nine years that have programs and stops by itself.

8. *"Never claim a check was done unless you actually ran it... mark anything only I can check as 'needs human check'."* and *"Test it yourself with a headless browser... Fix what you find."*
   Produced VERIFICATION.md, a 64-check test script, and ten fixes found from the tests and screenshots.

## 3. How accuracy and usability were verified

The project testing is recorded in VERIFICATION.md. The results below describe the checks performed by Claude; I have not added claims of independent human testing that are not documented.

**Accuracy**

- `node data/verify.js` passes: schema, every referenced id exists, no duplicate funders, every claim has a URL. It prints the 5 medium-confidence programs and 4 uncertain funder claims.
- Seven source pages were opened and read in full. The other claims rest on search-result excerpts of the cited pages.
- The automated test caught a counting mistake in Claude's own summary (Mellon shares 6 programs with DDF and Ford 5, not 5 and 4). The data file was correct.
- Known gaps are stated on the site under "About this data": endowments for 20 of 80 funders, DDF's share for 2 of 13 programs, one unresolved conflict.

**Usability**

- 64 automated checks pass at 1280x800 (mouse) and 390x844 (touch), three runs in a row. They cover hover, click, tap, Back, both filters, Play, Reset, the two list buttons, Tab/Enter/Esc, zoom, drag, 44 px control height and phone layout.
- Reading the 14 screenshots found ten problems, all fixed. Examples: on phones the detail panel was too far below the map, "$13.7 billion" was shown as "$14 billion", and labels of filtered-out funders stayed visible.
- The five area colours pass a colour-blind separation check. Four of them have low contrast against white, so every dot also has a text label and the funder and program lists repeat the information as text.
- Not tested: real phones and touch gestures, Safari and Firefox, screen readers, and loading D3 from the real CDN (the test used a local copy of the same version).
