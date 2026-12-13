/* ==========================================================================
   Kayibue — online consultation booking (Google Meet) with Paystack payment
   Works alongside main.js on appointment.html.
   In-person mode: main.js handles the form exactly as before.
   Online mode: this script validates, takes payment through Paystack, then
   sends the booking details (with the payment reference) to the team.
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("appt-form");
  if (!form) return;

  var CFG = window.KAYIBUE_CONFIG || {};
  var B = window.KAYIBUE_BOOKING || {};
  var CUR = B.currency || "GHS";
  var WA = CFG.whatsappNumber || "233244809511";
  var EMAIL = CFG.email || "kayibuehospital@gmail.com";
  var PAYSTACK_SRC = "https://js.paystack.co/v2/inline.js";

  var panel = form.parentNode;
  var status = panel.querySelector(".form-status");
  var fallback = panel.querySelector("[data-form-fallback]");
  var submitBtn = document.getElementById("appt-submit");
  var emailInput = document.getElementById("appt-email");
  var dateInput = document.getElementById("appt-date");
  var timeSel = document.getElementById("appt-time");
  var durSel = document.getElementById("appt-duration");
  var topicSel = document.getElementById("appt-topic");
  var terms = document.getElementById("appt-terms");
  var serviceSel = document.getElementById("appt-service");
  var feeAmount = document.getElementById("fee-amount");
  var feeDetail = document.getElementById("fee-detail");

  var saved = null;   // in-person state to restore (button label + status)
  var busy = false;

  /* ---------- Helpers ---------- */
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isOnline() { var r = form.querySelector('input[name="visit_type"]:checked'); return r && r.value === "online"; }
  function fmtDuration(m) {
    m = +m; var h = Math.floor(m / 60), r = m % 60;
    return (h ? h + " hr" + (r ? " " : "") : "") + (r ? r + " min" : "");
  }
  function fmtTime(t) {
    var p = t.split(":"), h = +p[0], ap = h >= 12 ? "PM" : "AM", h12 = h % 12 || 12;
    return h12 + ":" + p[1] + " " + ap;
  }
  function fmtDate(v) {
    if (!v) return "";
    var d = new Date(v + "T00:00:00");
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function feeFor(mins) {
    var tiers = (B.feeTiers || []).slice().sort(function (a, b) { return a.upTo - b.upTo; });
    for (var i = 0; i < tiers.length; i++) if (+mins <= tiers[i].upTo) return tiers[i].fee;
    return null;
  }
  function money(n) { return (CUR === "GHS" ? "GH₵" : CUR + " ") + Number(n).toLocaleString("en-GH"); }
  function showStatus(type, html) {
    if (!status) return;
    status.className = "form-status show " + type;
    status.innerHTML = html;
    status.setAttribute("role", type === "error" ? "alert" : "status");
  }

  /* ---------- Fill selects from config ---------- */
  (B.timeSlots || []).forEach(function (t) {
    var o = document.createElement("option"); o.value = t; o.textContent = fmtTime(t); timeSel.appendChild(o);
  });
  (B.durations || [30, 45, 60, 75, 90]).forEach(function (m) {
    var f = feeFor(m); if (f == null) return;
    var o = document.createElement("option"); o.value = m; o.textContent = fmtDuration(m) + " — " + money(f); durSel.appendChild(o);
  });

  function updateFee() {
    var m = durSel.value, f = m ? feeFor(m) : null;
    feeAmount.textContent = f ? money(f) : (CUR === "GHS" ? "GH₵" : CUR + " ") + "—";
    feeDetail.textContent = f ? fmtDuration(m) + " online consultation on Google Meet" : "Choose a session length to see the fee";
    if (isOnline()) setPayLabel();
  }
  function setPayLabel() {
    var f = durSel.value ? feeFor(durSel.value) : null;
    submitBtn.innerHTML = '<i class="bi bi-lock-fill" aria-hidden="true"></i> ' + (f ? "Pay " + money(f) + " &amp; book" : "Continue to payment");
  }
  durSel.addEventListener("change", updateFee);

  /* ---------- Switch between in-person and online ---------- */
  function applyMode(keepStatus) {
    var online = isOnline();
    $$(".online-only").forEach(function (el) { el.hidden = !online; });
    $$(".inperson-only").forEach(function (el) { el.hidden = online; });
    [timeSel, durSel, topicSel, terms].forEach(function (el) { el.disabled = !online; el.required = online; if (!online) el.classList.remove("is-invalid"); });
    serviceSel.disabled = online; serviceSel.required = !online;
    emailInput.required = online;
    document.getElementById("email-opt").textContent = online ? "(required for your Meet link)" : "(optional)";
    document.getElementById("email-feedback").textContent = online ? "Please enter a valid email address — we send your Google Meet link here." : "Please enter a valid email address, or leave this blank.";
    if (fallback && keepStatus !== true) fallback.innerHTML = "";

    if (online) {
      if (!saved) saved = { btn: submitBtn.innerHTML, cls: status ? status.className : "", html: status ? status.innerHTML : "" };
      setPayLabel();
      if (!B.paystackPublicKey) {
        showStatus("warn", "<strong><i class=\"bi bi-info-circle\" aria-hidden=\"true\"></i> Online payment is being set up.</strong> " +
          "You can still request an online consultation: fill in the form and we will prepare a WhatsApp message for you, and our team will send payment instructions.");
      } else if (status && keepStatus !== true) {
        status.className = "form-status"; status.innerHTML = "";
      }
      loadPaystack().catch(function () {}); // warm up
    } else if (saved) {
      submitBtn.innerHTML = saved.btn;
      if (status) { status.className = saved.cls; status.innerHTML = saved.html; }
      saved = null;
    }
  }
  $$('input[name="visit_type"]', form).forEach(function (r) { r.addEventListener("change", function () { applyMode(); }); });
  if (new URLSearchParams(location.search).get("mode") === "online") {
    document.getElementById("mode-online").checked = true;
  }
  applyMode();
  updateFee();

  /* ---------- Validation (online mode) ---------- */
  function check(el, ok) { el.classList.toggle("is-invalid", !ok); el.setAttribute("aria-invalid", ok ? "false" : "true"); return ok; }
  function validateOnline() {
    var bad = null;
    function f(el, ok) { if (!check(el, ok) && !bad) bad = el; }
    var name = form.elements.name, phone = form.elements.phone, msg = form.elements.message, consent = form.elements.consent;
    f(name, name.value.trim().length > 1);
    var digits = phone.value.replace(/\D/g, "");
    f(phone, /^[+()\d\s-]+$/.test(phone.value.trim()) && digits.length >= 9 && digits.length <= 15);
    f(emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim()));
    var dv = dateInput.value, dayOk = true, dateOk = !!dv && (!dateInput.min || dv >= dateInput.min);
    if (dv) {
      var day = new Date(dv + "T00:00:00").getDay();
      dayOk = !B.allowedDays || B.allowedDays.indexOf(day) !== -1;
    }
    document.getElementById("date-feedback").textContent = dateOk && !dayOk
      ? "Online consultations are not available on that day. Please choose another date."
      : "Please choose today or a future date.";
    f(dateInput, dateOk && dayOk);
    f(timeSel, !!timeSel.value);
    f(durSel, !!durSel.value && feeFor(durSel.value) != null);
    f(topicSel, !!topicSel.value);
    f(msg, msg.value.trim().length > 0);
    f(terms, terms.checked);
    f(consent, consent.checked);
    return bad;
  }
  $$("input, select, textarea", form).forEach(function (el) {
    el.addEventListener("change", function () { if (isOnline() && el.classList.contains("is-invalid")) validateOnline(); });
  });

  /* ---------- Paystack loader ---------- */
  var paystackPromise = null;
  function loadPaystack() {
    if (!B.paystackPublicKey) return Promise.reject(new Error("no-key"));
    if (window.PaystackPop) return Promise.resolve();
    if (paystackPromise) return paystackPromise;
    paystackPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = PAYSTACK_SRC; s.async = true;
      s.onload = function () { window.PaystackPop ? resolve() : reject(new Error("load")); };
      s.onerror = function () { paystackPromise = null; reject(new Error("load")); };
      document.head.appendChild(s);
    });
    return paystackPromise;
  }

  /* ---------- Booking summary ---------- */
  function booking() {
    var m = durSel.value;
    return {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: emailInput.value.trim(),
      date: dateInput.value,
      time: timeSel.value,
      duration: m,
      fee: feeFor(m),
      topic: topicSel.value,
      message: form.elements.message.value.trim()
    };
  }
  function summaryText(b, ref) {
    return [
      "ONLINE CONSULTATION (Google Meet) — Kayibue Herbal and Alternative Hospital",
      "",
      "Name: " + b.name,
      "Phone: " + b.phone,
      "Email: " + b.email,
      "Date: " + fmtDate(b.date),
      "Start time: " + fmtTime(b.time),
      "Length: " + fmtDuration(b.duration),
      "Type: " + b.topic,
      "Fee: " + money(b.fee),
      ref ? "Paystack reference: " + ref : "Payment: NOT YET PAID — please send payment instructions",
      "",
      "Message: " + b.message
    ].join("\n");
  }
  function contactButtons(text) {
    var wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    var mail = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Online consultation booking") + "&body=" + encodeURIComponent(text);
    return '<div class="d-flex flex-wrap gap-2 mt-3">' +
      '<a class="btn btn-whatsapp" href="' + wa + '" target="_blank" rel="noopener"><i class="bi bi-whatsapp" aria-hidden="true"></i> Send via WhatsApp<span class="visually-hidden"> (opens in a new tab)</span></a>' +
      '<a class="btn btn-k-outline" href="' + mail + '"><i class="bi bi-envelope" aria-hidden="true"></i> Send via email</a></div>';
  }

  /* ---------- Send booking to the team (Formspree) ---------- */
  function notifyTeam(b, tx) {
    var endpoint = (CFG.formEndpoint || "").trim();
    if (!/^https:\/\//.test(endpoint)) return Promise.resolve(false);
    var fd = new FormData();
    fd.append("_subject", "PAID online consultation — " + b.name + " — " + fmtDate(b.date) + " " + fmtTime(b.time));
    fd.append("visit_type", "Online (Google Meet)");
    fd.append("name", b.name); fd.append("phone", b.phone); fd.append("email", b.email);
    fd.append("_replyto", b.email);
    fd.append("date", fmtDate(b.date)); fd.append("time", fmtTime(b.time));
    fd.append("duration", fmtDuration(b.duration)); fd.append("topic", b.topic);
    fd.append("amount_expected", money(b.fee));
    fd.append("paystack_reference", tx.reference || "");
    fd.append("paystack_status_reported_by_browser", tx.status || tx.message || "");
    fd.append("message", b.message);
    fd.append("IMPORTANT", "Confirm this reference shows as Successful for " + money(b.fee) + " in the Paystack dashboard BEFORE sending the Google Meet link.");
    return fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok; })
      .catch(function () { return false; });
  }

  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.setAttribute("aria-busy", on ? "true" : "false");
  }

  /* ---------- Submit (capture phase: runs before main.js handler) ---------- */
  document.addEventListener("submit", function (e) {
    if (e.target !== form || !isOnline()) return; // in-person → main.js handles it
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    if (fallback) fallback.innerHTML = "";

    var bad = validateOnline();
    if (bad) {
      showStatus("error", "<strong>Please check the highlighted fields.</strong> Some information is missing or not in the right format.");
      bad.focus();
      return;
    }
    if (form.elements._gotcha && form.elements._gotcha.value) return;

    var b = booking();

    if (!B.paystackPublicKey) {
      showStatus("warn", "<strong>Your request is ready but has not been sent yet.</strong> Online payment is still being set up, so please send these details to us — our team will reply with payment instructions. " +
        "Your Google Meet link is sent only after payment is received.");
      if (fallback) fallback.innerHTML = contactButtons(summaryText(b, null));
      return;
    }

    setBusy(true);
    showStatus("info", '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Opening secure Paystack payment…');

    loadPaystack().then(function () {
      var parts = b.name.split(/\s+/);
      var ref = "KYB-" + b.date.replace(/-/g, "") + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      var popup = new window.PaystackPop();
      popup.newTransaction({
        key: B.paystackPublicKey,
        email: b.email,
        amount: Math.round(b.fee * 100), // pesewas
        currency: CUR,
        reference: ref,
        channels: B.channels,
        firstName: parts[0] || "",
        lastName: parts.slice(1).join(" "),
        phone: b.phone,
        metadata: {
          booking_type: "online_consultation",
          custom_fields: [
            { display_name: "Patient name", variable_name: "patient_name", value: b.name },
            { display_name: "Phone", variable_name: "phone", value: b.phone },
            { display_name: "Consultation date", variable_name: "consult_date", value: fmtDate(b.date) },
            { display_name: "Start time", variable_name: "consult_time", value: fmtTime(b.time) },
            { display_name: "Session length", variable_name: "duration", value: fmtDuration(b.duration) },
            { display_name: "Consultation type", variable_name: "topic", value: b.topic }
          ]
        },
        onSuccess: function (tx) {
          var reference = tx.reference || tx.trxref || ref;
          showStatus("info", '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Payment received. Sending your booking details to our team…');
          notifyTeam(b, tx).then(function (sent) {
            setBusy(false);
            var base = "<strong><i class=\"bi bi-check-circle-fill\" aria-hidden=\"true\"></i> Payment successful — thank you!</strong><br>" +
              "Your payment reference is <span class=\"pay-ref\">" + esc(reference) + "</span>. Please keep it.<br>" +
              "Requested: <strong>" + esc(fmtDate(b.date)) + ", " + esc(fmtTime(b.time)) + "</strong> · " + esc(fmtDuration(b.duration)) + " · " + esc(money(b.fee)) + ".<br>";
            if (sent) {
              showStatus("success", base + "Our team will confirm your time and send your <strong>Google Meet link to " + esc(b.email) + "</strong> (and by WhatsApp). " +
                "If you don't hear from us within a few working hours, call <a href=\"tel:+233244809511\">024 480 9511</a> with your reference.");
              form.reset(); document.getElementById("mode-online").checked = true; applyMode(true); updateFee();
            } else {
              showStatus("warn", base + "<strong>One more step:</strong> please send us your booking details with this reference so we can send your Google Meet link. " +
                "You will not be charged again.");
              if (fallback) fallback.innerHTML = contactButtons(summaryText(b, reference));
            }
          });
        },
        onCancel: function () {
          setBusy(false);
          showStatus("warn", "<strong>Payment cancelled.</strong> No money was taken and nothing has been booked. You can try again whenever you are ready, or choose an in-person visit.");
        },
        onError: function (err) {
          setBusy(false);
          showStatus("error", "<strong>The payment could not be started.</strong> " + esc(err && err.message ? err.message : "") +
            " Nothing has been booked or charged. Please try again, or contact us on <a href=\"tel:+233244809511\">024 480 9511</a>.");
        }
      });
    }).catch(function () {
      setBusy(false);
      showStatus("error", "<strong>We couldn't open the payment window.</strong> Please check your internet connection and try again. Nothing has been booked or charged. " +
        "You can also send us your request and we will send payment instructions.");
      if (fallback) fallback.innerHTML = contactButtons(summaryText(b, null));
    });
  }, true);
})();
