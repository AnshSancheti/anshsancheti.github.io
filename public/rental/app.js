// Page behaviour for the rental calculator. The money model and parsers are in calc.js.
(function () {
  'use strict';
  var C = window.Calc, $ = function (id) { return document.getElementById(id); };

  // Every input: group, id, label, default, unit, step, and how the default was chosen.
  var FIELDS = [
    ['buy', 'price', 'Purchase price', 450000, '$', 1000, 'The list price, or what you expect to pay.'],
    ['buy', 'downPct', 'Down payment', 25, '%', 1, 'Lenders usually want 20–25% down on a rental.'],
    ['buy', 'rate', 'Loan rate', 7.5, '%', 0.125, 'Freddie Mac\'s 30-year average was 7.15% the week of Dec 17, 2026. Rental-property loans usually price 0.25–0.75 points above that. Replace with a lender quote.'],
    ['buy', 'termYears', 'Loan term', 30, 'yrs', 5, ''],
    ['buy', 'closingPct', 'Closing costs', 2, '% of price', 0.25, 'Lender fees, title, escrow, appraisal and prepaid items usually total 1.5–2.5% of the price.'],
    ['buy', 'repairsUpfront', 'Repairs before renting', 2500, '$', 500, 'An allowance for cleaning, paint and small fixes. Raise it for an older house or one that needs work.'],
    ['rent', 'rent', 'Monthly rent', 2500, '$', 50, 'Filled from the listing or the ZIP when you import one.'],
    ['rent', 'vacancyPct', 'Vacancy', 5, '% of rent', 1, 'About two and a half weeks empty a year, or one month between tenants every twenty months.'],
    ['costs', 'taxRate', 'Property tax', 1.25, '% of price', 0.05, 'Yearly. California tax starts at 1% of the purchase price plus local bonds; most of Southern California lands at 1.1–1.25%. Newer tracts with Mello-Roos can reach 1.6–2%. Check the listing\'s tax history.'],
    ['costs', 'insRate', 'Insurance', 0.35, '% of price', 0.05, 'Yearly. A placeholder. Landlord policies vary widely with rebuild cost and fire zone. Replace with a quote.'],
    ['costs', 'quake', 'Earthquake insurance', 100, '$/mo', 10, 'A placeholder of $1,200 a year for a California house. Optional: set it to 0 to leave it out.'],
    ['costs', 'hoa', 'HOA dues', 0, '$/mo', 10, 'Filled from the listing when it shows one.'],
    ['costs', 'maintPct', 'Repairs and upkeep', 8, '% of rent', 1, 'A common allowance is 8–10% of rent, covering routine repairs plus the roof, heating and cooling, and water heater over time. Use the high end for a house over 40 years old.'],
    ['costs', 'mgmtPct', 'Management', 8, '% of rent', 1, 'Managers typically charge 6–10% of rent plus a leasing fee. Set it to 0 if you or family will manage the house.'],
    ['costs', 'water', 'Water', 50, '$/mo', 10, 'A placeholder. Tenants often pay water; set it to 0 if the lease will say so.'],
    ['costs', 'gardener', 'Gardener', 100, '$/mo', 10, 'A placeholder for a yard service. Set it to 0 if the tenant keeps the yard.'],
    ['costs', 'other', 'Other', 0, '$/mo', 10, 'Anything not listed above. Vacancy and repairs have their own lines, so this starts at 0.'],
    ['hold', 'holdYears', 'Years held', 10, 'yrs', 1, ''],
    ['hold', 'appreciation', 'Home value growth', 3, '%/yr', 0.5, 'An assumption, not a forecast. Southern California ZIPs have averaged 5–6% a year since 2000, with a 35–65% fall in 2006–2012 and two flat years to late 2026.'],
    ['hold', 'rentGrowth', 'Rent growth', 3, '%/yr', 0.5, 'An assumption, not a forecast. The market card shows the rent trend for the ZIP once a listing is loaded.'],
    ['hold', 'costGrowth', 'Cost growth', 3, '%/yr', 0.5, 'Applies to insurance, HOA, water and the other fixed costs.'],
    ['hold', 'taxGrowth', 'Property tax growth', 2, '%/yr', 0.5, 'Prop 13 caps the yearly rise in assessed value at 2%.'],
    ['hold', 'sellPct', 'Selling costs', 6, '% of sale', 0.5, 'Agent commissions, escrow and transfer costs.'],
    ['hold', 'altReturn', 'Comparison return', 4.5, '%/yr', 0.5, 'What the same cash could earn elsewhere. Use your own benchmark.']
  ];
  var DEF = {}, v = {}, listing = null, SHARDS = {}, AS_OF = '', KEY = 'rentalCalc.v1';
  FIELDS.forEach(function (f) { DEF[f[1]] = f[3]; v[f[1]] = f[3]; });

  var money = function (n) { return isFinite(n) ? (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US') : '—'; };
  var signed = function (n) { return isFinite(n) ? (n < 0 ? '−$' : '+$') + Math.round(Math.abs(n)).toLocaleString('en-US') : '—'; };
  var pct = function (n, d) { return isFinite(n) ? n.toFixed(d === undefined ? 1 : d).replace('-', '−') + '%' : '—'; };
  var rateStr = function (n) { return String(Math.round(n * 1000) / 1000) + '%'; };
  var k = function (n) { return isFinite(n) ? money(Math.round(n / 1000) * 1000) : money(n); };
  var cls = function (n) { return n < 0 ? 'neg' : 'pos'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rows = function (list) { return list.map(function (r) { return '<tr' + (r[2] ? ' class="' + r[2] + '"' : '') + '><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join(''); };
  // "12% below" / "8% above" for a target against the current figure.
  var versus = function (target, now) { var d = 100 * (target / now - 1); return Math.abs(d) < 0.5 ? 'about the same as' : Math.abs(d).toFixed(0) + '% ' + (d < 0 ? 'below' : 'above'); };

  function build() {
    FIELDS.forEach(function (f) {
      var id = f[1], row = document.createElement('div');
      row.className = 'f';
      row.innerHTML = '<div class="lab"><label for="i-' + id + '">' + f[2] + '</label>'
        + (f[6] ? '<button class="q" data-note="' + id + '" aria-expanded="false" aria-label="Where the default for ' + f[2].toLowerCase() + ' comes from">?</button>' : '')
        + '<span id="x-' + id + '"></span></div>'
        + '<div class="inp" id="w-' + id + '"><input id="i-' + id + '" type="number" inputmode="decimal" step="' + f[5] + '" min="0"><span>' + f[4] + '</span></div>'
        + (f[6] ? '<div class="note" id="n-' + id + '">' + f[6] + '</div>' : '');
      $('g-' + f[0]).appendChild(row);
      $('i-' + id).addEventListener('input', function (e) { var n = parseFloat(e.target.value); v[id] = isFinite(n) ? n : 0; render(); });
    });
  }

  function setInputs() { FIELDS.forEach(function (f) { $('i-' + f[1]).value = v[f[1]]; }); }

  function render() {
    var m = C.monthly(v), h = C.hold(v);
    FIELDS.forEach(function (f) {
      var id = f[1], changed = v[id] !== DEF[id];
      $('w-' + id).classList.toggle('changed', changed);
      $('x-' + id).innerHTML = changed ? '<button class="link" data-id="' + id + '" title="Back to ' + DEF[id].toLocaleString('en-US') + '">reset</button>' : '';
    });
    renderListing();

    // Headline figures.
    var kpis = [
      ['Cash flow a month', '<span class="' + cls(m.cashFlow) + '">' + signed(m.cashFlow) + '</span>', 'year one, after the loan'],
      ['Cap rate', pct(m.capRate), 'income after costs ÷ price'],
      ['Cash-on-cash', pct(m.cashOnCash), 'year-one cash flow ÷ cash in'],
      ['Debt cover (DSCR)', isFinite(m.dscr) ? m.dscr.toFixed(2) : '—', 'income ÷ loan payments; lenders want 1.20+'],
      ['Cash to close', money(m.cashIn), money(v.price * v.downPct / 100) + ' down + costs'],
      [v.holdYears + '-year return (IRR)', pct(h.irr), 'a year, sold at ' + v.appreciation + '% growth']
    ];
    $('kpis').innerHTML = kpis.map(function (t) { return '<div class="kpi"><div class="k">' + t[0] + '</div><div class="v">' + t[1] + '</div><div class="s">' + t[2] + '</div></div>'; }).join('');

    var read = [];
    if (m.loan > 0) read.push('After costs the rent is ' + pct(m.capRate) + ' of the price a year, and the loan payments are ' + pct(m.loanConstant) + ' of the loan a year, so borrowing ' + (m.capRate < m.loanConstant ? 'lowers' : 'raises') + ' the cash return on the money put in.');
    if (m.cashFlow < 0) read.push(isFinite(m.breakEvenPrice) ? 'The rent covers the house at a price of about ' + k(m.breakEvenPrice) + ', ' + versus(m.breakEvenPrice, v.price) + ' this one.' : 'No price lets this rent cover the house.');
    else read.push('The rent covers every cost with ' + money(m.cashFlow) + ' a month to spare.');
    $('read').textContent = read.join(' ');

    // Break-even points: each one alone brings year-one cash flow to zero.
    var beRate = C.breakEvenRate(v), beDown = m.breakEvenDownPct;
    var be = [
      ['Price', k(m.breakEvenPrice), isFinite(m.breakEvenPrice) ? versus(m.breakEvenPrice, v.price) + ' ' + money(v.price) : 'no price works at this rent'],
      ['Rent', money(m.breakEvenRent), isFinite(m.breakEvenRent) ? versus(m.breakEvenRent, v.rent) + ' ' + money(v.rent) : ''],
      ['Down payment', beDown <= 0 ? 'none' : beDown >= 100 ? 'over 100%' : pct(beDown, 0), beDown > 0 && beDown < 100 ? money(v.price * beDown / 100) + ', now ' + pct(v.downPct, 0) : beDown >= 100 ? 'loses money with no loan' : ''],
      ['Loan rate', m.loan <= 0 ? '—' : isNaN(beRate) ? 'none' : beRate === Infinity ? 'any' : pct(beRate, 2), m.loan <= 0 ? 'no loan' : isNaN(beRate) ? 'loses money even at 0%' : 'now ' + rateStr(v.rate)]
    ];
    $('be').innerHTML = be.map(function (t) { return '<div><div class="k">' + t[0] + '</div><div class="v">' + t[1] + '</div><div class="s">' + t[2] + '</div></div>'; }).join('');
    var target = C.priceFor(v, function (r) { return r.irr >= v.altReturn; });
    $('beNote').textContent = 'Each one alone brings year-one cash flow to zero. '
      + (isNaN(target) ? 'No price returns ' + v.altReturn + '% a year over the hold.' : target === Infinity ? 'At any price up to three times this one, the hold returns ' + v.altReturn + '% a year or more.'
        : 'To return ' + v.altReturn + '% a year over ' + v.holdYears + ' years at ' + v.appreciation + '% growth, the price would have to be about ' + k(target) + ', ' + versus(target, v.price) + ' this one.');

    // Income statement.
    var L = m.lines, line = function (name, mo, c) { return '<tr' + (c ? ' class="' + c + '"' : '') + '><td>' + name + '</td><td>' + money(mo) + '</td><td>' + money(mo * 12) + '</td></tr>'; };
    var exp = [['Property tax', L.tax], ['Insurance', L.insurance], ['Earthquake insurance', L.earthquake], ['HOA', L.hoa], ['Repairs and upkeep', L.repairs], ['Management', L.management], ['Water', L.water], ['Gardener', L.gardener], ['Other', L.other]];
    $('stmt').innerHTML = '<tr><th></th><th>Month</th><th>Year</th></tr>'
      + line('Rent', v.rent) + line('Vacancy', -L.vacancy, 'sub')
      + exp.filter(function (e) { return e[1]; }).map(function (e) { return line(e[0], -e[1], 'sub'); }).join('')
      + line('Net operating income', m.noi / 12, 'tot') + line('Loan payment', -m.pi)
      + '<tr class="tot"><td>Cash flow</td><td class="' + cls(m.cashFlow) + '">' + money(m.cashFlow) + '</td><td class="' + cls(m.cashFlow) + '">' + money(m.cashFlow * 12) + '</td></tr>';
    var y1 = h.years[0];
    $('stmtNote').textContent = 'Costs take ' + pct(m.expenseRatio, 0) + ' of collected rent. Gross yield ' + pct(m.grossYield) + '.'
      + (y1 && m.loan > 0 ? ' Of the year\'s loan payments, ' + money(y1.principal) + ' pays down the loan and ' + money(m.pi * 12 - y1.principal) + ' is interest.' : '');

    // Hold and sale.
    var back = C.appreciationFor(v, function (r) { return r.profit >= 0; });
    var match = C.appreciationFor(v, function (r) { return r.irr >= v.altReturn; });
    var grow = function (g) { return isFinite(g) ? pct(g) + ' a year' : 'over 40% a year'; };
    $('holdTitle').textContent = 'Sold after ' + v.holdYears + ' years at ' + v.appreciation + '% a year growth';
    $('holdTable').innerHTML = rows([
      ['Sale price', money(h.sale)],
      ['Cash put in over the hold', money(h.invested)],
      ['Cash back at sale', money(h.proceeds)],
      ['Profit', '<span class="' + cls(h.profit) + '">' + signed(h.profit) + '</span>', 'tot'],
      ['Return a year (IRR)', pct(h.irr)],
      ['Cash back per $1 put in', isFinite(h.equityMultiple) ? '$' + h.equityMultiple.toFixed(2) : '—'],
      ['Where the profit comes from', '', 'gap'],
      ['Rental cash flow', signed(h.operating), 'sub'],
      ['Loan paid down', signed(h.principal), 'sub'],
      ['Rise in value', signed(h.appreciation), 'sub'],
      ['Buying costs and first repairs', signed(-h.buyCosts), 'sub'],
      ['Selling costs', signed(-h.sellCosts), 'sub'],
      ['Growth in value needed', '', 'gap'],
      ['To get the cash back', grow(back), 'sub'],
      ['To match ' + v.altReturn + '% a year elsewhere', grow(match), 'sub']
    ]);
    $('years').innerHTML = '<tr><th>Year</th><th>Rent</th><th>Cash flow / mo</th><th>Principal</th><th>Loan left</th><th>Value</th><th>Equity</th></tr>'
      + h.years.map(function (y) { return '<tr><td>' + y.year + '</td><td>' + money(y.rent) + '</td><td>' + signed(y.cashFlow) + '</td><td>' + money(y.principal) + '</td><td>' + money(y.balance) + '</td><td>' + money(y.value) + '</td><td>' + money(y.equity) + '</td></tr>'; }).join('');

    // Cash flow by price and loan rate.
    var dr = [-2, -1.5, -1, -0.5, 0, 0.5].filter(function (d) { return v.rate + d >= 0; }), dp = [0, -5, -10, -15, -20, -30];
    $('sens').innerHTML = '<tr><th>Price</th>' + dr.map(function (d) { return '<th>' + rateStr(v.rate + d) + '</th>'; }).join('') + '</tr>'
      + dp.map(function (p) {
        var price = v.price * (1 + p / 100);
        return '<tr><td>' + money(price) + (p ? ' <span class="small">' + p + '%</span>' : '') + '</td>' + dr.map(function (d) {
          var cf = C.monthly(Object.assign({}, v, { price: price, rate: v.rate + d })).cashFlow;
          return '<td class="' + (cf >= 0 ? 'on' : '') + (p === 0 && d === 0 ? ' cur' : '') + '">' + signed(cf) + '</td>';
        }).join('') + '</tr>';
      }).join('');
    $('sensNote').textContent = 'Each $100 of rent moves cash flow by ' + money(100 * m.rentShare) + ' a month. Shaded cells are where the rent covers the house.';

    renderZip(m);
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, listing: listing })); } catch (e) { /* private mode */ }
  }

  // ZIP figures come in ten files keyed by the ZIP's first digit; each is fetched the first time it is needed.
  function zipInfo(zip) { var sh = zip && SHARDS[String(zip)[0]]; return (sh && typeof sh === 'object' && Object.prototype.hasOwnProperty.call(sh, zip) && sh[zip]) || null; }
  function withZip(zip, done) {
    var d = /^\d{5}$/.test(String(zip || '')) ? String(zip)[0] : null;
    if (!d || SHARDS[d]) return done();
    fetch('zips/' + d + '.json').then(function (r) { return r.json(); }).then(function (j) {
      var out = {};
      Object.keys(j.zips).forEach(function (z) { var o = {}; j.cols.forEach(function (c, i) { o[c] = j.zips[z][i]; }); out[z] = o; });
      SHARDS[d] = out; AS_OF = j.asOf;
    }).catch(function () { SHARDS[d] = 'failed'; }).then(done);
  }

  // Zillow's rent index covers all home types, so it tends to run low for a house.
  function zipRent(z) { return z && z.rent ? Math.round(z.rent / 10) * 10 : null; }

  function renderZip(m) {
    var z = listing && zipInfo(listing.zip);
    $('zipCard').style.display = z ? '' : 'none';
    if (!z) return;
    var f = function (n) { return n === null || n === undefined ? '—' : (n > 0 ? '+' : '') + pct(n); };
    var zr = zipRent(z), zy = zr && z.value ? 100 * 12 * zr / z.value : NaN;
    $('zipTitle').textContent = 'The market: ZIP ' + listing.zip + ', ' + z.city + ', ' + z.state + ' (' + z.county + ' County)';
    $('zipVs').innerHTML = '<tr><th></th><th>This house</th><th>Typical in ZIP</th></tr>'
      + '<tr><td>Price</td><td>' + money(v.price) + '</td><td>' + money(z.value) + '</td></tr>'
      + '<tr><td>Rent a month</td><td>' + money(v.rent) + '</td><td>' + (zr ? money(zr) : '—') + '</td></tr>'
      + '<tr><td>Gross yield</td><td>' + pct(m.grossYield) + '</td><td>' + pct(zy) + '</td></tr>';
    $('zipTable').innerHTML = '<tr><th>Trend in the ZIP</th><th></th></tr>' + rows([
      ['House values, past 1 and 2 years', f(z.price1y) + ' · ' + f(z.price2y)],
      ['Rents, past year', f(z.rent1y)],
      ['Zillow forecast, next year', f(z.forecast)],
      ['2006 peak to 2012 low', f(z.bust)]
    ]);
    $('zipNote').textContent = 'Zillow Research through ' + AS_OF + '. The ZIP value is for single-family houses. '
      + (zr ? 'The ZIP rent covers all home types, so it tends to run low for a house.' : 'Zillow publishes no rent figure for this ZIP.');
  }

  // One line for the property, one for where the imported numbers came from.
  function renderListing() {
    var el = $('listing'), p = listing;
    if (!p || !(p.address || p.zip)) { el.style.display = 'none'; return; }
    var facts = [p.beds && p.beds + ' bd', p.baths && p.baths + ' ba', p.sqft && p.sqft.toLocaleString('en-US') + ' sq ft', p.yearBuilt && 'built ' + p.yearBuilt,
      p.sqft && v.price && money(v.price / p.sqft) + ' / sq ft', p.sqft && v.rent && 'rent $' + (v.rent / p.sqft).toFixed(2) + ' / sq ft'].filter(Boolean).join(' · ');
    el.style.display = '';
    el.innerHTML = '<b>' + esc(p.address || 'ZIP ' + p.zip) + '</b>' + (facts ? ' <span class="facts">· ' + esc(facts) + '</span>' : '')
      + (p.filled ? '<div class="small">' + esc(p.filled) + '</div>' : '');
  }

  // Put listing facts into the form and say where each one came from.
  function applyListing(p, via) {
    withZip(p.zip, function () {
      var got = [], z = zipInfo(p.zip), zr = zipRent(z), src = p.source || 'the listing';
      if (p.price) { v.price = p.price; got.push('price'); }
      if (p.hoa !== undefined && p.hoa !== null) { v.hoa = p.hoa; got.push('HOA'); }
      var filled = got.length ? 'Filled ' + via + ': ' + got.join(' and ') + '.' : '';
      if (p.rent) { v.rent = p.rent; filled += ' Rent is ' + src + '\'s estimate' + (zr ? '; the ZIP\'s typical rent is ' + money(zr) : '') + '.'; }
      else if (zr) { v.rent = zr; filled += ' Rent is Zillow\'s typical rent for the ZIP, all home types; a house usually rents for more.'; }
      var missing = [];
      if (!p.price) missing.push('the price');
      if (!p.rent && !zr) missing.push('the rent');
      if (missing.length) filled += ' Enter ' + missing.join(' and ') + ' by hand' + (via === 'from the link' ? ', or use the bookmark on the listing page' : '') + '.';
      if (p.zip && !z) filled += ' Zillow has no house-value figure for ZIP ' + p.zip + '.';
      if (p.notes && p.notes.length) filled += ' ' + p.notes.join(' ');
      listing = { zip: p.zip || null, address: p.address || null, beds: p.beds || null, baths: p.baths || null, sqft: p.sqft || null, yearBuilt: p.yearBuilt || null, filled: filled.trim() };
      setInputs(); render();
    });
  }

  function say(text) { listing = { filled: '' }; $('listing').style.display = ''; $('listing').innerHTML = '<div class="small">' + esc(text) + '</div>'; }

  function fillFromBox() {
    var raw = $('paste').value.trim();
    if (!raw) return;
    if (/^https?:\/\/\S+$/i.test(raw)) {
      var u = C.parseListingUrl(raw);
      if (!u || !u.zip) { say('That link is not a Redfin or Zillow listing page with an address in it.'); return; }
      applyListing(C.parseListing({ url: raw }), 'from the link');
    } else applyListing(C.parseListing({ text: raw }), 'from the pasted page');
    $('paste').value = '';
  }

  function fromHash() {
    if (location.hash.length < 4) return false;
    var q = new URLSearchParams(location.hash.slice(1));
    if (!q.get('u') && !q.get('t')) return false;
    applyListing(C.parseListing({ url: q.get('u'), ld: q.get('ld'), rent: q.get('r'), price: q.get('p'), hoa: q.get('h'), text: q.get('t') || '' }), 'from the listing page');
    history.replaceState(null, '', location.pathname + location.search);
    return true;
  }

  function load() {
    var saved = null, q = new URLSearchParams(location.search);
    try { saved = q.get('v') ? { v: JSON.parse(q.get('v')), listing: q.get('l') ? JSON.parse(q.get('l')) : null } : JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && saved.v) { for (var k in DEF) if (typeof saved.v[k] === 'number' && isFinite(saved.v[k])) v[k] = saved.v[k]; listing = saved.listing && typeof saved.listing === 'object' ? saved.listing : null; }
  }

  document.addEventListener('click', function (e) {
    var t = e.target, id = t && t.getAttribute && t.getAttribute('data-id'), note = t && t.getAttribute && t.getAttribute('data-note');
    if (id) { v[id] = DEF[id]; setInputs(); render(); }
    if (note) { var open = $('n-' + note).classList.toggle('open'); t.setAttribute('aria-expanded', open); }
  });
  $('notes').addEventListener('click', function () {
    var on = $('inputs').classList.toggle('notes-on');
    $('notes').textContent = on ? 'Hide the notes' : 'Show where the defaults come from';
  });
  $('fill').addEventListener('click', fillFromBox);
  $('resetAll').addEventListener('click', function () { for (var k in DEF) v[k] = DEF[k]; listing = null; setInputs(); render(); });
  $('copy').addEventListener('click', function () {
    var d = {}; for (var k in DEF) if (v[k] !== DEF[k]) d[k] = v[k];
    var url = location.origin + location.pathname + '?v=' + encodeURIComponent(JSON.stringify(d)) + (listing ? '&l=' + encodeURIComponent(JSON.stringify(listing)) : '');
    var done = function (ok) { $('copied').textContent = ok ? 'Link copied.' : url; };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); }); else done(false);
  });
  $('bm').href = C.bookmarklet(location.origin + location.pathname);
  $('bm').addEventListener('click', function (e) { e.preventDefault(); alert('Drag this button to your bookmarks bar, then click it while you are on a Redfin or Zillow listing.'); });

  build(); load(); setInputs(); render();
  if (!fromHash() && listing && listing.zip) withZip(listing.zip, render);
})();
