// ResourceForm — the one gate in front of every download and every assessment result.
//
// It is the SAME COMPONENT in both places by design (FLOW-BLUEPRINT 4.2 and 4.4): a resource
// page renders it beside the content, an assessment renders it after the last question. One
// form means one set of fields, one validation rule and one Sheet schema.
//
// THE FIELD LIST IS CLOSED, and since 2 Dec 2026 it MATCHES the Zoho form one for one — name,
// work email, role, organisation website, consulting interest, consent. Stuti's call, so that
// rows written by this form and rows written by the Zoho form stay comparable in Campaigns.
// Role and country came out with it: they were ours, Campaigns has nowhere to put them, and a
// field nothing reads is a field that only costs completions.
//
// No CAPTCHA, because the teardowns in the brief measured both long forms and CAPTCHAs costing
// completions. Spam is caught by a honeypot the eye never sees and a screen reader is told to
// skip. The Campaigns signup form behind this one has its captcha switched off to match — leave
// it off, or every post from here is rejected.
//
// DPDP: the consent tickbox is REQUIRED and unticked by default, and its wording is the same
// sentence the Zoho form has been using. Nobody reaches Campaigns without ticking it.
//
// On success the form does not navigate. It swaps itself for the thank-you state at the same
// URL, which is what the wireframe shows and what keeps the GA4 funnel on one page.

// UTM and referrer are captured ON LANDING, not at submit: a visitor who arrives on a campaign
// link and then clicks through to a second resource must still carry the campaign that brought
// them. sessionStorage holds it for the visit; the form reads it when it posts.
const LEAD_SOURCE_KEY = 'dalgo_lead_source';

function captureLeadSource() {
  try {
    if (sessionStorage.getItem(LEAD_SOURCE_KEY)) return;
    const p = new URLSearchParams(window.location.search);
    const src = {
      utm_source: p.get('utm_source') || '',
      utm_medium: p.get('utm_medium') || '',
      utm_campaign: p.get('utm_campaign') || '',
      referrer: document.referrer || '',
      landing_page: window.location.pathname + window.location.search
    };
    sessionStorage.setItem(LEAD_SOURCE_KEY, JSON.stringify(src));
  } catch (e) { /* private mode: the lead still posts, just without a source */ }
}

function readLeadSource() {
  try { return JSON.parse(sessionStorage.getItem(LEAD_SOURCE_KEY) || '{}'); } catch (e) { return {}; }
}

