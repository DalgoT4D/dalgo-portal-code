// ============================================================
// SiteHero — the one hero template used across every page.
//
// The FIGURE IS OWNED BY THE SYSTEM, not by the page. Pass `image={{src, alt, kind}}`
// and this component emits the frame; no page writes its own <figure>. That is the whole
// point: four different hero treatments grew up on this site precisely because each page
// hand-rolled its own visual markup and CSS could not hold them together.
//
//   kind: 'photo'        — object-fit cover, deeper elevation (default)
//         'illustration' — softer elevation; the mint gradient is baked into the asset,
//                          so the frame adds no background and no padding
//
// Assets are authored at 1440x960 (3:2) to match the frame exactly — see BM-395.
// `children` is still accepted for anything that is genuinely not a single image, but
// nothing uses it today and a new page should not reach for it.
// ============================================================
const HeroFigure = ({ src, alt, kind }) => (
  <div className="cvh-visual">
    <figure className={'cvh-figure' + (kind === 'illustration' ? ' cvh-figure-illus' : '')}>
      {/* eager + intrinsic size: this is the LCP element on most pages, and the
          width/height pair reserves the box so the hero never shifts while it loads */}
      <img src={src} alt={alt} width="1440" height="960" loading="eager" decoding="async" />
    </figure>
  </div>
);

// Hero VIDEO — the same .cvh-figure frame, not a media block bolted on.
//
// Click-to-play, deliberately, for three reasons that all point the same way:
//   1. the hero figure is the LCP element on this page; a YouTube iframe on load would wreck it
//   2. youtube-nocookie is only fetched once the visitor opts in by clicking, so page load sets
//      no third-party cookie — which is the behaviour the privacy policy now describes (DPDP)
//   3. an autoplaying video longer than 5s with no pause control fails WCAG 2.2.2, and play/pause
//      chrome is banned in this UI — click-to-play sidesteps both
//
// The frame takes the POSTER's shape rather than a fixed 3/2 — see .cvh-figure-video in app.css
// for why. Nothing is cropped and nothing is letterboxed, on either page, whatever ratio a future
// poster arrives at. Pass w/h with the video so the reserved box matches the real image.
// `ground` names what the poster is DRAWN ON, which is what decides whether the frame can be
// extended past the artwork without a seam. 'mint' means the poster is one of the mint-ground
// illustrations (/product's data-pipeline.webp): its top and bottom edge rows are a single
// uniform colour each, measured 8 Dec 2026, so the frame can carry those two colours and fill
// the hero container with no visible join. A YouTube still (/videos) has a mixed edge and gets
// no such treatment — it keeps its own height on navy.
const HeroVideo = ({ id, poster, title, w, h, ground }) => {
  const [playing, setPlaying] = React.useState(false);
  return (
    <div className="cvh-visual">
      <figure className={'cvh-figure cvh-figure-video' + (ground === 'mint' ? ' cvh-figure-mint' : '')}>
        {playing ? (
          <div className="cvh-video-inner">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
              title={title}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : (
          <button type="button" className="cvh-video-play" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`}>
              {/* Poster is localised into assets/video/, so the hero makes no third-party image
                  request — the same rule already applied to blog and community thumbnails. */}
            {/* REAL intrinsic dimensions, passed per page. They were hardcoded 1440x960, which
                is right for /product's poster and a lie for /videos' 1280x720 one — and since
                the frame now takes its height from the image, a wrong ratio here is a layout
                shift on load rather than a cosmetic detail. */}
            <img src={poster} alt="" width={w || 1440} height={h || 960} loading="eager" decoding="async" />
            <span className="res-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          </button>
        )}
      </figure>
    </div>
  );
};

const SiteHero = ({ eyebrow, headline, body, ctas, help, image, video, children, id }) => (
  <section className="cvh" id={id || undefined}>
    <div className={'cvh-grid' + (image || video || children ? '' : ' cvh-grid-solo')}>
      <div className="cvh-copy">
        {eyebrow && <div className="cvh-eyebrow">{eyebrow}</div>}
        <h1 className="cvh-h1">{headline}</h1>
        {body && <p className="cvh-sub">{body}</p>}
        {/* The CTA row is reserved even when a page has none, so the copy stack keeps the
            same internal rhythm everywhere instead of ending early on some pages. */}
        {ctas
          ? <div className="cvh-ctas">{ctas}</div>
          : <div className="cvh-ctas cvh-ctas-reserved" aria-hidden="true"></div>}
        {help && <p className="cvh-help">{help}</p>}
      </div>
      {video ? <HeroVideo id={video.id} poster={video.poster} title={video.title} w={video.w} h={video.h} ground={video.ground} />
        : image ? <HeroFigure src={image.src} alt={image.alt} kind={image.kind} /> : children}
    </div>
  </section>
);

// Standard pill CTA pair. The consultation CTA is the green primary and leads; the
// platform/contact CTA is the white ghost beside it (Stuti, 7 Aug).
const HeroCTAs = ({
  primaryLabel = 'Try the Platform',
  primaryHref = '/contact',   // overridden by trialCta(); never point a default at the trial URL
  secondaryLabel = 'Book Free Consultation',
  secondaryHref = window.SITE_CONFIG.CONSULT_FORM,   // pro-bono consulting form (site-config)
}) => {
  const ext = (h) => /^https?:/.test(h);
  // TRIAL_READY=false ⇒ primary renders Contact Us → /contact (BM-307); duplicate secondary collapses
  // These strings are SENTINELS meaning "this is the trial slot", not the rendered label — the
  // rendered label always comes from trialCta(). The CURRENT label is in the list so that
  // passing it explicitly still resolves the href; without it the label would render but
  // primaryHref would silently stay /contact. "Try Dalgo for Free" stays as a retired label
  // (renamed to "Try Platform for Free", 15 Sep) so any page still passing it keeps working.
  if (['Try the Platform', 'Start Free Trial', 'Try Platform for Free', 'Try Dalgo for Free'].indexOf(primaryLabel) > -1 && window.trialCta) { const t = window.trialCta(); primaryLabel = t.label; primaryHref = t.href; }
  if (secondaryLabel === primaryLabel) secondaryLabel = null;
  // Which button is green is decided by ROLE, not by prop order: the consultation CTA always
  // leads. Deciding it positionally put "Explore Our Work" in green on Consulting, because
  // that page passes the consultation CTA as the primary and the other as the secondary.
  const items = [{ label: primaryLabel, href: primaryHref }];
  if (secondaryLabel) items.push({ label: secondaryLabel, href: secondaryHref });
  const CF = window.SITE_CONFIG && window.SITE_CONFIG.CONSULT_FORM;
  let leadIdx = items.findIndex((i) => i.href === CF);
  if (leadIdx < 0) leadIdx = 0;
  const lead = items[leadIdx];
  const rest = items.filter((_, i) => i !== leadIdx);
  return (
    <React.Fragment>
      <a
        className="cmh-btn cmh-btn-primary"
        href={lead.href}
        target={ext(lead.href) ? '_blank' : undefined}
        rel={window.relForHref(lead.href)}
      >
        {lead.label}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </a>
      {rest.map((b) => (
        <a
          key={b.label}
          className="cmh-btn cmh-btn-ghost"
          href={b.href}
          target={ext(b.href) ? '_blank' : undefined}
          rel={window.relForHref(b.href)}
        >
          {b.label}
        </a>
      ))}
    </React.Fragment>
  );
};

window.SiteHero = SiteHero;
window.HeroVideo = HeroVideo;
window.HeroCTAs = HeroCTAs;
