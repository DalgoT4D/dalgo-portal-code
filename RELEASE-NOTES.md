# Resource Hub release

What ships in this version of dalgo.org, measured against the live build.

Five areas changed: the Resource Library, the site structure around it, a Careers link in the
footer, the analytics wiring, and — for case studies — nothing at all, which took a check to
establish.

| Area | Shape of the change |
|---|---|
| Resource Library | `/resources` rebuilt as one shelf of five guides, each with its own page and capture form |
| Second round | Nav reads "Guides", the `/events` hero drops its second button, and the illustration hero frames fill the same container as the photo ones |
| Site restructure | Two new pages (`/events`, `/videos`), the Resources menu rewritten, `/community` narrowed |
| Careers | One link in the footer to the Tech4Dev job board |
| Analytics | `case_study_view` added, `asset_slug` on every card click, 5 GA4 dimensions registered |
| Case studies | Content byte-identical to live. Only the shared nav and footer move |

---

## 1. The Resource Library

`/resources` is one shelf of five guides. No filter chips, no tabs, no assessments.

| Guide | Pages | Slug |
|---|---|---|
| The nonprofit data lifecycle *(featured)* | 5 | `data-lifecycle` |
| Planning: decide what to measure | 4 | `planning` |
| Collecting: set the control at the point of entry | 4 | `collecting` |
| Storing: one place, one current version | 4 | `storing` |
| Choosing the right data tool | 6 | `choosing-tools` |

Each guide has a page at `/resources/<slug>` carrying, in order: breadcrumb, cover, format tag,
H1, meta line, summary, an explainer block, "What you'll learn", "Who it's for", the capture form
in a side panel, and three related reads.

**The form posts straight to Zoho Campaigns.** It submits a real form POST into a hidden iframe,
which is the shape Zoho's own embed uses. The guide itself arrives by email from a Campaigns
workflow, so the download does not depend on the site staying open. UTM parameters and referrer
are captured on landing rather than at submit, so a visitor who arrives on a campaign link and
then browses to a second guide still carries the campaign that brought them.

Five PDFs ship under `files/resources/`, 396KB–511KB each.

**Removed:** `resources/data-maturity.html`, the self-assessment page. It was draft content with
placeholder questions.

**The nav item reads "Guides"** — and the description under it, "Free resources around data
and AI." It said "Guides & assessments" with "Free downloads and self assessments" under it,
which named a thing the hub does not have. Changed in the nav, the mobile drawer and the footer,
so the word "assessments" no longer appears anywhere in the site chrome.

---

## 2. Site restructure

### Two new pages

**`/events`** — upcoming sessions behind a tab bar, cover-led cards, Online and In-Person
Meetups in one grid. Event data lives in `components/EventsData.jsx`. The hero carries one
button, "Follow the events calendar"; the "Watch past sessions" ghost button beside it was
removed, because recordings have their own page and their own nav item and the second button
sent people away from the thing the page exists to do.

**`/videos`** — curated recordings plus five YouTube playlists, built the way YouTube builds a
playlist tile: a panel down the right of the thumbnail carrying the count and a stack glyph.

### The Resources menu

| Before (live) | After (this build) |
|---|---|
| Resource Library | **Upcoming Events** |
| Community | Guides |
| FAQs | **Videos** |
| Documentation → docs.dalgo.org | Community |
| | FAQs |

**Documentation has been dropped from this menu and from the footer.** It is still reachable from
`/product`, which carries two links to `docs.dalgo.org` — the hero's secondary button and the
workflow card's second CTA. Worth a decision before merge: if the docs link is meant to stay
in the global nav, it needs putting back explicitly.

### `/community` narrowed

The page lost its video band and its `#events` anchor, both of which now have their own pages.
"Browse Recordings" points at `/videos` instead of an in-page anchor. The recordings list was a
second hardcoded copy of the same three videos; it now reads `window.EVENT_RECORDINGS` from
`EventsData.jsx`, so the two pages cannot drift apart again.

### Routing

The `/events → /community` 301 was removed from `vercel.json`, because `/events` is a real page
now. `sitemap.xml` carries 26 URLs. `llms.txt` covers 11 pages, 8 case studies and 5 resources.

### Event pop-up

