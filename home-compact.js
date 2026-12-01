/* Home "Today" card (23 Nov 2026): Daily goal + Reading plan shown as ONE compact block at the top of #mr-card.
   It reads what daily-goal.js and the inline reading plan already work out (those two parts keep running,
   hidden), and writes the same saved settings, so nothing is lost. The Khatm journey map stays below.
   Remove this file's <script> tag to undo (the two old parts then show again). */
(function () {
  "use strict";
  if (window.__mtCard) return; window.__mtCard = 1;
  var PLAN_KEY = "quranReadingPlan", DISMISS_KEY = "quranReadingPlanDismissed", GOAL_KEY = "quranDailyGoal", QTOT = 6234;
  var open = false, mode = null, lastSig = "", card = null, timer = null;

  var css =
    "#mr-card.mt-on .mr-goal,#mr-card.mt-on .mr-plan{display:none!important}" +
    "#mr-card .mt-card{padding:14px 18px 12px;font-family:Inter,sans-serif;color:var(--ink)}" +
    ".mt-row{display:flex;align-items:center;gap:14px}" +
    ".mt-ring{flex:none;position:relative;width:52px;height:52px}" +
    ".mt-ring svg{width:52px;height:52px;transform:rotate(-90deg)}" +
    ".mt-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 14px Inter,sans-serif;color:var(--ink)}" +
    ".mt-mid{flex:1;min-width:0}" +
    ".mt-t{font-weight:700;font-size:16px;line-height:1.25}" +
    ".mt-s{font-size:13px;color:var(--muted);margin-top:2px;line-height:1.35}" +
    ".mt-edit{flex:none;border:1px solid var(--line-strong);background:none;color:var(--accent);border-radius:999px;padding:7px 12px;font:700 12.5px Inter,sans-serif;cursor:pointer;white-space:nowrap}" +
    ".mt-strip{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}" +
    ".mt-chip{font:600 12px/1 Inter,sans-serif;padding:6px 10px;border-radius:999px;background:color-mix(in srgb,var(--gold) 13%,transparent);color:var(--ink)}" +
    ".mt-link{display:block;border:0;background:none;padding:0;margin-top:10px;color:var(--accent);font:600 12.5px Inter,sans-serif;cursor:pointer;text-align:left}" +
    ".mt-panel{margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)}" +
    ".mt-pl{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin:0 0 6px}" +
    ".mt-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}" +
    ".mt-chips button{border:1px solid var(--line-strong);background:none;color:var(--ink);border-radius:999px;padding:6px 12px;font:600 12.5px Inter,sans-serif;cursor:pointer}" +
    ".mt-chips button.on{background:var(--accent);color:var(--bg-soft);border-color:var(--accent)}" +
    ".mt-custom{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:-4px 0 12px}" +
    ".mt-custom input,.mt-custom select{border:1px solid var(--line-strong);background:var(--bg-soft);color:var(--ink);border-radius:999px;padding:6px 12px;font:600 13px Inter,sans-serif;outline:none}" +
    ".mt-custom input{width:96px}.mt-custom input:focus{border-color:var(--accent)}" +
    ".mt-custom .mt-go{border:0;background:var(--accent);color:var(--bg-soft);border-radius:999px;padding:7px 15px;font:700 12.5px Inter,sans-serif;cursor:pointer}" +
    ".mt-hint{width:100%;font-size:12.5px;color:var(--muted)}";
  var st = document.createElement("style"); st.id = "mt-css"; st.textContent = css; document.head.appendChild(st);

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ldel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function getPlan() {
    try { var p = JSON.parse(ls(PLAN_KEY)); if (p && p.startDate && (p.type === "30" || p.type === "60" || (p.type === "custom" && p.days > 0))) return p; } catch (e) {}
    return null;
  }
  function getGoal() { try { var g = JSON.parse(ls(GOAL_KEY)); if (g && g.goal > 0) return g.goal; } catch (e) {} return 10; }
  function planDays(p) { return p ? (p.type === "30" ? 30 : p.type === "60" ? 60 : p.days) : 0; }
  function chip(s) { return '<span class="mt-chip">' + esc(s) + "</span>"; }

  function planInfo(plan) {
    var r = { day: 0, total: 0, t: "", d: "" };
    if (!plan) return r;
    r.total = planDays(plan);
    var a = new Date(plan.startDate + "T00:00:00"), b = new Date(today() + "T00:00:00");
    r.day = Math.min(r.total, Math.max(1, Math.round((b - a) / 86400000) + 1));
    var sec = document.getElementById("qrp-section"), eb = sec && sec.querySelector(".eyebrow");
    if (eb && /Day\s+\d+\s+of/.test(eb.textContent)) {
      var sib = sec.querySelectorAll(".eyebrow ~ div");
      r.t = sib[0] ? sib[0].textContent.trim() : ""; r.d = sib[1] ? sib[1].textContent.trim() : "";
    }
    return r;
  }

  function panel(plan, goal) {
    var pd = planDays(plan), h = '<div class="mt-panel"><div class="mt-pl">Finish the whole Quran in</div><div class="mt-chips">';
    [[365, "1 year"], [182, "6 months"], [91, "3 months"]].forEach(function (o) {
      var per = Math.ceil(QTOT / o[0]);
      h += '<button type="button" data-mt="plan" data-d="' + o[0] + '" data-p="' + per + '"' + (pd === o[0] ? ' class="on"' : "") + ">" + o[1] + " \u00B7 " + per + " a day</button>";
    });
    var cp = pd && [365, 182, 91].indexOf(pd) < 0;
    h += '<button type="button" data-mt="cplan"' + (cp || mode === "plan" ? ' class="on"' : "") + ">" + (cp ? "Custom: " + pd + " days" : "Custom") + "</button></div>";
    if (mode === "plan") h += '<div class="mt-custom"><input type="number" min="1" max="6234" inputmode="numeric" placeholder="19" aria-label="Number"><select aria-label="Unit"><option value="v">verses a day</option><option value="d">days to finish</option></select><button type="button" class="mt-go" data-mt="go">Start</button><div class="mt-hint"></div></div>';
    h += '<div class="mt-pl">Or skip the plan, just a daily goal</div><div class="mt-chips">';
    [10, 20, 50].forEach(function (n) {
      h += '<button type="button" data-mt="goal" data-g="' + n + '"' + (!plan && goal === n ? ' class="on"' : "") + ">" + n + " verses</button>";
    });
    var cg = !plan && [10, 20, 50].indexOf(goal) < 0;
    h += '<button type="button" data-mt="cgoal"' + (cg || mode === "goal" ? ' class="on"' : "") + ">" + (cg ? "Custom: " + goal : "Custom") + "</button></div>";
    if (mode === "goal") h += '<div class="mt-custom"><input type="number" min="1" max="6234" inputmode="numeric" placeholder="Verses per day" aria-label="Verses per day"><button type="button" class="mt-go" data-mt="go">Set</button><div class="mt-hint"></div></div>';
    return h + "</div>";
  }

  function render(force) {
    var box = document.getElementById("mr-card"), m = document.querySelector("#dg-card .dg-m");
    if (!box || !m) return;
    var ringEl = document.querySelector("#dg-card .dg-ring"), subEl = document.querySelector("#dg-card .dg-s");
    var title = m.textContent.trim(), sub = subEl ? subEl.textContent.trim() : "";
    var goal = getGoal(), plan = getPlan(), info = planInfo(plan);
    var sig = [title, sub, ringEl ? ringEl.textContent : "", goal, plan ? JSON.stringify(plan) : "", info.t, info.d, info.day, open, mode].join("|");
    if (!card || !card.isConnected || card.parentNode !== box) {
      card = document.createElement("div"); card.className = "mt-card"; card.setAttribute("role", "group"); card.setAttribute("aria-label", "Today's reading");
      card.addEventListener("click", onClick); card.addEventListener("input", hint); card.addEventListener("change", hint);
      card.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target && e.target.matches && e.target.matches(".mt-custom input")) { e.preventDefault(); submitCustom(); } });
      box.insertBefore(card, box.firstChild); lastSig = "";
    }
    if (!force && sig === lastSig) return;
    lastSig = sig;
    var keepV = null, keepS = null, ai = card.querySelector(".mt-custom input"), as = card.querySelector(".mt-custom select");
    if (ai && ai.value) keepV = ai.value; if (as) keepS = as.value;
    var chips = "";
    if (plan) {
      chips += chip("\uD83D\uDCC5 Day " + info.day + " of " + info.total);
      if (info.d) chips += chip(info.d.replace(/\.$/, "").replace(" of schedule", "").split(" \u2014 ")[0]);
      var t = /up to Chapter\s+(\d+),\s*verse\s+(\d+)/i.exec(info.t);
      if (t && /Today/i.test(info.t)) chips += chip("\uD83D\uDCD6 Read up to Chapter " + t[1] + ", verse " + t[2]);
      else if (info.t) chips += chip(info.t);
    }
    var h = '<div class="mt-row"><div class="mt-ring" aria-hidden="true">' + (ringEl ? ringEl.innerHTML : "") + "</div>" +
      '<div class="mt-mid"><div class="mt-t">' + esc(title) + '</div><div class="mt-s">' + esc(sub) + "</div></div>" +
      '<button type="button" class="mt-edit" data-mt="toggle" aria-expanded="' + open + '" aria-label="Change daily goal or reading plan">' + (open ? "Done" : "Goal: " + goal + " \u270E") + "</button></div>";
    if (plan && chips) h += '<div class="mt-strip">' + chips + "</div>";
    else if (!plan && !open) h += '<button type="button" class="mt-link" data-mt="open">Finish the Quran at your own pace \u2014 set a reading plan \u2192</button>';
    if (open) h += panel(plan, goal);
    card.innerHTML = h;
    box.classList.add("mt-on");
    if (open && mode && keepV !== null) { var ni = card.querySelector(".mt-custom input"); if (ni) { ni.value = keepV; } }
    if (open && mode === "plan" && keepS) { var ns = card.querySelector(".mt-custom select"); if (ns) ns.value = keepS; }
    hint();
  }

  function calcPlan(n, unit) {
    if (unit === "d") { n = Math.min(n, 3650); return { days: n, per: Math.ceil(QTOT / n) }; }
    n = Math.min(n, QTOT); return { days: Math.ceil(QTOT / n), per: n };
  }
  function hint() {
    var box = card && card.querySelector(".mt-custom"); if (!box) return;
    var inp = box.querySelector("input"), sel = box.querySelector("select"), hh = box.querySelector(".mt-hint"), n = Math.round(+inp.value);
    if (!(n >= 1)) { hh.textContent = mode === "plan" ? "Type how many verses a day, or how many days to finish." : "Type how many verses you want to read each day."; return; }
    if (mode === "plan") {
      var c = calcPlan(n, sel && sel.value);
      hh.textContent = sel && sel.value === "d" ? "About " + c.per + " verses a day." : "You will finish the Quran in " + c.days + " days" + (c.days >= 60 ? " (about " + Math.round(c.days / 30.4) + " months)" : "") + ".";
    } else hh.textContent = "At this pace you finish the Quran in about " + Math.ceil(QTOT / Math.min(n, QTOT)) + " days.";
  }
  function fireGoal(n) { try { document.dispatchEvent(new CustomEvent("quran:goal-set", { detail: n })); } catch (e) {} }
  function after() { render(true); setTimeout(function () { render(false); }, 700); setTimeout(function () { render(false); }, 1500); }
  function startPlan(days, per) {
    lset(PLAN_KEY, JSON.stringify({ type: "custom", startDate: today(), days: days })); ldel(DISMISS_KEY);
    open = false; mode = null; fireGoal(per); after();
  }
  function setGoal(n) { ldel(PLAN_KEY); lset(DISMISS_KEY, "1"); open = false; mode = null; fireGoal(n); after(); }
  function submitCustom() {
    var inp = card.querySelector(".mt-custom input"); if (!inp) return;
    var n = Math.round(+inp.value);
    if (!(n >= 1)) { inp.style.borderColor = "#d33"; inp.focus(); return; }
    if (mode === "plan") { var sel = card.querySelector(".mt-custom select"), c = calcPlan(n, sel && sel.value); startPlan(c.days, c.per); }
    else setGoal(Math.min(n, QTOT));
  }
  function onClick(e) {
    var b = e.target.closest && e.target.closest("[data-mt]"); if (!b || !card.contains(b)) return;
    var a = b.getAttribute("data-mt");
    if (a === "toggle") { open = !open; mode = null; render(true); }
    else if (a === "open") { open = true; render(true); }
    else if (a === "plan") startPlan(+b.getAttribute("data-d"), +b.getAttribute("data-p"));
    else if (a === "goal") setGoal(+b.getAttribute("data-g"));
    else if (a === "cplan" || a === "cgoal") {
      var mm = a === "cplan" ? "plan" : "goal"; mode = mode === mm ? null : mm; render(true);
      var i = card.querySelector(".mt-custom input"); if (i) i.focus();
    } else if (a === "go") submitCustom();
  }

  function soon() { clearTimeout(timer); timer = setTimeout(function () { try { render(false); } catch (e) {} }, 120); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("quran:verse-read", soon);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") soon(); });
  soon();
})();
