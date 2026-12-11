/*
 * Tracking + feature flag shim.
 *
 * Every event goes through window.track(name, props). It pushes to
 * window.dataLayer, logs to the console and calls `send` for an analytics tool.
 *
 * Feature flags are read through window.getFlag(key, fallback). To force a
 * value locally:
 *   ?flag_promo_bar=true&flag_hero_variant=b
 */
(function () {
  window.dataLayer = window.dataLayer || [];

  // Forward events to an analytics tool here.
  function send(name, props) {}

  window.track = function (name, props) {
    var payload = Object.assign({ page: location.pathname }, props || {});
    window.dataLayer.push(Object.assign({ event: name }, payload));
    console.log('[track]', name, payload);
    send(name, payload);
  };

  // Defaults used when no flag tool is connected.
  var defaultFlags = {
    promo_bar: true,          // show the free-shipping announcement bar
    hero_variant: 'a',        // 'a' | 'b' headline on the home page
    show_reviews: false,      // show reviews block on product pages
    cta_color: 'orange'       // 'orange' | 'green' primary button color
  };

  window.getFlag = function (key, fallback) {
    var override = new URLSearchParams(location.search).get('flag_' + key);
    if (override !== null) {
      if (override === 'true') return true;
      if (override === 'false') return false;
      return override;
    }
    return key in defaultFlags ? defaultFlags[key] : fallback;
  };

  // Any element with data-track="event_name" fires on click.
  // Extra props come from data-track-* attributes (data-track-product-id -> product_id).
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    var props = {};
    Object.keys(el.dataset).forEach(function (k) {
      if (k.indexOf('track') === 0 && k !== 'track') {
        var prop = k.slice(5).replace(/[A-Z]/g, function (c) { return '_' + c.toLowerCase(); }).replace(/^_/, '');
        props[prop] = el.dataset[k];
      }
    });
    window.track(el.dataset.track, props);
  });

  window.track('page_view', { title: document.title, referrer: document.referrer });
})();