A one-time pop-up on `/`, `/community` and `/videos`, reading live events from `EventsData.jsx`.
It fires `event_popup_view` when it actually opens — a pop-up suppressed by its seen-flag is not
an impression, and counting it as one would make the click-through rate look worse every time
someone came back.

### Hero

The hero band keeps the 456px floor from 7 Dec, so the seam under it lands in the same place on
every page. The copy stack inside it now top-aligns. Before this change the floor's leftover air
was split above and below the copy, which pushed the eyebrow and headline down by 3px on
`/consulting` and 72px on `/contact` — a 69px spread in where the headline starts, depending on
which tab you were on. Measured after: 0px on all 13 pages, band uniform at 585px.

**The hero frames are now one size.** Photo heroes rendered 472×456 and filled the column;
`/product`, `/pricing` and `/resources` rendered 472×314 and floated centred, 142px short and
starting 71px below the eyebrow. That gap was the 7 Dec `align-self: center`, which avoided a
worse problem — filling the frame meant `object-fit: cover` scaling the artwork up until 31% of
its width was cropped, and on `/pricing` that cut the left-hand chart card in half.

There was a third option, and these assets allow it. Sampling the full top and bottom edge rows
of all three illustrations returns exactly one colour per edge: `#B7EAE0` at the top, `#E7FBEF`
at the bottom, held as `--illus-ground-top` and `--illus-ground-bottom`. So the frame fills the
container, the artwork sits inside it uncropped, and the frame paints the two colours the artwork
itself ends on. Verified by comparing the frame's painted band against the artwork's own edge
pixel: exact match on both edges, so the join does not read.

`/product`'s hero is a video poster, but the poster is one of those mint-ground illustrations, so
it gets the same treatment through a `ground: 'mint'` flag. `/videos` does not: its poster is a
real YouTube still whose edge row carries white, navy and grey at once, so there is no colour the
frame could carry on in. It keeps its own height, centred on navy.

The frames match. The artwork inside them is still 472×314, because a 3:2 asset cannot fill a
472×456 box without being cropped or stretched. Making the pictures themselves bigger needs the
illustrations re-authored nearer the container's ratio, which is an asset job.

---

## 3. Careers

**There is no careers page.** What ships is one link, labelled "Careers", in the footer's Explore
column, pointing at the Tech4Dev job board:

```
https://erp.projecttech4dev.org/jobs?department=Dalgo-T4D&query=
```

It opens in a new tab and carries `data-cta-location="footer_careers"`. The rest of the footer is
deliberately untracked; this one is a recruiting funnel with an owner who will ask how many
people clicked it.

---

## 4. Analytics

Two gaps made the Guide Hub and case study funnels unreportable, even though events were firing.

**Card clicks carried no identifier except the card's heading.** That string changes on any
retitle and GA4 truncates it at 100 characters, so a `/resources` card click and the
`resource_view`, `resource_form_start` and `resource_download` it leads to shared no common
field. The `cta_click` listener now reads `data-cta-asset` into `asset_slug`, and that attribute
is on the resource cards, the featured card, the case study cards, the case study consult CTA,
and the video and playlist cards. A slug is a URL, so it survives a copy edit.

**A case study page fired `page_view` and nothing else.** Eight partner pages were eight paths
with nothing joining a page to the card click that arrived or the consult click that left. Adds
`case_study_view`, carrying the same three parameters the Guide Hub already sends, so one report
can rank assets across guides and case studies together.

### The event model

| Event | Parameters |
|---|---|
| `cta_click` | `cta_name`, `cta_destination`, `cta_location`, `asset_slug` |
| `case_study_view` | `asset_slug`, `asset_title`, `shelf: case_study`, `sector` |
| `resource_view` | `asset_slug`, `asset_title`, `shelf` |
| `resource_form_start` | `asset_slug`, `shelf` |
| `resource_download` **key event** | `asset_slug`, `asset_title`, `shelf` |
| `interest_yes` **key event** | `asset_slug` |
| `newsletter_subscribe` | `source` |
| `newsletter_popup_view` | `path` |
| `event_popup_view` | `events` |

### GA4 property configuration

These are live in the property (`G-ZTDMFE4S5K`), outside this repo.

Registered five custom dimensions — `asset_slug`, `asset_title`, `shelf`, `cta_location`,
`sector` — alongside the two that already existed, `cta_name` and `cta_destination`. A parameter
GA4 has not registered is sent but invisible in every report, which is why the funnel read as
empty while the events were arriving. Quota used: 7 of 50.

