const Nav = () => {
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [resOpen, setResOpen] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  React.useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [menuOpen]);
  const closeMenu = () => { setMenuOpen(false); setResOpen(false); };
  // THE MENU OPENS ON HOVER *OR* CLICK, AND ONLY ONE OF THEM AT A TIME (fixed 7 Dec 2026).
  // It used to do both at once: CSS opened it on :hover while this state pinned it open on
  // click. Hover it and the menu appeared; click it and it stayed stuck open after the pointer
  // left, until you clicked somewhere else; click while already hovering and it opened and shut
  // in the same gesture. That is the misfire. Hover is now tracked in React too, so the panel
  // has exactly one source of truth and the CSS :hover rule is gone.
  const ddRef = React.useRef(null);
  const [ddOpen, setDdOpen] = React.useState(false);
  const [ddHover, setDdHover] = React.useState(false);
  const ddShown = ddOpen || ddHover;
  // Pointer only. A touch device fires a synthetic mouseenter on tap, which would open the
  // panel and then the click would immediately close it again.
  // On a mouse, leaving clears BOTH states, so the panel always follows the pointer and can
  // never be left hanging over the page after a click. On touch there is no hover at all and
  // the click toggle below is the only way in, which is why these handlers are gated.
  const hoverProps = (window.matchMedia && window.matchMedia('(hover: hover)').matches)
    ? { onMouseEnter: () => setDdHover(true), onMouseLeave: () => { setDdHover(false); setDdOpen(false); } }
    : {};
  React.useEffect(() => {
    if (!ddShown) return;
    const onDoc = (e) => { if (ddRef.current && !ddRef.current.contains(e.target)) { setDdOpen(false); setDdHover(false); } };
    const onKey = (e) => {
      if (e.key === 'Escape') { setDdOpen(false); setDdHover(false); const t = ddRef.current && ddRef.current.querySelector('.nav-dd-trigger'); if (t) t.focus(); }
    };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onKey); };
  }, [ddShown]);
  // Active page: supports "product.html" (preview) and "/product" (Vercel cleanUrls)
  let page = '';
  if (window.__currentPage !== undefined) page = window.__currentPage;
  else { try { page = decodeURIComponent((window.location.pathname.split('/').pop() || '')); } catch (e) { page = ''; } }
  page = page.toLowerCase().replace(/\.html$/, '');
  const isHome = page === '' || page === 'index' || page === 'home page';
  const is = (k) => page === k;
  // 'resources' covers both the library and every /resources/<slug> page, which stamps
  // window.__currentPage='resources'. Without it no nav item highlighted anywhere in the
  // hub, so a visitor three pages deep had no sense of place.
  const resourcesActive = is('community') || is('faq') || is('resources') || is('videos') || is('events');
  // BM-337 (resolved 30 Jul): nav label renamed "Case Studies", href stays case-studies.html
  // BM-335/346 (resolved 30 Jul): About moved out of Resources into footer-only; Learn + FAQ stay under Resources
  // Primary nav CTA: the free trial once there is a real trial URL, otherwise consultation.
  // Driven entirely by SITE_CONFIG.TRIAL_READY + TRIAL_URL — see the switch in site-config.js.
  // Never renders a "Try Dalgo for Free" label pointing at a login screen (BM-307).
  // THE NAV BUTTON SAYS "Try Platform", SHORTER THAN EVERYWHERE ELSE (Stuti, 7 Dec 2026).
  // Scoped here rather than in trialCta(), on purpose: the same function feeds the home hero,
  // the Blueprint band and the demo tour, and those are places where "for Free" is doing real
  // work. In a nav bar that just gained a seventh link it was only taking up room.
  const navCta = (window.trialReady && window.trialReady())
    ? Object.assign({}, window.trialCta(), { label: 'Try Platform' })
    : { label: 'Book Free Consultation', href: window.SITE_CONFIG.CONSULT_FORM, ext: true };
  // ONE FLAT LIST (Stuti, 7 Dec 2026). It was two labelled groups with "Upcoming events"
  // alone in the left column under no heading at all, which is exactly what read as odd: two
  // items at the same level, one with a heading over it and one without, look like they sit at
  // different levels. Upcoming is a top-level nav item now, so the menu has one job again.
  //
  // DOCUMENTATION HAS LEFT THIS MENU (same decision). It is developer reference, not a thing
  // to browse on the way in, and it now sits on the Product page beside the trial CTA — which
  // is where somebody actually asks "what does setup involve?". See PagePlatform.jsx.
  //
  // Each row carries an icon, per the dbt menu Stuti pointed at: with four rows of title +
  // description the icons are what let the eye pick a row without reading it.
  /* ONE flat list, Upcoming Events leading it (Stuti, 7 Dec 2026). Upcoming was briefly a
     top-level tab; it made the bar read as seven items and looked off, so it comes back into
     the menu — but at the TOP, because it is the one time-bound thing here and everything
     below it is evergreen.
     NO ICONS. They were drawn from the dbt reference and are the only bare glyphs on the
     site: every other pictogram in the sheet (.ll-ico, .we-row-ico, .trust-ico, .plan-ic,
     .ctpf-ic, .pf-check-ic) sits inside a tinted plate. Off-system, so removed rather than
     re-plated. */
  const resourceLinks = [
    { href: '/events', label: 'Upcoming Events', desc: 'Masterclasses, webinars and city meetups' },
    // "Guides", not "Guides & assessments" (Stuti, 8 Dec 2026). No assessment ships — the hub
    // is five guides — so the old label promised a thing the page does not have. Her copy.
    { href: '/resources', label: 'Guides', desc: 'Free resources around data and AI' },
    { href: '/videos', label: 'Videos', desc: 'Webinars, tutorials and partner stories' },
    { href: '/community', label: 'Community', desc: 'Newsletters, blogs and the Dalgo network' },
    { href: '/faq', label: 'FAQs', desc: 'Answers on pricing, setup and security' },
  ];
  // Featured slot (psychology #4 Von Restorff, #11 self-expiring): next webinar from site-config.
  const featured = window.featuredResource ? window.featuredResource() : null;
  // Site-wide event banner above the nav. window.SITE_CONFIG.EVENT_BANNER = null hides it.
  const eventBanner = window.SITE_CONFIG && window.SITE_CONFIG.EVENT_BANNER;
  // Menu-row icons. Drawn at 2px stroke like every other inline icon in the sheet, never
  // emoji: an emoji renders in another family at another optical weight and sits off Inter's
  // baseline, which is visible at 18px beside a label.
  const NavLink = ({ href, active, extra, children }) => (
    <a href={href} className={'nav-link' + (active ? ' is-active' : '') + (extra ? ' ' + extra : '')} aria-current={active ? 'page' : undefined}>{children}</a>
  );
  // Skip link (WCAG 2.4.1) — the first focusable element on every page. The href carries the
  // current path on purpose: case-study, resource and 404 pages set <base href="/">, which would
  // retarget a bare "#main" to the homepage. The click handler moves keyboard focus as well as
  // the scroll position; without JS the plain anchor still jumps to <main id="main">.
  const skipHref = (window.location.pathname.replace(/\/index(\.html)?$/, '/') || '/') + '#main';
  const skipToMain = (e) => {
    const m = document.getElementById('main');
    if (!m) return;
    e.preventDefault();
    m.setAttribute('tabindex', '-1');
    m.focus({ preventScroll: true });
    m.scrollIntoView();
    m.addEventListener('blur', () => m.removeAttribute('tabindex'), { once: true });
  };
  return (
    <React.Fragment>
    <a className="skip-link" href={skipHref} onClick={skipToMain}>Skip to content</a>
    {eventBanner && eventBanner.tickerLead && eventBanner.events && eventBanner.events.length > 0 && (
      /* STATIC bar (Stuti, 15 Sep) — it used to scroll. Making it still is what allows each
         city to be its own hyperlink: while the text moved, a link inside it was a target that
         slid out from under the cursor, which is why the whole bar was one link to the calendar
         instead. Nothing moves now, so there is also no WCAG 2.2.2 question and no need for the
         duplicated track, the edge mask or the reduced-motion override. */
      <div className="evt-banner">
        <div className="evt-banner-inner">
          <p className="evt-banner-line">
            <span className="evt-banner-lead">
              {/* Drawn icon, not the bell emoji it replaced: an emoji renders in a different
                  family at a different optical weight from Inter and sits off the text
                  baseline, so the line opened with a visible wobble. 2px stroke matches the
                  other inline icons in the sheet. */}
              <svg className="evt-banner-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="3" y="5" width="18" height="16" rx="2.5"></rect>
                <path d="M8 3v4M16 3v4M3 11h18"></path>
              </svg>
              {eventBanner.tickerLead}
            </span>
            <span className="evt-banner-dates">
              {/* The arrow lives INSIDE this group, not between the two groups, so that when the
                  sentence and the options fall onto separate rows the arrow travels with the
                  options it points at. Sitting between them, it ended the first row pointing
                  into empty space with its referent on the row below — which it did from about
                  880px down, not at the 600px the stacking rule assumed. */}
              <svg className="evt-banner-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M5 12h13M12 5l7 7-7 7"></path>
              </svg>
              {eventBanner.events.map((e, i) => (
                /* Each city is its own LINK, so the two registration options read as separately
                   clickable without a button sitting in a line of text. Visible text is only
                   what differs between them — city and date. It appended "→ Register" per item
                   until 15 Sep, which printed the word Register twice in a 40px strip beside the
                   lead sentence; the action is carried by the aria-label instead. */
                <React.Fragment key={i}>
                {i > 0 && <span className="evt-banner-rule" aria-hidden="true" />}
                <a className="evt-banner-cta"
                   href={window.withUtm(e.href, 'event_ticker')}
                   target="_blank" rel="noopener" data-cta-location="event_ticker"
                   aria-label={'Register for Data Decoded in ' + e.where + ', ' + e.when}>
                  {e.where}, {e.when}
                </a>
                </React.Fragment>
              ))}
            </span>
          </p>
        </div>
      </div>
    )}
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <div className="nav-left">
          <a href="/" className="nav-logo">
            <img src={window.__resources && window.__resources.dalgoLogo || "assets/dalgo-logo.png"} alt="Dalgo — A Project Tech4Dev Initiative" width="130" height="40" style={{ height: 40, width: 'auto', display: 'block' }} />
          </a>
          <div className="nav-links">
            <NavLink href="/" active={isHome}>Home</NavLink>
            <NavLink href="/product" active={is('product')}>Product</NavLink>
            <NavLink href="/consulting" active={is('consulting')}>Consulting</NavLink>
            <NavLink href="/case-studies" active={is('case-studies')}>Case Studies</NavLink>
            <NavLink href="/pricing" active={is('pricing')}>Pricing</NavLink>
            <div className="nav-dd" ref={ddRef} {...hoverProps}>
              <button type="button" className={'nav-link nav-dd-trigger' + (resourcesActive ? ' is-active' : '') + (ddShown ? ' is-open' : '')} aria-haspopup="true" aria-expanded={ddShown} aria-controls="nav-dd-resources"
                onClick={() => { const shown = ddOpen || ddHover; setDdHover(false); setDdOpen(!shown); }}
                onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDdOpen(true); requestAnimationFrame(() => { const a = ddRef.current && ddRef.current.querySelector('.nav-dd-menu a'); if (a) a.focus(); }); } }}>
                Resources
                <svg className="nav-dd-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
              </button>
              <div className={'nav-dd-menu' + (ddShown ? ' is-open' : '')} id="nav-dd-resources" role="menu"
                onKeyDown={(e) => {
                  const links = [...e.currentTarget.querySelectorAll('a')];
                  const at = links.indexOf(document.activeElement);
                  if (e.key === 'ArrowDown') { e.preventDefault(); (links[at + 1] || links[0]).focus(); }
                  else if (e.key === 'ArrowUp') { e.preventDefault(); (links[at - 1] || links[links.length - 1]).focus(); }
                }}>
                <div className="nav-dd-col">
                  {resourceLinks.map((l) => (
                    <a key={l.href} href={l.href} role="menuitem" className="nav-dd-item"
                       target={l.ext ? '_blank' : undefined} rel={l.ext ? 'noopener' : undefined}>
                      <span className="nav-dd-item-tx">
                        <span className="nav-dd-item-t">{l.label}</span>
                        <span className="nav-dd-item-d">{l.desc}</span>
                      </span>
                    </a>
                  ))}
                </div>
                {featured && (
                  <div className="nav-dd-col">
                    <div className="nav-dd-col-label" aria-hidden="true">Featured</div>
                    <a className="nav-dd-featcard" href={featured.href} target="_blank" rel="noopener" role="menuitem">
                      <span className="nav-dd-featimg"><img src={featured.img} alt="" width="800" height="450" loading="lazy" /></span>
                      <span className="nav-dd-featkicker">{featured.kicker}</span>
                      <span className="nav-dd-feattitle">{featured.title}</span>
                      <span className="nav-dd-featblurb">{featured.blurb}</span>
                      <span className="nav-dd-featcta">{featured.cta} <span aria-hidden="true">→</span></span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="nav-right">
          {/* mailto, not /contact (Stuti, 15 Sep): this is meant to open the visitor's own mail
              client addressed to support@dalgo.org. No target=_blank — a new tab for a mailto
              leaves an empty window behind once the mail client takes over. */}
          <a href="mailto:support@dalgo.org" className="btn btn-ghost" data-cta-location="nav_contact">Contact Us</a>
          <a href={navCta.href} target={navCta.ext ? '_blank' : undefined} rel={window.ctaRel(navCta)} className="btn btn-primary">{navCta.label}</a>
        </div>
        <button type="button" className={`nav-burger ${menuOpen ? 'is-open' : ''}`} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="nav-mobile-drawer" onClick={() => setMenuOpen((o) => !o)}>
          <span></span><span></span><span></span>
        </button>
      </div>
      <div className={`nav-mobile ${menuOpen ? 'is-open' : ''}`} id="nav-mobile-drawer" hidden={!menuOpen}>
        <div className="nav-mobile-scroll">
          <a href="/" className={'nav-m-link' + (isHome ? ' is-active' : '')} onClick={closeMenu}>Home</a>
          <a href="/product" className={'nav-m-link' + (is('product') ? ' is-active' : '')} onClick={closeMenu}>Product</a>
          <a href="/consulting" className={'nav-m-link' + (is('consulting') ? ' is-active' : '')} onClick={closeMenu}>Consulting</a>
          <a href="/case-studies" className={'nav-m-link' + (is('case-studies') ? ' is-active' : '')} onClick={closeMenu}>Case Studies</a>
          <a href="/pricing" className={'nav-m-link' + (is('pricing') ? ' is-active' : '')} onClick={closeMenu}>Pricing</a>
          <button type="button" className={`nav-m-link nav-m-acc ${resOpen ? 'is-open' : ''}`} aria-expanded={resOpen} aria-controls="nav-m-resources" onClick={() => setResOpen((o) => !o)}>
            Resources
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
          </button>
          <div className="nav-m-sub" id="nav-m-resources" hidden={!resOpen}>
            {resourceLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={closeMenu}
                 target={l.ext ? '_blank' : undefined} rel={l.ext ? 'noopener' : undefined}>{l.label}</a>
            ))}
          </div>
          <div className="nav-m-ctas">
            <a href="mailto:support@dalgo.org" className="btn btn-ghost" data-cta-location="nav_contact" onClick={closeMenu}>Contact Us</a>
            <a href={navCta.href} target={navCta.ext ? '_blank' : undefined} rel={window.ctaRel(navCta)} className="btn btn-primary" onClick={closeMenu}>{navCta.label}</a>
          </div>
        </div>
      </div>
      <div className={`nav-scrim ${menuOpen ? 'is-open' : ''}`} onClick={closeMenu} hidden={!menuOpen}></div>
    </nav>
    </React.Fragment>
  );
};
window.Nav = Nav;
