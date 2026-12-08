// Single source of truth for each page's <title> and description, and the writer that
// stamps them into description / og:description / twitter:description.
//
// Why this exists: those three tags were hand-maintained in every .html file — 30 copies of
// 10 strings — so page copy and metadata drifted apart silently. Found on 7 Aug 2026:
//   - index          still carried the pre-7-Aug hero line, at 211 chars
//   - case-studies   shipped "from a week of reporting down to an hour" — the STiR
//                    1-week-to-1-hour claim is on the NEVER-PUBLISH list
//   - pricing        promised "bundled platform and consulting plans"; there are no bundles
//   - contact        offered "book a call"; the page has only the form and an email
//   - faq            listed "onboarding"; no onboarding question survived the FAQ rewrite
//   - product        224 chars, well past where Google truncates
//
// Run after any page-copy change:  node scripts/seo-meta.mjs
// Add --check to fail without writing (for CI).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ogImageMeta } from './lib/image-size.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// Descriptions are kept at or under 158 chars — Google truncates around there.
// Every claim below must be true of the live page and allowed by ground-truth.md.
const PAGES = {
  index: {
    title: 'Dalgo — Data Insights for Nonprofits', // home reverses the pattern
    desc: 'From technology to strategy, Dalgo helps nonprofits build the data capabilities to report with confidence and make better decisions. Open source.',
  },
  product: {
    title: 'Product — Dalgo | Data Insights for Nonprofits',
    desc: 'Ingest, transform, and visualise programme data in a warehouse your organisation owns. 600+ data sources including Kobo, MGrant, ODK, and SurveyCTO.',
  },
  consulting: {
    title: 'Consulting — Dalgo | Data Insights for Nonprofits',
    desc: 'Data strategy, M&E systems, implementation support, and pro bono consulting — expert help from a team fluent in the social sector.',
  },
  'case-studies': {
    title: 'Case Studies — Dalgo | Data Insights for Nonprofits',
    // No time-saved figure here on purpose: the STiR "1 week -> 1 hour" line is banned, and a
    // generic time claim in metadata cannot be attributed to the partner it belongs to.
    desc: 'Real outcomes across 25+ nonprofits — automated pipelines, dashboards teams trust, and decisions backed by data. Case studies and customer stories.',
  },
  'meet-the-team': {
    title: 'Meet the Team — Dalgo | Data Insights for Nonprofits',
    desc: 'The people building and running Dalgo — product, consulting, data engineering, and community, alongside the nonprofits we serve.',
  },
  // Brought under the gate on 23 Nov 2026. Title and description are UNCHANGED — they are the
  // exact strings that were hand-written into resources.html, moved here rather than rewritten.
  // Until now the Education Hub's own landing page was the one indexable page whose metadata
  // nothing validated: no length check, no banned-claim check, and no og:image dimensions,
  // because this map is what drives all three. The five /resources/<slug> pages and the eight
  // case studies are generated and carry their own tags; this page is hand-written and was the
  // only one left outside both systems.
  resources: {
    title: 'Resources — Dalgo | Data Insights for Nonprofits',
    desc: 'Free, practical data guides and self assessments for nonprofit teams — planning, collecting and storing programme data.',
  },
  community: {
    title: 'Community — Dalgo | Data Insights for Nonprofits',
    desc: 'Blogs, past session videos, newsletters, and a WhatsApp community for nonprofit data practitioners — practical data education.',
  },
  events: {
    title: 'Events — Dalgo | Data Insights for Nonprofits',
    // "plus past recordings" was in here until 7 Dec 2026 and became false the moment the
    // recordings moved to /videos. A description that promises something the page does not
    // have is a bounce in search, so it says only what /events now carries.
    desc: 'Upcoming masterclasses and city meetups for nonprofit teams — free online sessions on Zoom and in-person strategy days in your city.',
  },
  // /videos. The channel holds 41 videos across five playlists and the site surfaced three
  // of them, so this page exists to make the other thirty-eight findable. Description names
  // the playlist kinds, because that is what someone searching "Dalgo webinar" is after.
  videos: {
    title: 'Videos — Dalgo | Data Insights for Nonprofits',
    // Stuti, 8 Dec 2026. Her line in full was 177 chars and the validator caps at 158, which is
    // where Google truncates — past that the second sentence is cut mid-clause in the result.
    // Her text, whole, for when she picks the trim herself:
    //   "Explore Dalgo's collection of webinars, workshops and conversations with nonprofit
    //    teams. Learn how organisations are solving data challenges and building better data
    //    practices."
    // ⛔ UNAPPROVED TRIM: "solving data challenges and" dropped to fit. Both her sentences and
    // her framing survive; she has the call on which clause goes.
    desc: 'Explore Dalgo\u2019s collection of webinars, workshops and conversations with nonprofit teams. Learn how organisations are building better data practices.',
  },
  pricing: {
    title: 'Pricing — Dalgo | Data Insights for Nonprofits',
    desc: 'Flat annual pricing with no per-user fees. Platform and consulting priced separately — India pricing shown, global on request.',
  },
  faq: {
    title: 'FAQ — Dalgo | Data Insights for Nonprofits',
    desc: 'What Dalgo is, what the platform does, pricing, support, security, and DPDP — clear answers for nonprofit teams.',
  },
  contact: {
    title: 'Contact — Dalgo | Data Insights for Nonprofits',
    desc: "Tell us about your data challenges — email support@dalgo.org or send the form and we'll come back to you.",
  },
  privacy: {
    title: 'Privacy — Dalgo | Data Insights for Nonprofits',
    desc: 'How Dalgo handles data as a DPDP-compliant Data Processor — your data stays in your own warehouse.',
  },
};

