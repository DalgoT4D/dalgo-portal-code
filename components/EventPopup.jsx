// One-time registration pop-up for the sessions that are still ahead.
//
// IT READS THE EVENTS, IT DOES NOT HOLD THEM. The old version took its rows from a
// hand-kept copy in SITE_CONFIG.EVENT_BANNER, which is precisely how it ended up
// advertising Delhi and Bangalore weeks after both had run: the dates only disappeared when
// somebody remembered to empty the object. It now reads window.upcomingEvents(), so an
// event that has finished cannot be in it and nothing has to be retired by hand.
// SITE_CONFIG.EVENT_POPUP carries the copy and the on/off switch, nothing else.
//
// The localStorage flag is keyed on THE EVENT LIST, so add, remove or swap an event and the
// pop-up returns exactly once for the new line-up. Keying it on anything fixed means a
// visitor who dismissed the last event never sees the next one.
//
// Design-system + a11y pass (26 Aug 2026), kept intact through this rewrite:
//   - the eyebrow uses the site's one eyebrow treatment, not a third variant
//   - FOCUS IS MANAGED. It is declared role="dialog" aria-modal="true", which promises the
//     keyboard is confined to it; focus moves in on open, Tab cycles inside, and the
//     previously focused element gets it back on close.
const EventPopup = () => {
  const cfg = (window.SITE_CONFIG && window.SITE_CONFIG.EVENT_POPUP) || null;
  const events = (cfg && cfg.SHOW && typeof window.upcomingEvents === 'function')
    ? window.upcomingEvents() : [];
  const storageKey = events.length
    ? 'dalgo-evt-popup-seen:' + events.map(function (e) { return e.slug; }).join('|')
    : null;
  // Review affordance (Stuti, 15 Sep): ?popup=1 forces the pop-up even in a browser that has
  // already dismissed it. The seen-flag is written on ANY close — backdrop click included — so
  // during review the pop-up is gone after one stray click and there was no way back short of
  // clearing localStorage by hand. That is what made a working pop-up look broken.
  const forced = /[?&]popup=1(?:&|$)/.test(window.location.search);
  const [open, setOpen] = React.useState(false);
  const cardRef = React.useRef(null);
  const returnFocusTo = React.useRef(null);

  const close = React.useCallback(() => {
    setOpen(false);
    // Don't record a dismissal when the pop-up was forced open for review.
    if (!forced && storageKey) { try { window.localStorage.setItem(storageKey, '1'); } catch (e) { /* private mode — ignore */ } }
    const back = returnFocusTo.current;
    if (back && typeof back.focus === 'function') back.focus();
  }, [storageKey, forced]);

  React.useEffect(() => {
    if (!events.length) return;
    if (!forced) {
      try {
        if (window.localStorage.getItem(storageKey)) return;
      } catch (e) { /* storage disabled — fall through and show it */ }
    }
    const t = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(t);
  }, []);

  // One impression event per visitor per line-up, fired when it actually opens rather than
  // when it mounts — a pop-up suppressed by the seen-flag is not an impression.
  React.useEffect(() => {
    if (!open) return;
    if (window.dalgoTrack) window.dalgoTrack('event_popup_view', { events: events.map(function (e) { return e.slug; }).join('|') });
  }, [open]);

  // Focus in on open, trap Tab, Escape closes, focus restored by close().
  React.useEffect(() => {
    if (!open) return;
    returnFocusTo.current = document.activeElement;
    const card = cardRef.current;
    const focusables = () => Array.from(
      card ? card.querySelectorAll('a[href], button:not([disabled])') : []
    ).filter((el) => el.offsetParent !== null);
    const first = focusables()[0];
    if (first) first.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const lo = f[0], hi = f[f.length - 1];
      if (e.shiftKey && document.activeElement === lo) { e.preventDefault(); hi.focus(); }
      else if (!e.shiftKey && document.activeElement === hi) { e.preventDefault(); lo.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!events.length) return null;
  const headingId = 'evt-popup-h';
  return (
    <div className={'evt-popup-overlay' + (open ? ' is-open' : '')} role="dialog" aria-modal="true" aria-labelledby={headingId} hidden={!open} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="evt-popup-card is-list" ref={cardRef}>
        <button type="button" className="evt-popup-close" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
        </button>

        <h2 className="evt-popup-title" id={headingId}>{cfg.heading}</h2>
        {cfg.sub && <p className="evt-popup-sub">{cfg.sub}</p>}

        {/* One row per event, and the row IS the link, so the whole card is clickable and the
            chip beside it is the visible affordance rather than a second target. The chip
            carries the event's REAL registration state: a row reading "Register" for a
            session that is sold out is worse than no row at all. */}
        <ul className="evt-popup-list">
          {events.map((e) => {
            const state = window.eventCta(e);
            const label = state.disabled ? state.label : cfg.cta;
            return (
              <li key={e.slug}>
                <a className="evt-popup-row" href={window.withUtm(e.href, 'event_popup')} target="_blank" rel="noopener" data-cta-location="event_popup" onClick={close}
                   /* Name follows the row's VISIBLE reading order — place, date, then action —
                      so the accessible name contains the visible label in the order it is
                      read (WCAG 2.5.3). */
                   aria-label={e.where + ', ' + window.eventDateLine(e) + ' — ' + label}>
                  <span className="evt-popup-thumb">
                    {/* Decorative: the place, date and action beside it already carry the whole
                        message, so a real alt would read the row twice. Eager, not lazy — the
                        dialog opens 800ms after load and a lazy image inside a hidden
                        container arrives a beat late and pops in. */}
                    <img src={e.img} alt="" width="900" height="900" loading="eager" decoding="async" />
                  </span>
                  <span className="evt-popup-rowtext">
                    {/* h3 under the card's h2, which is also what site-config's ctaName()
                        reads for the GA4 label — as a span the event reported the whole row
                        ("…on ZoomR"), truncated at GA4's 100 characters and useless as a
                        dimension. */}
                    <h3 className="evt-popup-rowtitle">{e.title}</h3>
                    <span className="evt-popup-rowmeta">{window.eventDateLine(e)} &middot; {e.where}</span>
                  </span>
                  <span className={'evt-popup-rowcta' + (state.disabled ? ' is-closed' : '')} aria-hidden="true">
                    {label}
                    {!state.disabled && <svg viewBox="0 0 24 24" focusable="false"><path d="M5 12h13M12 5l7 7-7 7"></path></svg>}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
window.EventPopup = EventPopup;
