/* DROVEUMAD analytics — PostHog.
   One file, loaded by every page. Paste the project key below and it switches on.
   - Only counts the real site (droveumad.com), never previews or localhost.
   - Visit droveumad.com/?notrack once on your own phone/laptop to stop counting yourself
     (droveumad.com/?track turns it back on).
   - window.dm(event, props) is what app.js and the other pages call. It is safe to call before PostHog loads. */
(function () {
  var KEY = 'phc_suudeV73P34H8czP9qzwZiUsGQeT3qripsA5Ep6ZivFi';
  var HOST = 'https://us.i.posthog.com';   // EU project? use https://eu.i.posthog.com

  var queue = [];
  window.dm = function (event, props) { queue.push([event, props || {}]); };

  function off() { window.dm = function () {}; queue = []; }
  if (window.top !== window.self) return off();                       // Reflex inside the Lab iframe: the parent page counts it
  if (!/(^|\.)droveumad\.com$/.test(location.hostname)) return off();  // previews and local copies are not counted
  if (KEY.indexOf('PASTE') !== -1) return off();                       // no key yet

  try {
    var q = new URLSearchParams(location.search);
    if (q.has('notrack')) localStorage.setItem('dm-notrack', '1');
    if (q.has('track')) localStorage.removeItem('dm-notrack');
    if (localStorage.getItem('dm-notrack')) return off();
  } catch (e) {}

  /* PostHog's standard loader */
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group onSessionId setPersonProperties".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  posthog.init(KEY, {
    api_host: HOST,
    person_profiles: 'identified_only',   // anonymous visitors only; keeps it inside the free tier
    capture_pageview: false,              // sent below, including the #project routes
    capture_pageleave: true,
    autocapture: true,                    // every link and button click, plus rage clicks
    enable_heatmaps: true,
    session_recording: { maskAllInputs: true }
  });

  window.dm = function (event, props) { posthog.capture(event, props || {}); };
  queue.forEach(function (x) { window.dm(x[0], x[1]); });
  queue = [];

  /* page views: the studio's projects, Lab and About live at #hashes, so each one counts as its own view */
  function view() {
    var h = location.hash.replace('#', '');
    posthog.capture('$pageview', { section: h || 'home' });
  }
  view();
  addEventListener('hashchange', view);

  /* where clicks leave the site */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('mailto:') === 0) window.dm('contact_click', { where: location.pathname + location.hash, label: (a.textContent || '').trim().slice(0, 40) });
    else if (/instagram\.com/.test(href)) window.dm('instagram_click', { where: location.pathname + location.hash });
    else if (/\/reflex\/?$/.test(href)) window.dm('reflex_open', { where: location.pathname + location.hash });
  }, true);

  /* things breaking on someone's device */
  addEventListener('error', function (e) {
    window.dm('js_error', { message: String(e.message).slice(0, 200), file: (e.filename || '').split('/').pop(), line: e.lineno });
  });

  /* how fast the page itself arrives */
  addEventListener('load', function () {
    setTimeout(function () {
      var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (n) window.dm('page_speed', { page: location.pathname, ms: Math.round(n.loadEventEnd || n.duration), connection: (navigator.connection && navigator.connection.effectiveType) || null });
    }, 0);
  });
})();
