// The hub's front door at /resources — now "Guides & assessments".
//
// RESTRUCTURED Dec 2026 against the team's November decision. The page used to be ONE mixed
// grid behind a chip row that ran "All · Ebooks · Quizzes · Planning · Collecting · …" — nine
// controls, two of which (Ebooks, Quizzes) answered "what kind of thing is this?" while the
// other seven answered "what is it about?". Two different questions in one row of identical
// pills, which is why nothing on the page told a visitor where to start.
//
// Now the two questions are answered by two different parts of the page:
//   WHAT KIND  → sections. Guides on white, Assessments on the tint below them. A guide is
//                something you download and read; an assessment is something you answer and
//                get a result from. They are not the same object and no longer share a grid.
//   WHAT ABOUT → the chips, which now filter the guides ONLY and carry nothing but lifecycle
//                stages. One row, one question.
//
// Live sessions have left this page for /events, which is the other half of the same
// decision: Resources now means what you can take away, Events means what you can come to.
//
// FILTERING IS CLIENT-SIDE and intentionally dumb: the whole shelf is a handful of entries,
// so it filters an array in memory rather than reaching for a route or a request.

// ---- Guide card -----------------------------------------------------------------------
// The cover is shown AS IT IS, never cropped: the brochure covers already follow the Dalgo
// Lead Magnet Design System and the brief says not to restyle them. They are A4 portrait, so
// the thumb holds the portrait ratio and sits the cover on the tint rather than cover-cropping
// it to a landscape box, which would slice the stage pill off the top.
const ResourceCard = ({ r }) => (
  <a className="si-card rsl-card" href={'/resources/' + r.slug} data-cta-location="resource_card">
    <span className="rsl-thumb">
      <img src={r.cover} alt="" loading="lazy" decoding="async" />
    </span>
    <span className="rsl-body">
      <span className="rsl-tags">
        <span className="rsl-tag">{r.format}</span>
        {r.draft && <span className="rsl-tag rsl-tag-draft">Draft</span>}
      </span>
      <span className="rsl-title">{r.title}</span>
      <span className="rsl-sum">{r.summary}</span>
      <span className="rsl-meta">{window.resourceMetaLine(r)}</span>
    </span>
  </a>
);

// ---- Assessment card --------------------------------------------------------------------
// Deliberately NOT the guide plate. An assessment has no cover to show and nothing to
// download; what a visitor needs to know is how long it takes and what comes back. So the
// card leads with the title, carries the two facts, and ends in a verb.
const AssessmentCard = ({ r }) => (
  <a className="si-card rsa-card" href={'/resources/' + r.slug} data-cta-location="assessment_card">
    <span className="rsa-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M9 11l2 2 4-4" /><rect x="3" y="4" width="18" height="17" rx="2.5" /><path d="M8 2v4M16 2v4" /></svg>
    </span>
    <span className="rsa-body">
      <span className="rsl-tags">
        <span className="rsl-tag">{r.format}</span>
        {r.draft && <span className="rsl-tag rsl-tag-draft">Draft</span>}
      </span>
      <span className="rsa-title">{r.title}</span>
      <span className="rsa-sum">{r.summary}</span>
      <span className="rsa-meta">{window.resourceMetaLine(r)}</span>
      <span className="si-readmore">Start the assessment
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </span>
    </span>
  </a>
);

// ---- Featured -------------------------------------------------------------------------
// One, set by marketing through `featured: true` in the data file. If more than one entry
// carries the flag the first wins, so the page can never grow a second featured slot.
const FeaturedResource = ({ r }) => (
  <a className="rsl-feat" href={'/resources/' + r.slug} data-cta-location="resource_featured">
    <span className="rsl-feat-thumb">
      <img src={r.cover} alt="" loading="eager" decoding="async" />
    </span>
    <span className="rsl-feat-body">
      <span className="rsl-feat-kicker">Featured</span>
      <span className="rsl-feat-title">{r.title}</span>
      <span className="rsl-feat-sum">{r.summary}</span>
      <span className="rsl-feat-meta">{window.resourceMetaLine(r)}</span>
      <span className="si-readmore">Get the guide
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </span>
    </span>
  </a>
);

