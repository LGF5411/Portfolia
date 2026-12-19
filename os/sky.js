// One sky for the whole desktop: the same sun maths as Solby (src/main/sun.js), so the wallpaper,
// Solby's frame and Lobby's forest agree on dawn, day, dusk and night in Tallinn.
(function () {
  'use strict';
  var PLACES = {
    tallinn: { name: 'Tallinn', lat: 59.437, lng: 24.745 },
    tartu: { name: 'Tartu', lat: 58.378, lng: 26.729 },
    narva: { name: 'Narva', lat: 59.377, lng: 28.19 },
    riga: { name: 'Riga', lat: 56.949, lng: 24.105 },
    helsinki: { name: 'Helsinki', lat: 60.169, lng: 24.938 },
    stockholm: { name: 'Stockholm', lat: 59.329, lng: 18.069 },
    kyiv: { name: 'Kyiv', lat: 50.45, lng: 30.523 },
    lviv: { name: 'Lviv', lat: 49.839, lng: 24.029 }
  };
  var PICK_X = { dawn: 14, day: 50, dusk: 86, night: 78 };
  var TZ = 'Europe/Tallinn';

  function sunTimes(ms, lat, lng) {
    var PI = Math.PI, rad = PI / 180, J1970 = 2440588, J2000 = 2451545, day = 86400000;
    var lw = rad * -lng, phi = rad * lat;
    var d = ms / day - 0.5 + J1970 - J2000;
    var n = Math.round(d - 0.0009 - lw / (2 * PI));
    var ds = 0.0009 + lw / (2 * PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var L = M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + rad * 102.9372 + PI;
    var dec = Math.asin(Math.sin(rad * 23.4397) * Math.sin(L));
    var noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var cw = (Math.sin(rad * -0.833) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
    var w = Math.acos(Math.max(-1, Math.min(1, cw)));
    var set = J2000 + 0.0009 + (w + lw) / (2 * PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var rise = noon - (set - noon);
    var toMs = function (j) { return (j + 0.5 - J1970) * day; };
    return { rise: toMs(rise), set: toMs(set) };
  }

  // Hours and minutes of a moment on the clock in Tallinn (the visitor may be anywhere).
  function tallinnParts(ms) {
    try {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
      var h = 0, m = 0;
      f.forEach(function (p) { if (p.type === 'hour') h = +p.value; if (p.type === 'minute') m = +p.value; });
      return { h: h, m: m };
    } catch (e) { var d = new Date(ms); return { h: d.getHours(), m: d.getMinutes() }; }
  }
  function hhmm(ms) { var p = tallinnParts(ms); return (p.h < 10 ? '0' : '') + p.h + ':' + (p.m < 10 ? '0' : '') + p.m; }

  // A Solby day starts at 04:00 (Tallinn time), so late nights still belong to "today".
  function day(now, key) {
    var place = PLACES[key] || PLACES.tallinn;
    var m = 60000;
    var p = tallinnParts(now);
    var since4 = ((p.h - 4 + 24) % 24) * 3600000 + p.m * 60000;
    var start = now - since4;
    var end = start + 86400000;
    var st = sunTimes(start + 8 * 3600000, place.lat, place.lng);
    var rise = st.rise, set = st.set;
    var phase = 'night';
    if (now >= rise - 60 * m && now < rise + 150 * m) phase = 'dawn';
    else if (now >= rise + 150 * m && now < set - 90 * m) phase = 'day';
    else if (now >= set - 90 * m && now < set + 75 * m) phase = 'dusk';
    var u = Math.max(0, Math.min(1, (now - rise) / (set - rise)));
    var sunX = phase === 'night' ? 78 : now < rise ? 8 : now > set ? 92 : 12 + 76 * u;
    return { place: place, key: PLACES[key] ? key : 'tallinn', start: start, end: end, rise: rise, set: set, phase: phase, u: u, sunX: sunX };
  }

  // The moment that stands for a picked phase today (Lobby's forest takes a clock time).
  function momentOf(phase, d) {
    if (phase === 'dawn') return d.rise + 40 * 60000;
    if (phase === 'day') return (d.rise + d.set) / 2;
    if (phase === 'dusk') return d.set - 10 * 60000;
    if (phase === 'night') return d.set + 5 * 3600000;
    return Date.now();
  }

  window.Sky = { PLACES: PLACES, PICK_X: PICK_X, sunTimes: sunTimes, day: day, hhmm: hhmm, momentOf: momentOf, TZ: TZ };
})();
