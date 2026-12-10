// Site-wide config + GA4 event layer. TRIAL_READY default false until Himanshu/Abhishek confirm the trial form.
window.SITE_CONFIG = {
  // ==== TRIAL CTA — ONE SWITCH ====
  // Set TRIAL_URL to the real trial-signup URL and flip TRIAL_READY to true. That single change
  // turns "Try Platform for Free" on in the nav (desktop + mobile drawer) and reveals the trial band
  // on /product between the tour and the capability grid. Nothing else needs editing.
  //
  // Production trial signup. Swapped off the staging placeholder 15 Aug 2026 once
  // insights.dalgo.org/free-trial went live (verified 200, a real Next.js signup page — it 404'd
  // earlier the same day, before it shipped).
  // Because this host IS in TRIAL_PROD_HOSTS, two things happen automatically: the rel="nofollow"
  // that guarded the staging link disappears, and scripts/trial-guard.mjs reports OK instead of
  // warning. Nothing else needs editing.
  TRIAL_READY: true,
  TRIAL_URL: 'https://insights.dalgo.org/free-trial',
  // Hosts considered production for the trial CTA. Anything else is treated as non-production:
  // the link gets rel="nofollow" and the build warns.
  TRIAL_PROD_HOSTS: ['app.dalgo.org', 'insights.dalgo.org'],
  GA4_ID: 'G-ZTDMFE4S5K', // live property (same ID as the current dalgo.org site), set 6 Aug 2026
  // Single destination for every "Book Free Consultation" CTA — the pro-bono data
  // consulting form (Stuti, 7 Aug 2026). Three different forms.gle URLs were in use
  // before this; route every consultation CTA through window.consultCta() so they
  // cannot diverge again.
  CONSULT_FORM: 'https://forms.gle/6vpR5LKpV29zvyxK9',
  // ⚑ OPEN — Education Hub lead capture. The site is static on Vercel, so every resource form
  // and newsletter box posts to a Google Apps Script web app whose source ships beside it at
  // integrations/education-hub-leads.gs. Paste the deployed /exec URL here and the hub starts
  // recording leads; until then the visitor still gets the file and the row is logged to the
  // console instead. Nothing else needs editing.
  LEADS_ENDPOINT: '',
  // ===== Zoho Forms embed (Education Hub gate) =====
  // The public permalink of "Dalgo Resource Library - guide download (MOCK)". Verified 200 and
  // carrying the live field set: Name (First/Last), Email, Website, Checkbox (consulting
  // interest), Checkbox1 (consent). It syncs to Zoho Campaigns through the native integration,
  // six fields mapped, and feeds the "interested" segment.
  //
  // ⚑ KNOWN GAP — the embed cannot hand over the file. On the current Zoho plan "Redirect To"
  // and the rich-text thank-you are both paid, leaving a 100-character plain-text message with
  // no link; and because the iframe is served from forms.zohopublic.in, this page cannot
  // observe the submission and start the download itself. So the lead is captured and reaches
  // Campaigns, and the visitor never receives the guide. Same gap takes the assessment result
  // with it: Assessment.jsx reveals the score from ResourceForm's onDone, which an embed never
  // fires. Both come back the moment one of these lands:
  //   A. a Zoho tier with Redirect To → point it at /resources/<slug>?downloaded=1
  //   C. ZOHO_EMBED=false → the native form below posts into the same Zoho form
  // Until then ZOHO_EMBED is the switch, and nothing else needs editing.
  ZOHO_EMBED: false,
  ZOHO_FORM_URL: 'https://forms.zohopublic.in/marketingproject1/form/DalgoResourceLibraryguidedownloadMOCK/formperma/yfAxEcKW0ghZkKWnsB4OM56xmGTot-49GEbku4OIE-0',
  // Fixed because a cross-origin iframe cannot report its own content height. Measured against
  // the live form at its tallest (every validation message showing) so the panel never grows an
  // inner scrollbar. Re-measure if a field is added.
  ZOHO_FORM_HEIGHT: 900,

  // ===== Zoho Campaigns web-optin — THE DIRECT ROUTE =====
  // The native form posts STRAIGHT into Campaigns, with Zoho Forms out of the chain entirely.
  //
  // WHY, in one paragraph. The Forms->Campaigns integration reliably UPDATES a contact that
  // already exists, and was never once observed to CREATE one. Campaigns' own audit log on
  // 2 Dec 2026 shows three submissions, all of them "the contact ... has been updated through
  // API" for an address already on file, and NO entry of any kind for a submission from a new
  // address. No create, no failure, nothing — Forms never called Campaigns. Posting here
  // removes that hop rather than patching around it.
  //
  // It also repairs the trigger. A Campaigns workflow can fire on "this signup form was
  // submitted", which works for first-timers and returning visitors alike. The field-update
  // trigger it replaces could only ever fire for a contact already on file, because a brand
  // new contact has its fields set at creation and creation is not an update.
  //
  // Taken verbatim from Campaigns -> Signup Forms -> "Education Hub - guide download" ->
  // Get Code -> Raw HTML, 2 Dec 2026. REGENERATE ALL OF IT if that form is edited: these
  // tokens identify the form and the list, and a stale zc_formIx fails SILENTLY.
  CAMPAIGNS_OPTIN: {
    URL: 'https://thdv-zgfh.maillist-manage.in/weboptin.zc',
    // Zoho's own input names. The CF numbers are positions in this account's custom-field
    // list, so they are NOT guessable and NOT stable across accounts — read them from the
    // Raw HTML, never assume. CONTACT_CF14 is the one that matters: it carries the slug.
    FIELDS: {
      email:        'CONTACT_EMAIL',
      name:         'CONTACT_CF1',
      role:         'JOB_TITLE',   // shown as "Role" on our form; Zoho calls its field Job Title
      organisation: 'COMPANYNAME',
      interest:     'CONTACT_CF11',
      consent:      'CONTACT_CF10',   // maxlength 5 at Zoho's end — send "Yes"/"No", nothing longer
      guide:        'CONTACT_CF14',   // the slug, which is also the PDF filename
      guideTitle:   'CONTACT_CF15'
    },
    // Zoho's hidden tags, copied as-is. zc_spmSubmit is deliberately ABSENT: their own script
    // strips it in the instant before submitting, so sending it marks the post as spam.
    HIDDEN: {
      zc_trackCode: 'ZCFORMVIEW',
      viewFrom: 'URL_ACTION',
      submitType: 'optinCustomView',
      lD: '1334ba025077db19',
      zx: '1dfa5ea80f',
      zcvers: '2.0',
      oldListIds: '',
      mode: 'OptinCreateView',
      zcld: '1334ba025077db19',
      zctd: '1334ba025024aa49',
      zc_formIx: '3zea0cae74221600bf019932b39d67c9cf14552ae5c1bad01199b2b1c3df65d340',
      scriptless: 'yes'
    }
  },
  // The library's own route, in one constant because the path is still an open question
  // (/resources vs /learn/library). Change it here and the footer, the community band and the
  // generated pages all follow.
  RESOURCES_PATH: '/resources',
  // Dalgo's openings on the Tech4Dev job board, pre-filtered to the Dalgo department
  // (Stuti, 7 Dec 2026). Footer only for now — there is no /careers page.
  // Product documentation. It used to be a row in the Resources menu; it now sits beside the
  // trial CTA on the Product page, which is where someone asks "what does setup involve?"
  // rather than while browsing. One constant so the two placements cannot drift.
  DOCS_URL: 'https://docs.dalgo.org/intro',
  CAREERS_URL: 'https://erp.projecttech4dev.org/jobs?department=Dalgo-T4D&query=',
  // Public Luma events calendar ("Dalgo Events"). Stored CLEAN — utm is appended per surface by
  // window.withUtm(), so the same URL can carry a different utm_medium from the hero, the ticker
  // and the pop-up instead of one baked-in medium lying about where the click came from.
  EVENTS_CALENDAR: 'https://luma.com/dalgo',
  // Featured resource in the nav Resources panel. Time-bound again as of 26 Aug 2026 (Stuti):
  // the TDF webinar replaces the evergreen Data Decoded newsletter card.
  // Title and blurb are the event's own facts, taken from the Luma page — not written copy.
  // Thumbnail is localised from Luma's og:image into assets/events/ so the nav makes no
  // third-party image request; it is 1600x840 (1.905), which matches .nav-dd-featimg's
  // aspect-ratio: 800/420 exactly, so nothing crops.
  // The "Featured" card in the Resources dropdown. NULL removes the column entirely —
  // featuredResource() returns null and Nav.jsx guards on it, so the menu falls back to a
  // single column of links with no empty slot left behind.
  //
  // Emptied 22 Oct (Stuti). It held the 1000 Days Fund webinar, which ran on 11 September and
  // had been advertising a past date for six weeks. The note that used to sit here said
  // "EXPIRES 11 Sep 2026 — swap or revert to an evergreen card after the event"; nothing did,
  // which is the argument for whatever goes in next being evergreen rather than dated.
  //
  // TO REFILL: the shape is { kicker, title, blurb, img, href, cta }. Do not bake utm into
  // href — window.featuredResource() appends utm_source=website and utm_medium=nav_featured at
  // render, and baking it in lands it twice.
  FEATURED_RESOURCE: null,
  // ===== Site-wide announcement bar + one-time home pop-up (EventPopup.jsx) =====
  // NULL = no announcement bar and no home pop-up, on any page. Both components already guard
  // for it — Nav.jsx renders the bar only when events[] is non-empty, EventPopup returns null —
  // so this single value is the whole switch.
  //
  // Emptied 22 Oct (Stuti): Data Decoded is over. Delhi ran on 29 October and Bangalore on
  // 6 October, so both surfaces were advertising past dates.
  //
  // TO PROMOTE THE NEXT EVENT, restore the object from git rather than rebuilding the shape by
  // hand: `git show 0c9800a:site-config.js` carries it in full (tickerLead, popupHeading,
  // popupSub, cta, and events[] with title/when/whenShort/where/blurb/href/img/alt) along with
  // the notes on why the bar is a line of text rather than chips, and why event hrefs stay
  // clean so window.withUtm() can add a per-surface utm_medium at render. The Data Decoded
  // artwork for both cities is still in assets/events/.
  EVENT_BANNER: null,
  // ===== One-time registration pop-up (EventPopup.jsx) =====
  // Restored 7 Dec 2026 (Stuti) to push the masterclass and the Chennai meetup.
  //
  // IT NO LONGER CARRIES THE EVENTS. That was the bug in the old design: the events lived
  // here as a hand-kept copy, so when a date passed the pop-up went on advertising it until
  // somebody remembered to empty this object — which is exactly what happened with Delhi and
  // Bangalore. The pop-up now reads window.upcomingEvents() from components/EventsData.jsx,
  // so an event that has run cannot appear in it. This block is copy and the on/off switch.
  //
  // SHOW: false hides it everywhere, with no other edit needed.
  EVENT_POPUP: {
    SHOW: true,
    heading: 'Coming up at Dalgo',
    sub: 'Explore upcoming in-person and online learning sessions for nonprofit teams with Dalgo.org.',
    // "Apply", not "Register" (Stuti, 7 Dec 2026). Both sessions are gated on Luma — the
    // masterclass selects a limited number of organisations, the Chennai day takes ten — so a
    // row promising registration would promise a seat the form then asks people to wait for.
    cta: 'Apply'
  }
};
// Appends campaign params to an outbound link. ONE place, so utm_source is never missing and
// never doubled, and each surface passes its own utm_medium — the hero, the ticker, a pop-up row
// and the pop-up's "see all" button are then separable in GA4 even when they share a URL.
window.withUtm = function (href, medium) {
  if (!href || !/^https?:/.test(href)) return href;
  var sep = href.indexOf('?') > -1 ? '&' : '?';
  return href + sep + 'utm_source=website' + (medium ? '&utm_medium=' + medium : '');
};
// Returns the featured resource for the nav panel (null hides the Featured column).
window.featuredResource = function () {
  var r = window.SITE_CONFIG.FEATURED_RESOURCE;
  if (!r) return null;
  return Object.assign({}, r, { href: window.withUtm(r.href, 'nav_featured') });
};
// The trial CTA label lives here and nowhere else, so a rename is a one-line change — and the
// cta_click listener picks the new name up on its own, because it reads whatever text is on screen.
//
// ALWAYS returns an object, never null: Blueprint.jsx, DemoTour.jsx and SiteHero.jsx all
// dereference the result directly, so a null here would throw in three places. When the trial
// is not ready it falls back to Contact Us -> /contact, which keeps label and destination
// honest (BM-307).
window.trialCta = function () {
  var c = window.SITE_CONFIG;
  if (!(c.TRIAL_READY && c.TRIAL_URL)) return { label: 'Contact Us', href: '/contact', ext: false };
  return { label: 'Try Platform for Free', href: c.TRIAL_URL, ext: true, nofollow: !window.trialUrlIsProd() };
};
// True when TRIAL_URL points at a real production host. While it points anywhere else (staging,
// a preview, localhost) the trial links carry rel="nofollow", so linking from production cannot
// hand crawlers a path into an un-noindexed staging site. Self-correcting: swap in the production
// URL and the nofollow disappears on its own.
window.trialUrlIsProd = function () {
  var c = window.SITE_CONFIG;
  if (!c.TRIAL_URL) return false;
  try {
    var h = new URL(c.TRIAL_URL).hostname;
    return (c.TRIAL_PROD_HOSTS || []).indexOf(h) > -1;
  } catch (e) { return false; }
};
// True only when there is a real trial destination to send someone to. Use this to decide
// whether a trial-specific CTA should exist at all (the /product band, the nav primary).
window.trialReady = function () {
  var c = window.SITE_CONFIG;
  return !!(c.TRIAL_READY && c.TRIAL_URL);
};
// Builds the rel attribute for a CTA descriptor from trialCta()/consultCta(). Keeps the
// noopener + conditional nofollow logic in one place instead of repeating it at every call site.
window.ctaRel = function (c) {
  var parts = [];
  if (c.ext) parts.push('noopener');
  if (c.nofollow) parts.push('nofollow');
  return parts.length ? parts.join(' ') : undefined;
};
// rel for a bare href, for call sites that only have a URL rather than a CTA descriptor
// (SiteHero builds its buttons from label + href). Without this the nofollow protection has
// holes: any component that renders the trial URL without going through trialCta() would emit
// a followable link into staging. Keep every trial-capable anchor on ctaRel or relForHref.
window.relForHref = function (href) {
  var parts = [];
  if (/^https?:/.test(href)) parts.push('noopener');
  var c = window.SITE_CONFIG;
  if (c.TRIAL_URL && href === c.TRIAL_URL && !window.trialUrlIsProd()) parts.push('nofollow');
  return parts.length ? parts.join(' ') : undefined;
};
// Every "Book Free Consultation" CTA resolves through this — one destination, always external.
window.consultCta = function () {
  return { label: 'Book Free Consultation', href: window.SITE_CONFIG.CONSULT_FORM, ext: true };
};
// GA4 bootstrap (no-op until GA4_ID is set).
(function () {
  var id = window.SITE_CONFIG.GA4_ID;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (id) {
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
    gtag('js', new Date()); gtag('config', id);
  }
})();

