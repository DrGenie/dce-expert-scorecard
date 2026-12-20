(function () {
  "use strict";
  var C = window.SCORECARD_CONFIG || {};
  var D = window.SCORECARD_DATA;
  var KEY = "dce-expert-scorecard-v3";
  var ALL = [];
  D.domains.forEach(function (d) { d.features.forEach(function (f) { f.domain = d.id; ALL.push(f); }); });
  var byNum = {};
  ALL.forEach(function (f) { byNum[f.n] = f; });
  var ordered = ALL.slice().sort(function (a, b) { return a.n - b.n; });

  /* ---------- state ---------- */
  function newState() { return { step: 0, a: {}, started: new Date().toString(), t0: Date.now(), rid: "R" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase() }; }
  var S = load() || newState();
  if (!S.rid) S.rid = newState().rid;
  if (!S.t0) S.t0 = Date.now();
  function load() {
    try {
      var h = window.claude && window.claude.hot && window.claude.hot.data;
      if (h && h.a) return h;
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
    window.claude.hot.snapshot(function () { return S; });
  }
  function get(k) { return S.a[k] == null ? "" : S.a[k]; }
  function set(k, v) { S.a[k] = v; save(); }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function radios(name, opts, cur, cls) {
    return '<div class="choices ' + (cls || "") + '" role="radiogroup">' + opts.map(function (o, i) {
      var id = name + "_" + i;
      return '<label class="opt" for="' + id + '"><input type="radio" id="' + id + '" name="' + name +
        '" value="' + esc(o) + '"' + (cur === o ? " checked" : "") + '><span>' + esc(o) + "</span></label>";
    }).join("") + "</div>";
  }
  function textarea(name, cur, rows, ph) {
    return '<textarea id="' + name + '" name="' + name + '" rows="' + (rows || 3) + '"' +
      (ph ? ' placeholder="' + esc(ph) + '"' : "") + ">" + esc(cur) + "</textarea>";
  }
  function featureHead(f, showLevels) {
    return '<div class="fhead"><span class="fnum">' + f.n + '</span><div><h3>' + esc(f.name) + '</h3><p class="muted">' +
      esc(f.desc) + "</p>" +
      "</div></div>" + (showLevels ? levelTiles(f) : "");
  }
  function icon(f, i, size) { return window.LEVEL_ICONS ? window.LEVEL_ICONS.svg(f.n, i, size || 40, "") : ""; }
  function levelTiles(f) {
    return '<ul class="tiles" aria-label="Options">' + f.levels.map(function (l, i) {
      return '<li>' + icon(f, i, 40) + "<span>" + esc(l) + "</span></li>";
    }).join("") + "</ul>";
  }
  function iconRadios(name, f, cur) {
    return '<div class="choices icons" role="radiogroup">' + f.levels.map(function (o, i) {
      var id = name + "_" + i;
      return '<label class="opt" for="' + id + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + esc(o) + '"' + (cur === o ? " checked" : "") + ">" + icon(f, i, 34) + "<span>" + esc(o) + "</span></label>";
    }).join("") + "</div>";
  }
  function country() {
    var a1 = get("A1");
    return { eth: a1 === "Ethiopia" || a1 === "Both Ethiopia and Somaliland" || a1 === "Other" || a1 === "",
             som: a1 === "Somaliland" || a1 === "Both Ethiopia and Somaliland" || a1 === "Other" || a1 === "" };
  }
  function pointsTotal() {
    var t = 0;
    ordered.forEach(function (f) { t += Number(get("C1_" + pad(f.n))) || 0; });
    t += Number(get("C1_other")) || 0;
    return t;
  }

  /* ---------- steps ---------- */
  var steps = [];
  function step(title, part, render, check) { steps.push({ title: title, part: part, render: render, check: check || function () { return ""; } }); }
  var SCALE = ["Would not affect the decision", "Would affect it a little", "Would affect it quite a lot", "Would strongly affect it"];

  step("Welcome", "", function () {
    return '<p class="lead">Thank you for agreeing to advise on this study.</p>' +
      "<p>We are designing a survey in which doctors, nurses and midwives in Ethiopia and Somaliland choose between pairs of training programmes. Each programme is described by six or seven features, such as how it is delivered, when sessions happen and whether it gives CPD credit.</p>" +
      "<p>We have drawn up 23 possible features from published studies, the SPACES-ECHO programme and policy documents. We need your help to choose the ones that matter most.</p>" +
      '<ol class="parts" type="A"><li>About you</li><li>Rate how much each feature matters</li><li>Pick the seven that matter most</li><li>Any comments</li></ol>' +
      (C.returnBy ? "<p>It takes about 10 to 15 minutes. <b>Please complete it by " + esc(C.returnBy) + ".</b> Your answers are kept in this browser, so you can stop and come back on the same device.</p>" : "") +
      "<p>There is one round only. We will report answers only as group summaries and will not name you." + (C.contactEmail ? " Questions: <b>" + esc(C.contactEmail) + "</b>." : "") + "</p>" +
      '<div class="q"><p class="qt">Do you agree to take part? <span class="req">required</span></p>' +
      radios("CONSENT", ["Yes, I agree to take part", "No, I do not wish to take part"], get("CONSENT")) + "</div>";
  }, function () { return get("CONSENT") ? "" : "Please answer the consent question."; });

  step("About you", "Part A", function () {
    return D.about.map(function (q) {
      var cur = get(q.id);
      return '<div class="q"><p class="qt">' + esc(q.q) + ' <span class="req">required</span></p>' + radios(q.id, q.opts, cur) +
        (q.other ? '<input type="text" class="other" id="' + q.id + '_other" name="' + q.id + '_other" placeholder="Please specify" value="' + esc(get(q.id + "_other")) + '"' + (cur === "Other" ? "" : " hidden") + ">" : "") + "</div>";
    }).join("") +
      '';
  }, function () {
    if (D.about.some(function (q) { return !get(q.id); })) return "Please answer all questions in Part A.";
    if (D.about.some(function (q) { return q.other && get(q.id) === "Other" && !String(get(q.id + "_other")).trim(); })) return "You chose Other. Please say what you mean in the box below that question.";
    return "";
  });

  step("How the survey will look", "", function () {
    var rows = [[1, 3, 0], [8, 1, 0], [5, 1, 0], [14, 0, 1], [12, 2, 1], [15, 1, 3]];
    return "<p>Here is an example of one choice in the survey. The features you rate highly will be the ones shown.</p>" +
      '<div class="task"><div class="ctab" role="table" aria-label="Example choice task"><div class="crow chead" role="row"><div role="columnheader">Feature</div><div role="columnheader">Programme A</div><div role="columnheader">Programme B</div></div>' +
      rows.map(function (r) {
        var f = byNum[r[0]];
        return '<div class="crow" role="row"><div class="cfeat" role="rowheader">' + esc(f.name) + "</div>" +
          [r[1], r[2]].map(function (li) { return '<div class="cell" role="cell">' + icon(f, li, 36) + "<span>" + esc(f.levels[li]) + "</span></div>"; }).join("") + "</div>";
      }).join("") + "</div>" +
      '<p class="muted small">Respondents choose A or B, then say whether they would actually take part in the one they chose.</p></div>' +
      '<p><b>Project ECHO</b> (Extension for Community Healthcare Outcomes) is a model of online training in which a specialist team, the hub, meets health workers at many sites through regular video sessions. Each session has a short talk followed by discussion of real patient cases brought by participants. ECHO is one option under delivery mode.</p>';
  });

  D.domains.forEach(function (d, di) {
    step(d.name, "Part B (" + (di + 1) + " of 4)", function () {
      return '<p class="muted">How much would each feature affect whether a health professional joins a training programme? Comments on the feature or its options are welcome but optional.</p>' +
        d.features.map(function (f) {
          var k = pad(f.n), name = "B_rel_" + k;
          return '<section class="fcard">' + featureHead(f, true) +
            '<p class="sl">How much would it affect the decision? <span class="req">required</span></p><div class="pills">' + [1, 2, 3, 4].map(function (v) {
              var id = name + "_" + v;
              return '<label for="' + id + '" title="' + esc(SCALE[v - 1]) + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + v + '"' + (String(get(name)) === String(v) ? " checked" : "") + "><span>" + v + "</span></label>";
            }).join("") + '</div><p class="hint" data-for="' + name + '">' + (get(name) ? esc(SCALE[Number(get(name)) - 1]) : "1 = not at all, 4 = strongly") + "</p>" +
            '<details class="more"' + (get("B_com_" + k) ? " open" : "") + '><summary>Add a comment</summary>' + textarea("B_com_" + k, get("B_com_" + k), 2, "For example, an option that is unrealistic, or one to add") + "</details>" +
            "</section>";
        }).join("");
    }, function () {
      var miss = d.features.filter(function (f) { return !get("B_rel_" + pad(f.n)); });
      return miss.length ? "Please rate: " + miss.map(function (f) { return f.name; }).join(", ") + "." : "";
    });
  });

  step("The seven that matter most", "Part C", function () {
    return "<p>If the survey could show only seven features, which would you choose?</p>" +
      '<p class="muted small" id="C2_count"></p><div class="choices cols">' +
      ordered.map(function (f) {
        var id = "C2_" + pad(f.n);
        return '<label class="opt" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + id + '"' + (get(id) === true ? " checked" : "") + "><span>" + esc(f.name) + "</span></label>";
      }).join("") + "</div>";
  }, function () {
    var n = ordered.filter(function (f) { return get("C2_" + pad(f.n)) === true; }).length;
    return n === 7 ? "" : "Please choose exactly seven features (" + n + " chosen).";
  });

  step("Any comments", "Part D", function () {
    return '<div class="q"><p class="qt">The money options are: pay ETB 500 (USD 10 in Somaliland) a month, no payment, or receive ETB 500 or 1,000 (USD 10 or 20) a month. Are these realistic where you work?</p>' +
      radios("D7", ["Yes", "No", "Not sure"], get("D7"), "inline") + "</div>" +
      '<div class="q"><p class="qt">Is any important feature missing, or anything else we should know? (optional)</p>' + textarea("G3", get("G3"), 5) + "</div>";
  });

  step("Send your answers", "", function () {
    var contact = C.contactEmail ? " Questions: <b>" + esc(C.contactEmail) + "</b>." : "";
    var saveBtns = '<div class="row"><button class="btn" id="dl-csv" type="button">Download file (CSV)</button><button class="btn" id="copy" type="button">Copy answers</button></div>';
    var mailBtn = '<div class="row"><button class="btn primary" id="mail" type="button">Send by email</button></div>';
    var send = C.endpoint ?
      (S.sent ? "<p><b>Your answers were sent on " + esc(S.sent) + ".</b>" + contact + "</p>" :
        '<p>Press <b>Submit</b> to send your answers.' + contact + '</p><div class="row"><button class="btn primary" id="submit" type="button">Submit</button></div>') +
      '<p class="muted small">You can also keep a copy.</p>' + saveBtns :
      "<p>Press <b>Send by email</b>. Your email app will open with a message to <b>" + esc(C.contactEmail || "the study team") + "</b> that already contains your answers. Check it and press send" + (C.returnBy ? ", by " + esc(C.returnBy) : "") + ".</p>" + mailBtn +
      '<p class="muted small">If no email app opens, or you prefer to attach a file, download your answers and attach the file to an email to ' + esc(C.contactEmail || "the study team") + ".</p>" + saveBtns;
    return send + '<p id="status" class="status" role="status"></p><textarea id="copybox" class="copybox" rows="6" readonly aria-label="Your answers"></textarea>';
  });

  step("Thank you", "", function () {
    if (get("CONSENT").indexOf("No") === 0) return '<p class="lead">You have chosen not to take part. Thank you for considering our request.</p>';
    return '<p class="lead">Thank you for your time and advice.</p><div class="row"><button class="btn" id="clear" type="button">Clear my answers from this browser</button></div>';
  });

  /* ---------- export ---------- */
  function rowData() {
    var r = { respondent_id: S.rid, version: C.version || "", started: S.started || "", saved: new Date().toString(), minutes: Math.round((Date.now() - (S.t0 || Date.now())) / 60000) };
    r.CONSENT = get("CONSENT");
    D.about.forEach(function (q) { r[q.id] = get(q.id); if (q.other) r[q.id + "_other"] = get(q.id) === "Other" ? get(q.id + "_other") : ""; });
    ordered.forEach(function (f) { var k = pad(f.n); r["B_rel_" + k] = get("B_rel_" + k); r["B_com_" + k] = get("B_com_" + k); });
    ordered.forEach(function (f) { r["C_top7_" + pad(f.n)] = get("C2_" + pad(f.n)) === true ? 1 : 0; });
    r.D7 = get("D7"); r.G3 = get("G3");
    return r;
  }
  function mailBody() {
    var L = ["Expert scorecard answers", "Respondent: " + S.rid + "  Version: " + (C.version || ""), ""];
    L.push("Country: " + get("A1") + (get("A1") === "Other" ? " (" + get("A1_other") + ")" : ""));
    L.push("Role: " + get("A2") + (get("A2") === "Other" ? " (" + get("A2_other") + ")" : ""));
    L.push("Online training experience: " + get("A3"), "", "Ratings (1 to 4):");
    ordered.forEach(function (f) {
      var k = pad(f.n), c = String(get("B_com_" + k)).trim();
      L.push(f.name + ": " + get("B_rel_" + k) + (c ? "  Comment: " + c : ""));
    });
    L.push("", "Top seven: " + ordered.filter(function (f) { return get("C2_" + pad(f.n)) === true; }).map(function (f) { return f.name; }).join(", "));
    L.push("", "Money amounts realistic: " + get("D7"));
    if (String(get("G3")).trim()) L.push("Other comments: " + get("G3"));
    L.push("", "Data line (please leave):", JSON.stringify(rowData()));
    return L.join("\n");
  }
  function toCSV(r) {
    var keys = Object.keys(r);
    var q = function (v) { v = String(v == null ? "" : v); return '"' + v.replace(/"/g, '""') + '"'; };
    return keys.map(q).join(",") + "\r\n" + keys.map(function (k) { return q(r[k]); }).join(",") + "\r\n";
  }
  function download(name, text, type) {
    try {
      var blob = new Blob([text], { type: type });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      status("Saved " + name + ". Please attach it to an email to the study team.");
    } catch (e) { status("Saving is blocked in this browser. Please use Copy answers instead."); }
  }
  function status(t) { var s = document.getElementById("status"); if (s) s.textContent = t; }
  function stamp() { var d = new Date(); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }

  /* ---------- render ---------- */
  var main = document.getElementById("main");
  var bar = document.getElementById("bar");
  var stepLabel = document.getElementById("steplabel");
  var msg = document.getElementById("msg");
  var back = document.getElementById("back");
  var next = document.getElementById("next");

  function render() {
    if (S.step >= steps.length) S.step = steps.length - 1;
    var s = steps[S.step];
    main.innerHTML = (s.part ? '<p class="part">' + esc(s.part) + "</p>" : "") + "<h2>" + esc(s.title) + "</h2>" + s.render();
    var last = S.step === steps.length - 1, sendStep = S.step === steps.length - 2;
    back.hidden = S.step === 0 || last;
    next.hidden = last || sendStep;
    next.textContent = S.step === steps.length - 3 ? "Review and send" : "Next";
    bar.style.width = Math.round((S.step / (steps.length - 1)) * 100) + "%";
    stepLabel.textContent = "Page " + (S.step + 1) + " of " + steps.length;
    msg.textContent = "";
    bind();
    window.scrollTo(0, 0);
    var h = main.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }

  function bind() {
    main.querySelectorAll("input[type=radio]").forEach(function (el) {
      el.addEventListener("change", function () {
        set(el.name, el.value);
        var ob = document.getElementById(el.name + "_other");
        if (ob) { ob.hidden = el.value !== "Other"; if (!ob.hidden) ob.focus(); }
        var hint = main.querySelector('.hint[data-for="' + el.name + '"]');
        if (hint) { var sc = D.scales.filter(function (s) { return el.name.indexOf("B_" + s.key + "_") === 0; })[0]; if (sc) hint.textContent = sc.help[Number(el.value) - 1];
        if (hint && el.name.indexOf("B_rel_") === 0) hint.textContent = SCALE[Number(el.value) - 1]; }
      });
    });
    function limit(prefix, max) {
      var boxes = main.querySelectorAll('input[type=checkbox][name^="' + prefix + '"]');
      if (!boxes.length) return;
      var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
      boxes.forEach(function (b) { b.disabled = !b.checked && n >= max; b.closest(".opt").classList.toggle("off", b.disabled); });
      var c = document.getElementById(prefix + "count"); if (c) c.textContent = n + " of " + max + " chosen";
    }
    main.querySelectorAll("input[type=checkbox]").forEach(function (el) {
      el.addEventListener("change", function () { set(el.name, el.checked); limit("C2_", 7); });
    });
    limit("C2_", 7);
    main.querySelectorAll("input[type=text],input[type=email],textarea:not([readonly])").forEach(function (el) {
      el.addEventListener("input", function () { set(el.name, el.value); });
    });
    main.querySelectorAll("input[type=number]").forEach(function (el) {
      el.addEventListener("input", function () {
        var v = el.value === "" ? "" : Math.max(0, Math.min(100, Math.round(Number(el.value) || 0)));
        set(el.name, v);
        var t = pointsTotal(), box = document.getElementById("totalbox");
        document.getElementById("total").textContent = t;
        box.className = "total" + (t === 100 ? " ok" : t > 100 ? " over" : "");
      });
    });
    var tb = document.getElementById("totalbox");
    if (tb) { var t0 = pointsTotal(); tb.className = "total" + (t0 === 100 ? " ok" : t0 > 100 ? " over" : ""); }
    var el;
    if ((el = document.getElementById("mail"))) el.onclick = function () {
      var body = mailBody(), subj = "Expert scorecard answers " + S.rid;
      var url = "mailto:" + encodeURIComponent(C.contactEmail || "") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
      if (navigator.clipboard) navigator.clipboard.writeText(body).catch(function () {});
      if (url.length > 7500) {
        url = "mailto:" + encodeURIComponent(C.contactEmail || "") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent("My answers are pasted below.\n\n");
        status("Your answers are long, so they have been copied. Paste them into the email that opens (Ctrl+V, or press and hold on a phone).");
      } else status("Your email app should now open. If it does not, use Download file and attach it to an email to " + (C.contactEmail || "the study team") + ".");
      window.location.href = url;
    };
    if ((el = document.getElementById("dl-csv"))) el.onclick = function () { download("scorecard-answers-" + stamp() + ".csv", toCSV(rowData()), "text/csv"); };
    if ((el = document.getElementById("dl-json"))) el.onclick = function () { download("scorecard-answers-" + stamp() + ".json", JSON.stringify(rowData(), null, 2), "application/json"); };
    if ((el = document.getElementById("copy"))) el.onclick = function () {
      var text = JSON.stringify(rowData(), null, 2), box = document.getElementById("copybox");
      box.value = text; box.style.display = "block";
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { status("Answers copied. Paste them into an email to the study team."); }, function () { box.select(); status("Select the text below and copy it into an email."); });
      else { box.select(); status("Select the text below and copy it into an email."); }
    };
    if ((el = document.getElementById("submit"))) el.onclick = function () {
      el.disabled = true; status("Sending...");
      fetch(C.endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(rowData()) })
        .then(function () { S.sent = new Date().toLocaleString(); S.step = steps.length - 1; save(); render(); })
        .catch(function () { el.disabled = false; status("Sending failed. Please check your connection and try again."); });
    };
    if ((el = document.getElementById("clear"))) el.onclick = function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      S = newState(); save(); render();
    };
  }

  next.addEventListener("click", function () {
    var err = steps[S.step].check();
    if (err) { msg.textContent = err; return; }
    if (S.step === 0 && get("CONSENT").indexOf("No") === 0) { S.step = steps.length - 1; save(); render(); return; }
    S.step++; save(); render();
  });
  back.addEventListener("click", function () { if (S.step > 0) { S.step--; save(); render(); } });
  document.getElementById("restart").addEventListener("click", function (e) {
    e.preventDefault(); S.step = 0; save(); render();
  });

  render();
})();