// Claims that must never ship, in metadata or anywhere else (references/ground-truth.md).
const BANNED = [
  [/\b700\s*\+/, '"700+" data sources'],
  [/week.{0,30}hour/i, 'the STiR "1 week -> 1 hour" claim'],
  [/unlimited users/i, '"unlimited users" (say "no per-user fees")'],
  [/\b400\+?\s*schools|\b300\+?\s*units/i, '"400+ schools" / "300+ units"'],
  [/audit logs/i, '"audit logs"'],
  [/\bleverage\b|best-in-class|world-class|seamless|robust|cutting-edge|game-chang|revolutionary/i, 'a banned marketing word'],
  [/^In today'?s landscape/i, 'the "In today\'s landscape" opener'],
  [/\bnot just\b|, not /i, 'a banned "X, not Y" construction'],
  // Retired 7 Aug 2026 (Stuti): titles say "Data Insights for Nonprofits", never "…Platform…".
  [/Data Insights Platform|Data Platform for Nonprofits/i, 'the retired "…Platform…" category phrase'],
];

// One social card for every page. Filename is versioned rather than overwritten: LinkedIn,
// WhatsApp and Slack cache OG images by URL, so replacing og-image.png in place would keep
// serving the old card for days. Bump to -v3 next time rather than editing this file.
const OG_IMAGE = 'https://dalgo.org/assets/og-card-v2.jpg';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const check = process.argv.includes('--check');

let problems = [];
let written = 0;

for (const [page, { title, desc }] of Object.entries(PAGES)) {
  if (desc.length > 158) problems.push(`${page}: description is ${desc.length} chars (max 158)`);
  for (const [re, label] of BANNED) {
    if (re.test(desc) || re.test(title)) problems.push(`${page}: metadata contains ${label}`);
  }
}
if (problems.length) {
  console.error('Refusing to write — metadata failed validation:');
  problems.forEach((p) => console.error('   - ' + p));
  process.exit(1);
}

for (const [page, { title, desc }] of Object.entries(PAGES)) {
  const file = path.join(root, page + '.html');
  if (!fs.existsSync(file)) { console.error(`missing ${page}.html`); process.exit(1); }
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  const d = esc(desc);

  // Canonical is GENERATED here, not hand-typed. It used to live only in the .html files,
  // which is how meet-the-team.html ended up declaring https://dalgo.org/about after the
  // About -> Meet the Team rename: every generated tag updated itself and the one
  // hand-written tag silently did not, telling Google not to index the page at all.
  const canonical = page === 'index' ? 'https://dalgo.org/' : `https://dalgo.org/${page}`;

  const subs = [
    [/(<link rel="canonical" href=")(.*?)(")/s, `$1${canonical}$3`],
    [/(<title>)(.*?)(<\/title>)/s, `$1${esc(title)}$3`],
    [/(<meta name="description" content=")(.*?)(")/s, `$1${d}$3`],
    [/(<meta property="og:description" content=")(.*?)(")/s, `$1${d}$3`],
    [/(<meta name="twitter:description" content=")(.*?)(")/s, `$1${d}$3`],
    [/(<meta property="og:title" content=")(.*?)(")/s, `$1${esc(title)}$3`],
    [/(<meta name="twitter:title" content=")(.*?)(")/s, `$1${esc(title)}$3`],
    [/(<meta property="og:image" content=")(.*?)(")/s, `$1${OG_IMAGE}$3`],
    [/(<meta name="twitter:image" content=")(.*?)(")/s, `$1${OG_IMAGE}$3`],
  ];
  for (const [re, rep] of subs) {
    if (!re.test(html)) { problems.push(`${page}: no tag matching ${re.source.slice(0, 44)}`); continue; }
    html = html.replace(re, rep);
  }

  // og:image:width / :height / :alt. INSERTED rather than substituted, because the ten
  // hand-written pages have no such tags to replace — and left idempotent, since this script
  // runs on every build over its own previous output. Dimensions come from the file itself
  // (scripts/lib/image-size.mjs), so swapping the card changes the numbers without an edit
  // here, and a file that cannot be measured emits nothing rather than a guess.
  html = html.replace(/\n?<meta property="og:image:(?:width|height|alt)" content="[^"]*"\/>/g, '');
  const extra = ogImageMeta(OG_IMAGE, root, title);
  if (extra) {
    html = html.replace(/(<meta property="og:image" content="[^"]*"\/>)/,
                        `$1\n${extra.trimEnd()}`);
  }

  // The retired category phrase also sits in the hand-written JSON-LD (Organization and
  // SoftwareApplication descriptions), which feeds search and AI answer engines. Normalise it
  // everywhere in the document so the label is consistent wherever a machine reads it.
  html = html
    .replace(/Data Insights Platform for Nonprofits/g, 'Data Insights for Nonprofits')
    .replace(/Data Platform for Nonprofits/g, 'Data Insights for Nonprofits');
  if (html !== before) {
    if (!check) fs.writeFileSync(file, html);
    written++;
  }
}

if (problems.length) {
  console.error('Tag problems:'); problems.forEach((p) => console.error('   - ' + p));
  process.exit(1);
}
console.log(check
  ? `SEO metadata check: ${written} page(s) would change.`
  : `SEO metadata written: ${written} page(s) updated, ${Object.keys(PAGES).length} validated (length + banned claims).`);