// ═══ THE DIRECT POST TO ZOHO CAMPAIGNS ═══════════════════════════════════════
// A real form POST into a hidden iframe, which is exactly the shape Zoho's own embed uses:
// their Raw HTML is a <form action="weboptin.zc" target="…">. fetch(mode:'no-cors') would be
// tidier to read, but this is the request their endpoint is known to accept, and the iframe
// keeps the visitor on the page instead of opening Zoho's thank-you in a new tab.
//
// THE REPLY IS INVISIBLE TO US. The iframe is on maillist-manage.in, so reading it throws a
// SecurityError — the same same-origin wall that made the old Zoho Forms embed undetectable.
// "Sent" here means the request left the browser, and nothing the visitor sees depends on it:
// the file downloads regardless. Real confirmation is the contact appearing in Campaigns and
// the audit log saying "added". See site-config.js CAMPAIGNS_OPTIN for why this route exists.
//
// Failing silently is deliberate. A visitor who has already handed over their details should
// never be shown an error about our mailing list, and they get the guide either way.
function postToCampaigns(payload) {
  const cfg = (window.SITE_CONFIG || {}).CAMPAIGNS_OPTIN;
  if (!cfg || !cfg.URL) return;

  // One iframe per page, reused. Positioned off-screen rather than display:none, because a
  // display:none iframe is not guaranteed to load in every browser.
  let sink = document.getElementById('dalgo-zc-sink');
  if (!sink) {
    sink = document.createElement('iframe');
    sink.id = 'dalgo-zc-sink';
    sink.name = 'dalgo-zc-sink';
    sink.title = 'Mailing list submission';
    sink.setAttribute('aria-hidden', 'true');
    sink.tabIndex = -1;
    sink.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;border:0;';
    document.body.appendChild(sink);
  }

  const f = cfg.FIELDS;
  const values = Object.assign({}, cfg.HIDDEN);
  values[f.email]        = payload.email;
  values[f.name]         = payload.name;
  values[f.role]         = payload.role;
  values[f.organisation] = payload.organisation;
  values[f.guide]        = payload.asset_slug;
  values[f.guideTitle]   = payload.guide_title || payload.asset_title;
  // Spelled out rather than true/false so the value reads the same in Campaigns as the one
  // the Zoho form has been writing since November, and the two sets of rows stay comparable.
  values[f.interest]     = payload.interest_yes ? 'Yes, get in touch' : 'No, not right now';
  values[f.consent]      = payload.consent_yes ? 'Yes' : 'No';

  // TWO TIMING RULES, both learned the hard way on 2 Dec 2026 when the first build posted
  // nothing at all and left no trace anywhere:
  //
  //   1. SUBMIT ON THE NEXT TICK. A freshly appended iframe's name is not yet in the window's
  //      frame namespace, so form.target does not resolve, and the browser treats the submit
  //      as a request for a new window — which the popup blocker then kills silently. One
  //      tick is enough for the name to register.
  //   2. REMOVE THE FORM LATER, NOT IMMEDIATELY. Tearing it out in the same frame as submit()
  //      can abort the request before it leaves.
  //
  // Both failures are invisible: no request, no error, no entry in Zoho's audit log. If this
  // ever stops working, check these two before suspecting Zoho.
  setTimeout(function () {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = cfg.URL;
    form.target = 'dalgo-zc-sink';
    form.style.display = 'none';
    Object.keys(values).forEach(function (k) {
      const i = document.createElement('input');
      i.type = 'hidden';
      i.name = k;
      i.value = values[k] == null ? '' : String(values[k]);
      form.appendChild(i);
    });
    document.body.appendChild(form);
    try { form.submit(); } catch (err) {}
    setTimeout(function () { form.remove(); }, 4000);
  }, 0);
}

