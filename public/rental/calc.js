// Pure functions for the rental calculator: the money model and the listing parsers.
// Loaded by index.html in the browser and by test_calc.js in node.
(function (root) {
  'use strict';

  function pmt(loan, annualRate, years) {
    if (loan <= 0) return 0;
    var n = years * 12, i = annualRate / 12;
    if (i === 0) return loan / n;
    return loan * i / (1 - Math.pow(1 + i, -n));
  }

  // v holds every input as a plain number; percentages are whole numbers (7.5 means 7.5%).
  function monthly(v) {
    var loan = v.price * (1 - v.downPct / 100);
    var pi = pmt(loan, v.rate / 100, v.termYears);
    var lines = {
      tax: v.price * v.taxRate / 100 / 12,
      insurance: v.price * v.insRate / 100 / 12,
      earthquake: v.quake,
      hoa: v.hoa,
      vacancy: v.rent * v.vacancyPct / 100,
      repairs: v.rent * v.maintPct / 100,
      management: v.rent * v.mgmtPct / 100,
      water: v.water,
      gardener: v.gardener,
      other: v.other
    };
    var opex = 0;
    for (var k in lines) opex += lines[k];
    var noi = 12 * (v.rent - opex);
    var cashIn = v.price * v.downPct / 100 + v.price * v.closingPct / 100 + v.repairsUpfront;
    var rentShare = 1 - (v.vacancyPct + v.maintPct + v.mgmtPct) / 100;
    var fixed = opex - lines.vacancy - lines.repairs - lines.management;
    var perDollar = pmt(1, v.rate / 100, v.termYears);
    var egi = v.rent - lines.vacancy, expenses = opex - lines.vacancy, cashFlow = v.rent - opex - pi;
    // Cash flow is linear in price: tax, insurance and the loan payment all scale with it.
    var perPrice = (v.taxRate + v.insRate) / 1200 + (1 - v.downPct / 100) * perDollar;
    var bePrice = perPrice > 0 ? (v.rent * rentShare - (v.quake + v.hoa + v.water + v.gardener + v.other)) / perPrice : NaN;
    return {
      loan: loan, pi: pi, lines: lines, opex: opex, cashFlow: cashFlow,
      egi: egi, expenses: expenses, expenseRatio: egi ? 100 * expenses / egi : 0,
      noi: noi, capRate: v.price ? 100 * noi / v.price : 0,
      grossYield: v.price ? 100 * 12 * v.rent / v.price : 0,
      // Net operating income over the year's loan payments; lenders look for 1.20 or more.
      dscr: pi > 0 ? noi / (12 * pi) : NaN,
      // A year of loan payments as a share of the loan. Borrowing helps only when the cap rate is above it.
      loanConstant: loan > 0 ? 100 * 12 * pi / loan : NaN,
      cashIn: cashIn, cashOnCash: cashIn ? 100 * 12 * cashFlow / cashIn : 0,
      breakEvenRent: rentShare > 0 ? (fixed + pi) / rentShare : NaN,
      // Largest loan the property's income carries, as a down payment share of price.
      breakEvenDownPct: v.price && perDollar ? 100 * (1 - (noi / 12) / perDollar / v.price) : NaN,
      breakEvenPrice: bePrice > 0 ? bePrice : NaN,
      rentShare: rentShare
    };
  }

  // Loan rate (percent) at which first-year cash flow is zero. NaN when even a 0% loan loses
  // money; Infinity when no rate up to 40% does.
  function breakEvenRate(v) {
    var cf = function (r) { var o = {}; for (var k in v) o[k] = v[k]; o.rate = r; return monthly(o).cashFlow; };
    if (cf(0) < 0) return NaN;
    if (cf(40) >= 0) return Infinity;
    var lo = 0, hi = 40;
    for (var n = 0; n < 50; n++) { var mid = (lo + hi) / 2; if (cf(mid) >= 0) lo = mid; else hi = mid; }
    return lo;
  }

  // Highest price at which test(hold result) is still true, searched from 5% to 300% of v.price.
  function priceFor(v, test) {
    var at = function (p) { var o = {}; for (var k in v) o[k] = v[k]; o.price = p; return test(hold(o)); };
    var lo = v.price * 0.05, hi = v.price * 3;
    if (!at(lo)) return NaN;
    if (at(hi)) return Infinity;
    for (var n = 0; n < 40; n++) { var mid = (lo + hi) / 2; if (at(mid)) lo = mid; else hi = mid; }
    return lo;
  }

  // Month-by-month hold, then a sale. appreciation overrides v.appreciation when given.
  function hold(v, appreciation) {
    var g = (appreciation === undefined ? v.appreciation : appreciation) / 100;
    var m0 = monthly(v), bal = m0.loan, i = v.rate / 100 / 12;
    var flows = [-m0.cashIn], years = [], carried = 0, principal = 0, operating = 0, received = 0;
    for (var y = 0; y < v.holdYears; y++) {
      var rg = Math.pow(1 + v.rentGrowth / 100, y), cg = Math.pow(1 + v.costGrowth / 100, y), tg = Math.pow(1 + v.taxGrowth / 100, y);
      var rent = v.rent * rg;
      var opex = m0.lines.tax * tg + (m0.lines.insurance + m0.lines.earthquake + m0.lines.hoa + m0.lines.water + m0.lines.gardener + m0.lines.other) * cg
        + rent * (v.vacancyPct + v.maintPct + v.mgmtPct) / 100;
      var net = rent - opex - m0.pi, paid = 0;
      for (var k = 0; k < 12; k++) {
        var p = bal > 0 ? Math.min(bal, m0.pi - bal * i) : 0;
        bal -= p; paid += p; flows.push(net);
      }
      carried += Math.min(net, 0) * 12; received += Math.max(net, 0) * 12; operating += net * 12; principal += paid;
      var value = v.price * Math.pow(1 + g, y + 1);
      years.push({ year: y + 1, rent: rent, cashFlow: net, principal: paid, balance: bal, value: value, equity: value - bal });
    }
    // What the same cash would have gained at the comparison return, paid in on the same dates.
    var altGain = 0, months = v.holdYears * 12;
    for (var t = 0; t < flows.length; t++) altGain += -flows[t] * (Math.pow(1 + v.altReturn / 100, (months - t) / 12) - 1);
    var sale = v.price * Math.pow(1 + g, v.holdYears);
    var proceeds = sale * (1 - v.sellPct / 100) - bal;
    flows[flows.length - 1] += proceeds;
    var profit = 0;
    for (var f = 0; f < flows.length; f++) profit += flows[f];
    var invested = m0.cashIn - carried, returned = received + Math.max(proceeds, 0);
    return {
      years: years, sale: sale, proceeds: proceeds, profit: profit, carried: -carried, principal: principal, irr: irr(flows), cashIn: m0.cashIn, altGain: altGain,
      // profit = operating + principal + appreciation - buyCosts - sellCosts
      operating: operating, appreciation: sale - v.price, buyCosts: v.price * v.closingPct / 100 + v.repairsUpfront, sellCosts: sale * v.sellPct / 100,
      invested: invested, equityMultiple: invested > 0 ? returned / invested : NaN
    };
  }

  // Annualised internal rate of return for monthly flows, in percent.
  function irr(flows) {
    var npv = function (r) { var s = 0; for (var t = 0; t < flows.length; t++) s += flows[t] / Math.pow(1 + r, t / 12); return s; };
    var lo = -0.99, hi = 2;
    if (npv(lo) < 0) return NaN;
    for (var n = 0; n < 80; n++) { var mid = (lo + hi) / 2; if (npv(mid) > 0) lo = mid; else hi = mid; }
    return 100 * (lo + hi) / 2;
  }

  // Yearly appreciation (percent) at which test(hold result) first turns true.
  function appreciationFor(v, test) {
    var lo = -20, hi = 40;
    if (!test(hold(v, hi))) return NaN;
    for (var n = 0; n < 50; n++) { var mid = (lo + hi) / 2; if (test(hold(v, mid))) hi = mid; else lo = mid; }
    return hi;
  }

  function toNum(s) { var n = parseFloat(String(s).replace(/[$,\s]/g, '')); return isFinite(n) ? n : null; }

  // Address and ZIP from a Redfin or Zillow listing link. Neither link carries the price.
  function parseListingUrl(u) {
    var out = {}, m;
    try { var url = new URL(u.trim()); } catch (e) { return null; }
    var host = url.hostname.replace(/^www\./, ''), path = decodeURIComponent(url.pathname);
    if (/redfin\./.test(host)) {
      out.source = 'Redfin';
      m = path.match(/^\/([A-Z]{2})\/([^/]+)\/([^/]+?)-(\d{5})(?:\/unit-([^/]+))?\/home\//i);
      if (m) { out.state = m[1].toUpperCase(); out.city = m[2].replace(/-/g, ' '); out.street = m[3].replace(/-/g, ' '); out.zip = m[4]; if (m[5]) out.street += ' #' + m[5]; }
    } else if (/zillow\./.test(host)) {
      out.source = 'Zillow';
      m = path.match(/\/homedetails\/([^/]+?)-([A-Z]{2})-(\d{5})\//i);
      if (m) { out.state = m[2].toUpperCase(); out.zip = m[3]; out.streetAndCity = m[1].replace(/-/g, ' '); }
    } else return null;
    if (!out.zip) { m = path.match(/(\d{5})(?!\d)/); if (m) out.zip = m[1]; }
    return out;
  }

  function findListing(node) {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) { for (var i = 0; i < node.length; i++) { var r = findListing(node[i]); if (r) return r; } return null; }
    if (node.offers && (node.offers.price || (node.offers[0] && node.offers[0].price))) return node;
    return findListing(node['@graph']) || null;
  }

  // Listing facts from what the bookmark sends (structured data, two numbers found in the page
  // source, and the page text) or from page text pasted by hand. Every field is optional.
  function parseListing(p) {
    var out = { notes: [] }, t = (p.text || '').replace(/\u00a0/g, ' '), m;
    var ld = null;
    try { ld = findListing(typeof p.ld === 'string' ? JSON.parse(p.ld) : p.ld); } catch (e) { ld = null; }
    if (ld) {
      var offer = Array.isArray(ld.offers) ? ld.offers[0] : ld.offers, ent = ld.mainEntity || ld;
      out.price = toNum(offer.price);
      var a = ent.address || {};
      if (a.streetAddress) out.address = [a.streetAddress, a.addressLocality, a.addressRegion].filter(Boolean).join(', ') + (a.postalCode ? ' ' + a.postalCode : '');
      if (a.postalCode) out.zip = String(a.postalCode).slice(0, 5);
      out.beds = toNum(ent.numberOfBedrooms); out.baths = toNum(ent.numberOfBathroomsTotal);
      out.sqft = ent.floorSize ? toNum(ent.floorSize.value) : null; out.yearBuilt = toNum(ent.yearBuilt);
    }
    if (!out.price && p.price) out.price = toNum(p.price);
    if (!out.price) {
      m = t.match(/Home price\s*\$([\d,]{6,})/i) || t.match(/For sale\s*\$([\d,]{6,})/i) || t.match(/Listed for\s*\$([\d,]{6,})/i);
      if (m) out.price = toNum(m[1]);
      else if ((m = t.match(/\$([\d,]{7,11})(?![\d,]*\/)/))) { out.price = toNum(m[1]); out.notes.push('Price is the first dollar figure on the page; check it.'); }
    }
    if (p.rent) { out.rent = toNum(p.rent); }
    else if ((m = t.match(/Rental earnings\s*Est\.?\s*\$([\d,]+)/i) || t.match(/Rent Zestimate[^$]{0,60}\$([\d,]+)/i) || t.match(/Rental estimate[^$]{0,60}\$([\d,]+)/i))) out.rent = toNum(m[1]);
    if (p.hoa) out.hoa = toNum(p.hoa);
    else if ((m = t.match(/\$([\d,]+)\s*(?:\/\s*mo(?:nth)?|monthly)\s*HOA/i) || t.match(/HOA dues\s*\$([\d,]+)/i))) out.hoa = toNum(m[1]);
    if (!out.address && (m = t.match(/^\s*(\d+[^,|\n]{2,60}),\s*([^,|\n]{2,40}),\s*([A-Z]{2})\s+(\d{5})/m))) { out.address = m[1] + ', ' + m[2] + ', ' + m[3] + ' ' + m[4]; out.zip = m[4]; }
    if (p.url) {
      var u = parseListingUrl(p.url);
      if (u) { out.source = u.source; if (!out.zip && u.zip) out.zip = u.zip; if (!out.address && u.street) out.address = u.street + ', ' + u.city + ', ' + u.state + ' ' + u.zip; if (!out.address && u.streetAndCity) out.address = u.streetAndCity + ', ' + u.state + ' ' + u.zip; }
    }
    return out;
  }

  // The one-click bookmark. It runs on the listing page in the reader's own browser, collects the
  // structured data, two numbers from the page source and the visible text, and opens the calculator.
  function bookmarklet(calcUrl) {
    return "javascript:(()=>{const H=document.documentElement.innerHTML,g=r=>(H.match(r)||[])[1]||'',"
      + "L=[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>{try{const d=JSON.parse(s.textContent);"
      + "delete d.description;delete d.image;if(d.mainEntity){delete d.mainEntity.image;delete d.mainEntity.photo;delete d.mainEntity.amenityFeature}return d}catch(e){return null}})"
      + ".filter(d=>d&&/offers/.test(JSON.stringify(d))),"
      + "q=new URLSearchParams({u:location.href,ld:JSON.stringify(L).slice(0,8000),"
      + "r:g(/rentalEstimateInfo.{0,200}?predictedValue\\\\?\":(\\d+)/)||g(/rentZestimate\\\\?\":(\\d+)/),"
      + "p:g(/\"price\\\\?\":(\\d{5,8})/),h:g(/monthlyHoaFee\\\\?\":(\\d+)/),"
      + "t:document.title+'\\n'+document.body.innerText.slice(0,12000)});"
      + "window.open(" + JSON.stringify(calcUrl) + "+'#'+q)})()";
  }

  var api = { pmt: pmt, monthly: monthly, hold: hold, irr: irr, appreciationFor: appreciationFor, breakEvenRate: breakEvenRate, priceFor: priceFor, parseListingUrl: parseListingUrl, parseListing: parseListing, bookmarklet: bookmarklet, toNum: toNum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(typeof self !== 'undefined' ? self : this);
