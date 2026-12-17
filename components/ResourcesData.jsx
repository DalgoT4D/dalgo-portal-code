// Education Hub content model — the single source of truth for /resources and every
// /resources/<slug> page.
//
// IN components/ AND .jsx FOR ONE CONCRETE REASON, the same one CaseStudyData.jsx gives:
// scripts/hash-assets.mjs rewrites 'assets/…' URLs with a ?v= hash inside app.bundle.js, and a
// standalone .js data file is skipped, so every cover would ship uncacheable. The brief named
// this file `components/resources.data.js`; the extension is the only departure, and it is
// forced by the build.
//
// ADDING A RESOURCE IS ONE ENTRY AND ONE FILE. scripts/gen-resources.mjs generates and
// prerenders its page on the next build, the library picks it up, and the filter chips derive
// their options from the data rather than a second hand-kept list.
//
// COPY PROVENANCE. Every `summary`, `learn` bullet and `forWho` line below is drawn from the
// brochure's own text in READY-FOR-DESIGN/<stage>/content-brochure.md — the Reader, Job, One
// idea and section headings. Nothing here invents a number, a partner or a claim, which the
// brief forbids outright. Lines that are my drafting rather than the brochure's own words are
// listed in the handover report for review.
//
// ⚑ OPEN: the four December resources (Data Quality Checklist, Data Collection Planning
// Template, Data Visualisation Playbook, Data Readiness for AI Guide) and the January set are
// not here yet. They are entries in this array when their files land; nothing else changes.
const RESOURCES = [
  {
    slug: 'data-lifecycle',
    title: 'The nonprofit data lifecycle',
    shelf: 'ebook',
    format: 'Brochure',
    stage: ['Planning', 'Collecting', 'Storing', 'Transforming', 'Visualising', 'Acting'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/data-lifecycle-cover.webp',
    card: 'assets/resources/data-lifecycle-card.webp',
    file: '/files/resources/data-lifecycle.pdf',
    pages: 5,
    readTime: '8 min read',
    featured: true,
    summary: 'The six stages your data moves through, and how to find the one where yours breaks.',
    // SEO title fragment, approved 27 Nov 2026. The visible H1 above is unchanged; this
    // exists only so <title> clears Google's ~60-char display limit once the sitewide
    // 39-char suffix is added. Drop it and resourceMeta() falls back to `title`.
    seoTitle: 'The nonprofit data lifecycle',
    // Written for the search snippet, 120-155 chars; `summary` is too short to survive
    // Google's rewrite threshold on its own. Falls back to `summary` when absent.
    metaDesc: 'The six stages your data moves through, from deciding what to collect to the decision it informs — and how to find the one where yours breaks.',
    // The guide's OWN definition, lifted from its opening section in
    // 3-design/brochure-build/ — nothing here is drafted. Renders above "What you'll
    // learn" so the page says what the stage IS before it lists what the guide covers.
    explainerH: 'What is the nonprofit data lifecycle?',
    explainer: 'The data lifecycle is the set of stages a nonprofit’s data moves through, from deciding what to collect to the decision the data informs. There are six: Planning, Collecting, Storing, Transforming, Visualising and Acting with Data. Each stage hands its work to the next, so your weakest stage sets the ceiling for every stage after it.',
    learn: [
      'Why your data system is only as strong as its weakest stage',
      'What each of the six stages is actually for, in one page each',
      'How to find the stage to fix first, before you buy a tool for a later one'
    ],
    forWho: 'Anyone at a nonprofit who touches programme data.',
    related: ['planning', 'collecting', 'storing']
  },

  {
    // TITLE STANDARDISED 16 Dec 2026 (Stuti). The six lifecycle-stage guides carry a single
    // noun-phrase title and no colon subtitle: Planning with data / Collecting data / Storing
    // data / Transforming data / Visualising data / Acting with data. The old pattern put the
    // explanation in the title ("Planning: decide what to measure"), which made the H1 run to
    // three lines beside the 180px cover and, on the hub, baked a 42px subtitle into artwork
    // that .rsl-thumb renders at a quarter scale, so it came out as ~10px mush. The
    // explanation is not lost: `summary` carries it on the card and `explainer` on the page.
    // en-IN spelling is deliberate — Visualising, matching the slug and the stage chip.
    // data-lifecycle and choosing-tools keep their own names; they are not stages.
    slug: 'planning',
    title: 'Planning with data',
    shelf: 'ebook',
    format: 'Brochure',
    stage: ['Planning'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/planning-cover.webp',
    card: 'assets/resources/planning-card.webp',
    file: '/files/resources/planning.pdf',
    pages: 4,
    readTime: '6 min read',
    summary: 'Planning decides what the other five stages have to work with.',
    // SEO title fragment, approved 27 Nov 2026. The visible H1 above is unchanged; this
    // exists only so <title> clears Google's ~60-char display limit once the sitewide
    // 39-char suffix is added. Drop it and resourceMeta() falls back to `title`.
    seoTitle: 'Planning with data',
    // Written for the search snippet, 120-155 chars; `summary` is too short to survive
    // Google's rewrite threshold on its own. Falls back to `summary` when absent.
    metaDesc: 'Planning is working out who needs what, before anyone opens a form. A short guide to the five audiences an indicator list has to serve.',
    // The guide's OWN definition, lifted from its opening section in
    // 3-design/brochure-build/ — nothing here is drafted. Renders above "What you'll
    // learn" so the page says what the stage IS before it lists what the guide covers.
    explainerH: 'What is planning?',
    explainer: 'Planning is working out who needs what, before anyone opens a form. It is the first stage of the data lifecycle, and it decides what the other five stages have to work with. Every field needs a decision behind it: if you cannot name the decision an indicator informs, it stays off the form.',
    learn: [
      'Why the form only ever grows, and what that costs the people filling it in',
      'The five audiences a single indicator list has to serve, and where they disagree',
      'A thirty-second test for whether a field belongs on the form at all'
    ],
    forWho: 'M&E leads, programme managers and executive directors.',
    related: ['collecting', 'storing']
  },

  {
    slug: 'collecting',
    title: 'Collecting data',
    shelf: 'ebook',
    format: 'Brochure',
    stage: ['Collecting'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/collecting-cover.webp',
    card: 'assets/resources/collecting-card.webp',
    file: '/files/resources/collecting.pdf',
    pages: 4,
    readTime: '6 min read',
    summary: 'Collection quality decides what every later stage inherits.',
    // SEO title fragment, approved 27 Nov 2026. The visible H1 above is unchanged; this
    // exists only so <title> clears Google's ~60-char display limit once the sitewide
    // 39-char suffix is added. Drop it and resourceMeta() falls back to `title`.
    seoTitle: 'Collecting data',
    // Written for the search snippet, 120-155 chars; `summary` is too short to survive
    // Google's rewrite threshold on its own. Falls back to `summary` when absent.
    metaDesc: 'Collecting is getting information out of the field and into a tool the next stage can use. A short guide to stopping errors at the form.',
    // The guide's OWN definition, lifted from its opening section in
    // 3-design/brochure-build/ — nothing here is drafted. Renders above "What you'll
    // learn" so the page says what the stage IS before it lists what the guide covers.
    explainerH: 'What is collecting?',
    explainer: 'Collecting is getting information out of the field and into a tool, in a shape the next stage can use. It is the second stage of the data lifecycle, and its quality decides what every later stage inherits. A validation rule set once at the form saves a cleaning step repeated every month.',
    learn: [
      'Four questions worth asking before the form is built',
      'Why more answer options can make your data worse',
      'How one question about your field conditions decides which tool you need'
    ],
    forWho: 'M&E leads, programme managers and field team leads.',
    related: ['planning', 'storing']
  },

  {
    slug: 'storing',
    title: 'Storing data',
    shelf: 'ebook',
    format: 'Brochure',
    stage: ['Storing'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/storing-cover.webp',
    card: 'assets/resources/storing-card.webp',
    file: '/files/resources/storing.pdf',
    pages: 4,
    readTime: '6 min read',
    summary: 'Storage is an access problem before it is a capacity problem.',
    // SEO title fragment, approved 27 Nov 2026. The visible H1 above is unchanged; this
    // exists only so <title> clears Google's ~60-char display limit once the sitewide
    // 39-char suffix is added. Drop it and resourceMeta() falls back to `title`.
    seoTitle: 'Storing data',
    // Written for the search snippet, 120-155 chars; `summary` is too short to survive
    // Google's rewrite threshold on its own. Falls back to `summary` when absent.
    metaDesc: 'Storing brings every source into one place, so there is one current version and one agreed meaning for each column. A guide to access and ownership.',
    // The guide's OWN definition, lifted from its opening section in
    // 3-design/brochure-build/ — nothing here is drafted. Renders above "What you'll
    // learn" so the page says what the stage IS before it lists what the guide covers.
    explainerH: 'What is storing?',
    explainer: 'Storing brings every source into one place, so there is one current version and one agreed meaning for each column. It is the third stage of the data lifecycle. Most storage problems begin with access: who can open it, what does it mean, and is it current?',
    learn: [
      'Why "what is the latest data?" sounds like one question and is three',
      'What a warehouse is, in plain words, and when ten sheets on a drive is still fine',
      'Why you keep one version of the raw data and delete the rest'
    ],
    forWho: 'M&E leads, data managers and operations heads.',
    related: ['planning', 'collecting']
  },

  // Added 15 Dec 2026 from the lead magnet track's handoff (5-publish/resources.json), which
  // records Stuti's sign-off on both the words and the designed PDF on 7 Dec 2026. Every field
  // below except `explainer`, `seoTitle` and `metaDesc` is copied from that registry entry
  // rather than written here, so the guide and the page cannot drift apart. `explainer` is
  // lifted from the PDF's own Introduction page, which is how the other five were done.
  // `format: 'Guide'` is the registry's value — these two are the first 8-page long-form
  // guides on the shelf; the five before them are 4-6pp brochures.
  {
    slug: 'transforming',
    title: 'Transforming data',
    shelf: 'ebook',
    format: 'Guide',
    stage: ['Transforming'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/transforming-cover.webp',
    card: 'assets/resources/transforming-card.webp',
    file: '/files/resources/transforming.pdf',
    pages: 8,
    readTime: '10 min read',
    summary: 'How raw records become numbers a team can compare and trust: the order of work, six practices and three levels of automation.',
    seoTitle: 'Transforming data',
    metaDesc: 'Transforming is where raw records become the numbers you report on. A guide to the order of the work, six practices, and when to automate.',
    explainerH: 'What is transforming?',
    explainer: 'Most nonprofit teams know this work, even if they call it something else: data cleaning, consolidation, or preparing the monthly report. In the data lifecycle it is called transforming, and it is the stage where raw records from forms and sheets become the numbers an organisation reports and decides on.',
    learn: [
      'Why the order matters: gather, define, clean, then aggregate',
      'Six practices that keep the monthly numbers reproducible',
      'Three levels of automation, and six questions to ask before you move up'
    ],
    forWho: 'M&E leads, data managers and programme teams.',
    related: ['storing', 'visualising', 'choosing-tools']
  },

  {
    slug: 'visualising',
    title: 'Visualising data',
    shelf: 'ebook',
    format: 'Guide',
    stage: ['Visualising'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/visualising-cover.webp',
    card: 'assets/resources/visualising-card.webp',
    file: '/files/resources/visualising.pdf',
    pages: 8,
    readTime: '10 min read',
    summary: 'Who a dashboard is for, what each role should see, and when a static report is enough.',
    seoTitle: 'Visualising data',
    metaDesc: 'A dashboard that nobody opens is a common outcome. A guide to building one view for each role, and knowing when a static report will do.',
    explainerH: 'What is visualising?',
    explainer: 'Dashboards are often the first thing an organisation asks for when they decide to invest in data. Many also find that a dashboard, once built, is opened less often than expected. In the data lifecycle, the stage that covers dashboards, charts and reports is called visualising. It is where clean data is presented to the people who need to read it.',
    learn: [
      'Why one dashboard usually becomes several, each built for a role',
      'Five practices for a dashboard that gets opened',
      'Two public dashboards powered by Dalgo to explore, and three checks for your own'
    ],
    forWho: 'M&E leads, programme managers and leaders.',
    related: ['transforming', 'choosing-tools', 'data-lifecycle']
  },

  // Added 16 Dec 2026 on Stuti's instruction ("add acting with data also over there").
  // Title, summary, explainer and the three `learn` bullets are the guide's own words, taken
  // from its cover line, its Introduction on p2 and its section headings on p4-p6
  // (A pull journey / A push journey, Best practices, Three levels of delivery).
  // `forWho` is the one drafted line — flagged to Stuti for approval.
  // NOTE: no editorial review sign-off is recorded for this guide in the pipeline's
  // 4-review registry. handoff.py reports that on every run until she signs it off.
  {
    slug: 'acting-with-data',
    title: 'Acting with data',
    shelf: 'ebook',
    format: 'Guide',
    stage: ['Acting'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/acting-with-data-cover.webp',
    card: 'assets/resources/acting-with-data-card.webp',
    file: '/files/resources/acting-with-data.pdf',
    pages: 7,
    readTime: '9 min read',
    summary: 'How information reaches the people who decide: pull and push journeys, five practices, and three levels of delivery.',
    seoTitle: 'Acting with data',
    metaDesc: 'Using data for decisions is the part of the work that most often goes unplanned. A guide to pull and push journeys, five practices, three levels.',
    explainerH: 'What is acting with data?',
    explainer: 'Organisations collect data so that programmes can improve, yet using data for decision-making is the part of the work that most often goes unplanned. In the data lifecycle this stage is called acting with data. It covers how information reaches the people who make decisions, from a field worker planning the week\u2019s visits to a director reviewing a programme.',
    learn: [
      'The difference between a pull journey and a push journey, and when each one fits',
      'Five practices for an alert or report that leads to a decision',
      'Three levels of delivery, and how to start with a single decision'
    ],
    forWho: 'Programme leaders, M&E leads and anyone responsible for reviews and reporting.',
    related: ['visualising', 'transforming', 'data-lifecycle']
  },

  // Added 27 Nov 2026 with the rebuilt library set. Title, summary and the `learn` bullets are
  // the guide's own words, taken from its cover and section headings in
  // 3-design/brochure-build/choosing-tools.html, per the copy provenance rule above. The one
  // line drafted rather than lifted is `forWho` — flagged to Stuti for approval.
  {
    slug: 'choosing-tools',
    title: 'Choosing the right data tool',
    shelf: 'ebook',
    format: 'Brochure',
    stage: ['Storing', 'Transforming', 'Visualising'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/choosing-tools-cover.webp',
    card: 'assets/resources/choosing-tools-card.webp',
    file: '/files/resources/choosing-tools.pdf',
    pages: 6,
    readTime: '8 min read',
    summary: 'Move up a level when your current setup costs more time than it saves.',
    // SEO title fragment, approved 27 Nov 2026. The visible H1 above is unchanged; this
    // exists only so <title> clears Google's ~60-char display limit once the sitewide
    // 39-char suffix is added. Drop it and resourceMeta() falls back to `title`.
    seoTitle: 'Choosing the right data tool',
    // Written for the search snippet, 120-155 chars; `summary` is too short to survive
    // Google's rewrite threshold on its own. Falls back to `summary` when absent.
    metaDesc: 'Most stages of the data lifecycle can be run at three levels. A short guide to which level you need, and when the one you are on costs more than it saves.',
    // The guide's OWN definition, lifted from its opening section in
    // 3-design/brochure-build/ — nothing here is drafted. Renders above "What you'll
    // learn" so the page says what the stage IS before it lists what the guide covers.
    explainerH: 'What are the three levels?',
    explainer: 'Most stages of the data lifecycle can be run at three levels. Level 1 works with the tools most teams already have, usually Google Forms and Sheets. Level 2 adds structure: a database, scripts, a dashboard tool. Move up a level when your current setup costs more time than it saves.',
    learn: [
      'One question decides the kind of tool you need',
      'Move beyond spreadsheets when the same manual work recurs',
      'Move up a level when preparing the report takes longer than discussing it'
    ],
    forWho: 'M&E leads, data managers and programme managers.',
    related: ['storing', 'transforming', 'visualising']
  },

  // NINTH GUIDE, handed off 16 Dec 2026 from Data-lifecycle-intelligence. Every file came
  // from 5-publish/website-handoff/ and its three sha256s were checked against the handoff
  // manifest before copying. summary, learn, forWho and metaDesc are the manifest's own
  // data_entry. explainerH and explainer were suggested in the handoff and verified against
  // the PDF's text before use, so nothing here is drafted. This is NOT a lifecycle stage -
  // it is a layer across all six - so it keeps its own name rather than the "<Stage> data"
  // pattern, same as data-lifecycle and choosing-tools.
  // NO seoTitle: the title is 35 chars and the sitewide suffix adds 39, so <title> runs to
  // 74 and Google will clip it - but the clip lands inside the boilerplate suffix and the
  // asset name survives whole. Adding a shorter seoTitle would put the page title out of
  // step with the H1, which is the exact mismatch flagged on planning/transforming/
  // visualising and is Stuti's call, not mine.
  {
    slug: 'ai-data-lifecycle',
    title: 'AI in your nonprofit data lifecycle',
    shelf: 'ebook',
    format: 'Guide',
    stage: ['Planning', 'Collecting', 'Storing', 'Transforming', 'Visualising', 'Acting'],
    track: 'Data Lifecycle and Data to Decision',
    cover: 'assets/resources/ai-data-lifecycle-cover.webp',
    card: 'assets/resources/ai-data-lifecycle-card.webp',
    file: '/files/resources/ai-data-lifecycle.pdf',
    pages: 8,
    readTime: '10 min read',
    summary: 'AI works across all six stages, and it amplifies whatever each stage already is.',
    metaDesc: 'AI is a layer that runs across all six stages of the data lifecycle. A guide to AI readiness for nonprofits: where it helps, and what to have in place.',
    explainerH: 'Where does AI sit in the data lifecycle?',
    explainer: 'AI is a layer that runs across all six stages. It can take on part of the work at each one, and it works with whatever that stage already holds. For this reason we recommend reviewing the six stages first, and then deciding where AI can help.',
    learn: [
      'Where AI helps at each of the six stages, and what to watch for',
      'How to use AI without sending it your data',
      'Four questions that help decide whether a task suits AI'
    ],
    forWho: 'Leaders, M&E leads and data managers.',
    related: ['data-lifecycle', 'transforming', 'choosing-tools']
  },
];

// ---- Derived helpers. The library's chips and the generator both read these, so the set of
// stages and shelves can never drift from the data. ----------------------------------------
// Kept as the data's own vocabulary even though the library no longer renders a filter row:
// gen-resources.mjs and the breadcrumb still read `shelf`, and a future second shelf is one
// entry here rather than a reinstated component.
const RESOURCE_SHELVES = [
  { id: 'all',   label: 'All' },
  { id: 'ebook', label: 'Ebooks' }
];

// Lifecycle order is the lifecycle's own, never alphabetical: the stages are a sequence and
// sorting them A–Z would scramble the one thing the reader is meant to learn.
const LIFECYCLE_STAGES = ['Planning', 'Collecting', 'Storing', 'Transforming', 'Visualising', 'Acting'];

function resourceBySlug(slug) {
  for (let i = 0; i < RESOURCES.length; i++) if (RESOURCES[i].slug === slug) return RESOURCES[i];
  return null;
}

function resourceStagesInUse() {
  return LIFECYCLE_STAGES.filter(function (s) {
    return RESOURCES.some(function (r) { return (r.stage || []).indexOf(s) > -1; });
  });
}

// Fixed metadata, defined once so the pattern cannot drift as the shelf grows. Title follows
// the sitewide "{Page} — Dalgo | Data Insights for Nonprofits" pattern; the description is
// capped at the 158 chars scripts/seo-meta.mjs enforces everywhere else.
function resourceMeta(r) {
  // seoTitle / metaDesc are the search-result strings; title / summary are what the PAGE shows.
  // They were one and the same until 27 Nov 2026, which is why every <title> ran 69-90 chars
  // (Google truncates near 60) and every description 59-83 (Google rewrites under ~120). Both
  // fall back to the visible copy, so an entry without them behaves exactly as before.
  const title = (r.seoTitle || r.title) + ' — Dalgo | Data Insights for Nonprofits';
  let desc = r.metaDesc || r.summary || '';
  if (desc.length > 158) desc = desc.slice(0, 155).replace(/\s+\S*$/, '') + '…';
  return { title: title, desc: desc };
}

// The count line under a card: pages for a reading asset, questions for an assessment.
function resourceMetaLine(r) {
  const bits = [];
  if (r.shelf === 'quiz') bits.push(r.questionCount + ' questions');
  else if (r.pages) bits.push(r.pages + ' pages');
  if (r.readTime) bits.push(r.readTime);
  return bits.join(' · ');
}

window.RESOURCES = RESOURCES;
window.RESOURCE_SHELVES = RESOURCE_SHELVES;
window.LIFECYCLE_STAGES = LIFECYCLE_STAGES;
window.resourceBySlug = resourceBySlug;
window.resourceStagesInUse = resourceStagesInUse;
window.resourceMeta = resourceMeta;
window.resourceMetaLine = resourceMetaLine;