Marked `resource_download` and `interest_yes` as key events. The GA4 default `purchase` is still
listed and has never fired.

Deliberately left unregistered, because the code paths that send them do not ship: `form` (the
Zoho-embed form path, and `ZOHO_EMBED` is false), `quiz_band` and `quiz_score` (no assessment
ships).

### Verified on localhost

Every event read back off `dataLayer`:

```
case_study_view   asset_slug shofco · shelf case_study · sector Community Empowerment
cta_click         case_study_cta  → shofco        case_study_card → shofco
cta_click         resource_featured → data-lifecycle   resource_card → planning
cta_click         video_card → gY1Gif7Jh5w   video_playlist → PLiBzunQ0ociM…
resource_view     planning
resource_form_start  planning — fires once per form, not twice
```

---

## 5. Case studies — checked against the live build

**All eight case studies are unchanged.** Establishing that took a direct comparison rather than
a reading of the diff, because the generated HTML files do differ — by asset-hash bumps that come
from CSS and JS changes elsewhere.

**Method.** Fetched each of the eight pages from `https://dalgo.org` and from `localhost:8080`,
stripped scripts, styles and tags, and compared the resulting prose line by line, plus `<title>`
and `<meta name="description">`.

| Case study | Prose | Title | Meta description |
|---|---|---|---|
| SHOFCO | identical | same | same |
| Ummeed | identical | same | same |
| Antarang | identical | same | same |
| SHRI | identical | same | same |
| 1000 Days Fund | identical | same | same |
| Bhumi | identical | same | same |
| STiR Education | identical | same | same |
| Baala | identical | same | same |

Every page differs by exactly the same 16 added and 6 removed lines, and every one of them is
shared chrome: the Resources menu items (`Upcoming Events`, `Guides & assessments`, `Videos`),
the dropped `Documentation` entry, and the nav button label shortening from "Try Platform for
Free" to "Try Platform". No partner's standfirst, facts strip, key results, challenge, approach,
transformation or closing CTA moved.

**What did change in the case study code**, and it is analytics only:

- `components/PageCaseStudy.jsx` — a `case_study_view` effect, and `data-cta-asset` on the
  consult CTA
- `components/PageImpact.jsx` — `data-cta-asset` on the eight listing cards

`components/CaseStudyData.jsx` is untouched on this branch. The contested SHRI figures and every
other metric stand exactly as published.

**Two titles run long:** `1000-days-fund` and `stir-education` are both 64 characters against a
~60 cap, so Google will truncate them. This is pre-existing and unchanged from live.

---

## QA

Run against the full build at `localhost:8080`.

| Check | Result |
|---|---|
| Build chain | Green — 13 pages prerendered, pricing guard OK, trial guard OK |
| Routes | 26/26 return 200 |
| Internal links | 33/33 resolve 200 |
| `<h1>` | Exactly one on all 26 pages |
| Canonical / og:image | Present on all 26 |
| Image alt text | Zero missing |
| Title & description uniqueness | Zero duplicates |
| Horizontal overflow | Zero across 60 page × viewport combinations (390/768/1024/1440) |
| Broken images | Zero, same 60 combinations |
| Console | Zero errors or warnings across 15 pages |
| JSON-LD | Zero parse errors across 26 pages |
| Stylesheets | Two ship; zero `!important` declarations |
| Heading accents | Teal colour only, no decoration |
| Section descriptions | 24 checked, all within 2 lines |
| Hero top line | Delta 0 on all 13 pages; band uniform 585px |

No blockers.

## Open items

| Item | Note |
|---|---|
| `/videos` hero frame | The one frame still centred, at 472×265 and 95px below the eyebrow. Its poster has a mixed edge so it cannot be extended the way the mint-ground ones were. Options are a re-authored poster on the mint ground, or accepting 95px navy bands |
| Documentation link | Dropped from the nav and footer. Still on `/product`. Needs a decision |
| `/resources` heading order | `h1` → five `h3` card titles with no `h2` between. The card class is shared with "Related reads", where `h3` is right, so the fix is a hidden `h2` on `/resources` only |
| `/events` meta description | Says "free online sessions" — one of the three outstanding "free" claims |
| Image dimensions | Images carry no `width`/`height`. CLS measures 0 today |
| GA4 `purchase` | Default key event, has never fired |
