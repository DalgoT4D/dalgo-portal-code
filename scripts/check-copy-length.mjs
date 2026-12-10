// BUILD GATE — a section description must never exceed 2 rendered lines.
//
// Standing rule (Stuti, 7 Aug 2026): supporting copy under a section heading is capped at
// TWO lines at desktop. A third line is a failure, not a nitpick — it makes the section read
// as a paragraph instead of a caption, and it kept slipping through because nobody could see
// it without opening the page.
//
// This measures rather than guesses: it lays out each string with Inter's real glyph advances
// (scripts/inter-metrics.json, exported from assets/fonts/inter-latin.woff2) using the same
// greedy line-breaking a browser does, against each class's real container width. Calibrated
// against browser-measured line counts — see CALIBRATION below.
//
// Run: node scripts/check-copy-length.mjs        (exit 1 on any violation)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const M = JSON.parse(fs.readFileSync(path.join(root, 'scripts/inter-metrics.json'), 'utf8'));

// Container width and font-size per class, measured in-browser at 1440px.
// CALIBRATION: FUDGE reconciles raw glyph sums from inter-metrics.json with what the browser
// actually lays out. RE-CALIBRATED 7 Dec 2026 against three real strings measured in-browser
// at 20px (2167.1 / 1217.1 / 1609.2 px): the raw sums come out 2.3% HIGH, so the factor is
// 0.978, not the 1.02 that stood here. 1.02 was compensating in the wrong direction for a
// font size that was also wrong (18 where the sheet renders 20); the two errors partly
// cancelled and the gate ended up measuring ~94% of reality, which is how a live 3-line
// description passed. Re-derive this the same way if the metrics file or the type scale
// changes: measure a long real line with a nowrap span, divide by the raw sum.
const FUDGE = 0.978;
//
// RE-MEASURED 7 Dec 2026, and the table was wrong in two ways that both let real failures
// through. (1) SIZE: .section-sub / .se-sub are --fs-lede = 20px, not 18 — the PHASE 1 block
// moved them and this table did not follow, so every line was measured 11% short. (2) WIDTH:
// .comm-lead renders at 659px, not 1080, so its lines were measured against a container
// two-thirds wider than the real one. The miss this caused was live: the home page's first
// section description rendered THREE lines at 1440 while the gate reported it passing.
// Every number below is read off getComputedStyle / getBoundingClientRect at 1440, not
// inferred from the stylesheet. .pg-section-sub and .comm-lead stay at --fs-body = 18;
// they are not in the lede rule.
const CLASSES = {
  'section-sub':       { width: 1120, size: 20 },
  'se-sub':            { width: 1120, size: 20 },
  'pg-section-sub':    { width: 560,  size: 18 },
  'comm-lead':         { width: 659,  size: 18 },
  'pricing-help-line': { width: 720,  size: 16 },
};

// EXEMPT BY DECISION (Stuti, 8 Aug 2026) — hero subheads may run 3–4 lines.
// The hero copy column is hard-capped at ~596px by .cvh-grid (the figure owns the other
// half), and these lines need 759–897px to set in two, so the 2-line rule was unsatisfiable
// here without either editing copy or dropping the hero image. She chose to accept the
// longer heroes. These are still measured and reported so the numbers stay visible, but
// they never fail the build.
//
// The exemption is HERO SUBHEADS ONLY. Section descriptions — .section-sub, .se-sub,
// .pg-section-sub, .comm-lead, .pricing-help-line — remain hard-gated at 2 lines in
// CLASSES above and still exit 1. Do not move anything else into this object.
const PENDING = {
  'cvh-sub':      { width: 596, size: 20 },   // visual-tier hero  (re-measured 7 Dec 2026)
  'cvh-sub-solo': { width: 596, size: 20 },   // solo-tier hero — also 596 in practice
};
const MAX_LINES = 2;

const textWidth = (s, size) => {
  let w = 0;
  for (const ch of s) w += (M.adv[ch] !== undefined ? M.adv[ch] : M.default);
  return w * size * FUDGE;
};

