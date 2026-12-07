// ===== /events — Upcoming Events =====
//
// The permanent home for sessions, replacing the promoted-slot pattern (EVENT_BANNER +
// FEATURED_RESOURCE) that the team agreed to retire. An event appears here because it is
// in EventsData.jsx and has not finished yet; nothing is hand-promoted and nothing has to
// be hand-retired, which is what left the old bar advertising dates that had passed.
//
// ⚑ DRAFT COPY. The hero headline and body, the section heads and the closing band are my
// drafting and need Stuti's sign-off before this ships. Every event's own title, date,
// place, blurb and limits are the event's own words from Luma, not written copy.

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
const EventCta = ({ e, big }) => {
  const cta = window.eventCta(e);
  if (cta.disabled) return <span className="evp-closed">{cta.label}</span>;
  return (
    <a className={'cmh-btn ' + (big ? 'cmh-btn-primary' : 'cmh-btn-ghost')}
       href={window.withUtm(e.href, big ? 'events_lead' : 'events_card')}
       target="_blank" rel="noopener" data-cta-location={big ? 'events_lead' : 'events_card'}>
      {cta.label}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
    </a>
  );
};

// ---- the lead event ------------------------------------------------------------------------
// One event gets the large slot. The eye should land on its TITLE first, so the title is the
// only thing at the card tier — the kind, the date and the place are all a step below it.
const LeadEvent = ({ e }) => {
  return (
    <div className="evp-lead">
      {/* NO date badge over the artwork. Dalgo's event artwork prints the date itself —
          both current covers do — and the facts row below carries it a third time. A
          calendar leaf here put the same date on screen three times in one card, which is
          the furniture problem the resource cards were pulled up on. */}
      <div className="evp-lead-art">
        <img src={e.img} alt={e.alt} width="900" height="900" loading="eager" decoding="async" />
      </div>
      <div className="evp-lead-body">
        <div className="evp-tags">
          <span className="evp-tag">{e.kind}</span>
          <span className="evp-tag evp-tag-mode">{e.online ? 'Online' : 'In person'}</span>
        </div>
        <h3 className="evp-lead-title">{e.title}</h3>
        <p className="evp-lead-blurb">{e.blurb}</p>
        <dl className="evp-facts">
          <div><dt><EvIcon name="cal" /><span className="x-sr-only">Date</span></dt><dd>{window.eventDateLine(e)}</dd></div>
          <div><dt><EvIcon name="time" /><span className="x-sr-only">Time</span></dt><dd>{window.eventTimeLine(e)}</dd></div>
          <div><dt><EvIcon name="pin" /><span className="x-sr-only">Place</span></dt><dd>{e.where}</dd></div>
        </dl>
        <div className="evp-lead-act">
          <EventCta e={e} big />
          {e.applyBy && <p className="evp-note">Applications close {e.applyBy}. Ten organisations only.</p>}
        </div>
      </div>
    </div>
  );
};

// ---- one of the rest -----------------------------------------------------------------------
// A row, not a tall card: the artwork is square, and three square covers in a row would put
// 370px of picture above every title.
const EventCard = ({ e }) => {
  return (
    <div className="si-card evp-card">
      <div className="evp-card-art">
        <img src={e.img} alt={e.alt} width="900" height="900" loading="lazy" decoding="async" />
      </div>
      <div className="evp-card-body">
        <div className="evp-tags">
          <span className="evp-tag">{e.kind}</span>
          <span className="evp-tag evp-tag-mode">{e.online ? 'Online' : 'In person'}</span>
        </div>
        <h3 className="evp-card-title">{e.title}</h3>
        <p className="evp-card-meta">{window.eventDateLine(e)} &middot; {e.where}</p>
        <div className="evp-card-act"><EventCta e={e} /></div>
      </div>
    </div>
  );
};

// ---- the page ------------------------------------------------------------------------------
const EventsHero = () => (
  <SiteHero
    eyebrow="Events"
    headline={<>Bring a real data problem to a <span className="cvh-hl">room of peers</span></>}
    body="Free online masterclasses and in-person strategy days for nonprofit teams. You leave with one thing to do next."
    ctas={<>
      <a className="cmh-btn cmh-btn-primary" href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_hero')} target="_blank" rel="noopener" data-cta-location="events_hero">
        Follow the events calendar
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </a>
      <a className="cmh-btn cmh-btn-ghost" href="#past-sessions">Watch past sessions</a>
    </>}
  />
);

const UpcomingEvents = () => {
  const up = window.upcomingEvents();
  const lead = window.leadEvent();
  const rest = up.filter(function (e) { return !lead || e.slug !== lead.slug; });
  return (
    <section className="pg-section evp-section" id="upcoming">
      <div className="container">
        <div className="pg-section-head left">
          <div className="pg-eyebrow">Upcoming</div>
          <h2 className="section-title">What&rsquo;s <span className="hl-underline">coming up</span></h2>
        </div>
        {lead ? <LeadEvent e={lead} /> : (
          <p className="evp-empty">
            Nothing on the calendar this minute. <a href={window.withUtm(window.SITE_CONFIG.EVENTS_CALENDAR, 'events_empty')} target="_blank" rel="noopener">Follow the calendar</a> and the next one finds you.
          </p>
        )}
        {rest.length > 0 && (
          <div className="si-grid evp-grid">
            {rest.map(function (e) { return <EventCard key={e.slug} e={e} />; })}
          </div>
        )}
      </div>
    </section>
  );
};

// Past sessions. Reuses the .res-card-video plate the community page already uses, so a
// recording looks the same wherever it appears.
const PastSessions = () => {
  const videos = window.EVENT_RECORDINGS || [];
  return (
    <section className="pg-section alt evp-section" id="past-sessions">
      <div className="container">
        <div className="pg-section-head left">
          <div className="pg-eyebrow">Recordings</div>
          <h2 className="section-title">Missed one? <span className="hl-underline">Watch it back</span></h2>
        </div>
        <div className="res-grid">
          {videos.map((v) => (
            <a key={v.id} className="res-card res-card-video" href={`https://www.youtube.com/watch?v=${v.id}&list=PLiBzunQ0ociM0qDfAYJ4Slx1boV03fovU`} target="_blank" rel="noopener">
              <span className="res-thumb">
                <img src={v.img} alt="" loading="lazy" decoding="async" width="1280" height="720" />
                <span className="res-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
              </span>
              <span className="res-kind">Webinar</span>
              <h3>{v.title}</h3>
              <span className="res-link">Watch on YouTube &rarr;</span>
            </a>
          ))}
        </div>
        <p className="cmh-more">
          <a className="cmh-btn cmh-btn-ghost" href={window.EVENT_PLAYLIST} target="_blank" rel="noopener">
            Browse all recordings
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
          </a>
        </p>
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
window.UpcomingEvents = UpcomingEvents;
window.PastSessions = PastSessions;
window.EventsCTA = EventsCTA;
