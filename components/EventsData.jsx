// Events content model — the single source of truth for /events and the nav's Featured slot.
//
// WHY A DATA FILE AND NOT SITE_CONFIG. Events were a single promoted object in
// SITE_CONFIG (EVENT_BANNER / FEATURED_RESOURCE), which is why both surfaces kept
// advertising dates that had already passed: one slot, hand-emptied. A list with real
// start times lets the page work out for itself what is still ahead, so an event that
// has run leaves the page on its own.
//
// IN components/ AND .jsx for the same reason as ResourcesData.jsx and CaseStudyData.jsx:
// scripts/hash-assets.mjs only rewrites 'assets/…' URLs inside app.bundle.js, so artwork
// in a standalone .js data file would ship uncacheable.
//
// COPY PROVENANCE. Every title, date, place, blurb and limit below is the event's own,
// taken from its Luma page on 7 Dec 2026 — not written copy. Nothing here invents a
// claim, a partner or a number. When an event changes on Luma, change it here.
const EVENTS = [
  {
    // Chapter two. This REPLACES the 17 December sitting (luma.com/omn0gq5i), which sold out
    // before the page shipped — a pop-up urging people to register for an event they cannot
    // register for is worse than no pop-up. Every field below is read off the Luma page on
    // 7 Dec 2026, nothing is drafted.
    slug: 'data-clinic-jan-2027',
    title: 'Data Clinic: a hands-on data masterclass for nonprofits',
    kind: 'Masterclass',
    // start/end carry the IST offset explicitly so the displayed time is the event's own
    // local time wherever the page is read, and the "is it still ahead" test is exact.
    start: '2027-01-21T15:00:00+05:30',
    end:   '2027-01-21T16:30:00+05:30',
    online: true,
    // 'Online', not 'Online, on Zoom' (Stuti, 8 Dec 2026). Which videoconference tool it runs
    // on is a joining detail the Luma page and the confirmation email both carry; on a card
    // whose job is a yes/no it is one word of noise. Luma's own location_type for this event
    // is 'zoom' and that is where it stays.
    where: 'Online',
    blurb: 'You have the data. Now, make it work for you. A free 90-minute session on what stands between a nonprofit’s data and its decisions.',
    host: 'Project Tech4Dev with Anusha Ganapathi',
    // 'open' | 'approval' | 'closed' — decides the CTA label and which event is featured.
    // APPROVAL, not open: Luma gates this one ("Approval Required"), a limited number of
    // organisations are selected, and one participant per organisation. Saying "Register free"
    // over a form that then asks people to wait would be the wrong promise.
    reg: 'approval',
    applyBy: '8 January 2027',
    img: 'assets/events/data-clinic-jan.webp',
    alt: 'Data Clinic — a hands-on data masterclass for nonprofits, 21 January 2027',
    href: 'https://luma.com/phvr316x'
  },
  {
    slug: 'data-decoded-chennai-2027',
    title: 'Data Decoded: a strategy day for nonprofits in Chennai',
    kind: 'City meetup',
    start: '2027-02-11T09:00:00+05:30',
    end:   '2027-02-11T17:00:00+05:30',
    online: false,
    where: 'Chennai, Tamil Nadu',
    blurb: 'Your data strategy should grow with your organisation. A full day with the Dalgo consulting team, limited to ten organisations.',
    host: 'Project Tech4Dev',
    reg: 'approval',
    applyBy: '29 January 2027',
    img: 'assets/events/chennai-feb.webp',
    alt: 'Data Decoded — a strategy day for nonprofits in Chennai, 11 February 2027',
    href: 'https://luma.com/rsi16l6x'
  }
];

// ---- Derived helpers --------------------------------------------------------------------
// Everything below reads EVENTS. No surface keeps its own list, so an event cannot be live
// in one place and stale in another.

// An event counts as upcoming until its END time: a session that starts at 9am and runs to
// 5pm should not drop off the page at 9.01am while it is still running.
function eventIsUpcoming(e, now) {
  const t = Date.parse(e.end || e.start);
  return isFinite(t) && t > (now || Date.now());
}

function upcomingEvents(now) {
  return EVENTS.filter(function (e) { return eventIsUpcoming(e, now); })
               .sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); });
}

const IST = 'Asia/Kolkata';
const fmt = function (iso, opts) {
  try { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: IST }, opts)).format(new Date(iso)); }
  catch (err) { return ''; }
};

// "Thursday 11 February 2027" — written out, because a card's date is the fact a visitor
// scans for and 11/02/27 is ambiguous to half the people reading it.
function eventDateLine(e) {
  return fmt(e.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// "3:00 pm – 4:30 pm IST". Lower-case am/pm and an en dash, per the sheet's other time ranges.
function eventTimeLine(e) {
  const t = function (iso) { return fmt(iso, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?(am|pm|AM|PM)$/, function (m, p) { return ' ' + p.toLowerCase(); }); };
  if (!e.end) return t(e.start) + ' IST';
  return t(e.start) + ' – ' + t(e.end) + ' IST';
}

// The CTA on a card, decided by registration state rather than written per event.
function eventCta(e) {
  if (e.reg === 'closed')   return { label: 'Registration closed', disabled: true };
  if (e.reg === 'approval') return { label: 'Apply to join', disabled: false };
  return { label: 'Register free', disabled: false };
}

window.EVENTS = EVENTS;
window.eventIsUpcoming = eventIsUpcoming;
window.upcomingEvents = upcomingEvents;
window.eventDateLine = eventDateLine;
window.eventTimeLine = eventTimeLine;
window.eventCta = eventCta;