// ═══ THE ZOHO EMBED ═══════════════════════════════════════════════════════════════════════
// Renders the live Zoho form inside the same .rsf panel the native form uses, so the page
// around it is unchanged and the two can be compared by flipping SITE_CONFIG.ZOHO_EMBED.
//
// What this DOES do: captures the lead into Zoho Forms and syncs it to Campaigns, consent and
// consulting interest included, which is the whole lead-gen pipeline.
//
// What it CANNOT do, and the reason the switch exists — see the note in site-config.js:
//   · deliver the PDF        — no redirect, no link in the thank-you message
//   · show the quiz result   — Assessment.jsx waits on onDone, which never fires
//   · fire resource_download / interest_yes — the submission happens on another origin
// resource_form_view is the one event still honestly observable from here, so it is the only
// one sent. A funnel built on events this page cannot witness would report numbers that are
// not true, which is worse than a gap in the chart.
const ZohoEmbed = ({ resource, heading }) => {
  const cfg = window.SITE_CONFIG || {};
  const seen = React.useRef(false);

  React.useEffect(function () {
    if (seen.current) return;
    seen.current = true;
    if (window.dalgoTrack) {
      window.dalgoTrack('resource_form_view', { asset_slug: resource.slug, shelf: resource.shelf, form: 'zoho_embed' });
    }
  }, []);

  // WHICH GUIDE WAS DOWNLOADED, carried into Zoho as a prefill so Campaigns can send the right
  // PDF. Two hidden fields were added to the form on 1 Dec 2026 to receive it.
  //
  // THE KEYS ARE ZOHO'S FIELD LINK NAMES, NOT LABELS. Zoho matches a query parameter against
  // the field's internal link name and silently DROPS anything it does not recognise — which is
  // why the earlier `Asset=` / `AssetTitle=` version looked correct and transmitted nothing.
  // Verified against the live form:
  //     SingleLine2 -> "Guide"        the slug, e.g. storing
  //     SingleLine3 -> "Guide title"  the display title
  // Both are Visibility:Hide in the builder, so they never render to the visitor but still
  // accept a prefilled value. If the form is rebuilt from scratch these names will be reissued
  // in field-creation order — re-read them from the published form before trusting them.
  //
  // The slug matters more than the title: it is also the PDF filename, so one merged link
  // (…/files/resources/${SingleLine2}.pdf) resolves correctly for every guide, and a sixth
  // guide needs no change to the email.
  //
  // utm_source / utm_campaign are NOT passed: no field exists to catch them, and an inert
  // parameter is the exact bug this comment documents. Two more hidden fields would carry them.
  //
  // HOW THE PDF ACTUALLY REACHES THE VISITOR. Zoho Forms on the current plan REFUSES to email
  // the respondent ("Kindly upgrade your plan to send emails to your respondents"), and the
  // redirect-after-submit and rich-text thank-you that would otherwise carry a link are both
  // paid too. Delivery therefore happens in Zoho Campaigns, which sends on its own entitlement:
  //
  //     this page (prefill)  ->  Zoho Form, 2 hidden fields
  //       ->  Forms/Campaigns integration, mailing list "Dalgo - Website lead gen"
  //             Guide       -> contact field Guide        (merge tag $[UD:GUIDE]$)
  //             Guide title -> contact field Guide title  (merge tag $[UD:GUIDE_TITLE]$)
  //       ->  Campaigns workflow "Education Hub - guide delivery"
  //             trigger: contact field Guide updated
  //             action:  one email, link merged to /files/resources/$[UD:GUIDE]$.pdf
  //
  // Both contact fields carry a Mail Default Value of the data-lifecycle guide, so a submission
  // that somehow arrives without a slug still sends a working link instead of a 404.
  //
  // The Campaigns "Form Submission" trigger does NOT see this form — it lists only Campaigns'
  // own signup forms. Field-update is the trigger that works. Changing the hidden field names
  // above therefore breaks delivery, not just reporting.
  const q = new URLSearchParams({
    SingleLine2: resource.slug,
    SingleLine3: resource.title
  });

  return (
    <div className="rsf rsf-embed">
      <h2 className="rsf-h">{heading || 'Download the guide'}</h2>
      <div className="rsf-embed-frame">
        <iframe
          title={'Download ' + resource.title}
          src={cfg.ZOHO_FORM_URL + '?' + q.toString()}
          height={cfg.ZOHO_FORM_HEIGHT || 860}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <p className="rsf-consent">
        We&rsquo;ll email you this resource and a few related ones. Unsubscribe any time.{' '}
        <a href="/privacy">Privacy Policy</a>.
      </p>
      <DeadEndNote resource={resource} />
    </div>
  );
};

// LOCAL PREVIEW ONLY. Never renders on dalgo.org — it is gated on the hostname, so a build that
// reached production would show nothing. It marks the exact point the journey stops, so the gap
// can be walked rather than described. Delete this component with the embed.
const DeadEndNote = ({ resource }) => {
  const local = typeof window !== 'undefined' &&
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
  if (!local) return null;
  const isQuiz = resource.shelf === 'quiz';
  return (
    <div className="rsf-deadend" role="note">
      <p className="rsf-deadend-h">Local preview note — the journey stops here</p>
      <p>
        Submitting shows Zoho&rsquo;s own plain-text message inside the frame above, capped at 100
        characters with no link. This page cannot see that it happened, so{' '}
        {isQuiz
          ? 'the visitor never sees their score, and the gap list and recommended reads below it never appear.'
          : 'the download never starts, the thank-you state never replaces the form, and “Read next” never appears.'}
      </p>
    </div>
  );
};

const ResourceForm = ({ resource, heading, submitLabel, onDone, quiz }) => {
  // One switch decides which gate the page shows. Everything around it is identical.
  if (window.SITE_CONFIG && window.SITE_CONFIG.ZOHO_EMBED) {
    return <ZohoEmbed resource={resource} heading={heading} />;
  }
  return <NativeResourceForm resource={resource} heading={heading} submitLabel={submitLabel} onDone={onDone} quiz={quiz} />;
};

