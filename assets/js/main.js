/* ==========================================================================
   Kayibue Herbal and Alternative Hospital — site behaviour
   Vanilla JS, no build step required. main.min.js is generated from this file.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.KAYIBUE_CONFIG || {};
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  var BASE = document.body.getAttribute("data-base") || "";

  /* ---------- Helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Sticky header shadow + back-to-top ---------- */
  var header = $(".site-header");
  var toTop = $(".fab-top");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 10);
    if (toTop) toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
    var skip = $("#main"); if (skip) skip.focus({ preventScroll: true });
  });

  /* ---------- Close mobile menu after choosing an in-page link ---------- */
  var navCollapse = $("#mainNav");
  $$("#mainNav a").forEach(function (a) {
    a.addEventListener("click", function () {
      if (navCollapse && navCollapse.classList.contains("show") && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -60px 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- WhatsApp links built from config ---------- */
  $$("[data-wa]").forEach(function (a) {
    var msg = a.getAttribute("data-wa") || "Hello Kayibue Herbal and Alternative Hospital, I would like to make an enquiry.";
    a.href = "https://wa.me/" + (CFG.whatsappNumber || "233244809511") + "?text=" + encodeURIComponent(msg);
  });

  /* ---------- Privacy notice ---------- */
  var notice = $("#privacyNotice");
  if (notice && !store("kayibue-privacy-ok")) {
    setTimeout(function () { notice.classList.add("show"); }, 1200);
    var ok = $("[data-privacy-ok]", notice);
    if (ok) ok.addEventListener("click", function () { store("kayibue-privacy-ok", "1"); notice.classList.remove("show"); });
  }

  /* ---------- Owner verification mode: add ?verify to any URL ---------- */
  if (/[?&]verify\b/.test(location.search)) {
    document.body.classList.add("verify-mode");
    var count = $$("[data-verify]").length;
    var bar = document.createElement("div");
    bar.className = "verify-banner";
    bar.textContent = "Owner verification mode — " + count + " item(s) on this page need confirmation (dashed red outline).";
    document.body.appendChild(bar);
  }

  /* ---------- Products (rendered from data/products.json) ---------- */
  var productTargets = $$("[data-products]");
  if (productTargets.length) {
    fetch(BASE + "data/products.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        productTargets.forEach(function (el) { renderProducts(el, data.products || []); });
      })
      .catch(function () {
        productTargets.forEach(function (el) {
          el.innerHTML = '<div class="col-12"><div class="form-status warn show">Our product list could not be loaded right now. ' +
            'Please call <a href="tel:+233244809511">024 480 9511</a> or <a href="mailto:kayibuehospital@gmail.com">email us</a> to ask about our herbal products.</div></div>';
        });
      });
  }

  function val(v, fallback) { return v ? esc(v) : '<span class="fst-italic">' + fallback + "</span>"; }

  function renderProducts(el, list) {
    var mode = el.getAttribute("data-products");
    var items = mode === "featured" ? list.filter(function (p) { return p.featured; }).slice(0, 3) : list;
    var html = items.map(function (p) {
      var reg = p.fdaRegistration
        ? '<span class="status-badge ok"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> FDA Reg. No. ' + esc(p.fdaRegistration) + "</span>"
        : '<span class="status-badge"><i class="bi bi-info-circle" aria-hidden="true"></i> Registration details on request</span>';
      var enquire = BASE + "appointment.html?service=product&product=" + encodeURIComponent(p.name);
      var waMsg = "Hello Kayibue, I would like to ask about " + p.name + ".";
      var waHref = "https://wa.me/" + (CFG.whatsappNumber || "233244809511") + "?text=" + encodeURIComponent(waMsg);
      var claims = (p.approvedClaims && p.approvedClaims.length)
        ? '<ul class="small text-muted-k ps-3 mb-3">' + p.approvedClaims.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>"
        : "";
      var detail = mode === "featured" ? "" :
        '<dl class="p-meta mb-3">' +
          "<dt>Ingredients</dt><dd>" + val(p.ingredients, "Please ask our team — full ingredient details available on request.") + "</dd>" +
          "<dt>How to use</dt><dd>" + val(p.usage, "Use only as directed by a Kayibue clinician after consultation.") + "</dd>" +
          (p.packSizes ? "<dt>Pack size</dt><dd>" + esc(p.packSizes) + "</dd>" : "") +
        "</dl>";
      return '<div class="col-sm-6 col-lg-' + (mode === "featured" ? "4" : "6 col-xl-3") + ' reveal in">' +
        '<article class="product-card" id="' + esc(p.id) + '">' +
          '<div class="p-img"><img src="' + BASE + esc(p.image) + '" alt="' + esc(p.imageAlt) + '" width="600" height="600" loading="lazy" decoding="async"></div>' +
          '<div class="p-body">' +
            '<span class="p-tag mb-1">' + esc(p.category) + "</span>" +
            "<h3>" + esc(p.name) + "</h3>" +
            '<p class="p-desc">' + esc(p.description) + "</p>" + claims +
            '<div class="mb-3">' + reg + "</div>" + detail +
            '<div class="d-flex flex-wrap gap-2 mt-auto">' +
              (mode === "featured"
                ? '<a class="btn btn-k-outline btn-sm" href="' + BASE + "products.html#" + esc(p.id) + '">View product <i class="bi bi-arrow-right" aria-hidden="true"></i></a>'
                : '<a class="btn btn-k btn-sm" href="' + enquire + '"><i class="bi bi-envelope" aria-hidden="true"></i> Enquire</a>' +
                  '<a class="btn btn-whatsapp btn-sm" href="' + waHref + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> WhatsApp<span class="visually-hidden"> (opens in a new tab)</span></a>') +
            "</div>" +
          "</div>" +
        "</article></div>";
    }).join("");
    el.innerHTML = html || '<div class="col-12"><p class="text-muted-k">Products will be listed here soon.</p></div>';
    if (location.hash && mode !== "featured") {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }
  }

  /* ---------- Enquiry forms ---------- */
  $$("form[data-enquiry-form]").forEach(initForm);

  function initForm(form) {
    var status = $(".form-status", form.parentNode) || $(".form-status", form);
    var endpoint = (CFG.formEndpoint || "").trim();
    var connected = /^https:\/\//.test(endpoint);
    var dateInput = $('input[type="date"]', form);
    var submitBtn = $('button[type="submit"]', form);
    var fallback = $("[data-form-fallback]", form.parentNode);

    // Earliest date = today (local)
    if (dateInput) {
      var t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
      dateInput.min = t.toISOString().slice(0, 10);
    }

    // Prefill from URL: ?service=ultrasound&product=Golden%20Six
    var params = new URLSearchParams(location.search);
    var sel = $('select[name="service"]', form);
    if (sel && params.get("service")) {
      var opt = $('option[value="' + params.get("service").replace(/[^a-z0-9-]/gi, "") + '"]', sel);
      if (opt) sel.value = opt.value;
    }
    var msg = $('textarea[name="message"]', form);
    if (msg && params.get("product") && !msg.value) {
      msg.value = "I would like to know more about " + params.get("product").slice(0, 60) + ".";
    }

    if (!connected) {
      showStatus("warn",
        '<strong><i class="bi bi-info-circle" aria-hidden="true"></i> Online submission is not connected yet.</strong> ' +
        "You can still fill in this form: when you press the button we will prepare your enquiry so you can send it to us by WhatsApp or email. " +
        'Or call us directly on <a href="tel:+233244809511">024 480 9511</a>.');
      if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-send" aria-hidden="true"></i> Prepare my enquiry';
    }

    // Live re-validation once a field has been touched
    $$("input, select, textarea", form).forEach(function (f) {
      f.addEventListener("blur", function () { if (f.classList.contains("is-invalid")) validateField(f); });
      f.addEventListener("input", function () { if (f.classList.contains("is-invalid")) validateField(f); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = $$("input, select, textarea", form).filter(function (f) { return f.name && f.name !== "_gotcha"; });
      var firstBad = null;
      fields.forEach(function (f) { if (!validateField(f) && !firstBad) firstBad = f; });
      if (firstBad) {
        showStatus("error", "<strong>Please check the highlighted fields.</strong> Some information is missing or not in the right format.");
        firstBad.focus();
        return;
      }
      var hp = $('input[name="_gotcha"]', form);
      if (hp && hp.value) return; // bot

      var data = new FormData(form);
      if (!connected) { offerFallback(data); return; }

      setLoading(true);
      showStatus("info", '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Sending your enquiry…');
      fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (body) { return { ok: r.ok, body: body }; });
        })
        .then(function (res) {
          setLoading(false);
          if (res.ok) {
            form.reset();
            if (fallback) fallback.innerHTML = "";
            showStatus("success",
              "<strong><i class=\"bi bi-check-circle-fill\" aria-hidden=\"true\"></i> Thank you — your enquiry has been received.</strong> " +
              "This is a request, not a confirmed appointment. A member of our team will contact you by phone to confirm a suitable date and time. " +
              'If your matter is urgent, please call <a href="tel:+233244809511">024 480 9511</a>.');
          } else {
            var detail = res.body && res.body.errors ? res.body.errors.map(function (x) { return esc(x.message); }).join(" ") : "";
            failure(detail);
          }
        })
        .catch(function () { setLoading(false); failure(""); });
    });

    function failure(detail) {
      showStatus("error",
        "<strong><i class=\"bi bi-exclamation-triangle-fill\" aria-hidden=\"true\"></i> Sorry, your enquiry was not sent.</strong> " +
        (detail ? detail + " " : "") +
        'Nothing has been booked. Please try again, or contact us directly: <a href="tel:+233244809511">024 480 9511</a> · ' +
        '<a href="tel:+233246078507">024 607 8507</a> · <a href="mailto:kayibuehospital@gmail.com">kayibuehospital@gmail.com</a>.');
      offerFallback(new FormData(form));
    }

    function setLoading(on) {
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.setAttribute("aria-busy", on ? "true" : "false");
    }

    function showStatus(type, html) {
      if (!status) return;
      status.className = "form-status show " + type;
      status.innerHTML = html;
      status.setAttribute("role", type === "error" ? "alert" : "status");
    }

    function offerFallback(data) {
      var lines = ["Appointment enquiry — Kayibue Herbal and Alternative Hospital", ""];
      var labels = { name: "Name", phone: "Phone", email: "Email", date: "Preferred date", service: "Service", message: "Message" };
      Object.keys(labels).forEach(function (k) {
        var v = data.get(k);
        if (k === "service" && sel && sel.selectedIndex > 0) v = sel.options[sel.selectedIndex].text;
        if (v) lines.push(labels[k] + ": " + v);
      });
      var text = lines.join("\n");
      var wa = "https://wa.me/" + (CFG.whatsappNumber || "233244809511") + "?text=" + encodeURIComponent(text);
      var mail = "mailto:" + (CFG.email || "kayibuehospital@gmail.com") + "?subject=" + encodeURIComponent("Appointment enquiry") + "&body=" + encodeURIComponent(text);
      if (connected) return; // after a real failure the status message already lists direct contacts
      showStatus("warn",
        "<strong>Your enquiry is ready but has not been sent yet.</strong> Choose how to send it — your message app will open with the details filled in. " +
        "Your appointment is only arranged once our team replies to confirm.");
      if (fallback) {
        fallback.innerHTML =
          '<div class="d-flex flex-wrap gap-2 mt-3">' +
          '<a class="btn btn-whatsapp" href="' + wa + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> Send via WhatsApp<span class="visually-hidden"> (opens in a new tab)</span></a>' +
          '<a class="btn btn-k-outline" href="' + mail + '"><i class="bi bi-envelope" aria-hidden="true"></i> Send via email</a>' +
          "</div>";
        var first = $("a", fallback); if (first) first.focus();
      }
    }
  }

  function validateField(f) {
    var v = (f.value || "").trim();
    var ok = true;
    if (f.type === "checkbox") ok = !f.required || f.checked;
    else if (f.required && !v) ok = false;
    else if (v && f.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    else if (v && f.type === "tel") { var digits = v.replace(/\D/g, ""); ok = /^[+()\d\s-]+$/.test(v) && digits.length >= 9 && digits.length <= 15; }
    else if (v && f.type === "date" && f.min) ok = v >= f.min;
    if (ok && f.maxLength > 0 && v.length > f.maxLength) ok = false;
    f.classList.toggle("is-invalid", !ok);
    f.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
})();