// ===== cta_click — one event, names as parameters (BM-396) =====
// Before this, the ONLY gtag calls on the site were js + config: page_view fired and nothing
// else, so all 37 consultation buttons shared one forms.gle URL and were indistinguishable,
// and the 23 internal "Contact Us" links were not captured at all. Key events = 0.
//
// Scope is ACTION CTAs — the green (primary) and white (ghost) buttons, plus the Product
// dashboard/report links. Deliberately NOT tracked, because they are clicks rather than calls
// to action: nav links, nav dropdown items, the mobile drawer, footer columns and socials, the
// logo, support@dalgo.org, FAQ accordion toggles, story-carousel tabs and arrows, marquee dots,
// the tour scope tabs, and the capability pills. The last two are in-page toggles and are
// earmarked for a separate page_clicks event — not this one.
//
// The listener reads whatever text is on the button, so a copy change (e.g. the trial flow
// renaming CTAs to "Try Platform for Free") needs no code change here. What DOES break on a
// rename is any GA4 conversion keyed on a cta_name string — define those in the GA4 UI, where
// they can be edited without a deploy, not in here.
(function () {
  var CTA = [
    '.btn.btn-primary', '.btn.btn-ghost',
    '.cmh-btn-primary', '.cmh-btn-ghost', '.cmh-btn-wa',
    '.nurture-btn',
    '.si-readall', '.vp-section-cta',
    // Case study cards. They have carried data-cta-location="case_study_card" since they were
    // built (PageImpact.jsx:165), but the attribute alone does nothing — this list is what the
    // listener matches on, and no selector here reached them. Measured 24 Nov 2026: a click on
    // any of the eight cards fired zero events, while a control click on .btn-ghost fired
    // cta_click correctly. So every click through to a case study has been invisible in GA4.
    // Scoped to .cst-card rather than .si-card, which the resource and community grids share.
    '.cst-card',
    '.final-cta-btn', '.final-cta-btn-ghost',
    // '.pf-cta2' is the Documentation link added beside the workflow card's primary CTA on
    // 7 Dec 2026. '.pf-cta' does not match it — the classes are siblings, not a prefix — so
    // without this line the second button was invisible to GA4 (measured: a dispatched click
    // on product_workflow_docs fired nothing while product_hero_docs fired correctly).
    '.pf-cta', '.pf-cta2', '.co-probono-btn',
    '.dsh-link', '.dsh-card a',
    '.pricing-help-line a',
    '.dtr-card-actions .btn',
    // The event bar. '.evt-popup-cta' used to sit beside it and matched NOTHING: the pop-up's
    // rows have been .evt-popup-row since it became a list, so every pop-up click through to an
    // event was invisible. The row is the link, so the row is the selector.
    '.evt-banner-cta', '.evt-popup-row',
    // The Guide Hub's own cards. Same bug the .cst-card line above fixed, found the same way:
    // they have carried data-cta-location="resource_card" / "resource_featured" since they
    // were built, but no selector here reached them, so a dispatched click on either fired
    // NOTHING (measured 7 Dec 2026). Every click from /resources into a guide — the step
    // directly before the download form, which is the hub's whole funnel — was invisible.
    '.rsl-feat', '.rsl-card',
    // /videos, added 7 Dec 2026 with the page. Both card kinds carry data-cta-location
    // ("video_card" / "video_playlist"), which is the only way to tell a single recording from
    // a whole playlist in the report — the labels alone do not.
    '.res-card-video', '.vid-pl',
    // The footer's Careers link, which goes to the Tech4Dev job board. The rest of the footer
    // is deliberately untracked; this one is a recruiting funnel with an owner who will ask
    // how many people clicked it.
    '.fx-careers'
  ].join(',');

  // Normalise to the label a human sees. Trailing glyphs are decorative and must go: several
  // labels carry a literal arrow ("View All FAQs →") and .btn-primary::after appends another in
  // CSS, so leaving them would split one CTA into two metrics that never reconcile.
  function ctaName(el) {
    // A CARD'S NAME IS ITS HEADING, not everything inside it. textContent on a button is the
    // label; on a card it is the title AND the standfirst AND the "Read case study" line run
    // together, which GA4 then truncates at 100 characters — so SHOFCO reported as "Lessons
    // from SHOFCO: a live view of program data for every teamThe Dalgo team worked with SHOFCO
    // in ". Unusable as a dimension, and it would change whenever the standfirst was edited.
    // Buttons contain no heading, so they are unaffected by this branch.
    var h = el.querySelector('h2, h3, h4');
    var t = h ? (h.textContent || '').replace(/\s+/g, ' ').trim()
              : (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/[\s→✓➜➡»>]+$/, '').trim();
    if (!t) t = (el.getAttribute('aria-label') || '').trim();
    if (!t) { var img = el.querySelector('img'); t = img ? (img.getAttribute('alt') || '').trim() : ''; }
    return t.slice(0, 100); // GA4 caps parameter values at 100 chars
  }

  // Capture phase, so the event is recorded even if a handler downstream stops propagation or
  // the browser starts unloading for an outbound link.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    var el = t.closest(CTA);
    if (!el) return;
    var name = ctaName(el);
    if (!name) return; // never send an empty cta_name — an unnamed row is unusable in reports
    var params = {
      cta_name: name,
      cta_destination: el.getAttribute('href') || '(button)'
    };
    // Optional: distinguishes CTAs that share a label/destination across placements, e.g. the
    // event ticker vs. the home-page pop-up both say "Register now" and link to the same event.
    var location = el.getAttribute('data-cta-location');
    if (location) params.cta_location = location;
    // WHICH guide, case study or video the card points at (8 Dec 2026). Until now the ONLY
    // identifier a card click carried was cta_name, which is the card's heading — a string that
    // changes whenever the title is edited, and that GA4 truncates at 100 characters. That made
    // the funnel unjoinable: a click on the SHOFCO card and the SHOFCO page's own case_study_view
    // shared no field, and the same was true of a /resources card click and the resource_view,
    // resource_form_start and resource_download it leads to. asset_slug is the SAME parameter
    // those events already send, so one registered dimension now stitches card → page → download
    // end to end, and it survives a retitle because a slug is a URL, not copy.
    var asset = el.getAttribute('data-cta-asset');
    if (asset) params.asset_slug = asset;
    // TODO(BM-356): gate on Consent Mode v2 once it lands, defaulting to denied under DPDP.
    window.gtag('event', 'cta_click', params);
  }, true);
})();

