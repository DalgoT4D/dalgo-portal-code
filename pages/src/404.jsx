// 404 — Vercel serves a root-level 404.html for any path with no file (static deployment), and
// serve.js does the same locally. System hero, nothing bespoke; the wording follows the
// "Case study not found" state that PageCaseStudy already ships.
const NotFoundHero = () => (
  <SiteHero
    id="not-found"
    eyebrow="Error 404"
    headline={<>Page <span className="cvh-hl">not found</span></>}
    body="This page may have moved, or the link may be out of date."
    ctas={<HeroCTAs primaryLabel="Back to Home" primaryHref="/" secondaryLabel="Contact Us" secondaryHref="/contact" />}
  />
);
const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><NotFoundHero /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
