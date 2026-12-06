# Working rules for this project

Project: static site (no server, no build step) showing which foundations co-fund programs with the Doris Duke Foundation. Class assignment; the grade depends on prompts steering the design toward ease of use.

- Append every user message, verbatim and dated, to PROMPTS.md.
- Commit after each meaningful change with a clear message.
- Never invent data. Unknown = null / "not found". Flag uncertainty; keep conflicting sources side by side.
- Do not copy code or data from any existing site, including ddf-constellation.vercel.app. Research independently and cite sources.
- Never claim a check was done unless it was actually run. Log real verification (commands, outputs, screenshots) in VERIFICATION.md. Mark anything only the user can check as "needs human check".
- After each step, report in at most 3 bullets: what changed, what to look at, what could not be verified.
- Ask at most 3 questions at a time. Otherwise pick a default and state the assumption in one line.
- Steps: 1 data (stop for review) -> 2 build index.html (stop for feedback) -> 3 wrap-up and publish (only after the user says the design is final; wait for OK before pushing).
- Tech: index.html at repo root, relative paths, D3 v7 pinned to an exact version from cdnjs, data in data/ddf_network.js as window.DDF_DATA.