// ===== Education Hub events =====
// The hub fires named events rather than reusing cta_click, because these are funnel steps and
// not link clicks: resource_form_start has no anchor behind it, and resource_download fires
// after a POST rather than on a navigation. Key events (GA4 conversions): resource_download and
// interest_yes.
//
// Events: resource_view · resource_form_start · resource_download · assessment_start ·
// assessment_complete · interest_yes · newsletter_popup_view · newsletter_subscribe ·
// event_popup_view (fired when the event pop-up actually OPENS, not when it mounts — a
// pop-up suppressed by its seen-flag is not an impression, and counting it as one would make
// the click-through rate look worse every time someone returned to the site).
window.dalgoTrack = function (name, params) {
  try {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, params || {});
  } catch (e) { /* analytics must never break a download */ }
};

// ONE PLACE that knows where a newsletter address goes, used by the library band and the
// pop-up alike. ⚑ OPEN: the drip tool is undecided (Zoho Campaigns workflow vs Apps Script
// from the Sheet). Until it is settled the address rides the same LEADS_ENDPOINT with
// shelf:'newsletter', so no address is lost while the decision is made; the Apps Script routes
// on that field.
window.subscribeNewsletter = function (email, source) {
  window.dalgoTrack('newsletter_subscribe', { source: source || 'unknown' });
  var endpoint = window.SITE_CONFIG && window.SITE_CONFIG.LEADS_ENDPOINT;
  var payload = {
    email: email, shelf: 'newsletter', newsletter_yes: true, source: source || '',
    landing_page: window.location.pathname, submitted_at: new Date().toISOString()
  };
  if (!endpoint) { console.info('[dalgo] LEADS_ENDPOINT is empty — newsletter signup not recorded:', payload); return; }
  fetch(endpoint, {
    method: 'POST', mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  }).catch(function () {});
};
