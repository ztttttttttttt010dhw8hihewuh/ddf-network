# Prompts log

Every message from the user, verbatim, with the date it was sent.

---

## 2026-12-05 15:54 (America/New_York)

I'm building an interactive network visualization for a data-visualization class (Assignment 3, "vibe coding", 5 points). The grade depends on showing that my prompts steered the AI toward an interactive design that is as intuitive and easy to use as possible. Work in small, reviewable steps and tell me what to look at after each one. If something is ambiguous, pick a reasonable default and state the assumption in one line; ask me at most 3 questions at a time.

DELIVERABLES (what I must submit)
1. A live GitHub Pages site.
2. An AI statement with three parts: software tools used; key prompts; how accuracy and usability were verified.
3. A "How Claude built this" page (how-claude-built-this.html), linked from the site.

GOAL
A static website (no server, no build step) showing which foundations pool or co-fund grant programs together with the Doris Duke Foundation (DDF). A first-time visitor should understand it in 10 seconds and be able to answer: "Who funds alongside DDF, and in which programs?" The first screen must make clear what this is, how to use it, and what size, color and lines mean. It must work on a laptop and on a phone, and publish on GitHub Pages (index.html at the repo root, relative paths, D3 v7 pinned to an exact version from cdnjs). If an index.html from an earlier session already exists in this folder, treat it as a rough draft, reuse only what fits this brief, and tell me you did so.

WORKING RULES (save these to CLAUDE.md in the project root so they persist; keep it short and specific)
- Append every message I send you, verbatim and dated, to PROMPTS.md.
- Commit after each meaningful change with a clear message.
- Never invent data. Unknown = null / "not found". Flag uncertainty instead of smoothing it over.
- Do not copy code or data from any existing site, including the course's reference visualization (ddf-constellation.vercel.app). Research and build independently, and cite sources.
- Never claim a check was done unless you actually ran it. Keep a running log of real verification (commands run, outputs, screenshots) in VERIFICATION.md, and mark anything only I can check as "needs human check".
- After each step, give me at most 3 bullets: what changed, what to look at, what you could not verify.

STEP 1 - DATA FIRST (stop for my review before any UI)
Research with web search/fetch if you have them (otherwise list the pages you need me to paste). Find grant programs where two or more funders pooled or co-funded money alongside DDF. Verify these candidates first, don't trust them: Humanity AI; Collective to Strengthen Pathways for Health Research; Artists Make Technology. Then search DDF's website and the wider web for more across all DDF program areas. Aim for 10-15 programs, including small ones with only two funders.
Save the data in data/ddf_network.js as window.DDF_DATA = {...} (plain JSON, so index.html also works when opened from disk).
- programs: id, official name, DDF program area (exact names as on dorisduke.org), year announced, total amount plus what the number means (pledge / goal / raised / first round), DDF's share if disclosed, pooled fund vs looser co-funding, funder ids, source URLs, confidence (high / medium / low), notes on conflicting sources.
- funders: id, official name, short label, website, endowment or assets with year and source URL (null if not found).
Every funder-to-program claim needs a source URL. If sources disagree, keep both and flag it.
Write data/verify.js (runs with node) that checks the schema, that every referenced id exists, that there are no duplicate funders, and that every claim has a URL. It prints counts and every low/medium-confidence row.
Then stop and show me a table of programs and funders, the low-confidence list, and what you could not find. Wait for my OK.

STEP 2 - BUILD index.html (reads data/ddf_network.js)
Start with a brief plan (layout, palette, type), then build.
Layout: large centered title, one-line hint, program-area filter, year filter with Play, the graph, and a right-hand info panel (below the graph on phones).
Encodings, each explained in a short legend:
- node = funder; size = endowment (sqrt scale); funders with no figure are small and faint, and the legend says "endowment not found".
- color = DDF program area; funders in several areas are neutral gray. DDF is the larger central node.
- links: DDF-to-funder links stronger; links between two non-DDF co-funders light gray; funders of the same program cluster together; say what link width means.
Interactions:
- Hover: node tooltip (name, programs, "Click for more info"); tooltip on DDF links (program names, amounts); none on non-DDF links. Anything hover shows must also be reachable by tap or click.
- Click a funder: "funder view" in the panel with official name, endowment (year, source), website link, "N programs with DDF" (bold N), clickable program list, Back button. Click a program (legend, dropdown or panel): "program view" with official name, DDF area, amount and what it means, year, pooled vs co-funded, clickable funder list, source links, confidence note. The selected node and its neighbors are highlighted; everything else is dimmed.
- Two lightweight buttons at the top right of the graph, "N funders" and "N programs", open lists in the panel (funders sorted by number of programs, then A-Z).
- Year filter: slider plus Play. While playing, show the year large in light gray at the top left. Respect prefers-reduced-motion.
- Reset button, Esc, and clicking empty space clear selection, filters and highlight.
- Scroll/pinch to zoom; drag nodes; the layout settles quickly (pre-run ticks) and doesn't jitter on hover.
- A hint under the title ("Click a dot or a line for details. Scroll to zoom.") that disappears after the first interaction; pointer cursor on clickable things.
- "About this data": a collapsed details element under the legend with sources, definitions (pledge vs goal), caveats (lists may be incomplete, what link width means), the research date, and a link to how-claude-built-this.html.
Style: minimalist; one sans-serif family; at most 6 hues; label text at about 90% opacity; very faint links; no gradients, shadows or decoration; WCAG AA contrast.
Touch and accessibility: tap targets of at least 44 px (invisible larger circles, big buttons); the panel never covers the graph on a phone; Tab to nodes, Enter to select, Esc to reset; aria-labels and visible focus.
Test it yourself with a headless browser if you can (Playwright is fine): screenshots at 1280x800 and 390x844, console errors, and every interaction above. Fix what you find, log it in VERIFICATION.md, tell me where the screenshots are, and list anything you couldn't check. Then stop and wait for my feedback.

STEP 3 - WRAP-UP AND PUBLISH (only after I say the design is final)
a. Run node data/verify.js and fix anything it reports.
b. Write README.md: what this is, data sources, how to run locally, limitations.
c. Generate how-claude-built-this.html from PROMPTS.md: my prompts in full, your replies collapsed behind "See more". Make sure it is linked under "About this data".
d. Write AI-STATEMENT.md as a draft with exactly three sections:
   1. Software tools used (Claude Code and which model, plus any other tool actually used: D3 version, Playwright, git, GitHub Pages, etc.).
   2. Key prompts: pick 6-8 prompts from PROMPTS.md that most changed the design, each with one line on what it changed. Prefer prompts with a number or a visible description.
   3. How accuracy and usability were verified: only what is recorded in VERIFICATION.md (verify.js output, source spot-checks, headless-browser tests, screenshots). Put "[I fill in: ...]" placeholders for human checks such as my own source spot-checks or anyone who tested the page. Do not write claims that didn't happen.
e. Commit everything, then give me the exact steps to publish on GitHub Pages (repo settings, branch, folder) and the final URL pattern. If gh CLI is available and authenticated, offer to run the commands, and wait for my OK before pushing.

---

## 2026-12-05 17:18 (America/New_York)

ok

---

## 2026-12-05 17:34 (America/New_York)

可以