// Greedy wrap, breaking on spaces and after hyphens — same as a browser.
function lineCount(text, width, size) {
  const tokens = text.split(/(?<=[\s—–-])/);
  let lines = 1, cur = 0;
  for (const tok of tokens) {
    const w = textWidth(tok, size);
    if (cur > 0 && cur + textWidth(tok.replace(/\s+$/, ''), size) > width) { lines++; cur = w; }
    else cur += w;
  }
  return lines;
}

const decode = (s) => s
  .replace(/<[^>]+>/g, '')
  .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–')
  .replace(/&rsquo;/g, '’').replace(/&lsquo;/g, '‘')
  .replace(/&amp;/g, '&').replace(/&#8377;/g, '₹')
  .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ').trim();

const PAGES = 'index product consulting case-studies meet-the-team community pricing faq contact privacy resources events videos'.split(' ');
const violations = [];
const pending = [];
let checked = 0;

for (const page of PAGES) {
  const file = path.join(root, page + '.html');
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const isSolo = html.includes('cvh-grid-solo');

  for (const [cls, spec] of Object.entries(Object.assign({}, CLASSES, PENDING))) {
    const isPending = cls in PENDING;
    const base = cls === 'cvh-sub-solo' ? 'cvh-sub' : cls;
    if (cls === 'cvh-sub' && isSolo) continue;          // solo pages use the wider measure
    if (cls === 'cvh-sub-solo' && !isSolo) continue;
    const re = new RegExp(`<p[^>]*class="([^"]*\\b${base}\\b[^"]*)"[^>]*>([\\s\\S]*?)</p>`, 'g');
    let m;
    while ((m = re.exec(html))) {
      const classAttr = m[1];
      // .se-sub widens .section-sub to 860px — measure against the widest class present,
      // otherwise a perfectly fine two-line sub is reported as three.
      if (base === 'section-sub' && /\bse-sub\b/.test(classAttr)) continue;
      const text = decode(m[2]);
      if (text.length < 20) continue;
      // An inline max-width on the <p> wins over the stylesheet, so measure against that
      // instead of the class default. One exists today (MeetDalgo's "Stories of impact" sub
      // is pinned to 880) and without reading it the gate measures that line against a
      // container 240px wider than the one it actually sets in.
      const inline = /style="[^"]*max-width:\s*(\d+)\s*px/i.exec(m[0]);
      const width = inline ? Math.min(+inline[1], spec.width) : spec.width;
      checked++;
      const lines = lineCount(text, width, spec.size);
      if (lines > MAX_LINES) (isPending ? pending : violations).push({ page, cls: base, lines, chars: text.length, text });
    }
  }
}

if (pending.length) {
  console.warn(`\n· ${pending.length} hero subhead(s) run over ${MAX_LINES} lines — exempt by decision (Stuti, 8 Aug 2026), not a failure.`);
  console.warn('  Hero copy column is capped at ~596px by the grid; section descriptions are still hard-gated.');
  for (const v of pending) console.warn(`    ${v.page} .${v.cls} — ${v.lines} lines (${v.chars} chars)`);
  console.warn('');
}
if (violations.length) {
  console.error(`\n✗ SECTION DESCRIPTION LENGTH — ${violations.length} of ${checked} exceed ${MAX_LINES} lines\n`);
  for (const v of violations) {
    const budget = CLASSES[v.cls] || CLASSES[v.cls + '-solo'];
    console.error(`  ${v.page}  .${v.cls}  ${v.lines} lines  (${v.chars} chars)`);
    console.error(`     "${v.text.slice(0, 96)}${v.text.length > 96 ? '…' : ''}"`);
    console.error('');
  }
  console.error('  Section descriptions are capped at 2 lines. WIDEN THE CONTAINER — never edit copy without Stuti\'s go-ahead.\n');
  process.exit(1);
}
console.log(`Section descriptions: ${checked} checked, all within ${MAX_LINES} lines.`);
