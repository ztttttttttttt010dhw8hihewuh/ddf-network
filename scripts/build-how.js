// Generates how-claude-built-this.html from PROMPTS.md (verbatim prompts)
// and REPLIES.md (Claude's condensed replies). Run: node scripts/build-how.js
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

const prompts = fs.readFileSync(path.join(ROOT, 'PROMPTS.md'), 'utf8')
  .split(/\n---\n/).slice(1)
  .map(b => { const m = b.match(/^\s*## (.+)\n\n([\s\S]*)$/); return { date: m[1].trim(), text: m[2].replace(/\s+$/, '') }; });
const replies = fs.readFileSync(path.join(ROOT, 'REPLIES.md'), 'utf8')
  .split(/\n---\n/).slice(1)
  .map(b => { const m = b.match(/^\s*## (.+)\n\n([\s\S]*)$/); return { title: m[1].trim(), text: m[2].trim() }; });
if (prompts.length !== replies.length) { console.error(`prompts (${prompts.length}) and replies (${replies.length}) do not match`); process.exit(1); }

// tiny markdown: paragraphs, "- " lists, `code`
const md = t => t.split(/\n\n+/).map(block => {
  const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const lines = block.split('\n');
  if (lines.every(l => /^- /.test(l))) return '<ul>' + lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('') + '</ul>';
  return `<p>${inline(lines.join(' '))}</p>`;
}).join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>How Claude built this</title>
<style>
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#191919;background:#f9f9f9;line-height:1.5;margin:0}
main{max-width:78ch;margin:0 auto;padding:28px 16px 60px}
h1{font-size:28px;margin:0 0 6px}
h2{font-size:18px;margin:34px 0 6px}
.meta{color:#666;font-size:14px}
a{color:#1757ac}
.prompt{background:#fff;border:1px solid #e7e7e7;border-radius:10px;padding:14px 16px;white-space:pre-wrap;word-wrap:break-word;font:14px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;margin:8px 0}
details{background:#fff;border:1px solid #e7e7e7;border-radius:10px;padding:0 16px;margin:8px 0}
summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;color:#1757ac}
details[open] summary{border-bottom:1px solid #e7e7e7;margin-bottom:8px}
code{background:#f2f2f2;padding:1px 4px;border-radius:4px;font-size:.92em}
ul{padding-left:20px}
</style>
</head>
<body>
<main>
<p><a href="index.html">&larr; Back to the visualization</a></p>
<h1>How Claude built this</h1>
<p class="meta">Generated from PROMPTS.md by scripts/build-how.js. ${prompts.length} prompts, shown in full and unedited. Claude's replies are condensed and collapsed.</p>
<p>The site was built in three steps, each ending with a stop for review: (1) research the data and check it, (2) build and test the interface, (3) wrap up and publish. The first prompt is the whole brief; the other two are the approvals that let the next step start.</p>
<p>See also: <a href="VERIFICATION.md">VERIFICATION.md</a> (what was actually checked), <a href="AI-STATEMENT.md">AI-STATEMENT.md</a>, <a href="README.md">README.md</a>.</p>
${prompts.map((p, i) => `
<h2>Prompt ${i + 1} <span class="meta">· ${esc(p.date)}</span></h2>
<div class="prompt">${esc(p.text)}</div>
<details><summary>See more: Claude's reply (condensed)</summary>
${md(replies[i].text)}
</details>`).join('\n')}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'how-claude-built-this.html'), html);
console.log(`how-claude-built-this.html written: ${prompts.length} prompts, ${html.length} bytes`);