const NativeResourceForm = ({ resource, heading, submitLabel, onDone, quiz }) => {
  const [sent, setSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState('');
  // A REF, NOT STATE. The form carries both onInput and onChange, and React synthesises
  // onChange on a text input from the same input event — so one real keystroke calls
  // markStart twice in the same batch. With useState the second call still reads the stale
  // `false`, because setStarted has not flushed yet, and resource_form_start fired TWICE for
  // every visitor who touched the form (measured 8 Dec 2026). That halves the apparent
  // form_start -> resource_download rate in GA4. A ref updates synchronously, so the second
  // call sees true. `started` was never read during render, so nothing needs to re-render
  // when it flips.
  const started = React.useRef(false);
  const [lead, setLead] = React.useState(null);

  React.useEffect(captureLeadSource, []);

  // resource_form_start fires once, on the first keystroke or change — not on render, which
  // would count everyone who merely scrolled past the form.
  const markStart = () => {
    if (started.current) return;
    started.current = true;
    if (window.dalgoTrack) window.dalgoTrack('resource_form_start', { asset_slug: resource.slug, shelf: resource.shelf });
  };

  const submit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.company_website.value) return;            // honeypot filled ⇒ silently drop

    // CONSENT IS ENFORCED TWICE, ON PURPOSE. The tickbox carries `required`, so a browser
    // refuses the submit on its own — but that check lives in the markup, and since 2 Dec 2026
    // this form posts STRAIGHT to Zoho Campaigns, where no server-side validation of ours runs.
    // Nothing between this line and Campaigns would catch a submission with the box unticked.
    // reportValidity() re-runs the browser's own check and shows its own message, so this adds
    // a real gate without inventing a second error string for a case a visitor never sees.
    if (!f.consent.checked) { f.consent.reportValidity(); return; }
    setBusy(true); setError('');

    const src = readLeadSource();
    const payload = {
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      organisation: f.organisation.value.trim(),
      role: f.role.value.trim(),
      interest_yes: f.interest.checked,
      consent_yes: f.consent.checked,
      asset_slug: resource.slug,
      asset_title: resource.title,
      // The SHORT title, for the email only. The subject template in Campaigns reads
      // "Your guide: $[UD:GUIDE_TITLE]$", and three of the five full titles carry a colon of
      // their own, so the long form produced "Your guide: Storing: one place, one current
      // version". asset_title above stays the full title because GA reports are labelled with
      // it and relabelling them would break continuity with everything already recorded.
      guide_title: resource.seoTitle || resource.title,
      shelf: resource.shelf,
      utm_source: src.utm_source || '',
      utm_medium: src.utm_medium || '',
      utm_campaign: src.utm_campaign || '',
      referrer: src.referrer || '',
      landing_page: src.landing_page || '',
      submitted_at: new Date().toISOString(),
      quiz_score: quiz ? quiz.score : '',
      quiz_band: quiz ? quiz.band : ''
    };

    const finish = () => {
      setBusy(false);
      setSent(true);
      setLead(payload);
      if (window.dalgoTrack) {
        window.dalgoTrack('resource_download', { asset_slug: resource.slug, asset_title: resource.title, shelf: resource.shelf });
        if (payload.interest_yes) window.dalgoTrack('interest_yes', { asset_slug: resource.slug });
      }
      // The pop-up must never appear over a thank-you state (FLOW-BLUEPRINT 4.5).
      try { localStorage.setItem('dalgo_np_suppress', '1'); } catch (err) {}
      if (onDone) onDone(payload);
    };

    // Campaigns first, and on its own. It is what sends the guide, so it must not be able to
    // fail just because the Sheet endpoint is empty or slow — the two are deliberately
    // independent, and the Sheet remains the durable record if Campaigns ever rejects a row.
    postToCampaigns(payload);

    const endpoint = window.SITE_CONFIG && window.SITE_CONFIG.LEADS_ENDPOINT;
    if (!endpoint) {
      // ⚑ No endpoint yet. The visitor still gets the file — withholding it because our Sheet
      // is not wired would be the worst of both outcomes. The row is logged for whoever opens
      // the console; see integrations/education-hub-leads.gs for the receiving end.
      console.info('[dalgo] LEADS_ENDPOINT is empty — lead not recorded:', payload);
      finish();
      return;
    }
    // no-cors: an Apps Script web app cannot send CORS headers, so the response is opaque and
    // success is "the request left the browser". The visitor's file does not depend on it.
    fetch(endpoint, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },  // avoids the CORS preflight
      body: JSON.stringify(payload)
    }).then(finish).catch(function () { finish(); });
  };

  if (sent) return <ResourceThanks resource={resource} lead={lead} quiz={quiz} />;

  return (
    <form className="rsf" onSubmit={submit} onChange={markStart} onInput={markStart} noValidate={false}>
      <h2 className="rsf-h">{heading || 'Download the guide'}</h2>

      <div className="cf-field">
        <label htmlFor="rsf-name">Name<span className="rsf-req" aria-hidden="true">*</span></label>
        <input id="rsf-name" name="name" type="text" required autoComplete="name" />
      </div>
      <div className="cf-field">
        <label htmlFor="rsf-email">Work email<span className="rsf-req" aria-hidden="true">*</span></label>
        <input id="rsf-email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="cf-field">
        <label htmlFor="rsf-role">Role<span className="rsf-req" aria-hidden="true">*</span></label>
        <input id="rsf-role" name="role" type="text" required autoComplete="organization-title" />
      </div>
      <div className="cf-field">
        <label htmlFor="rsf-org">Organisation website<span className="rsf-req" aria-hidden="true">*</span></label>
        <input id="rsf-org" name="organisation" type="text" required autoComplete="url" placeholder="yourorganisation.org" />
      </div>

      {/* Honeypot. Off-screen rather than display:none, which some bots now detect, and
          aria-hidden + tabIndex so it is unreachable by keyboard and silent to a reader. */}
      <div className="rsf-hp" aria-hidden="true">
        <label htmlFor="rsf-cw">Company website</label>
        <input id="rsf-cw" name="company_website" type="text" tabIndex="-1" autoComplete="off" />
      </div>

      <label className="rsf-check">
        <input name="interest" type="checkbox" />
        <span>I am interested in learning about Dalgo&rsquo;s platform and consulting offerings.</span>
      </label>
      <label className="rsf-check">
        <input name="consent" type="checkbox" required />
        <span>I consent to receive communications from Dalgo and Project Tech4Dev. I understand that I
        can opt out at any point.<span className="rsf-req" aria-hidden="true">*</span></span>
      </label>

      {error && <p className="rsf-error" role="alert">{error}</p>}

      <button className="btn btn-primary rsf-submit" type="submit" disabled={busy}>
        {busy ? 'Sending…' : (submitLabel || 'Download')}
      </button>
      <p className="rsf-consent">
        We&rsquo;ll email you this resource and a few related ones. Unsubscribe any time.{' '}
        <a href="/privacy">Privacy Policy</a>.
      </p>
    </form>
  );
};

