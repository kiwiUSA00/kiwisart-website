/* Click and view tracking for promo banners. Any link with data-promo="name" sends a GA4 event.
   In GA4: Admin > Events, then mark "promo_click" as a key event to count clicks as conversions. */
(function () {
  var links = document.querySelectorAll('a[data-promo]');
  if (!links.length) return;
  function send(name, a, extra) {
    try {
      if (typeof gtag !== 'function') return;
      gtag('event', name, Object.assign({
        promo_name: a.getAttribute('data-promo'),
        promo_location: a.getAttribute('data-promo-location') || 'unknown',
        link_url: a.href,
        page_path: location.pathname
      }, extra || {}));
    } catch (e) {}
  }
  var seen = {};
  window.kiwiPromoView = function (a) { var k = a.getAttribute('data-promo'); if (seen[k]) return; seen[k] = 1; send('promo_view', a); };
  links.forEach(function (a) { if (a.hasAttribute('data-promo-manual') && !document.querySelector('.hero.show-art')) window.kiwiPromoView(a); });
  links.forEach(function (a) {
    a.addEventListener('click', function () { send('promo_click', a, { transport_type: 'beacon' }); });
    a.addEventListener('auxclick', function () { send('promo_click', a, { transport_type: 'beacon' }); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { send('promo_view', e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    links.forEach(function (a) { if (!a.hasAttribute('data-promo-manual')) io.observe(a); });
  }
})();
