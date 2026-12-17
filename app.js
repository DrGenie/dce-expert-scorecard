(function () {
  "use strict";
  var C = window.SCORECARD_CONFIG || {};
  var D = window.SCORECARD_DATA;
  var KEY = "dce-expert-scorecard-v2";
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

  step("Welcome", "", function () {
    return '<p class="lead">Thank you for agreeing to advise on this study. It is run by a team at the London School of Economics and Political Science with partners in Ethiopia and Somaliland, and has ethics approval from LSE.</p>' +
      "<p>We plan to survey doctors, nurses and midwives about the kind of training they would choose to take part in. Each person will compare pairs of training programmes that differ in a few features, such as how sessions are delivered, when they happen, and whether they lead to CPD credit. Their choices will show which features matter most and what they would give up to get them.</p>" +
      "<p>The survey can only show six or seven features at a time. From published studies, the SPACES-ECHO programme in Somaliland and policy documents, we have drawn up 23 possible features. We would like your judgement on which to keep, and whether the options under each feature are realistic where you work.</p>" +
      '<ol class="parts" type="A"><li>About you <span>(2 minutes)</span></li><li>Rate each feature on three scales <span>(10 minutes)</span></li><li>Share 100 points among the features <span>(5 minutes)</span></li><li>Check the options and the proposed amounts of money <span>(8 minutes)</span></li><li>Combinations of options that do not make sense <span>(3 minutes)</span></li><li>Which options you expect health professionals to prefer <span>(5 minutes)</span></li><li>Other comments</li></ol>' +
      (C.returnBy ? "<p><b>Please complete it by " + esc(C.returnBy) + ".</b></p>" : "") + "<p>It takes about 30 to 35 minutes. Your answers are kept in this browser as you go, so you can close the page and return later on the same device. Questions marked <span class=\"req\">required</span> must be answered. You can skip any other question.</p>" +
      "<p>We will report answers only as group summaries and will not name you. A feature goes forward if at least 78% of experts rate it 3 or 4 for relevance and it receives high average points. Where experts disagree, we may send a short second round showing the group results.</p>" +
      '<div class="q"><p class="qt">Do you agree to take part in this expert consultation? <span class="req">required</span></p>' +
      radios("CONSENT", ["Yes, I agree to take part", "No, I do not wish to take part"], get("CONSENT")) + "</div>";
  }, function () {
    if (!get("CONSENT")) return "Please answer the consent question.";
    return "";
  });

  step("About you", "Part A", function () {
    return D.about.map(function (q) {
      var cur = get(q.id);
      return '<div class="q"><p class="qt">' + esc(q.q) + (q.req ? ' <span class="req">required</span>' : "") + "</p>" +
        radios(q.id, q.opts, cur) +
        (q.other ? '<input type="text" class="other" id="' + q.id + '_other" name="' + q.id + '_other" placeholder="Please specify" value="' + esc(get(q.id + "_other")) + '"' + (cur === "Other" ? "" : " hidden") + '>' : "") +
        "</div>";
    }).join("") +
      '<div class="q"><p class="qt">If you are willing to take part in a short second round, please give your email address. We will use it only to send you the second round.</p>' +
      '<input type="email" id="A8" name="A8" value="' + esc(get("A8")) + '" placeholder="name@example.org"></div>';
  }, function () {
    var miss = D.about.filter(function (q) { return q.req && !get(q.id); });
    if (miss.length) return "Please answer all required questions in Part A.";
    var oth = D.about.filter(function (q) { return q.other && get(q.id) === "Other" && !String(get(q.id + "_other")).trim(); });
    if (oth.length) return "You chose Other. Please say what you mean in the box below that question.";
    var em = String(get("A8")).trim();
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return "The email address does not look complete. Please check it or leave it blank.";
    return "";
  });

  step("How the features fit together", "", function () {
    return "<p>Project ECHO is a model of online training in which a team of specialists (the hub) meets health workers at many sites (the spokes) through regular video sessions. Each session has a short teaching talk followed by discussion of real patient cases brought by participants, and the group becomes a network that learns together.</p>" +
      "<p>Rather than list ECHO as one option, we have split it into its parts: online delivery (feature 1), case discussion (feature 8), mentoring between sessions (feature 9), a peer network (feature 10) and the specialists who lead (feature 11). This lets us find out which parts of the model health professionals value most. You can tell us in Part G if you disagree.</p>" +
      '<h3 class="sub">The rating scales used in Part B</h3><div class="scroll"><table class="scales"><thead><tr><th>Score</th>' +
      D.scales.map(function (s) { return "<th>" + esc(s.label) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      [0, 1, 2, 3].map(function (i) {
        return "<tr><td><b>" + (i + 1) + "</b></td>" + D.scales.map(function (s) { return "<td>" + esc(s.help[i]) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
  });

  step("What a choice task will look like", "", function () {
    var rows = [[1, 2, 0], [8, 1, 0], [5, 1, 0], [14, 0, 1], [12, 2, 1], [15, 1, 3]];
    return "<p>This is an example only. The features you keep will be used in the real survey, and the pairs of programmes will be produced by experimental design software. Each health professional will see eight tasks like this one.</p>" +
      '<div class="task"><p class="task-q">Imagine you are offered a place on one of two training programmes for your current role. They differ only in the features shown. Which would you prefer?</p>' +
      '<div class="ctab" role="table" aria-label="Example choice task"><div class="crow chead" role="row"><div role="columnheader">Feature</div><div role="columnheader">Programme A</div><div role="columnheader">Programme B</div></div>' +
      rows.map(function (r) {
        var f = byNum[r[0]];
        return '<div class="crow" role="row"><div class="cfeat" role="rowheader">' + esc(f.name) + "</div>" +
          [r[1], r[2]].map(function (li) { return '<div class="cell" role="cell">' + icon(f, li, 36) + "<span>" + esc(f.levels[li]) + "</span></div>"; }).join("") + "</div>";
      }).join("") + "</div>" +
      '<p class="sl">Question 1. Which of these two programmes would you prefer?</p><div class="choices inline demo"><span class="opt">Programme A</span><span class="opt">Programme B</span></div>' +
      '<p class="sl">Question 2. If the programme you chose were offered to you in real life, would you take part?</p><div class="choices demo"><span class="opt">Yes, I would take part in the programme I chose</span><span class="opt">No, I would not take part in either programme</span></div>' +
      '<p class="muted small">The second question lets people say they would join neither programme, after they have made a choice between the two. This is known as a dual-response design.</p></div>';
  });

  D.domains.forEach(function (d, di) {
    step(d.name, "Part B (" + (di + 1) + " of 4)", function () {
      return '<p class="muted">For each feature, give a score from 1 to 4 on each scale, then say whether we should keep, change or drop it. Please judge the feature as a whole. Part D asks about the options. If you choose Change, tell us what to change in the comments box.</p>' +
        d.features.map(function (f) {
          var k = pad(f.n);
          return '<section class="fcard">' + featureHead(f, true) +
            D.scales.map(function (s) {
              var name = "B_" + s.key + "_" + k;
              return '<div class="scale"><p class="sl">' + esc(s.label) + ' <span class="req">required</span></p>' +
                '<div class="pills">' + [1, 2, 3, 4].map(function (v, i) {
                  var id = name + "_" + v;
                  return '<label for="' + id + '" title="' + esc(s.help[i]) + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + v + '"' +
                    (String(get(name)) === String(v) ? " checked" : "") + "><span>" + v + "</span></label>";
                }).join("") + '</div><p class="hint" data-for="' + name + '">' + (get(name) ? esc(s.help[Number(get(name)) - 1]) : "") + "</p></div>";
            }).join("") +
            '<div class="scale"><p class="sl">Keep, change or drop</p>' + radios("B_kcd_" + k, ["Keep", "Change", "Drop"], get("B_kcd_" + k), "inline") + "</div>" +
            '<label class="sl" for="B_com_' + k + '">Comments</label>' + textarea("B_com_" + k, get("B_com_" + k), 2) +
            "</section>";
        }).join("");
    }, function () {
      var miss = d.features.filter(function (f) { var k = pad(f.n); return !get("B_rel_" + k) || !get("B_pol_" + k) || !get("B_rea_" + k); });
      if (miss.length) return "Please give all three scores for: " + miss.map(function (f) { return f.name; }).join(", ") + ".";
      var ch = d.features.filter(function (f) { var k = pad(f.n); return get("B_kcd_" + k) === "Change" && !String(get("B_com_" + k)).trim(); });
      if (ch.length) return "You chose Change for " + ch.map(function (f) { return f.name; }).join(", ") + ". Please say what should change in the comments box.";
      return "";
    });
  });

  step("Features we missed", "Part B", function () {
    return '<div class="q"><p class="qt">Is there any other feature that would affect whether a health professional takes part in a training programme? Please describe it and the options it could take.</p>' +
      textarea("B_other", get("B_other"), 5) + "</div>";
  });

  step("Share 100 points", "Part C", function () {
    return "<p>Imagine a health professional in your country deciding whether to join a training programme. Please share 100 points among the features below according to how much each would weigh in that decision. Give more points to features that matter more. You do not need to give points to every feature, but the total must be 100.</p>" +
      '<div class="total" id="totalbox"><span>Total</span><strong id="total">' + pointsTotal() + '</strong><span>of 100</span></div>' +
      '<div class="points">' + ordered.map(function (f) {
        var id = "C1_" + pad(f.n);
        return '<label class="prow" for="' + id + '"><span class="fnum s">' + f.n + "</span><span>" + esc(f.name) + '</span><input type="number" inputmode="numeric" min="0" max="100" step="1" id="' + id + '" name="' + id + '" value="' + esc(get(id)) + '"></label>';
      }).join("") +
      '<label class="prow" for="C1_other"><span class="fnum s">+</span><span>Other feature you described in Part B</span><input type="number" inputmode="numeric" min="0" max="100" step="1" id="C1_other" name="C1_other" value="' + esc(get("C1_other")) + '"></label></div>' +
      '<div class="q"><p class="qt">Which three features would you drop first? Choose up to three.</p><p class="muted small" id="C2_count"></p><div class="choices cols">' +
      ordered.map(function (f) {
        var id = "C2_" + pad(f.n), on = get(id) === true;
        return '<label class="opt" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + id + '"' + (on ? " checked" : "") + "><span>" + f.n + ". " + esc(f.name) + "</span></label>";
      }).join("") + "</div></div>";
  }, function () {
    var t = pointsTotal();
    if (t !== 100) return "The points add up to " + t + ". Please adjust them so the total is 100.";
    if ((Number(get("C1_other")) || 0) > 0 && !String(get("B_other")).trim()) return "You gave points to another feature, but did not describe one in Part B. Please go back and describe it, or move those points.";
    var c2 = ordered.filter(function (f) { return get("C2_" + pad(f.n)) === true; }).length;
    if (c2 > 3) return "Please choose no more than three features to drop.";
    return "";
  });

  D.domains.forEach(function (d, di) {
    step("Check the options: " + d.name, "Part D (" + (di + 1) + " of 4)", function () {
      return '<p class="muted">Good options are realistic, clearly different from each other, and far enough apart that people must make real trade-offs. Please check the options for the features you think matter. You may leave any feature blank.</p>' +
        d.features.map(function (f) {
          var k = pad(f.n);
          return '<section class="fcard">' + featureHead(f, true) +
            '<div class="scale"><p class="sl">Are all options realistic where you work?</p>' + radios("D_real_" + k, ["Yes", "No", "Unsure"], get("D_real_" + k), "inline") + "</div>" +
            '<div class="scale"><p class="sl">Is the range wide enough to force a trade-off?</p>' + radios("D_range_" + k, ["Yes", "No", "Unsure"], get("D_range_" + k), "inline") + "</div>" +
            '<label class="sl" for="D_sug_' + k + '">Option you would add, remove or reword</label>' + textarea("D_sug_" + k, get("D_sug_" + k), 2) +
            "</section>";
        }).join("");
    });
  });

  step("Realistic amounts", "Part D", function () {
    var c = country(), out = "<p>Feature 15 runs from paying a fee, through no payment, to receiving an allowance. We have proposed working amounts below. Please tell us whether they are realistic where you work. Good amounts are realistic but not so large that they decide the choice on their own.</p>";
    ["ETH", "SOM"].forEach(function (cc) {
      if ((cc === "ETH" && !c.eth) || (cc === "SOM" && !c.som)) return;
      var g = D.amounts[cc];
      out += '<h3 class="sub">' + esc(g.name) + '</h3><div class="scroll"><table class="grid stack"><thead><tr><th>Proposed amount</th><th>Too low</th><th>About right</th><th>Too high</th><th>Not sure</th></tr></thead><tbody>' +
        g.rows.map(function (r, i) {
          var name = "D5_" + cc + "_" + (i + 1);
          return "<tr><td>" + esc(r) + "</td>" + ["Too low", "About right", "Too high", "Not sure"].map(function (o, j) {
            var id = name + "_" + j;
            return '<td class="c"><input type="radio" aria-label="' + esc(o) + '" id="' + id + '" name="' + name + '" value="' + o + '"' + (get(name) === o ? " checked" : "") + "></td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table></div>";
    });
    out += '<div class="q"><p class="qt">Please give the amounts you would use instead, and say which currency. In particular, what daily allowance does a health professional usually receive for an in-person training where you work, and is any allowance paid for online training?</p>' + textarea("D6", get("D6"), 4) + "</div>" +
      '<div class="q"><p class="qt">Would an allowance for an online course seem believable to health professionals where you work?</p>' + radios("D7", ["Yes", "No", "Not sure"], get("D7"), "inline") + "</div>";
    return out;
  });

  step("Combinations that do not make sense", "Part E", function () {
    return "<p>The survey design will mix options from different features. Some mixes would look odd to respondents. Please tell us which of these should never appear together.</p>" +
      '<div class="scroll"><table class="grid stack"><thead><tr><th>Combination</th><th>Never show together</th><th>Acceptable</th><th>Unsure</th></tr></thead><tbody>' +
      D.combos.map(function (cmb, i) {
        var name = "E1_" + (i + 1);
        return "<tr><td>" + esc(cmb) + "</td>" + ["Never show together", "Acceptable", "Unsure"].map(function (o, j) {
          var id = name + "_" + j;
          return '<td class="c"><input type="radio" aria-label="' + esc(o) + '" id="' + id + '" name="' + name + '" value="' + o + '"' + (get(name) === o ? " checked" : "") + "></td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" +
      '<div class="q"><p class="qt">Are there other combinations that should never appear together?</p>' + textarea("E2", get("E2"), 3) + "</div>";
  });

  step("Features that matter most", "Part F", function () {
    if (!S.fPrefilled) {
      var top = ordered.filter(function (f) { return (Number(get("C1_" + pad(f.n))) || 0) > 0 && get("C2_" + pad(f.n)) !== true; })
        .sort(function (a, b) { return (Number(get("C1_" + pad(b.n))) || 0) - (Number(get("C1_" + pad(a.n))) || 0); }).slice(0, 10);
      top.forEach(function (f) { set("F0_" + pad(f.n), true); });
      S.fPrefilled = true; save();
    }
    return "<p>Which features do you think matter most to health professionals where you work? Choose up to ten. We have ticked the ones you gave most points to in Part C. You can change them. On the next page we ask which option you expect them to prefer for each.</p><p class=\"muted small\" id=\"F0_count\"></p>" +
      '<div class="choices cols">' + ordered.map(function (f) {
        var id = "F0_" + pad(f.n);
        return '<label class="opt" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + id + '"' + (get(id) === true ? " checked" : "") + "><span>" + f.n + ". " + esc(f.name) + "</span></label>";
      }).join("") + "</div>";
  }, function () {
    var n = ordered.filter(function (f) { return get("F0_" + pad(f.n)) === true; }).length;
    if (n === 0) return "Please choose at least one feature.";
    if (n > 10) return "Please choose no more than ten features (" + n + " chosen).";
    return "";
  });

  step("What do you expect health professionals to prefer?", "Part F", function () {
    var chosen = ordered.filter(function (f) { return get("F0_" + pad(f.n)) === true; });
    return "<p>For each feature, which option do you expect most health professionals where you work to prefer, and how strong is that preference? There are no right or wrong answers.</p>" +
      chosen.map(function (f) {
        var k = pad(f.n);
        return '<section class="fcard">' + featureHead(f, false) +
          '<p class="sl">Option you expect most to prefer <span class="req">required</span></p>' + iconRadios("F_pref_" + k, f, get("F_pref_" + k)) +
          '<p class="sl">Strength of that preference <span class="req">required</span></p>' + radios("F_str_" + k, ["Weak", "Moderate", "Strong"], get("F_str_" + k), "inline") +
          '<label class="sl" for="F_diff_' + k + '">Would doctors, nurses and midwives differ? How?</label>' + textarea("F_diff_" + k, get("F_diff_" + k), 2) +
          "</section>";
      }).join("");
  });

  steps[steps.length - 1].check = function () {
    var miss = ordered.filter(function (f) { var k = pad(f.n); return get("F0_" + k) === true && (!get("F_pref_" + k) || !get("F_str_" + k)); });
    return miss.length ? "Please choose an option and a strength for: " + miss.map(function (f) { return f.name; }).join(", ") + "." : "";
  };

  step("Other comments", "Part G", function () {
    return '<div class="q"><p class="qt">We have split Project ECHO into its parts (online delivery, case discussion, mentoring, peer network and who leads). Do you agree with this approach?</p>' +
      radios("G1", ["Yes, keep ECHO split into its parts", "No, show ECHO as one option of the delivery mode", "Not sure"], get("G1")) + "</div>" +
      '<div class="q"><p class="qt">Is there anything about how training is organised, paid for or recognised where you work that we should know?</p>' + textarea("G2", get("G2"), 4) + "</div>" +
      '<div class="q"><p class="qt">Any other comments on the features or the survey?</p>' + textarea("G3", get("G3"), 4) + "</div>";
  });

  step("Send your answers", "", function () {
    var t = pointsTotal(), rated = ALL.filter(function (f) { return get("B_rel_" + pad(f.n)); }).length;
    var contact = C.contactEmail ? " If you have any questions, please contact " + esc(C.contactName || "the study team") + " at <b>" + esc(C.contactEmail) + "</b>." : "";
    var saveBtns = '<div class="row"><button class="btn' + (C.endpoint ? "" : " primary") + '" id="dl-csv" type="button">Save a copy (CSV)</button><button class="btn" id="dl-json" type="button">Save as JSON</button><button class="btn" id="copy" type="button">Copy answers</button></div>';
    var send = C.endpoint ?
      (S.sent ? '<p><b>Your answers were sent on ' + esc(S.sent) + '.</b> You do not need to send them again.' + contact + '</p>' :
        '<p>Press <b>Submit</b> to send your answers to the study team.' + contact + '</p><div class="row"><button class="btn primary" id="submit" type="button">Submit</button></div>') +
      '<p class="muted small">You can also keep a copy for your own records.</p>' + saveBtns :
      '<p>Please save your answers as a file and email it to the study team' + (C.contactEmail ? " at <b>" + esc(C.contactEmail) + "</b>" : "") + (C.returnBy ? " by " + esc(C.returnBy) : "") + ".</p>" + saveBtns +
      '<p class="muted small">If saving does not work in your browser, use Copy answers and paste them into an email.</p>';
    return '<div class="summary"><div><strong>' + rated + "</strong><span>of 23 features rated</span></div><div><strong>" + t + "</strong><span>of 100 points shared</span></div><div><strong>" +
      ordered.filter(function (f) { return get("F0_" + pad(f.n)) === true; }).length + "</strong><span>features in Part F</span></div></div>" +
      send + '<p id="status" class="status" role="status"></p><textarea id="copybox" class="copybox" rows="6" readonly aria-label="Your answers"></textarea>';
  });

  step("Thank you", "", function () {
    if (get("CONSENT").indexOf("No") === 0) return "<p class=\"lead\">You have chosen not to take part. Thank you for considering our request.</p>";
    return "<p class=\"lead\">Thank you for your time and advice.</p><p>If you gave your email address, we may contact you in the coming weeks with a short second round showing the group results.</p>" +
      '<p class="muted small">Your answers are still stored in this browser. You can clear them now if this is a shared computer.</p><div class="row"><button class="btn" id="clear" type="button">Clear my answers from this browser</button></div>';
  });

  /* ---------- export ---------- */
  function rowData() {
    var r = { respondent_id: S.rid, version: C.version || "", started: S.started || "", saved: new Date().toString(), minutes: Math.round((Date.now() - (S.t0 || Date.now())) / 60000) };
    r.CONSENT = get("CONSENT");
    D.about.forEach(function (q) { r[q.id] = get(q.id); if (q.other) r[q.id + "_other"] = get(q.id) === "Other" ? get(q.id + "_other") : ""; });
    r.A8 = get("A8");
    ordered.forEach(function (f) {
      var k = pad(f.n);
      ["rel", "pol", "rea"].forEach(function (s) { r["B_" + s + "_" + k] = get("B_" + s + "_" + k); });
      r["B_kcd_" + k] = get("B_kcd_" + k); r["B_com_" + k] = get("B_com_" + k);
    });
    r.B_other = get("B_other");
    ordered.forEach(function (f) { r["C1_" + pad(f.n)] = get("C1_" + pad(f.n)); });
    r.C1_other = get("C1_other"); r.C1_total = pointsTotal();
    ordered.forEach(function (f) { r["C2_" + pad(f.n)] = get("C2_" + pad(f.n)) === true ? 1 : 0; });
    ordered.forEach(function (f) { var k = pad(f.n); r["D_real_" + k] = get("D_real_" + k); r["D_range_" + k] = get("D_range_" + k); r["D_sug_" + k] = get("D_sug_" + k); });
    ["ETH", "SOM"].forEach(function (cc) { D.amounts[cc].rows.forEach(function (x, i) { r["D5_" + cc + "_" + (i + 1)] = get("D5_" + cc + "_" + (i + 1)); }); });
    r.D6 = get("D6"); r.D7 = get("D7");
    D.combos.forEach(function (x, i) { r["E1_" + (i + 1)] = get("E1_" + (i + 1)); });
    r.E2 = get("E2");
    ordered.forEach(function (f) {
      var k = pad(f.n); r["F0_" + k] = get("F0_" + k) === true ? 1 : 0;
      var on = get("F0_" + k) === true;
      r["F_pref_" + k] = on ? get("F_pref_" + k) : ""; r["F_str_" + k] = on ? get("F_str_" + k) : ""; r["F_diff_" + k] = on ? get("F_diff_" + k) : "";
    });
    r.G1 = get("G1"); r.G2 = get("G2"); r.G3 = get("G3");
    return r;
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
        if (hint) { var sc = D.scales.filter(function (s) { return el.name.indexOf("B_" + s.key + "_") === 0; })[0]; if (sc) hint.textContent = sc.help[Number(el.value) - 1]; }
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
      el.addEventListener("change", function () { set(el.name, el.checked); limit("C2_", 3); limit("F0_", 10); });
    });
    limit("C2_", 3); limit("F0_", 10);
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