// The thank-you state. Same URL, the form swapped out — not a separate page, so the funnel
// stays on one URL and a refresh does not re-fire the download.
const ResourceThanks = ({ resource, lead, quiz }) => {
  const first = ((lead && lead.name) || '').trim().split(/\s+/)[0] || 'there';
  const fileHref = resource.file;

  // The file starts on its own, once. A second render must not trigger another download, so
  // the effect has an empty dependency list and the button below is the only way to repeat it.
  React.useEffect(function () {
    if (!fileHref) return;
    const a = document.createElement('a');
    a.href = fileHref; a.download = ''; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }, []);

  const related = (resource.related || [])
    .map(function (s) { return window.resourceBySlug(s); })
    .filter(Boolean).slice(0, 3);

  return (
    <div className="rsf rsf-thanks">
      <h2 className="rsf-h rsf-thanks-h">Thank You, {first}.</h2>
      {quiz
        ? <p className="rsf-thanks-p">Your result is below. A copy is on its way to your inbox.</p>
        : <p className="rsf-thanks-p">Your guide is downloading. A copy is on its way to your inbox.</p>}

      {fileHref && (
        <a className="btn btn-primary rsf-again" href={fileHref} download
           data-cta-location="resource_download_again">Download again</a>
      )}

      {related.length > 0 && (
        <div className="rsf-next">
          <h3 className="rsf-next-h">Read next</h3>
          <ul className="rsf-next-list">
            {related.map(function (r) {
              return (
                <li key={r.slug}>
                  <a href={'/resources/' + r.slug}>
                    <span className="rsf-next-kind">{r.format}</span>
                    <span className="rsf-next-t">{r.title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

window.ResourceForm = ResourceForm;
window.NativeResourceForm = NativeResourceForm;
window.ZohoEmbed = ZohoEmbed;
window.ResourceThanks = ResourceThanks;
window.captureLeadSource = captureLeadSource;
