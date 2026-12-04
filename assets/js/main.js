/* MZE Digital — site interactions */
(function () {
  document.documentElement.classList.remove("no-js");

  // sticky header border on scroll
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); toggle.setAttribute("aria-expanded", "false"); });
    });
  }

  // reveal on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add("in"); }); }

  // filters (projects, blog)
  var filters = document.querySelectorAll("[data-filter]");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-cat]").forEach(function (card) {
        card.classList.toggle("is-hidden", f !== "all" && card.getAttribute("data-cat").indexOf(f) === -1);
      });
    });
  });

  // forms
  // - If the form has an action URL (e.g. a Formspree endpoint), it is submitted with fetch.
  // - With no action, it shows a front-end confirmation only (useful while developing).
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var hp = form.querySelector(".hp input");
      if (hp && hp.value) return; // spam honeypot
      var action = form.getAttribute("action");
      function done(ok) {
        form.classList.remove("sent", "failed");
        form.classList.add(ok ? "sent" : "failed");
        if (ok) form.querySelectorAll("input, textarea, select, button").forEach(function (el) { el.disabled = true; });
      }
      var mailto = form.getAttribute("data-mailto");
      if (!action && mailto) {
        var f = function (n) { var el = form.querySelector("[name=" + n + "]"); return el ? el.value : ""; };
        var subject = "Website enquiry: " + (f("interest") || "General") + " — " + f("name");
        var body = "Name: " + f("name") + "\nCompany: " + f("company") + "\nEmail: " + f("email") +
                   "\nPhone: " + f("phone") + "\nInterested in: " + f("interest") + "\n\n" + f("message");
        window.location.href = "mailto:" + mailto + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        form.classList.add("sent");
        return;
      }
      if (!action) { done(true); return; }
      fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { done(r.ok); })
        .catch(function () { done(false); });
    });
  });

  // placement test (courses page) — scored locally, nothing stored
  var quiz = document.getElementById("placement-quiz");
  if (quiz) {
    var cards = quiz.querySelectorAll(".q-card");
    var total = cards.length;
    var submit = quiz.querySelector("button[type=submit]");
    var reset = quiz.querySelector(".quiz-reset");
    var bar = quiz.querySelector(".quiz-progress span");
    var count = quiz.querySelector(".quiz-count b");
    var result = quiz.querySelector(".quiz-result");
    function answered() { return quiz.querySelectorAll("input[type=radio]:checked").length; }
    function update() {
      var n = answered();
      count.textContent = n;
      bar.style.width = (n / total * 100) + "%";
      submit.disabled = n < total;
    }
    quiz.addEventListener("change", update);
    quiz.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var score = 0;
      cards.forEach(function (c) {
        var right = c.getAttribute("data-answer");
        var picked = c.querySelector("input:checked");
        var ok = picked && picked.value === right;
        if (ok) score++;
        c.classList.add(ok ? "is-right" : "is-wrong");
        c.querySelectorAll(".q-opt").forEach(function (l) {
          var inp = l.querySelector("input");
          inp.disabled = true;
          if (inp.value === right) l.classList.add("opt-right");
          else if (inp.checked) l.classList.add("opt-wrong");
        });
        c.querySelector(".q-explain").hidden = false;
      });
      var level, title, text;
      if (score <= 7) { level = "Level 1"; title = "Start at Level 1: Foundations";
        text = "You'll build the basics properly: how markets work, PSX, orders, leverage, lot sizes and risk. Most strong traders started exactly here."; }
      else if (score <= 12) { level = "Level 2"; title = "You're ready for Level 2: Analysis & Strategy";
        text = "You know the basics. Level 2 sharpens your technical and fundamental analysis and turns it into a tested, rules-based strategy."; }
      else { level = "Level 3"; title = "Strong result: Level 3 or one-to-one mentorship";
        text = "You understand risk and sizing well. Level 3 focuses on advanced strategy, portfolio and trading psychology. One-to-one mentorship is also a good fit."; }
      var msg = "Assalam o Alaikum, I took the placement test on mzedigital.com. My score: " + score + "/" + total +
                " (suggested: " + level + "). I'd like to know the next batch date and fees.";
      var wa = "https://wa.me/" + quiz.getAttribute("data-wa") + "?text=" + encodeURIComponent(msg);
      result.innerHTML = '<div class="qr-score"><b>' + score + '</b><span>/ ' + total + '</span></div>' +
        '<div class="qr-body"><small>Suggested: ' + level + '</small><h3>' + title + '</h3><p>' + text + '</p>' +
        '<p class="muted">Scroll up to see the explanation for each question.</p>' +
        '<a class="btn btn--primary" href="' + wa + '" target="_blank" rel="noopener">Send my result on WhatsApp</a></div>';
      result.hidden = false;
      submit.hidden = true;
      reset.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    reset.addEventListener("click", function () {
      quiz.reset();
      cards.forEach(function (c) {
        c.classList.remove("is-right", "is-wrong");
        c.querySelectorAll(".q-opt").forEach(function (l) { l.classList.remove("opt-right", "opt-wrong"); l.querySelector("input").disabled = false; });
        c.querySelector(".q-explain").hidden = true;
      });
      result.hidden = true; result.innerHTML = "";
      submit.hidden = false; reset.hidden = true;
      update();
      quiz.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    update();
  }

  // current year
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
