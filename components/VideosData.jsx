// Video content model — the single source of truth for /videos.
//
// WHY PLAYLISTS RATHER THAN A LIST OF 41. The channel is already organised into five
// playlists and keeps being added to; a hand-kept copy of every video here would be stale
// the week after it ships, and the counts below would start lying. So the page carries a
// short curated row plus one card per playlist, and the playlist itself stays on YouTube.
// That is the pattern Databricks uses (curated highlights, then out to the channel) and
// what dbt Labs does with its on-demand rows.
//
// COUNTS ARE A SNAPSHOT, verified 7 Dec 2026. They are shown because "26 videos" is the
// reason to click; they will drift as the channel grows. Re-check them when you touch this
// file. A count that is a little low is honest; one that is high is not.
//
// IN components/ AND .jsx for the same reason as ResourcesData.jsx: scripts/hash-assets.mjs
// only rewrites 'assets/…' URLs inside app.bundle.js, so artwork in a standalone .js data
// file would ship uncacheable.

// The channel itself. NOT @ProjectTech4Dev — that is the parent organisation's channel and
// carries none of this. Every playlist below, and all 41 videos, live on @DalgoDataPlatform,
// which is also the channel the Luma events calendar links.
const YT_CHANNEL = 'https://www.youtube.com/@DalgoDataPlatform';

// THREE, not five (Stuti, 7 Dec 2026). Dalgo Tutorials and Bootcamp are off the page: the
// tutorials duplicate what the product documentation already covers better, and Bootcamp is a
// single video, which is a thin thing to call a playlist on a card the same size as a 26-video
// one. Both playlists still exist on the channel and are one click away from "Open the channel".
//
// The TITLE on the card is the site's label, not the YouTube playlist's name — "NGO Testimonials"
// is how the channel files it and "Hear from other nonprofits" is what it is for a visitor. The
// id still points at the same playlist, so nothing has to change on YouTube.
//
// Order is by weight: Webinars is the body of work, the rest support it.
const VIDEO_PLAYLISTS = [
  { id: 'PLiBzunQ0ociM0qDfAYJ4Slx1boV03fovU', title: 'Webinars',                    count: 26,
    img: 'assets/videos/pl-webinars.webp' },
  { id: 'PLiBzunQ0ociPmCdhSGq2B4dtqp8z5GhBb', title: 'Hear from other nonprofits',  count: 4,
    img: 'assets/videos/pl-testimonials.webp' },
  { id: 'PLiBzunQ0ociM3q7_7eYl4GNPgQivQQ9Rp', title: 'Workshops',                   count: 4,
    img: 'assets/videos/pl-workshops.webp' }
];

// The curated row. These three were the community page's recordings strip and move here
// whole — same videos, same thumbnails, same order, with Data Lifecycle leading because it
// is the strongest educational asset.
const VIDEO_LATEST = [
  { id: 'gY1Gif7Jh5w', title: 'Understanding the data lifecycle — a practical guide for NGOs', img: 'assets/videos/data-lifecycle.webp' },
  { id: 'I04SqPYQHIs', title: 'Making decisions, driving impact: building effective data systems with Dalgo', img: 'assets/videos/making-decisions.webp' },
  { id: 'xc1WwUU94wg', title: 'Enabling data ownership: SHOFCO’s journey with Dalgo', img: 'assets/videos/shofco-ownership.webp' }
];

// The webinars playlist is the default "see everything" destination, because it is the one a
// visitor arriving from a session recording wants.
const VIDEO_MAIN_PLAYLIST = 'https://www.youtube.com/playlist?list=' + VIDEO_PLAYLISTS[0].id;

function playlistHref(p) { return 'https://www.youtube.com/playlist?list=' + p.id; }
function videoHref(v)    { return 'https://www.youtube.com/watch?v=' + v.id + '&list=' + VIDEO_PLAYLISTS[0].id; }
// "26 videos" / "1 video" — the count is the reason to click, so it is never left bare.
function playlistCount(p) { return p.count + (p.count === 1 ? ' video' : ' videos'); }

window.YT_CHANNEL = YT_CHANNEL;
window.VIDEO_PLAYLISTS = VIDEO_PLAYLISTS;
window.VIDEO_LATEST = VIDEO_LATEST;
window.VIDEO_MAIN_PLAYLIST = VIDEO_MAIN_PLAYLIST;
window.playlistHref = playlistHref;
window.videoHref = videoHref;
window.playlistCount = playlistCount;
