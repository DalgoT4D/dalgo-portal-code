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
     data-cta-location="video_card">
    <span className="res-thumb">
      <img src={v.img} alt="" loading="lazy" decoding="async" width="1280" height="720" />
      <span className="res-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
    </span>
    <span className="res-kind">Webinar</span>
    <h3>{v.title}</h3>
    <span className="res-link">Watch on YouTube &rarr;</span>
  </a>
);

// A playlist card. The COUNT is the whole argument for clicking, so it is the one piece of
// metadata on the card and it sits where a read-time would sit on a guide.
const PlaylistCard = ({ p }) => (
  <a className="si-card vid-pl" href={window.playlistHref(p)} target="_blank" rel="noopener"
     data-cta-location="video_playlist">
    <span className="vid-pl-thumb">
      <img src={p.img} alt="" loading="lazy" decoding="async" width="1280" height="720" />
      <span className="res-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
      <span className="vid-pl-count">{window.playlistCount(p)}</span>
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
    headline={<>Every session we have run, <span className="cvh-hl">on the record</span></>}
    body="Webinars with partner organisations, platform tutorials, and nonprofit teams describing their own work."
    /* The hero of a page about recordings is a recording. Click-to-play, so the page still
       sets no third-party cookie on load and the LCP element stays a local image — the same
       contract the product hero works under. */
    video={{ id: 'gY1Gif7Jh5w', poster: 'assets/videos/data-lifecycle.webp', title: 'Understanding the data lifecycle — a practical guide for NGOs' }}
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
        <h2 className="section-title">All of it, <span className="hl-underline">sorted</span></h2>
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
