/* Loads the cookie-free visit counter on guide pages (if switched on in config.js). */
(function () {
  var c = window.DUES_CONFIG || {};
  if (!c.goatcounterCode) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + encodeURIComponent(c.goatcounterCode) + '.goatcounter.com/count');
  document.head.appendChild(s);
})();
