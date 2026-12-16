// The resource library at /resources — the Education Hub's front door.
//
// Structure is the brief's wireframe, in order: hero with a search field, filter chips, one
// featured resource, the card grid, newsletter band. Nothing here invents a layout: the hero
// is SiteHero, the cards are the system's .si-card plate, and the band reuses .final-cta's
// shape. Where a named component existed it is used.
//
// FILTERING IS CLIENT-SIDE and intentionally dumb: the whole library is a handful of entries,
// so it filters an array in memory rather than reaching for a route or a request. Search
// matches title, summary and format, because a visitor typing "template" or "quiz" means the
// format, and one typing "storing" means the stage.

// ---- Card -----------------------------------------------------------------------------
// The cover is shown AS IT IS, never cropped: the brochure covers already follow the Dalgo
// Lead Magnet Design System and the brief says not to restyle them. They are A4 portrait, so
// the thumb holds the portrait ratio and sits the cover on the tint rather than cover-cropping
// it to a landscape box, which would slice the stage pill off the top.
const ResourceCard = ({ r }) => (
  <a className="si-card rsl-card" href={'/resources/' + r.slug} data-cta-location="resource_card" data-cta-asset={r.slug}>
    <span className="rsl-thumb">
      <img src={r.cover} alt="" loading="lazy" decoding="async" />
    </span>
    <span className="rsl-body">
      <span className="rsl-tags">
        <span className="rsl-tag">{r.format}</span>
        {r.draft && <span className="rsl-tag rsl-tag-draft">Coming soon</span>}
      </span>
      {/* h2, NOT h3 (16 Dec 2026). The hub's only h1 is the hero, and the guide cards are
          the next level of content under it, so an h3 here left the outline going h1 -> h3
          with nothing in between — the one heading-order skip on the site. Styling is all
          class-based (.rsl-title / .rsl-feat-title in app.css), so nothing renders
          differently; only the outline a screen reader and a crawler walk changes. */}
      <h2 className="rsl-title">{r.title}</h2>
      <span className="rsl-sum">{r.summary}</span>
      <span className="rsl-meta">{window.resourceMetaLine(r)}</span>
    </span>
  </a>
);

// ---- Featured -------------------------------------------------------------------------
// One, set by marketing through `featured: true` in the data file. If more than one entry
// carries the flag the first wins, so the page can never grow a second featured slot.
const FeaturedResource = ({ r }) => (
  <a className="rsl-feat" href={'/resources/' + r.slug} data-cta-location="resource_featured" data-cta-asset={r.slug}>
    <span className="rsl-feat-thumb">
      <img src={r.cover} alt="" loading="eager" decoding="async" />
    </span>
    <span className="rsl-feat-body">
      <span className="rsl-feat-kicker">Featured</span>
      <h2 className="rsl-feat-title">{r.title}</h2>
      <span className="rsl-feat-sum">{r.summary}</span>
      <span className="rsl-feat-meta">{window.resourceMetaLine(r)}</span>
      <span className="si-readmore">Get the guide
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </span>
    </span>
  </a>
);

// ---- Library --------------------------------------------------------------------------
// NO FILTER ROW. It went from nine chips to three and now to none: with one shelf and four
// guides there is nothing to filter, and a control that only ever returns the same list is
// furniture. The data keeps its `shelf` vocabulary (RESOURCE_SHELVES, LIFECYCLE_STAGES,
// resourceStagesInUse) so a filter can come back when there is a second shelf to choose.
const ResourceLibrary = () => {
  const all = window.RESOURCES || [];
  const featured = all.find(function (r) { return r.featured; });

  // The featured entry is pulled out of the grid rather than printed twice.
  const grid = featured ? all.filter(function (r) { return r.slug !== featured.slug; }) : all;

  return (
    <React.Fragment>
      <SiteHero
        eyebrow="Resource library"
        headline={<>Practical data guides for <span className="cvh-hl">nonprofits</span></>}
        body="For M&E and programme teams with no data team behind them. Each guide is one short read on a decision worth getting right."
        /* Authored at 1440x960 with the mint ground baked in, which is what kind:'illustration'
           expects — the frame then adds no background of its own. The subject is the six
           lifecycle stages resolving into one guide, so the hero and the brochure covers in the
           grid below speak the same language. */
        image={{ src: 'assets/hero/resources.webp',
                 alt: 'The six stages of the data lifecycle leading to a downloadable Dalgo guide',
                 kind: 'illustration' }}
      />

      <section className="pg-section rsl-section">
        <div className="container">
          {featured && <FeaturedResource r={featured} />}

          {grid.length > 0 ? (
            <div className="si-grid rsl-grid">
              {grid.map(function (r) { return <ResourceCard key={r.slug} r={r} />; })}
            </div>
          ) : (
            <p className="rsl-empty">No guides to show yet.</p>
          )}

        </div>
      </section>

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
window.FeaturedResource = FeaturedResource;
window.ResourceLibrary = ResourceLibrary;
window.NewsletterBand = NewsletterBand;
