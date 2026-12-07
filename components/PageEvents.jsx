// ===== /events — Upcoming Events =====
//
// The permanent home for sessions, replacing the promoted-slot pattern (EVENT_BANNER +
// FEATURED_RESOURCE) that the team agreed to retire. An event appears here because it is
// in EventsData.jsx and has not finished yet; nothing is hand-promoted and nothing has to
// be hand-retired, which is what left the old bar advertising dates that had passed.
//
// TWO SECTIONS, ONE CARD. Online and In-Person Meetups is Databricks' own split (its /events
// filter leads on In-Person Event and Virtual Event), and with the sections doing the
// ranking there is no case for a second card shape. It had a large lead card and a smaller
// row card for the same object, which is a real part of why the page read as stitched.
//
// PAST RECORDINGS ARE NOT HERE. They live at /videos. This page is strictly what is ahead,
// which is what its name promises.
//
// ⚑ DRAFT COPY awaiting Stuti: the hero, the two section heads, the monthly-cadence line
// under Online, and the closing band. Every event's own title, date, place, blurb and
// limits are the event's own words from Luma.

// ---- icons -------------------------------------------------------------------------------
// Drawn, 2px stroke, matching the sheet's other inline icons. Not emoji: an emoji renders in
// another family at another optical weight and sits off the Inter baseline.
const EvIcon = ({ name }) => (
  <svg className="evp-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {name === 'cal'  && <React.Fragment><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M3 11h18" /></React.Fragment>}
    {name === 'time' && <React.Fragment><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></React.Fragment>}
    {name === 'pin'  && <React.Fragment><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></React.Fragment>}
  </svg>
);

// A registration state the visitor can act on gets a button; one they cannot gets a plain
// line. A disabled-looking button that still navigates is the worse of the two.
const EventCta = ({ e }) => {
  const cta = window.eventCta(e);
  if (cta.disabled) return <span className="evp-closed">{cta.label}</span>;
  return (
    <a className="cmh-btn cmh-btn-primary"
       href={window.withUtm(e.href, 'events_card')}
       target="_blank" rel="noopener" data-cta-location="events_card">
      {cta.label}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
    </a>
  );
};

// ONE event card. A full-width row rather than a tile: with one to three events in a section
// this reads as a schedule, which is what it is, and nothing changes shape as the list grows.
// NO date badge over the artwork — Dalgo's event covers print the date themselves and the
// facts row carries it again, so a badge put the same date on screen three times.
const EventRow = ({ e }) => (
  <article className="evp-card">
    {/* ART BESIDE THE COPY, at the poster's own size (Stuti, 7 Dec 2026).
        It was art-on-top, full card width. The posters are SQUARE and carry their own type,
        so they cannot be cropped to a wide band — contained in one instead, a 900x900 cover
        left ~95px of bare mint down each side of the card and pushed everything below it,
        which is the "too much empty space on both sides" and the reason Apply sat near the
        card's floor. A square mat exactly the size of the square poster has no dead space in
        it at all, and the card loses about 160px of height. */}
    <div className="evp-card-art">
      <img src={e.img} alt={e.alt} width="900" height="900" loading="lazy" decoding="async" />
    </div>
    <div className="evp-card-body">
      {/* ONE tag, not two. "MASTERCLASS" and "APPLICATIONS CLOSE 8 JANUARY 2027" were both
          uppercase micro pills of equal weight, so neither ranked and the row read as a
          label soup. The kind of session is the classification and keeps the pill; the
          deadline is a fact about registering, so it moves down next to the button it
          actually qualifies, in sentence case. */}
      <span className="evp-tag">{e.kind}</span>
      <h3 className="evp-card-title">{e.title}</h3>
      <p className="evp-card-blurb">{e.blurb}</p>
      <dl className="evp-facts">
        <div><dt><EvIcon name="cal" /><span className="x-sr-only">Date</span></dt><dd>{window.eventDateLine(e)}</dd></div>
        <div><dt><EvIcon name="time" /><span className="x-sr-only">Time</span></dt><dd>{window.eventTimeLine(e)}</dd></div>
        <div><dt><EvIcon name="pin" /><span className="x-sr-only">Place</span></dt><dd>{e.where}</dd></div>
      </dl>
      <div className="evp-card-act">
        <EventCta e={e} />
        {e.applyBy && <span className="evp-deadline">Applications close {e.applyBy}</span>}
      </div>
    </div>
  </article>
);

