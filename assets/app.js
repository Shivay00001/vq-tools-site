/* VisionQuantech tools site — shared client-side logic. No backend; everything runs in the browser. */
(function () {
  "use strict";

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- copy buttons (delegated) ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".copy-btn");
    if (!btn) return;
    var target = document.querySelector(btn.getAttribute("data-copy"));
    if (!target) return;
    var text = target.innerText || target.textContent;
    var done = function () {
      btn.classList.add("copied");
      var old = btn.textContent;
      btn.textContent = "Copied ✓";
      setTimeout(function () { btn.classList.remove("copied"); btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (err) {}
    document.body.removeChild(ta);
  }

  /* ---------- missed-call text generator ---------- */
  var genForm = document.getElementById("sms-generator-form");
  if (genForm) {
    genForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var biz = (document.getElementById("g-biz").value || "our business").trim();
      var owner = (document.getElementById("g-owner").value || "").trim();
      var link = (document.getElementById("g-link").value || "").trim();
      var toneEl = genForm.querySelector('input[name="tone"]:checked');
      var tone = toneEl ? toneEl.value : "friendly";
      var sign = owner ? " — " + owner + ", " + biz : " — " + biz;
      var book = link ? " Book here: " + link : "";
      var openers = {
        friendly: "Hi! Sorry we missed your call",
        professional: "Hello, thank you for calling " + biz + ". We missed your call",
        urgent: "We saw your missed call and are on it"
      };
      var templates = [
        { t: "Instant reply", m: openers[tone] + "." + book + sign },
        { t: "After-hours", m: (tone === "professional" ? "Hello" : "Hi") + "! You reached us after hours — sorry we missed you. Leave your name and what you need, and we will call back first thing in the morning." + book + sign },
        { t: "Callback offer", m: openers[tone] + ". Want us to call you back? Reply CALL and we will ring you within 15 minutes during working hours." + sign },
        { t: "Booking nudge", m: openers[tone] + ". Skip the phone tag — grab a time that suits you" + (link ? ": " + link : " and we will confirm right away") + "." + sign },
        { t: "Quote request", m: openers[tone] + ". Tell us briefly what you need (reply to this text) and we will send a quote today." + sign },
        { t: "Emergency line", m: openers[tone] + ". If this is urgent, reply URGENT and we will prioritise your callback." + sign }
      ];
      var box = document.getElementById("sms-results");
      box.innerHTML = "";
      templates.forEach(function (tpl, i) {
        var div = document.createElement("div");
        div.className = "template";
        var id = "tpl-" + i;
        var label = document.createElement("strong");
        label.textContent = (i + 1) + ". " + tpl.t;
        var p = document.createElement("p");
        p.className = "msg"; p.id = id; p.textContent = tpl.m;
        var b = document.createElement("button");
        b.type = "button"; b.className = "copy-btn";
        b.setAttribute("data-copy", "#" + id);
        b.textContent = "Copy text";
        div.appendChild(label); div.appendChild(p); div.appendChild(b);
        box.appendChild(div);
      });
      var res = document.getElementById("generator-result");
      res.classList.remove("hidden");
      res.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- missed-call cost calculator ---------- */
  var calcForm = document.getElementById("cost-calculator-form");
  if (calcForm) {
    var fmt = function (n) {
      return "$" + Math.round(n).toLocaleString("en-US");
    };
    var run = function () {
      var missedWk = Math.max(0, parseFloat(document.getElementById("c-missed").value) || 0);
      var jobVal = Math.max(0, parseFloat(document.getElementById("c-value").value) || 0);
      var answerPct = parseFloat(document.getElementById("c-answer").value);
      if (isNaN(answerPct)) answerPct = 50;
      answerPct = Math.min(100, Math.max(0, answerPct));
      var weeksPerMonth = 4.33;
      var missedMo = missedWk * weeksPerMonth;
      var lostMo = missedMo * jobVal;
      var lostYr = lostMo * 12;
      /* recovery assumption: an instant text-back recovers ~40% of missed callers */
      var recoverRate = 0.40;
      var recoveredMo = lostMo * recoverRate;
      document.getElementById("r-missed").textContent = Math.round(missedMo).toLocaleString("en-US");
      document.getElementById("r-lost-mo").textContent = fmt(lostMo);
      document.getElementById("r-lost-yr").textContent = fmt(lostYr);
      document.getElementById("r-recover").textContent = fmt(recoveredMo);
      document.getElementById("r-answer").textContent = answerPct + "%";
      /* keep the step-by-step math block in sync */
      var mm = Math.round(missedMo).toLocaleString("en-US");
      document.getElementById("m1").textContent = missedWk;
      document.getElementById("m2").textContent = jobVal;
      document.getElementById("r-missed2").textContent = mm;
      document.getElementById("r-missed3").textContent = mm;
      document.getElementById("r-lost-mo2").textContent = fmt(lostMo);
      document.getElementById("r-lost-yr2").textContent = fmt(lostYr);
      document.getElementById("r-recover2").textContent = fmt(recoveredMo);
      document.getElementById("calculator-result").classList.remove("hidden");
    };
    calcForm.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    calcForm.addEventListener("input", function () {
      if (!document.getElementById("calculator-result").classList.contains("hidden")) run();
    });
  }

  /* ---------- service demo form -> WhatsApp ---------- */
  var demoForm = document.getElementById("demo-form");
  if (demoForm) {
    demoForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("d-name").value || "").trim();
      var biz = (document.getElementById("d-biz").value || "").trim();
      var phone = (document.getElementById("d-phone").value || "").trim();
      var perday = (document.getElementById("d-perday").value || "").trim();
      var msg = "Hi VisionQuantech! I want the free 30-day missed-call text-back pilot.\n" +
        "Name: " + name + "\nBusiness: " + biz + "\nPhone: " + phone +
        "\nMissed calls/day: " + perday;
      window.open("https://wa.me/91XXXXXXXXXX?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }
})();