// ---- Library --------------------------------------------------------------------------
const ResourceLibrary = () => {
  const all = window.RESOURCES || [];
  const [chip, setChip] = React.useState('all');

  const guides = all.filter(function (r) { return r.shelf !== 'quiz'; });
  const quizzes = all.filter(function (r) { return r.shelf === 'quiz'; });
  const featured = guides.find(function (r) { return r.featured; });

  // Chips carry lifecycle stages only now — the shelf chips were doing the job the two
  // sections do. 'All' plus the stages actually present in the guides.
  const stages = window.LIFECYCLE_STAGES.filter(function (s) {
    return guides.some(function (r) { return (r.stage || []).indexOf(s) > -1; });
  });
  const chips = [{ id: 'all', label: 'All guides' }].concat(stages.map(function (s) { return { id: s, label: s }; }));

  const matches = guides.filter(function (r) {
    return chip === 'all' || (r.stage || []).indexOf(chip) > -1;
  });

  // The featured card repeats the first grid card when no filter is on, so it is pulled out
  // of the grid in that one case rather than printed twice.
  const unfiltered = chip === 'all';
  const grid = unfiltered && featured ? matches.filter(function (r) { return r.slug !== featured.slug; }) : matches;

  return (
    <React.Fragment>
      <SiteHero
        eyebrow="Guides & assessments"
        headline={<>Practical data guides for <span className="cvh-hl">nonprofits</span></>}
        body="Short, plain guides and self assessments on planning, collecting and using programme data. Free to download."
        /* Authored at 1440x960 with the mint ground baked in, which is what kind:'illustration'
           expects — the frame then adds no background of its own. The subject is the six
           lifecycle stages resolving into one guide, so the hero and the brochure covers in the
           grid below speak the same language. */
        image={{ src: 'assets/hero/resources.webp',
                 alt: 'The six stages of the data lifecycle leading to a downloadable Dalgo guide',
                 kind: 'illustration' }}
      />

      {/* ---- Guides ---- */}
      <section className="pg-section rsl-section" id="guides">
        <div className="container">
          <div className="pg-section-head left">
            <div className="pg-eyebrow">Guides</div>
            <h2 className="section-title">Read one, <span className="hl-underline">fix one thing</span></h2>
          </div>

          {unfiltered && featured && <FeaturedResource r={featured} />}

          <div className="rsl-chips" role="group" aria-label="Filter guides by lifecycle stage">
            {chips.map(function (c) {
              const on = chip === c.id;
              return (
                <button key={c.id} type="button"
                        className={'rsl-chip' + (on ? ' is-on' : '')}
                        aria-pressed={on}
                        onClick={function () { setChip(c.id); }}>{c.label}</button>
              );
            })}
          </div>

          {grid.length > 0 ? (
            <div className="si-grid rsl-grid">
              {grid.map(function (r) { return <ResourceCard key={r.slug} r={r} />; })}
            </div>
          ) : (
            <p className="rsl-empty">Nothing matches that stage yet. Try another, or clear the filter.</p>
          )}
        </div>
      </section>

      {/* ---- Assessments ---- */}
      {quizzes.length > 0 && (
        <section className="pg-section alt rsa-section" id="assessments">
          <div className="container">
            <div className="pg-section-head left">
              <div className="pg-eyebrow">Assessments</div>
              <h2 className="section-title">Find out where <span className="hl-underline">you stand</span></h2>
            </div>
            <div className="si-grid rsa-grid">
              {quizzes.map(function (r) { return <AssessmentCard key={r.slug} r={r} />; })}
            </div>

            {/* Back to the live side of the hub, which now has its own page. One line rather
                than a second band: the newsletter band below is the hub's primary call to
                action and two bands competing at the foot of the page would blunt it. */}
            <p className="rsl-live">
              Prefer a live session? <a href="/events">Browse upcoming masterclasses and meetups</a>.
            </p>
          </div>
        </section>
      )}

      <NewsletterBand />
    </React.Fragment>
  );
};

// ---- Newsletter band -------------------------------------------------------------------
// The hub's primary call to action, so it closes the library. Same submit path as the pop-up;
// both go through subscribeNewsletter() so there is one place that knows where an address goes.
const NewsletterBand = () => {
  const [done, setDone] = React.useState(false);
  const submit = function (e) {
    e.preventDefault();
    const email = e.target.email.value.trim();
    if (!email) return;
    window.subscribeNewsletter(email, 'library_band');
    setDone(true);
  };
  return (
    <section className="final-cta rsl-news">
      <div className="container">
        <div className="final-cta-inner">
          <h2 className="final-cta-h">One practical data read a month</h2>
          <p className="final-cta-sub">What we are learning with nonprofit teams, and the guides we publish next. No more than one email a month.</p>
          {done ? (
            <p className="rsl-news-done" role="status">Thanks — you&rsquo;re on the list.</p>
          ) : (
            <form className="rsl-news-form" onSubmit={submit}>
              <label className="x-sr-only" htmlFor="rsl-news-email">Work email</label>
              <input id="rsl-news-email" name="email" type="email" required placeholder="Work email" />
              <button className="btn btn-primary" type="submit">Subscribe</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

window.ResourceCard = ResourceCard;
window.AssessmentCard = AssessmentCard;
window.FeaturedResource = FeaturedResource;
window.ResourceLibrary = ResourceLibrary;
window.NewsletterBand = NewsletterBand;
