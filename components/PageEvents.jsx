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

// ONE event card — cover first, the facts, and the way in. No description, no button.
//
// The INFORMATION HIERARCHY is borrowed from how Databricks carves up its events index
// (Stuti, 8 Dec 2026): the cover does the selling, and under it sits only what a visitor
// needs to decide. The DESIGN is entirely Dalgo's — the .si-card plate every grid card on
// this site already uses, Inter on the 9-step scale, --s-* spacing, the teal .si-readmore
// link. Nothing of Databricks' own visual system comes across; it was a reference for how
// the page is carved up, not for how it looks.
//
// WHY THE BUTTON IS GONE. Stuti asked whether the card could work without one. It can, and
// the system already answers it: .res-card and .vid-pl are anchors wrapping a whole tile
// with a text affordance at the foot. Doing the same here drops the heavy pill, makes the
// cover itself clickable, and gives an event the same interaction as every other card on
// the site. A 350px target beats a 150px one.
//
// NO BLURB. The cover carries the pitch and the facts carry the specifics; three more
// sentences under them was the "text-heavy" Stuti kept naming. e.blurb stays in the data —
// the events pop-up and the Event JSON-LD both still read it.
const EventCardInner = ({ e, cta }) => (
  <React.Fragment>
    {/* Hairline under the cover rather than a mint mat around it. Luma reports #ecf6f5 as
        these posters' dominant colour, so full-bleed onto a white card their edge would
        dissolve into the plate. Same fix .vid-pl-thumb already uses for the same reason. */}
    <span className="evp-cover">
      <img src={e.img} alt={e.alt} width="900" height="900" loading="lazy" decoding="async" />
    </span>
    <span className="evp-body">
      <span className="evp-tag">{e.kind}</span>
      <h3 className="evp-card-title">{e.title}</h3>
      <span className="evp-facts">
        <span className="evp-fact"><EvIcon name="cal" />{window.eventDateLine(e)}</span>
        <span className="evp-fact"><EvIcon name="time" />{window.eventTimeLine(e)}</span>
        <span className="evp-fact"><EvIcon name="pin" />{e.where}</span>
      </span>
      {e.applyBy && <span className="evp-deadline">Applications close {e.applyBy}</span>}
      {cta.disabled
        ? <span className="evp-closed">{cta.label}</span>
        : <span className="si-readmore evp-go">{cta.label}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          </span>}
    </span>
  </React.Fragment>
);

const EventCard = ({ e }) => {
  const cta = window.eventCta(e);
  // A closed event is not a link. It still appears — someone looking for it should find it
  // rather than wonder — but nothing about it invites a click.
  if (cta.disabled) return <div className="si-card evp-card is-closed"><EventCardInner e={e} cta={cta} /></div>;
  return (
    <a className="si-card evp-card" href={window.withUtm(e.href, 'events_card')}
       target="_blank" rel="noopener" data-cta-location="events_card">
      <EventCardInner e={e} cta={cta} />
    </a>
  );
};

// A tab with no event in it is the normal state between sessions, so it offers the calendar
// rather than showing a hole. Stuti's copy, 8 Dec 2026, verbatim.
const EventsEmpty = () => (
  <div className="evp-empty">
    <h3 className="evp-empty-h">More sessions coming soon</h3>
    <p className="evp-empty-p">Follow our events calendar to discover upcoming workshops, masterclasses and learning opportunities.</p>
    <a className="cmh-btn cmh-btn-ghost" href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_empty')}
       target="_blank" rel="noopener" data-cta-location="events_empty">Follow our events calendar</a>
  </div>
);

