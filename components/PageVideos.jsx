// ===== /videos — the recordings =====
//
// Session recordings get their own destination rather than a shelf inside the guide
// library. The comps split on what the video IS: Fivetran and Atlan do file videos in
// their resource libraries, and what they file there is two-to-twenty-minute product
// explainers with a running time on the card. Nobody puts a fifty-minute webinar in a
// document library — dbt Labs' library filters are eBook/Guide/Data Sheet with no video
// type at all, and its recordings sit at /resources/webinars instead.
//
// The local argument is stronger than the convention one: the channel holds 41 videos in
// five playlists and the site was showing three of them.
//
// ⚑ DRAFT COPY awaiting Stuti: the hero headline and body. The "Browse the latest in
// nonprofit data & AI" heading and its supporting line are hers, moved across from the
// community page unchanged.

// One card, used by the curated row. Reuses .res-card-video — the plate the community page
// used for exactly these three videos — so a recording looks the same wherever it appears.
const VideoCard = ({ v }) => (
  <a className="res-card res-card-video" href={window.videoHref(v)} target="_blank" rel="noopener"
     data-cta-location="video_card" data-cta-asset={v.id}>
    <span className="res-thumb">
      <img src={v.img} alt="" loading="lazy" decoding="async" width="1280" height="720" />
      <span className="res-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
    </span>
    <span className="res-kind">Webinar</span>
    <h3>{v.title}</h3>
    <span className="res-link">Watch on YouTube &rarr;</span>
  </a>
);

// A playlist card, built as YouTube builds one (Stuti, 7 Dec 2026). It was a plain video
// thumbnail with a small count badge in the corner, which is the chrome of a single video —
// nothing on it said "this is a stack". YouTube solves it with a panel down the right of the
// thumbnail carrying the count and a stack glyph, and that is what a visitor coming from the
// channel already recognises, so it is what we use. The play badge moves out: on YouTube's own
// tile the right panel IS the affordance, and two overlays on one 16:9 thumb was the clutter.
const PlaylistCard = ({ p }) => (
  <a className="si-card vid-pl" href={window.playlistHref(p)} target="_blank" rel="noopener"
     data-cta-location="video_playlist" data-cta-asset={p.id}>
    <span className="vid-pl-thumb">
      <img src={p.img} alt="" loading="lazy" decoding="async" width="1280" height="720" />
      {/* aria-hidden: the count is decorative chrome here because .vid-pl-title names the
          playlist and the link text below says what clicking does. Spoken, the card reads
          "Webinars, Open the playlist" rather than "26 videos Webinars Open the playlist". */}
      <span className="vid-pl-stack" aria-hidden="true">
        {/* TWO paths, not one: the three rules are stroked and the play triangle is filled,
            and a single `d` cannot be both. Written as one path it inherited the fill rule
            and the stroked lines vanished, leaving a 6px triangle nobody could see. */}
        <svg viewBox="0 0 24 24" className="vid-pl-stack-ic" aria-hidden="true">
          <path className="vid-pl-stack-ln" d="M3 6.5h12M3 12h12M3 17.5h8" />
          <path className="vid-pl-stack-tri" d="M21 8.5v7l-6-3.5z" />
        </svg>
        <span className="vid-pl-stack-n">{p.count}</span>
        <span className="vid-pl-stack-l">{p.count === 1 ? 'video' : 'videos'}</span>
      </span>
    </span>
    <span className="vid-pl-body">
      {/* A REAL HEADING, not a span. Two reasons, both of them concrete: the playlists are a
          list of named things and a screen reader's heading list should contain them, and
          site-config's ctaName() takes a card's h2/h3/h4 as its GA4 label — without one the
          event reported "26 videosWebinarsOpen the playlist", the whole card run together.
          The .vid-pl-title class carries the size, so nothing moves. */}
      <h3 className="vid-pl-title">{p.title}</h3>
      <span className="si-readmore">Open the playlist
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </span>
    </span>
  </a>
);

const VideosHero = () => (
  <SiteHero
    eyebrow="Videos"
    /* Stuti, 8 Dec 2026, verbatim. Replaces "Every session we have run, on the record" on two
       counts she named: the slogan register, and the absolute claim — the page shows a curated
       row and three playlists, so "every session" was not true of what is on it. */
    headline={<>Learn how nonprofits are <span className="cvh-hl">putting data to work</span></>}
    body="Explore conversations with nonprofit practitioners, expert led webinars and workshops on building better data systems, improving reporting and using data to inform decisions."
    /* The hero of a page about recordings is a recording. Click-to-play, so the page still
       sets no third-party cookie on load and the LCP element stays a local image — the same
       contract the product hero works under. */
    video={{ id: 'gY1Gif7Jh5w', poster: 'assets/videos/data-lifecycle.webp', w:1280, h:720, title: 'Understanding the data lifecycle — a practical guide for NGOs' }}
    ctas={<>
      <a className="cmh-btn cmh-btn-primary" href={window.YT_CHANNEL} target="_blank" rel="noopener" data-cta-location="videos_hero">
        Open the channel
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
      </a>
      <a className="cmh-btn cmh-btn-ghost" href="#playlists">Browse the playlists</a>
    </>}
  />
);
// The curated row — Stuti's heading and supporting line, moved from /community unchanged.
const VideosLatest = () => (
  <section className="pg-section vid-section" id="latest">
    <div className="container">
      <div className="cmh-head section-head-center">
        <div className="pg-eyebrow">Recordings</div>
        <h2 className="section-title">Browse the latest in <span className="hl-underline">nonprofit data &amp; AI</span></h2>
        <p className="section-sub">Explore practical sessions on nonprofit data, AI, real implementation stories from organizations, and conversations on building stronger data systems.</p>
      </div>
      <div className="res-grid">
        {(window.VIDEO_LATEST || []).map(function (v) { return <VideoCard key={v.id} v={v} />; })}
      </div>
    </div>
  </section>
);

const VideosPlaylists = () => (
  <section className="pg-section alt vid-section" id="playlists">
    <div className="container">
      <div className="pg-section-head left">
        <div className="pg-eyebrow">Playlists</div>
        {/* Stuti, 8 Dec 2026, verbatim. "All of it, sorted" was mine and read as a slogan;
            "Browse resources by playlist" was the interim and named the mechanism rather
            than what a visitor gets from it. */}
        <h2 className="section-title">Explore by <span className="hl-underline">topic</span></h2>
        <p className="pg-section-sub">Find insights, practical approaches and experiences from across the social sector.</p>
      </div>
      <div className="si-grid vid-pl-grid">
        {(window.VIDEO_PLAYLISTS || []).map(function (p) { return <PlaylistCard key={p.id} p={p} />; })}
      </div>
    </div>
  </section>
);

window.VideoCard = VideoCard;
window.PlaylistCard = PlaylistCard;
window.VideosHero = VideosHero;
window.VideosLatest = VideosLatest;
window.VideosPlaylists = VideosPlaylists;
