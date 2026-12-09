// Vision page of Daily Board: the goals (cars, house, style), the unlock order and what it takes to afford each,
// the wardrobe and fragrance plan, monthly income per business, and an idea checker that holds anything up against the plan.
// Defaults live in lib/vision-plan.js. Edits are rows in the vision table: id, kind (goal, photo, closet, scent, rule,
// income, check, settings) and data (the whole item). A row with data.hidden hides a default.
/* eslint-disable */
import { SETTINGS, ENGINES, GOALS, GARAGE, PHOTOS, CLOSET, SCENTS, GROOMING, RULES, CHECK_EXAMPLES } from "./vision-plan";

export function makeVision(c) {
  var state = c.state, esc = c.esc, G = c.G;
  var SEGS = [["board", "Board"], ["plan", "Plan"], ["style", "Style"], ["money", "Money"], ["check", "Check"]];
  var DEF = { goal: GOALS, photo: PHOTOS, closet: CLOSET, scent: SCENTS, rule: RULES };
  var checking = false, lastResult = null, photoFor = null;

  /* ---------- data ---------- */
  function rows(kind) { var out = []; state.vision.forEach(function (r, id) { if (r.kind === kind) out.push(Object.assign({}, r.data, { id: id, _order: r.order })); }); return out; }
  function list(kind) {
    var m = {}, defs = DEF[kind] || [];
    defs.forEach(function (d, i) { m[d.id] = Object.assign({ _order: i }, d); });
    rows(kind).forEach(function (r) { m[r.id] = Object.assign({}, m[r.id] || {}, r); });
    return Object.keys(m).map(function (k) { return m[k]; }).filter(function (x) { return !x.hidden; });
  }
  function item(kind, id) { return list(kind).find(function (x) { return x.id === id; }) || null; }
  function put(kind, id, data) {
    var clean = Object.assign({}, data); delete clean.id; delete clean._order;
    var old = state.vision.get(id);
    c.save("vision", id, { kind: kind, data: clean, order: old && old.order ? old.order : Date.now(), updated: new Date().toISOString() });
  }
  function drop(kind, id) {
    var isDef = (DEF[kind] || []).some(function (d) { return d.id === id; });
    if (isDef) { var cur = item(kind, id) || { id: id }; put(kind, id, Object.assign({}, cur, { hidden: true })); }
    else c.remove("vision", id);
  }
  function settings() { var r = state.vision.get("settings"); return Object.assign({}, SETTINGS, r && r.data ? r.data : {}); }

  /* ---------- money ---------- */
  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[$,\s]/g, "")); return isFinite(n) ? n : null; }
  function usd(n) { return "$" + Math.round(n || 0).toLocaleString("en-US"); }
  function k(n) { n = n || 0; return n >= 1e6 ? "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M" : n >= 1e3 ? "$" + Math.round(n / 1e3) + "k" : usd(n); }
  function pmt(L, apr, yrs) { var r = apr / 12, n = yrs * 12; return r ? L * r / (1 - Math.pow(1 + r, -n)) : L / n; }
  function cost(g) {
    var A = settings(), L = [], up = 0, upL = [], p = num(g.price) || 0;
    if (g.kind === "house") {
      var dn = p * A.down / 100, loan = p - dn;
      L.push(["Mortgage, 30 years at " + A.rate + "%", pmt(loan, A.rate / 100, 30)], ["Property tax, about 1.2%", p * 0.012 / 12], ["Home insurance", 1200], ["Upkeep, pool and gardener", p * 0.0075 / 12], ["Utilities", 1000]);
      upL = [["Down payment " + A.down + "%", dn], ["Closing costs, about 1%", p * 0.01]];
    } else if (g.kind === "car" && g.fixed != null && g.fixed !== "") {
      L.push([g.fixedL || "Payment", num(g.fixed) || 0], ["Insurance", num(g.ins) || 0], [g.runL || "Running", num(g.run) || 0]);
      if (num(g.extra)) upL = [[g.extraL || "Extras", num(g.extra)]];
    } else if (g.kind === "car") {
      var otd = p * (1 + A.salesTax / 100) + (num(g.fees) || 1500), d2 = otd * A.down / 100;
      L.push(["Loan, 5 years at " + A.carRate + "%", pmt(otd - d2, A.carRate / 100, 5)], ["Insurance", num(g.ins) || 0], ["Service and tires", num(g.upkeep) || 0], [g.runL || "Gas", num(g.run) || 0]);
      upL = [["Down payment " + A.down + "% of " + usd(otd) + " out the door", d2]];
      if (num(g.extra)) upL.push([g.extraL || "Extras", num(g.extra)]);
    } else {
      if (num(g.monthly)) L.push([g.monthlyL || "A month", num(g.monthly)]);
      if (p) upL = [[g.priceL || "Up front", p]];
    }
    L = L.filter(function (x) { return x[1]; });
    var mo = L.reduce(function (s, x) { return s + x[1]; }, 0);
    up = upL.reduce(function (s, x) { return s + x[1]; }, 0);
    if (g.got) { up = 0; }
    return { L: L, mo: mo, up: up, upL: upL };
  }
  function gross(mo) { var A = settings(); return mo / (1 - A.save / 100) / (1 - A.tax / 100); }
  function goals() { return list("goal").sort(function (a, b) { return (a.stage - b.stage) || (a._order - b._order); }); }
  function counted() { return goals().filter(function (g) { return !g.off; }); }
  function stages() { var s = {}; counted().forEach(function (g) { s[g.stage] = 1; }); return Object.keys(s).map(Number).sort(function (a, b) { return a - b; }); }
  function moThrough(st) { return settings().life + counted().filter(function (g) { return g.stage <= st; }).reduce(function (s, g) { return s + cost(g).mo; }, 0); }
  function needAt(st) { return gross(moThrough(st)); }
  function fullNeed() { var ss = stages(); return needAt(ss.length ? ss[ss.length - 1] : 0); }
  function stageName(st) { return st === 0 ? "Have it" : "Unlock " + st; }
  function stageGoals(st) { return counted().filter(function (g) { return g.stage === st; }); }
  function shortName(n) { return String(n).replace(/^(Lamborghini|Mercedes-AMG|Rolls-Royce|Audemars Piguet) /, ""); }
  function upFor(st) { var gs = stageGoals(st), u = gs.reduce(function (s, g) { return s + cost(g).up; }, 0); if (gs.some(function (g) { return g.kind === "house" && !g.got; })) u += moThrough(st) * 6; return u; }
  function savedFor(st) { return stageGoals(st).filter(function (g) { return !g.got; }).reduce(function (s, g) { return s + (num(g.saved) || 0); }, 0); }
  function next() {
    var ss = stages().filter(function (s) { return s > 0; });
    for (var i = 0; i < ss.length; i++) { var gs = stageGoals(ss[i]); if (gs.some(function (g) { return !g.got; })) return { stage: ss[i], goals: gs, need: needAt(ss[i]), up: upFor(ss[i]), saved: savedFor(ss[i]) }; }
    return null;
  }

  /* ---------- income ---------- */
  function ym(d) { return (d || c.today()).slice(0, 7); }
  function monthName(m, long) { var p = m.split("-"); return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString(undefined, long ? { month: "long", year: "numeric" } : { month: "short" }); }
  function incomeRow(m) { var r = state.vision.get("inc-" + m); return r && r.data ? r.data : null; }
  function total(d) { return d ? ENGINES.reduce(function (s, e) { return s + (num(d[e.id]) || 0); }, 0) : 0; }
  function months() { return rows("income").map(function (r) { return r.id.slice(4); }).sort(); }
  function incomeNow() {
    var cur = incomeRow(ym());
    if (cur && total(cur) > 0) return { m: ym(), v: total(cur), d: cur };
    var ms = months().filter(function (m) { return m < ym() && total(incomeRow(m)) > 0; });
    if (ms.length) { var m = ms[ms.length - 1]; return { m: m, v: total(incomeRow(m)), d: incomeRow(m) }; }
    return { m: "", v: 0, d: null };
  }
  function prevMonth(m) { var p = m.split("-"), d = new Date(+p[0], +p[1] - 2, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }

  /* ---------- small parts ---------- */
  function segBar(seg) { return '<div class="seg vb-seg" role="group" aria-label="Vision section">' + SEGS.map(function (s) { return '<button data-act="v-seg" data-seg="' + s[0] + '" aria-pressed="' + (seg === s[0]) + '">' + s[1] + "</button>"; }).join("") + "</div>"; }
  function bar(pct, label) { pct = Math.max(0, Math.min(100, pct || 0)); return '<span class="vb-bar" role="img" aria-label="' + esc(label) + '"><i style="width:' + Math.max(pct, pct > 0 ? 1.5 : 0).toFixed(1) + '%"></i></span>'; }
  function pic(src, alt) { return src ? '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" loading="lazy">' : '<span class="vb-nopic">' + G.img + "</span>"; }
  function sec(title, extra, body, sub) { return '<section class="vb-sec"><h2>' + title + (extra ? '<span class="sp"></span>' + extra : "") + "</h2>" + (sub ? '<p class="vb-sub">' + sub + "</p>" : "") + body + "</section>"; }

  /* ---------- Board ---------- */
  function heroCard() {
    var need = fullNeed(), inc = incomeNow(), nx = next(), pct = need ? inc.v / need * 100 : 0;
    var h = '<div class="vb-hero"><div class="vb-stats">' +
      '<div><span class="k">Full vision</span><b>' + k(need) + '<small>/mo</small></b><span class="s">before tax</span></div>' +
      '<div><span class="k">You make</span><b>' + k(inc.v) + '<small>/mo</small></b><span class="s">' + (inc.m ? esc(monthName(inc.m, true)) : '<button class="link" data-act="v-income">Log this month</button>') + "</span></div>" +
      '<div><span class="k">Cash to get it all</span><b>' + k(stages().reduce(function (s, st) { return s + upFor(st); }, 0)) + '</b><span class="s">down payments and extras</span></div></div>' +
      bar(pct, Math.round(pct) + "% of the full vision") + '<div class="vb-barl"><span>' + (pct < 1 && pct > 0 ? pct.toFixed(1) : Math.round(pct)) + "% of the full vision</span></div>";
    if (nx) {
      var ip = inc.v / nx.need * 100, cp = nx.up ? nx.saved / nx.up * 100 : 100;
      h += '<button class="vb-next" data-act="v-seg" data-seg="plan"><span class="k">Next · ' + stageName(nx.stage) + '</span><span class="t">' + esc(nx.goals.map(function (g) { return shortName(g.name); }).join(" + ")) + "</span>" +
        '<span class="vb-two"><span><span class="l">Income</span>' + bar(ip, "Income toward the next unlock") + '<span class="n">' + k(inc.v) + " of " + k(nx.need) + "/mo</span></span>" +
        '<span><span class="l">Cash saved</span>' + bar(cp, "Cash saved toward the next unlock") + '<span class="n">' + k(nx.saved) + " of " + k(nx.up) + "</span></span></span></button>";
    } else h += '<div class="vb-next done"><span class="t">Everything unlocked.</span></div>';
    return h + "</div>";
  }
  function pageBoard() {
    var h = heroCard();
    var gar = GARAGE.map(function (id) { return item("goal", id); }).filter(Boolean);
    goals().forEach(function (g) { if ((g.kind === "car") && GARAGE.indexOf(g.id) < 0) gar.push(g); });
    h += sec("The garage", "", '<div class="vb-garage">' + gar.map(function (g) {
      return '<button class="vb-car' + (g.got ? " got" : "") + (g.off ? " off" : "") + '" data-act="v-goal" data-id="' + esc(g.id) + '"><span class="pic">' + pic(g.img, g.name) + '</span><span class="cap"><b>' + esc(shortName(g.name)) + "</b><span>" + (g.got ? "Got it" : stageName(g.stage)) + "</span></span></button>";
    }).join("") + "</div>");
    var homes = goals().filter(function (g) { return g.kind === "house"; });
    homes.forEach(function (g) {
      h += sec("Home", '<button class="link" data-act="v-goal" data-id="' + esc(g.id) + '">Edit</button>', '<button class="vb-home" data-act="' + (g.img ? "v-goal" : "v-pic") + '" data-id="' + esc(g.id) + '">' + (g.img ? '<img src="' + esc(g.img) + '" alt="' + esc(g.name) + '">' : '<span class="vb-add">' + G.camera + "<b>Add a photo of the house</b><span>It stays private to your board.</span></span>") +
        '<span class="cap"><b>' + esc(g.name) + "</b><span>" + esc(g.spec || "") + " · " + k(num(g.price)) + "</span></span></button>");
    });
    var ph = list("photo").sort(function (a, b) { return (num(a.order) || a._order) - (num(b.order) || b._order); });
    h += sec("Moodboard", '<button class="link" data-act="v-photo-add">Add photo</button>', '<div class="vb-mood">' + ph.map(function (p) {
      return '<button class="vb-ph" data-act="v-photo" data-id="' + esc(p.id) + '"><img src="' + esc(p.img) + '" alt="' + esc(p.label || "") + '" loading="lazy">' + (p.label ? '<span class="cap">' + esc(p.label) + "</span>" : "") + "</button>";
    }).join("") + '<button class="vb-ph add" data-act="v-photo-add">' + G.plus + "<span>Add photo</span></button></div>");
    h += '<input type="file" accept="image/*" id="v-file" hidden>';
    return h;
  }

  /* ---------- Plan ---------- */
  function goalRow(g) {
    var cst = cost(g), sv = num(g.saved) || 0;
    return '<li><button class="vb-row' + (g.off ? " off" : "") + '" data-act="v-goal" data-id="' + esc(g.id) + '"><span class="th">' + pic(g.img, g.name) + '</span><span class="tx"><b>' + esc(g.name) + "</b><span>" + esc(g.spec || "") + "</span>" +
      (!g.got && cst.up && sv ? bar(sv / cst.up * 100, "Saved toward it") + '<span class="sv">' + k(sv) + " of " + k(cst.up) + " saved</span>" : "") + "</span>" +
      '<span class="fig"><b>' + (num(g.price) ? k(num(g.price)) : "–") + "</b><span>" + (g.got ? "got it" : g.stage === 0 ? "yours" : "price") + "</span></span>" +
      '<span class="fig"><b>' + usd(cst.mo) + "</b><span>a month</span></span>" +
      '<span class="fig need"><b>' + (g.off ? "–" : k(needAt(g.stage)) + "/mo") + "</b><span>income needed</span></span></button></li>";
  }
  function pagePlan() {
    var inc = incomeNow(), h = "";
    var ss = {}; goals().forEach(function (g) { (ss[g.stage] = ss[g.stage] || []).push(g); });
    var body = Object.keys(ss).map(Number).sort(function (a, b) { return a - b; }).map(function (st) {
      var need = needAt(st), done = st > 0 && ss[st].every(function (g) { return g.got || g.off; }), cleared = inc.v >= need;
      return '<div class="vb-stage' + (done ? " done" : "") + '"><div class="vb-sh"><span class="chk">' + (done || st === 0 ? G.tick : st) + '</span><b>' + stageName(st) + '</b><span class="sp"></span><span class="' + (cleared ? "ok" : "") + '">' + (st === 0 ? "" : k(need) + "/mo" + (cleared ? " · cleared" : "")) + "</span></div>" +
        '<ul class="list">' + ss[st].map(goalRow).join("") + "</ul></div>";
    }).join("");
    h += sec("In order", '<button class="link" data-act="v-goal-add">Add a goal</button>', body, "Income needed is what you'd make a month, before tax, to carry that goal and everything above it, plus everyday life and " + settings().save + "% saved. Tap a goal to edit it, log cash saved or mark it done.");
    var A = settings(), act = counted(), mo = settings().life + act.reduce(function (s, g) { return s + cost(g).mo; }, 0), take = mo / (1 - A.save / 100), g = take / (1 - A.tax / 100);
    var t = '<table class="vb-math">' + act.map(function (x) { return "<tr class=\"sub\"><td>" + esc(x.name) + "</td><td>" + usd(cost(x).mo) + "</td></tr>"; }).join("") +
      '<tr class="sub"><td>Everyday life</td><td>' + usd(A.life) + "</td></tr>" +
      "<tr><td><b>Monthly cost of the life</b></td><td><b>" + usd(mo) + "</b></td></tr>" +
      '<tr class="sub"><td>Plus ' + A.save + "% kept for saving and investing</td><td>" + usd(take - mo) + "</td></tr>" +
      "<tr><td>Take-home needed</td><td>" + usd(take) + "</td></tr>" +
      '<tr class="sub"><td>Plus tax, about ' + A.tax + "%</td><td>" + usd(g - take) + "</td></tr>" +
      '<tr class="big"><td>Income needed a month</td><td>' + usd(g) + "</td></tr>" +
      '<tr class="sub"><td>A year</td><td>' + usd(g * 12) + "</td></tr></table>";
    h += sec("The math", '<button class="link" data-act="v-settings">Assumptions</button>', '<div class="vb-card">' + t + "</div>", "Estimates, not quotes. A lender, an insurer and a CPA give the real numbers.");
    h += sec("Start the house clock now", "", '<p class="vb-text">A jumbo mortgage for someone self-employed needs two years of tax returns showing the income. That is the one step that can\'t be rushed: pay yourself through the businesses, file clean, keep personal and business money apart.</p>');
    return h;
  }

  /* ---------- Style ---------- */
  function checkRow(kind, x, sub, right) {
    return '<li class="vb-ck' + (x.owned ? " owned" : "") + '"><button class="box" data-act="v-own" data-kind="' + kind + '" data-id="' + esc(x.id) + '" aria-pressed="' + !!x.owned + '" aria-label="' + (x.owned ? "Have it" : "Don't have it yet") + '">' + (x.owned ? G.tick : "") + '</button><button class="tx" data-act="v-item" data-kind="' + kind + '" data-id="' + esc(x.id) + '"><b>' + esc(x.name) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + '</button><span class="r">' + right + "</span></li>";
  }
  function stageLabel(st) { if (st === 0) return "Now"; var gs = stageGoals(st); return stageName(st) + (gs.length ? " · with the " + shortName(gs[0].name) : ""); }
  function pageStyle() {
    var cl = list("closet"), h = "", own = cl.filter(function (x) { return x.owned; }).length;
    var by = {}; cl.forEach(function (x) { (by[x.stage] = by[x.stage] || []).push(x); });
    var body = Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (st) {
      return '<div class="vb-group"><div class="vb-gh">' + esc(stageLabel(st)) + '</div><ul class="list">' + by[st].map(function (x) { return checkRow("closet", x, x.note, num(x.cost) ? k(num(x.cost)) : ""); }).join("") + "</ul></div>";
    }).join("");
    h += sec("Wardrobe", '<span class="n">' + own + " of " + cl.length + '</span><button class="link" data-act="v-item-add" data-kind="closet">Add</button>', body, "Fit first, then fabric, then the names. Tick a piece once you have it.");
    var sc = list("scent");
    h += sec("Fragrance", '<button class="link" data-act="v-item-add" data-kind="scent">Add</button>', '<ul class="list vb-list">' + sc.map(function (x) { return checkRow("scent", x, (x.role ? x.role + ". " : "") + (x.note || ""), (x.size ? esc(x.size) + "<br>" : "") + (num(x.cost) ? k(num(x.cost)) : "")); }).join("") + "</ul>", "One signature worn long enough to become yours, then one for the day and one for the night.");
    h += sec("Grooming", "", '<ul class="vb-plain">' + GROOMING.map(function (x) { return "<li><b>" + esc(x.name) + "</b>" + (x.note ? "<span>" + esc(x.note) + "</span>" : "") + "</li>"; }).join("") + "</ul>");
    return h;
  }

  /* ---------- Money ---------- */
  function pageMoney() {
    var m = ym(), d = incomeRow(m) || {}, tot = total(d), inc = incomeNow(), nx = next(), h = "";
    h += sec(esc(monthName(m, true)), '<button class="link" data-act="v-income">' + (tot ? "Edit" : "Log it") + "</button>",
      '<div class="vb-card vb-month"><div class="tot"><b>' + usd(tot) + "</b><span>" + (tot ? "this month so far" : "nothing logged yet this month") + '</span></div><ul class="list">' + ENGINES.map(function (e) {
        return '<li><button class="vb-eng" data-act="v-income"><span class="dot" style="background:var(--a-' + e.area + ')"></span><span class="tx"><b>' + esc(e.name) + "</b><span>" + esc(e.sub) + '</span></span><span class="v">' + usd(num(d[e.id]) || 0) + "</span></button></li>";
      }).join("") + "</ul></div>", "Log what each business paid you this month. The board and the plan use your latest month.");
    var ms = [], cur = m; for (var i = 0; i < 12; i++) { ms.unshift(cur); cur = prevMonth(cur); }
    var vals = ms.map(function (x) { return total(incomeRow(x)); }), max = Math.max.apply(null, vals.concat([nx ? nx.need : 0, 1]));
    var goalLine = nx ? nx.need / max * 100 : 0;
    h += sec("The last 12 months", "", '<div class="vb-card"><div class="vb-chart" role="img" aria-label="Income for the last 12 months">' + (nx ? '<span class="goal" style="bottom:' + goalLine.toFixed(1) + '%"><em>' + k(nx.need) + " for " + esc(shortName(nx.goals[0].name)) + "</em></span>" : "") +
      ms.map(function (x, i) { return '<span class="col"><i style="height:' + (vals[i] / max * 100).toFixed(1) + '%"></i><b>' + (vals[i] ? k(vals[i]) : "") + "</b><em>" + esc(monthName(x)) + "</em></span>"; }).join("") + "</div></div>");
    if (nx) {
      var gap = Math.max(0, nx.need - inc.v);
      h += sec("Next unlock", "", '<div class="vb-card vb-nx"><b>' + esc(nx.goals.map(function (g) { return g.name; }).join(" + ")) + "</b>" +
        '<div class="l"><span>Income</span><span>' + k(inc.v) + " of " + k(nx.need) + "/mo</span></div>" + bar(inc.v / nx.need * 100, "Income") +
        '<div class="l"><span>Cash saved</span><span>' + k(nx.saved) + " of " + k(nx.up) + "</span></div>" + bar(nx.up ? nx.saved / nx.up * 100 : 100, "Cash saved") +
        '<p class="vb-sub">' + (gap ? k(gap) + " a month more to clear the line. Then three months above it, with the down payment saved." : "Income line cleared. Keep it there three months and finish saving the down payment.") + "</p>" +
        '<div class="foot"><span class="sp"></span><button class="btn ghost" data-act="v-goal" data-id="' + esc(nx.goals[0].id) + '">Log cash saved</button></div></div>');
    }
    return h;
  }

  /* ---------- Check ---------- */
  function verdictHTML(r) {
    var lbl = { fits: "Fits the plan", depends: "Depends", against: "Works against the plan" }[r.verdict] || "Verdict";
    function li(a) { return Array.isArray(a) && a.length ? "<ul>" + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : '<p class="vb-sub">Nothing.</p>'; }
    return '<div class="vb-verdict v-' + esc(r.verdict) + '"><div class="vh"><span class="vd"></span><span>' + lbl + '</span></div><div class="vt">' + esc(r.headline) + "</div><p>" + esc(r.why) + "</p>" +
      '<div class="vg"><div><span class="k">Moves you toward</span>' + li(r.helps) + '</div><div><span class="k">What it costs you</span>' + li(r.costs) + "</div></div>" +
      (r.effect ? '<div class="vx"><span class="k">Effect on the timeline</span><p>' + esc(r.effect) + "</p></div>" : "") +
      (r.instead ? '<div class="vx"><span class="k">Better move</span><p>' + esc(r.instead) + "</p></div>" : "") +
      (r.next ? '<div class="vx"><span class="k">Next step</span><p>' + esc(r.next) + "</p></div>" : "") + "</div>";
  }
  function pageCheck() {
    var h = "", hist = rows("check").sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    h += '<form id="v-check-form" class="vb-check"><label for="v-idea" class="vb-sub">An idea, an offer, a purchase, a habit, a thought. It gets held up against your goals, your order, your income and your rules.</label>' +
      '<textarea id="v-idea" data-key="v-idea" placeholder="Someone offered me 20% of their agency if I put in $5k and run the sales…"></textarea>' +
      '<div class="chips">' + CHECK_EXAMPLES.map(function (x) { return '<button type="button" class="chip" data-act="v-ex">' + esc(x) + "</button>"; }).join("") + "</div>" +
      '<div class="foot"><button class="btn" type="submit"' + (checking || !c.sample() ? " disabled" : "") + ">" + (checking ? "Checking…" : "Check it") + "</button>" + (!c.sample() ? '<span class="vb-sub">Checking needs the AI connection.</span>' : "") + "</div></form>";
    if (lastResult) h += verdictHTML(lastResult);
    h += sec("Your rules", '<button class="link" data-act="v-item-add" data-kind="rule">Add</button>', '<ul class="list vb-list">' + list("rule").map(function (r) { return '<li><button class="vb-rule" data-act="v-item" data-kind="rule" data-id="' + esc(r.id) + '"><b>' + esc(r.title || r.name) + "</b><span>" + esc(r.text || "") + "</span></button></li>"; }).join("") + "</ul>");
    if (hist.length) h += sec("Past checks", "", '<ul class="list vb-list">' + hist.map(function (x) {
      return '<li><button class="vb-past v-' + esc(x.r && x.r.verdict) + '" data-act="v-past" data-id="' + esc(x.id) + '"><span class="vd"></span><span class="q">' + esc(x.q) + '</span><span class="d">' + esc(c.fmt(String(x.at).slice(0, 10))) + "</span></button></li>";
    }).join("") + "</ul>");
    return h;
  }
  function profile() {
    var A = settings(), inc = incomeNow(), lines = [];
    stages().forEach(function (st) { var gs = stageGoals(st); lines.push(stageName(st) + ": " + gs.map(function (g) { return g.name + (num(g.price) ? " ($" + Math.round(num(g.price)).toLocaleString() + ")" : "") + (g.got ? " [got it]" : ""); }).join(", ") + ". Income needed before tax through this step: $" + Math.round(needAt(st)).toLocaleString() + "/month. Cash up front: $" + Math.round(upFor(st)).toLocaleString() + ", saved so far $" + Math.round(savedFor(st)).toLocaleString() + "."); });
    return ["About me: Los Angeles. Building four businesses: True North (education program and insurance agency, the main engine), Baselab (short-form content agency), D&G Carpet Cleaning (my dad's business, helping now, maybe a stake later), and a simple self-funded AI tool.",
      "Income: $" + Math.round(inc.v).toLocaleString() + "/month" + (inc.d ? " (" + ENGINES.map(function (e) { return e.name + " $" + Math.round(num(inc.d[e.id]) || 0).toLocaleString(); }).join(", ") + ")" : " (nothing logged yet)") + ".",
      "Goals, in the order I unlock them:"].concat(lines).concat([
      "Everyday life costs about $" + A.life.toLocaleString() + "/month. I save " + A.save + "% before spending. Tax about " + A.tax + "%.",
      "Body: 182 lb at about 9% body fat by 24 October 2027, lifting four days a week.",
      "Style: quiet luxury in black, charcoal, navy and camel; Loro Piana and Ralph Lauren Purple Label; AP Royal Oak 15400ST in black. One signature fragrance now.",
      "My rules: " + list("rule").map(function (r) { return (r.title || r.name) + ": " + (r.text || ""); }).join(" ")]).join("\n");
  }
  async function runCheck(q) {
    var s = c.sample(); if (!s || checking) return;
    checking = true; lastResult = null; c.render();
    var prompt = profile() + '\n\nGive me a straight answer on this, from someone on my side who cares more about my goals than my feelings:\n<<<' + q + '>>>\n\nJudge it against my goals, order, income, timeline and rules. Use real numbers where you can (dollars, months of delay or speed-up, hours a week). If it is a habit or a thought, judge whether it builds me or drains me. Plain words, short sentences, no hype, no emoji.\nReply with JSON only: {"verdict":"fits"|"depends"|"against","headline":"one short sentence","why":"two or three sentences","helps":["up to 3 short points"],"costs":["up to 3 short points"],"effect":"one sentence on how it moves the next unlock, or empty","instead":"a better version of the same move, or empty","next":"one concrete next step"}';
    try {
      var r = await s.json(prompt, { modelTier: "default" });
      if (!r || !r.verdict) throw new Error("empty");
      lastResult = r; var at = new Date().toISOString();
      put("check", "ck-" + c.newId(), { q: q, r: r, at: at });
      var ta = c.$("v-idea"); if (ta) ta.value = "";
    } catch (e) { c.toast("That check didn't come back. Try again."); }
    checking = false; c.render();
  }

  /* ---------- sheets ---------- */
  function fld(id, label, val, attrs) { return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" value="' + esc(val == null ? "" : val) + '" ' + (attrs || 'inputmode="decimal"') + "></div>"; }
  function stageSelect(id, val) { var o = ""; for (var i = 0; i <= 9; i++) o += '<option value="' + i + '"' + (+val === i ? " selected" : "") + ">" + (i === 0 ? "Now / have it" : "Unlock " + i) + "</option>"; return '<div class="field"><label for="' + id + '">When</label><select id="' + id + '">' + o + "</select></div>"; }
  function goalSheet(id) {
    var g = id ? item("goal", id) : { kind: "car", stage: 1, name: "", spec: "", price: "" }; if (!g) return;
    var cst = cost(g), car = g.kind === "car", lines = cst.L.map(function (l) { return "<div><span>" + esc(l[0]) + "</span><span>" + usd(l[1]) + "</span></div>"; }).join("") + '<div class="tot"><span>A month</span><span>' + usd(cst.mo) + "</span></div>" + cst.upL.map(function (l) { return "<div><span>" + esc(l[0]) + "</span><span>" + usd(l[1]) + "</span></div>"; }).join("");
    var kinds = [["car", "Car or bike"], ["house", "Home"], ["style", "Style"], ["other", "Other"]];
    c.openSheet('<form id="v-goal-form" data-id="' + esc(id || "") + '">' + (g.img ? '<div class="vb-sheetpic"><img src="' + esc(g.img) + '" alt=""></div>' : "") +
      "<h3>" + (id ? esc(g.name) : "New goal") + "</h3>" +
      fld("vg-name", "Name", g.name, 'autocomplete="off"') + fld("vg-spec", "Spec", g.spec, 'autocomplete="off"') +
      '<div class="two">' + fld("vg-price", "Price ($)", g.price) + stageSelect("vg-stage", g.stage) + "</div>" +
      '<div class="two"><div class="field"><label for="vg-kind">Kind</label><select id="vg-kind">' + kinds.map(function (x) { return '<option value="' + x[0] + '"' + (g.kind === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></div>" + fld("vg-monthly", "Monthly budget ($)", g.monthly) + "</div>" +
      (car ? '<div class="two">' + fld("vg-ins", "Insurance a month", g.ins) + fld("vg-upkeep", "Service a month", g.upkeep) + "</div>" : "") +
      '<div class="two">' + fld("vg-saved", "Cash saved toward it", g.saved) + fld("vg-extra", "One-off extras ($)", g.extra) + "</div>" +
      '<label class="vb-tog"><input type="checkbox" id="vg-got"' + (g.got ? " checked" : "") + "> Got it" + (g.gotOn ? " · " + esc(c.fmt(g.gotOn)) : "") + '</label><label class="vb-tog"><input type="checkbox" id="vg-on"' + (g.off ? "" : " checked") + "> Count it in the math</label>" +
      (id ? '<details class="vb-break"><summary>The breakdown</summary><div class="lines">' + lines + "</div></details>" : "") +
      '<div class="foot">' + (id ? '<button type="button" class="btn danger" data-act="v-goal-del" data-id="' + esc(id) + '">Remove</button>' : "") + (id ? '<button type="button" class="btn ghost" data-act="v-pic" data-id="' + esc(id) + '">' + (g.img ? "Change photo" : "Add photo") + "</button>" : "") + '<span class="sp"></span><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function incomeSheet(m) {
    m = m || ym(); var d = incomeRow(m) || {};
    c.openSheet('<form id="v-income-form"><h3>Income</h3><p class="lead">What each business paid you. Before tax.</p><div class="field"><label for="vi-month">Month</label><input id="vi-month" type="month" value="' + m + '"></div>' +
      ENGINES.map(function (e) { return fld("vi-" + e.id, esc(e.name), d[e.id] == null ? "" : d[e.id], 'inputmode="decimal" placeholder="0"'); }).join("") +
      '<div class="foot"><span class="sp"></span><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function settingsSheet() {
    var A = settings(), F = [["tax", "Tax rate, %"], ["save", "Kept for saving, %"], ["down", "Down payment, %"], ["rate", "Mortgage rate, %"], ["carRate", "Car loan rate, %"], ["salesTax", "Sales tax, %"], ["life", "Everyday life a month ($)"]];
    c.openSheet('<form id="v-settings-form"><h3>Assumptions</h3><p class="lead">Every number on the page uses these.</p><div class="two">' + F.map(function (f) { return fld("vs-" + f[0], f[1], A[f[0]]); }).join("") + '</div><div class="foot"><button type="button" class="btn danger" data-act="v-settings-reset">Reset</button><span class="sp"></span><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function itemSheet(kind, id) {
    var x = id ? item(kind, id) : { stage: 0 }; if (!x) return;
    var rule = kind === "rule", title = { closet: "Wardrobe piece", scent: "Fragrance", rule: "Rule" }[kind];
    c.openSheet('<form id="v-item-form" data-kind="' + kind + '" data-id="' + esc(id || "") + '"><h3>' + (id ? "Edit " : "New ") + title.toLowerCase() + "</h3>" +
      fld("vx-name", rule ? "Rule" : "Name", rule ? (x.title || x.name) : x.name, 'autocomplete="off"') +
      (rule ? '<div class="field"><label for="vx-note">What it means</label><textarea id="vx-note">' + esc(x.text || "") + "</textarea></div>" :
        (kind === "scent" ? fld("vx-role", "When you wear it", x.role, 'autocomplete="off"') : "") + fld("vx-note", "Note", x.note, 'autocomplete="off"') + '<div class="two">' + stageSelect("vx-stage", x.stage) + fld("vx-cost", "Cost ($)", x.cost) + "</div>") +
      '<div class="foot">' + (id ? '<button type="button" class="btn danger" data-act="v-item-del" data-kind="' + kind + '" data-id="' + esc(id) + '">Remove</button>' : "") + '<span class="sp"></span><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }
  function photoSheet(id) {
    var p = item("photo", id); if (!p) return;
    c.openSheet('<form id="v-photo-form" data-id="' + esc(id) + '"><div class="vb-sheetpic tall"><img src="' + esc(p.img) + '" alt=""></div>' + fld("vp-label", "Caption", p.label, 'autocomplete="off"') +
      '<div class="foot"><button type="button" class="btn danger" data-act="v-photo-del" data-id="' + esc(id) + '">Remove</button><span class="sp"></span><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn" type="submit">Save</button></div></form>');
  }

  // Photos are shrunk to 1200px JPEGs and kept in the row, so they stay private to the board.
  function readPhoto(file, done) {
    if (!file) return;
    if (file.size > 15e6) { c.toast("That image is too big. Pick one under 15 MB."); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var W = Math.min(1200, img.naturalWidth || 1200), H = Math.round((img.naturalHeight || W) * W / (img.naturalWidth || W)), cv = document.createElement("canvas");
      cv.width = W; cv.height = H; cv.getContext("2d").drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
      var out; try { out = cv.toDataURL("image/jpeg", 0.82); } catch (_) { c.toast("Couldn't read that image."); return; }
      done(out);
    };
    img.onerror = function () { URL.revokeObjectURL(url); c.toast("Couldn't read that image."); };
    img.src = url;
  }
  function pickPhoto(target) { photoFor = target; var f = c.$("v-file"); if (!f) { f = document.createElement("input"); f.type = "file"; f.accept = "image/*"; f.id = "v-file"; f.hidden = true; document.body.appendChild(f); } f.value = ""; f.click(); }

  /* ---------- public ---------- */
  function page() {
    var seg = state.vseg || "board", d = c.today();
    var h = '<div class="hero"><div class="grow"><div class="kicker" style="color:var(--muted)">' + esc(c.toDate(d).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })) + '</div><h1>Vision</h1></div></div>';
    if (state.visionLocal) h += '<div class="banner">Vision is saving on this device only until its table is added to your database.</div>';
    h += segBar(seg);
    h += seg === "plan" ? pagePlan() : seg === "style" ? pageStyle() : seg === "money" ? pageMoney() : seg === "check" ? pageCheck() : pageBoard();
    return '<div class="single vb">' + h + "</div>";
  }
  function todayCard() {
    var nx = next(), inc = incomeNow();
    var line = nx ? "Next: " + nx.goals.map(function (g) { return shortName(g.name); }).join(" + ") + " at " + k(nx.need) + " a month" : "Everything unlocked";
    var meta = (inc.v ? k(inc.v) + " a month now" : "Log this month's income") + (nx ? " · " + Math.round(Math.min(100, inc.v / nx.need * 100)) + "% of the way" : "");
    return '<button class="htoday" data-act="go" data-view="vision"><span class="ic sq" style="--c:#1d1d1f">' + G.star + '</span><span class="grow"><span class="l">Vision</span><span class="t">' + esc(line) + '</span><span class="m">' + esc(meta) + "</span></span>" + G.chev + "</button>";
  }
  function act(a, el) {
    var id = el.dataset.id, kind = el.dataset.kind, x;
    if (a === "v-seg") { if (el.closest(".sheet")) c.closeSheet(); state.vseg = el.dataset.seg; c.render(); window.scrollTo(0, 0); }
    else if (a === "v-goal") goalSheet(id);
    else if (a === "v-goal-add") goalSheet("");
    else if (a === "v-goal-del") { x = item("goal", id); c.closeSheet(); drop("goal", id); if (x) c.toast("Removed " + x.name); }
    else if (a === "v-pic") { if (!el.closest(".sheet")) { pickPhoto({ kind: "goal", id: id }); } else { c.closeSheet(); pickPhoto({ kind: "goal", id: id }); } }
    else if (a === "v-photo") photoSheet(id);
    else if (a === "v-photo-add") pickPhoto({ kind: "photo" });
    else if (a === "v-photo-del") { c.closeSheet(); drop("photo", id); }
    else if (a === "v-income") incomeSheet();
    else if (a === "v-settings") settingsSheet();
    else if (a === "v-settings-reset") { c.closeSheet(); c.remove("vision", "settings"); }
    else if (a === "v-own") { x = item(kind, id); if (x) put(kind, id, Object.assign({}, x, { owned: !x.owned })); }
    else if (a === "v-item") itemSheet(kind, id);
    else if (a === "v-item-add") itemSheet(kind, "");
    else if (a === "v-item-del") { c.closeSheet(); drop(kind, id); }
    else if (a === "v-ex") { var ta = c.$("v-idea"); if (ta) { ta.value = el.textContent; ta.focus(); } }
    else if (a === "v-past") { x = state.vision.get(id); if (x && x.data && x.data.r) c.openSheet('<div class="vb-pastsheet"><p class="vb-sub">' + esc(x.data.q) + "</p>" + verdictHTML(x.data.r) + '<div class="foot"><button type="button" class="btn danger" data-act="v-past-del" data-id="' + esc(id) + '">Delete</button><span class="sp"></span><button type="button" class="btn" data-act="close">Done</button></div></div>', true); }
    else if (a === "v-past-del") { c.closeSheet(); c.remove("vision", id); }
    else return false;
    return true;
  }
  function submit(f) {
    var v = function (i) { var e = c.$(i); return e ? e.value.trim() : ""; }, id;
    if (f.id === "v-check-form") { var q = v("v-idea"); if (q) runCheck(q); else { var t = c.$("v-idea"); if (t) t.focus(); } }
    else if (f.id === "v-goal-form") {
      id = f.dataset.id; var old = id ? item("goal", id) : {}; if (!v("vg-name")) { c.toast("Give it a name"); return true; }
      var g = Object.assign({}, old, { name: v("vg-name"), spec: v("vg-spec"), price: num(v("vg-price")), stage: +v("vg-stage"), kind: v("vg-kind"), monthly: num(v("vg-monthly")), saved: num(v("vg-saved")), extra: num(v("vg-extra")), off: !c.$("vg-on").checked });
      if (c.$("vg-ins")) { g.ins = num(v("vg-ins")); g.upkeep = num(v("vg-upkeep")); }
      var got = c.$("vg-got").checked; if (got && !old.got) g.gotOn = c.today(); if (!got) g.gotOn = ""; g.got = got;
      if (g.kind === "car" && g.run == null && !id) { g.ins = g.ins || Math.round((g.price || 0) * 0.003); g.upkeep = g.upkeep || 250; g.run = 300; g.runL = "Gas"; }
      c.closeSheet(); put("goal", id || "g-" + c.newId(), g);
      if (got && !old.got) c.toast("Got it: " + g.name + ". That's one.");
    } else if (f.id === "v-income-form") {
      var m = v("vi-month") || ym(), d = {}; ENGINES.forEach(function (e) { d[e.id] = num(v("vi-" + e.id)) || 0; });
      c.closeSheet(); put("income", "inc-" + m, Object.assign({ month: m }, d)); c.toast("Logged " + usd(total(d)) + " for " + monthName(m, true));
    } else if (f.id === "v-settings-form") {
      var A = {}; ["tax", "save", "down", "rate", "carRate", "salesTax", "life"].forEach(function (key) { var n = num(v("vs-" + key)); A[key] = n == null ? SETTINGS[key] : n; });
      if (A.tax >= 90 || A.save >= 90) { c.toast("Keep tax and saving under 90%"); return true; }
      c.closeSheet(); put("settings", "settings", A);
    } else if (f.id === "v-item-form") {
      var kd = f.dataset.kind; id = f.dataset.id; var o = id ? item(kd, id) : {};
      if (!v("vx-name")) { c.toast("Give it a name"); return true; }
      var n2 = kd === "rule" ? Object.assign({}, o, { title: v("vx-name"), text: v("vx-note") }) : Object.assign({}, o, { name: v("vx-name"), note: v("vx-note"), stage: +v("vx-stage"), cost: num(v("vx-cost")) }, kd === "scent" ? { role: v("vx-role") } : {});
      c.closeSheet(); put(kd, id || kd.slice(0, 2) + "-" + c.newId(), n2);
    } else if (f.id === "v-photo-form") {
      id = f.dataset.id; var p = item("photo", id); c.closeSheet(); if (p) put("photo", id, Object.assign({}, p, { label: v("vp-label") }));
    } else return false;
    return true;
  }
  function change(e) {
    if (e.target.id !== "v-file") return false;
    var file = e.target.files && e.target.files[0], tg = photoFor; photoFor = null; if (!file || !tg) return true;
    readPhoto(file, function (img) {
      if (tg.kind === "goal") { var g = item("goal", tg.id); if (g) { put("goal", tg.id, Object.assign({}, g, { img: img })); c.toast("Photo saved"); } }
      else put("photo", "ph-" + c.newId(), { img: img, label: "", order: Date.now() });
    });
    return true;
  }

  return { page: page, todayCard: todayCard, act: act, submit: submit, change: change };
}