const EventsHero = () => (
  <SiteHero
    eyebrow="Events"
    /* Stuti, 8 Dec 2026, verbatim. "Free online masterclasses..." led on price; her standing
       rule now is that free access is a logistical detail, not a value proposition — the copy
       says what a team can learn and apply. */
    headline={<>Build your organisation's <span className="cvh-hl">data capabilities</span></>}
    body="Explore upcoming masterclasses, workshops and conversations designed to help nonprofit teams strengthen their data practices. Join us online or in person."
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
      {/* "Watch past sessions" removed 8 Dec 2026 (Stuti). The hero's job is the calendar;
          recordings have their own page and their own nav item, and the second button sent
          people away from the thing this page exists to do. One CTA now — .cvh-ctas keeps
          the row's 44px height either way, so the copy stack does not change shape. */}
    </>}
  />
);
// ONE GRID BEHIND A TAB BAR (Stuti, 8 Dec 2026).
//
// It has been two full-width bands, then two stacks side by side. Both split the page down
// the middle and made a visitor read two headings to work out where one programme ended.
// Databricks files its whole index under one grid and puts the type on a horizontal control
// above it; that is the structure Stuti asked for, and it is the only thing taken from
// there — the tab itself is this site's own nav underline, in Inter, on the --s-* ladder.
//
// EVERY LINE OF COPY SURVIVES THE CHANGE. The two column headings and their supporting
// sentences — including the one Stuti chose on 8 Dec — become each tab's own heading and
// sub, so nothing she approved had to be thrown away to get a single grid.
//
// BOTH PANELS ARE IN THE DOM, the inactive one `hidden`. The page is prerendered, so if the
// inactive tab were only mounted on click, half the events would be missing from the static
// HTML a crawler and a no-JS reader see. Hidden costs nothing and keeps both in the markup,
// the sitemap's Event JSON-LD, and llms.txt.
const EVENT_TABS = [
  { id: 'online', tab: 'Online',
    title: <>Monthly masterclasses and <span className="hl-underline">webinars</span></>,
    sub: 'One session a month, run by the Dalgo consulting team.',
    pick: function (e) { return e.online; } },
  { id: 'in-person', tab: 'In person',
    title: <>In-person <span className="hl-underline">meetups</span></>,
    sub: 'Data Decoded brings the consulting team to one city at a time, for a small room of organisations.',
    pick: function (e) { return !e.online; } },
];

const EventsUpcoming = () => {
  const up = window.upcomingEvents();
  const groups = EVENT_TABS.map(function (g) { return Object.assign({}, g, { events: up.filter(g.pick) }); });
  const [active, setActive] = React.useState(0);
  const tabRefs = React.useRef([]);

  // Arrow keys move between tabs, which is what a tablist owes a keyboard user (APG). Only
  // the selected tab is in the tab order, so Tab moves past the control into the panel
  // rather than through every tab in it.
  const onKeyDown = function (ev) {
    const n = groups.length;
    let next = null;
    if (ev.key === 'ArrowRight') next = (active + 1) % n;
    else if (ev.key === 'ArrowLeft') next = (active - 1 + n) % n;
    else if (ev.key === 'Home') next = 0;
    else if (ev.key === 'End') next = n - 1;
    if (next === null) return;
    ev.preventDefault();
    setActive(next);
    if (tabRefs.current[next]) tabRefs.current[next].focus();
  };

  return (
    <section className="pg-section evp-section" id="upcoming">
      <div className="container">
        <div className="evp-tabs" role="tablist" aria-label="Upcoming sessions by type">
          {groups.map(function (g, i) {
            return (
              <button key={g.id} type="button" role="tab"
                      id={'evtab-' + g.id} aria-controls={'evpanel-' + g.id}
                      aria-selected={i === active} tabIndex={i === active ? 0 : -1}
                      ref={function (el) { tabRefs.current[i] = el; }}
                      className={'evp-tab' + (i === active ? ' is-active' : '')}
                      onClick={function () { setActive(i); }} onKeyDown={onKeyDown}>
                {g.tab}
                <span className="evp-tab-n">{g.events.length}</span>
              </button>
            );
          })}
        </div>
        {groups.map(function (g, i) {
          return (
            <div key={g.id} role="tabpanel" id={'evpanel-' + g.id} aria-labelledby={'evtab-' + g.id}
                 className="evp-panel" hidden={i !== active}>
              <h2 className="evp-panel-title">{g.title}</h2>
              <p className="evp-panel-sub">{g.sub}</p>
              {g.events.length > 0
                ? <div className="evp-grid">{g.events.map(function (e) { return <EventCard key={e.slug} e={e} />; })}</div>
                : <EventsEmpty />}
            </div>
          );
        })}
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
        {/* Stuti, 8 Dec 2026, verbatim. "Hear about the next one first" manufactured scarcity;
            this band now says what the updates are for. */}
        <h2 className="final-cta-h">Make time for <span className="hl-underline">learning</span></h2>
        <p className="final-cta-sub">Get updates on upcoming learning opportunities, expert conversations and practical workshops for nonprofit teams.</p>
        <div className="final-cta-actions">
          <a className="final-cta-btn" href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_footer')} target="_blank" rel="noopener" data-cta-location="events_footer">Subscribe to event updates</a>
          <a className="final-cta-btn-ghost" href="https://chat.whatsapp.com/GWXbfC0fXKf2RVfKiCaOEy?s=cl&p=i&ilr=4" target="_blank" rel="noopener" data-cta-location="events_footer_wa">Join the WhatsApp community</a>
        </div>
      </div>
    </div>
  </section>
);

window.EventsHero = EventsHero;
window.EventsUpcoming = EventsUpcoming;
window.EventsCTA = EventsCTA;