// A section with no event in it is the normal state between sessions, so it says what the
// cadence is and offers the calendar rather than showing a hole.
const EventList = ({ events, empty }) => (
  events.length > 0
    ? <div className="evp-list">{events.map(function (e) { return <EventRow key={e.slug} e={e} />; })}</div>
    : <p className="evp-empty">
        {empty} <a href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_empty')} target="_blank" rel="noopener">Follow the calendar</a> and the next one finds you.
      </p>
);

const EventsHero = () => (
  <SiteHero
    eyebrow="Events"
    headline={<>Bring a real data problem to a <span className="cvh-hl">room of peers</span></>}
    body="Free online masterclasses and in-person strategy days for nonprofit teams. You leave with one thing to do next."
    /* A photograph of the people this page describes, per the design system. Cropped to the
       1440x960 the hero frame is authored at, from assets/people-1.jpg — a 6720px original
       that was sitting unused in the repo. Using it keeps /community's own photograph to
       itself instead of two pages sharing one image. */
    image={{ src: 'assets/hero/events.webp', alt: 'A nonprofit leader putting a question to the room at a Dalgo session', kind: 'photo' }}
    ctas={<>
      <a className="cmh-btn cmh-btn-primary" href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_hero')} target="_blank" rel="noopener" data-cta-location="events_hero">
        Follow the events calendar
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </a>
      <a className="cmh-btn cmh-btn-ghost" href="/videos">Watch past sessions</a>
    </>}
  />
);
// TWO STACKS SIDE BY SIDE, one band (Stuti, 7 Dec 2026).
//
// It was two full-width bands, each with an eyebrow, a 36px section title, a supporting line
// and a full-width row card. Stacked down the page that read as heavy and blocked, and the
// furniture above each card took more room than the event it introduced. One band, two
// columns, a 28px title over each: the heading stops competing with the card and the whole
// page fits where one of the old bands used to.
//
// Explicit grid rows, not two independent columns: the heads share row 1 and the cards share
// row 2, so the cards start on the same line whether or not a column carries a supporting
// sentence. No min-height guess.
//
// The Online band's supporting line ("A free session most months, run on Zoom with the Dalgo
// consulting team") is gone at Stuti's instruction — it was my draft copy, and "Monthly" in
// the heading now carries what it said. The Data Decoded line is hers and stays.
const EventsUpcoming = () => {
  const up = window.upcomingEvents();
  const online = up.filter(function (e) { return e.online; });
  const inPerson = up.filter(function (e) { return !e.online; });
  return (
    <section className="pg-section evp-section" id="upcoming">
      <div className="container">
        {/* DOM order is READING order: heading, its cards, next heading, its cards. Desktop
            lifts them into a 2x2 grid by explicit placement (see .evp-cols), so stacking on
            mobile needs no `order` and never puts a screen reader's sequence out of step
            with the visual one. Written head-head-body-body first, it stacked as two
            headings followed by two cards — caught at 375px. */}
        <div className="evp-cols">
          <div className="evp-col-head" id="online">
            <h2 className="evp-col-title">Monthly masterclasses and <span className="hl-underline">webinars</span></h2>
          </div>
          <div className="evp-col-body">
            <EventList events={online} empty="No online session is scheduled this minute." />
          </div>
          <div className="evp-col-head" id="in-person">
            <h2 className="evp-col-title">In-person <span className="hl-underline">meetups</span></h2>
            <p className="evp-col-sub">Data Decoded brings the consulting team to one city at a time, for a small room of organisations.</p>
          </div>
          <div className="evp-col-body">
            <EventList events={inPerson} empty="No meetup is scheduled this minute." />
          </div>
        </div>
      </div>
    </section>
  );
};

// One closing band, two actions — the calendar and the community. Per the November decision
// the page carries two actions, so the newsletter is not repeated here.
const EventsCTA = () => (
  <section className="final-cta">
    <div className="container">
      <div className="final-cta-inner">
        <div className="final-cta-eyebrow">Stay in the loop</div>
        <h2 className="final-cta-h">Hear about the next one <span className="hl-underline">first</span></h2>
        <div className="final-cta-actions">
          <a className="final-cta-btn" href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_footer')} target="_blank" rel="noopener" data-cta-location="events_footer">Follow the calendar</a>
          <a className="final-cta-btn-ghost" href="https://chat.whatsapp.com/GWXbfC0fXKf2RVfKiCaOEy?s=cl&p=i&ilr=4" target="_blank" rel="noopener" data-cta-location="events_footer_wa">Join the WhatsApp community</a>
        </div>
      </div>
    </div>
  </section>
);

window.EventsHero = EventsHero;
window.EventsUpcoming = EventsUpcoming;
window.EventsCTA = EventsCTA;
