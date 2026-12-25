/* Snedrys til hjemmesiden. Indsæt før </body>:  <script src="sne.js" defer></script> */
(function () {
  'use strict';

  // ---- Det kan du selv ændre ----
  var ANTAL = 70;              // snefnug på en stor skærm (færre på mobil)
  var FART = 1;                // 0.5 = langsommere, 2 = hurtigere
  var FARVE = '255,255,255';   // hvid sne
  var KANT = '120,150,185';    // svag blågrå kant, så sneen også ses på lys baggrund
  var START = [12, 1];         // første dag med sne: [måned, dag]
  var SLUT = [1, 6];           // sidste dag med sne: [måned, dag]
  // -------------------------------

  var nu = new Date();
  var dag = (nu.getMonth() + 1) * 100 + nu.getDate();
  var fra = START[0] * 100 + START[1];
  var til = SLUT[0] * 100 + SLUT[1];
  var saeson = fra <= til ? (dag >= fra && dag <= til) : (dag >= fra || dag <= til);
  if (!saeson) return;

  // Ingen sne til besøgende, der har bedt om mindre bevægelse
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var c = document.createElement('canvas');
  var ctx = c.getContext('2d');
  if (!ctx) return;
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);

  var b, h, fnug = [], sidst = 0;

  function nyt(oppefra) {
    var r = 1 + Math.random() * 2.5;
    return {
      x: Math.random() * b,
      y: oppefra ? -5 : Math.random() * h,
      r: r,
      fald: 12 + r * 14,
      fase: Math.random() * 6.28,
      alfa: 0.5 + Math.random() * 0.4
    };
  }

  function tilpas() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    var gammelB = b;
    b = window.innerWidth;
    h = window.innerHeight;
    c.width = b * d;
    c.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var antal = Math.round(ANTAL * Math.min(1, Math.max(0.35, b / 1400)));
    if (gammelB) fnug.forEach(function (f) { f.x *= b / gammelB; });
    while (fnug.length < antal) fnug.push(nyt(false));
    fnug.length = antal;
  }

  function tegn(t) {
    var dt = Math.min((t - sidst) / 1000, 0.05);
    sidst = t;
    ctx.clearRect(0, 0, b, h);
    for (var i = 0; i < fnug.length; i++) {
      var f = fnug[i];
      f.y += f.fald * FART * dt;
      f.x += Math.sin(t / 1800 + f.fase) * 10 * FART * dt;
      if (f.y > h + 5) f = fnug[i] = nyt(true);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(' + FARVE + ',' + f.alfa + ')';
      ctx.fill();
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = 'rgba(' + KANT + ',' + f.alfa * 0.7 + ')';
      ctx.stroke();
    }
    requestAnimationFrame(tegn);
  }

  tilpas();
  window.addEventListener('resize', tilpas);
  requestAnimationFrame(function (t) { sidst = t; tegn(t); });
})();
