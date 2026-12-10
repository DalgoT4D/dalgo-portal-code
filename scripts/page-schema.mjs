// Regenerates the JSON-LD on /events and /videos FROM THE DATA THE PAGES RENDER.
//
// WHY A SCRIPT AND NOT HAND-WRITTEN MARKUP. The same reason faq-schema.mjs exists: schema
// that is hand-kept beside content that is generated goes stale silently, and Google treats
// structured data that disagrees with the visible page as a quality violation. /events in
// particular describes dated objects — a hand-written block would still be advertising the
// December masterclass in March. Generated from components/EventsData.jsx, an event that has
// finished is not in the markup because it is not on the page.
//
// WHAT CHANGED, 7 Dec 2026. Both pages shipped as a bare CollectionPage, which earns nothing
// in search beyond a name and a description:
//   /events  → CollectionPage + an ItemList of real Event objects. Event is one of the few
//              types with a genuine SERP feature: date, place and a registration link can
//              surface directly in results and in Google's event listings. offers.price is
//              "0" because both sessions are free, which is itself a reason to click.
//   /videos  → CollectionPage + an ItemList pointing at the five YouTube playlists. NOT
//              VideoObject: that type wants contentUrl, uploadDate and a thumbnail per video
//              and we hold none of them — only the YouTube id. Claiming VideoObject on data
//              we do not have is how a page earns a manual action.
//
// Run after build.js and before .prerender.js:  node scripts/page-schema.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ORIGIN = 'https://dalgo.org';

// Evaluate the built bundle so we read exactly what ships, not a regex guess over source.
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  runScripts: 'outside-only', url: ORIGIN + '/events',
});
const { window } = dom;
window.React = { createElement: () => null, Fragment: 'F', useState: () => [false, () => {}], useRef: () => ({}), useEffect: () => {}, useCallback: (f) => f };
window.ReactDOM = { createRoot: () => ({ render() {} }) };
window.eval(fs.readFileSync(path.join(root, 'app.bundle.js'), 'utf8'));

const EVENTS = window.upcomingEvents ? window.upcomingEvents() : null;
const PLAYLISTS = window.VIDEO_PLAYLISTS;
if (!EVENTS || !PLAYLISTS) {
  console.error('upcomingEvents() / VIDEO_PLAYLISTS not found on window — did app.bundle.js build?');
  process.exit(1);
}

const publisher = {
  '@type': 'Organization', name: 'Dalgo', url: ORIGIN + '/',
  logo: { '@type': 'ImageObject', url: ORIGIN + '/assets/dalgo-logo.png' },
};
const isPartOf = { '@type': 'WebSite', name: 'Dalgo', url: ORIGIN + '/' };

// ---- /events -----------------------------------------------------------------------------
// eventAttendanceMode and location are what make an Event eligible rather than merely valid:
// Google needs to know whether someone attends online or travels, and an online event without
// a VirtualLocation is dropped.
const eventItems = EVENTS.map((e, i) => ({
  '@type': 'ListItem',
  position: i + 1,
  item: {
    '@type': 'Event',
    name: e.title,
    description: e.blurb,
    startDate: e.start,
    endDate: e.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: e.online
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location: e.online
      ? { '@type': 'VirtualLocation', url: e.href }
      : { '@type': 'Place', name: e.where, address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressRegion: 'Tamil Nadu', addressCountry: 'IN' } },
    image: [ORIGIN + '/' + e.img],
    url: e.href,
    organizer: { '@type': 'Organization', name: 'Project Tech4Dev', url: 'https://projecttech4dev.org' },
    // Both sessions are free. A free event says so in the listing, and "availability" carries
    // the one thing a visitor needs before clicking: whether they can still get in.
    offers: {
      '@type': 'Offer', price: '0', priceCurrency: 'INR', url: e.href,
      availability: e.reg === 'closed' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      validFrom: new Date().toISOString().slice(0, 10),
    },
  },
}));

const eventsSchema = [
  { '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: 'Dalgo Events',
    description: 'Upcoming masterclasses and city meetups for nonprofit teams — free online sessions and in-person strategy days.',
    url: ORIGIN + '/events', isPartOf, publisher },
  { '@context': 'https://schema.org', '@type': 'ItemList',
    name: 'Upcoming Dalgo events', itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: eventItems.length, itemListElement: eventItems },
];

// ---- /videos -----------------------------------------------------------------------------
const videoItems = PLAYLISTS.map((p, i) => ({
  '@type': 'ListItem',
  position: i + 1,
  name: p.title,
  url: window.playlistHref(p),
}));

const videosSchema = [
  { '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: 'Dalgo Videos',
    description: 'Every Dalgo session on the record — webinars, tutorials, workshops and nonprofit testimonials, grouped into playlists and free to watch.',
    url: ORIGIN + '/videos', isPartOf, publisher },
  { '@context': 'https://schema.org', '@type': 'ItemList',
    name: 'Dalgo video playlists', numberOfItems: videoItems.length, itemListElement: videoItems },
];

// Replace the single hand-written CollectionPage block with the generated pair. Anchored on
// the existing block rather than inserted blind: if the anchor is gone, stop rather than
// guessing where structured data belongs.
function write(page, schema, label) {
  const file = path.join(root, page + '.html');
  let html = fs.readFileSync(file, 'utf8');
  const re = /<script type="application\/ld\+json">\[?\{"@context":"https:\/\/schema\.org","@type":"CollectionPage".*?<\/script>/s;
  if (!re.test(html)) {
    console.error(`No CollectionPage <script> block found in ${page}.html — aborting rather than guessing where to insert.`);
    process.exit(1);
  }
  html = html.replace(re, `<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  fs.writeFileSync(file, html);
  console.log(`  ${page}: CollectionPage + ItemList (${label})`);
}

console.log('Page schema regenerated from the rendered data:');
write('events', eventsSchema, `${eventItems.length} Event objects`);
write('videos', videosSchema, `${videoItems.length} playlists`);
