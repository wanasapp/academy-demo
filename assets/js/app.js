/* =========================================================================
   app.js: يرسم الموقع من ملف البيانات (config.js) ويدير الحجز والتحقق.
   ========================================================================= */
(function () {
  "use strict";

  const S = window.ACADEMY;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const esc = (v) =>
    String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const ICONS = {
    whatsapp:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 1 1-4.1 14.8l-.4-.2-2.6.7.7-2.5-.2-.4A8 8 0 0 1 12 4Zm-3 4c-.3 0-.6.1-.8.4-.3.3-.7.8-.7 1.6 0 .9.6 1.8.7 1.9.1.2 1.2 2 3 2.7 1.5.6 1.9.5 2.2.5.4 0 1.2-.5 1.3-1 .2-.5.2-.9.1-1l-.6-.3c-.2-.1-.9-.5-1.1-.5-.2-.1-.3-.1-.5.1l-.6.8c-.1.2-.3.2-.5.1a6 6 0 0 1-1.8-1.1 6.6 6.6 0 0 1-1.2-1.5c-.1-.2 0-.3.1-.4l.4-.5.2-.4v-.4l-.5-1.2C10 8.2 9.7 8 9.5 8H9Z"/></svg>',
    telegram:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.9 4.3 18.9 19c-.2 1-.8 1.3-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.4 12.6l-4.4-1.4c-1-.3-1-1 .2-1.4l17-6.6c.8-.3 1.5.2 1.7 1.1Z"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h-2.5A4.5 4.5 0 0 0 9 7.5V10H6.5v3H9v8h3v-8h2.6l.4-3H12V7.5c0-.8.5-1.5 1.5-1.5H16V3Z"/></svg>',
    group:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0 2c-3 0-6 1.6-6 4.2V20h12v-2.8C15 14.6 12 13 9 13Zm7.5-2.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm.5 2.4c-.6 0-1.2.1-1.7.2 1.6 1 2.7 2.4 2.7 4.4V20H21v-2.4c0-2.3-1.9-3.4-4-3.4Z"/></svg>',
    channel:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-8.5 6H2v2h1.2a9 9 0 0 0 .3 2H2v2h1.7A9 9 0 0 0 12 21a9 9 0 0 0 8.5-6H22v-2h-1.2a9 9 0 0 0 .3-2H22V9h-1.5A9 9 0 0 0 12 3Zm0 2a7 7 0 0 1 6.6 4H5.4A7 7 0 0 1 12 5Zm0 14a7 7 0 0 1-6.6-4h13.2A7 7 0 0 1 12 19Z"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2c-.2-1-1-1.7-2-1.9C17.8 5 12 5 12 5s-5.8 0-7.6.3c-1 .2-1.8.9-2 1.9C2 9 2 12 2 12s0 3 .4 4.8c.2 1 1 1.7 2 1.9C6.2 19 12 19 12 19s5.8 0 7.6-.3c1-.2 1.8-.9 2-1.9.4-1.8.4-4.8.4-4.8s0-3-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.6 2L12 12.3 18.4 7H5.6Z"/></svg>'
  };

  const onlyDigits = (s) => String(s).replace(/\D/g, "");

  function applyTheme() {
    const t = S.theme || {};
    const map = {
      ink: "--ink",
      inkDeep: "--ink-deep",
      green: "--green",
      sage: "--sage",
      cream: "--cream",
      creamSoft: "--cream-soft",
      paper: "--paper",
      line: "--line",
      gold: "--gold",
      goldSoft: "--gold-soft"
    };
    Object.keys(map).forEach((k) => {
      if (t[k]) document.documentElement.style.setProperty(map[k], t[k]);
    });
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value != null) el.textContent = value;
  }

  const AR_DIGITS_OUT = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n) {
    return String(n).replace(/[0-9]/g, (d) => AR_DIGITS_OUT[+d]);
  }

  function applyBrand() {
    const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.setAttribute("content", val); };
    setMeta('meta[name="description"]', S.seo && S.seo.description);
    setMeta('meta[property="og:title"]', S.name + " · " + S.tagline);
    setMeta('meta[property="og:description"]', S.seo && S.seo.ogDescription);
    setMeta('meta[name="apple-mobile-web-app-title"]', S.shortName || S.name);
    $$("[data-logo]").forEach((img) => {
      const kind = img.dataset.logo;
      const src = kind === "dark" ? S.logo.onDark : (kind === "full" ? S.logo.full : S.logo.onLight);
      if (src) { img.src = src; img.hidden = false; }
      else { img.hidden = true; }
      if (img.classList.contains("hero__emblem")) img.alt = S.logo.alt || S.name;
    });
  }

  function waLink(text) {
    const num = onlyDigits(S.contact.whatsapp);
    return "https://wa.me/" + num + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------------- الهيرو ---------------- */
  function renderHero() {
    const h = S.hero;
    setText("heroEyebrow", h.eyebrow);
    setText("heroTitle", S.name);
    setText("heroTagline", S.tagline);
    setText("heroLead", h.lead);
    setText("brandName", S.name);
    setText("brandTag", S.tagline);
    setText("footerName", S.name);
    setText("footerTag", S.tagline);
    setText("footerCopyName", S.name);
    setText("year", new Date().getFullYear());

    const p = $("#heroPrimary");
    if (p) { p.textContent = h.primaryCta.label; p.href = h.primaryCta.href; }
    const s = $("#heroSecondary");
    if (s) { s.textContent = h.secondaryCta.label; s.href = h.secondaryCta.href; }

    const pills = $("#heroPills");
    if (pills) pills.innerHTML = h.pills.map((x) => "<li>" + esc(x) + "</li>").join("");

    const facts = $("#heroFacts");
    if (facts)
      facts.innerHTML = h.facts
        .map((f) => "<li><b>" + esc(f.value) + "</b><span>" + esc(f.label) + "</span></li>")
        .join("");
    const line = $("#statsLine");
    if (line) line.textContent = h.facts.map((f) => f.value + " " + f.label).join("، ");
    const footerDemo = $("#footerDemo");
    if (footerDemo && S.demo) { footerDemo.textContent = S.footer.demoNote; footerDemo.hidden = false; }
  }

  /* ---------------- الخدمات ---------------- */
  function renderServices() {
    const grid = $("#servicesGrid");
    if (!grid) return;
    grid.innerHTML = S.services
      .map(
        (s) => `
        <article class="service">
          <div class="service__head">
            <span class="service__medal" aria-hidden="true">${esc(s.letter)}</span>
            <h3>${esc(s.title)}</h3>
          </div>
          <p>${esc(s.text)}</p>
          <span class="tag tag--${esc(s.tag.kind)}">${esc(s.tag.label)}</span>
        </article>`
      )
      .join("");
  }

  /* ---------------- البرامج ---------------- */
  function renderPrograms() {
    const grid = $("#programsGrid");
    if (!grid) return;
    grid.innerHTML = S.programs
      .map(
        (p) => `
        <article class="program">
          <div class="program__head">
            <span class="program__medal" aria-hidden="true">${esc(p.letter)}</span>
            <div>
              <span class="program__audience">${esc(p.audience)}</span>
              <h3>${esc(p.title)}</h3>
            </div>
          </div>
          <p>${esc(p.text)}</p>
          <ul class="chips--tags">${p.tags.map((t) => "<li>" + esc(t) + "</li>").join("")}</ul>
          <div class="program__foot">
            <span class="program__price">${esc(/مجاني/.test(p.priceLabel || "") ? "مجاني · التسجيل مفتوح" : "مدفوع · التفاصيل عند الحجز")}</span>
            <a class="program__link" href="#booking" data-program="${esc(p.id)}">احجزي</a>
          </div>
        </article>`
      )
      .join("");

    $$("[data-program]", grid).forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const sel = $("#fProgram");
        if (sel) sel.value = a.dataset.program;
        goToBooking();
      });
    });
  }

  /* ---------------- الباقات ---------------- */
  function packageById(id) {
    for (const g of S.packages.groups) {
      const item = g.items.find((i) => i.id === id);
      if (item) return { group: g, item: item };
    }
    return null;
  }

  function renderPackages() {
    const grid = $("#packagesGrid");
    if (!grid) return;
    setText("packagesIntro", S.packages.intro);

    grid.innerHTML = S.packages.groups
      .map((g) =>
        g.items
          .map(
            (it) => `
          <button class="pkg-card${it.popular ? " pkg-card--popular" : ""}" type="button"
                  data-package="${esc(it.id)}"
                  aria-label="احجزي ${esc(ar(it.sessions))} حلقات بـ ${esc(ar(it.price))} ${esc(S.packages.currency)} ${esc(S.packages.unit)}">
            <span class="pkg-card__sessions">${esc(ar(it.sessions))} حلقات شهريًا</span>
            <span class="pkg-card__price">${esc(ar(it.price))}<small>${esc(S.packages.currency)} ${esc(S.packages.unit)}</small></span>
            <span class="pkg-card__meta">${esc(it.duration)}</span>
            ${it.popular ? '<span class="pkg-card__flag">' + esc(S.packages.popularLabel) + "</span>" : ""}
          </button>`
          )
          .join("")
      )
      .join("");

    $$("[data-package]", grid).forEach((b) => {
      b.addEventListener("click", () => {
        const sel = $("#fPackage");
        if (sel) sel.value = b.dataset.package;
        goToBooking();
      });
    });

    const ss = $("#singleSessionNote");
    if (ss) {
      if (S.packages.singleSession) ss.textContent = S.packages.singleSession;
      else ss.hidden = true;
    }
    setText("paymentNote", S.packages.paymentNote);
    const list = $("#sessionDetails");
    if (list) list.innerHTML = S.packages.sessionDetails.map((d) => "<li>" + esc(d) + "</li>").join("");
  }

  /* ---------------- إزاي بنشتغل ---------------- */
  function renderHow() {
    const grid = $("#howGrid");
    if (!grid) return;
    setText("howEyebrow", S.how.eyebrow);
    setText("howTitle", S.how.title);
    setText("howLead", S.how.lead);
    grid.innerHTML = S.how.items
      .map((it, i) => `
        <li class="how__item">
          <span class="how__n" aria-hidden="true">${esc(ar(i + 1))}</span>
          <h3>${esc(it.title)}</h3>
          <p>${esc(it.text)}</p>
        </li>`)
      .join("");
  }

  /* ---------------- الثقة ---------------- */
  function renderTrust() {
    setText("trustIntro", S.trust.intro);

    const stats = $("#statsRow");
    if (stats)
      stats.innerHTML = S.trust.stats
        .map((s) => "<li><b>" + esc(s.value) + "</b><span>" + esc(s.label) + "</span></li>")
        .join("");

    const quotes = $("#testimonialsGrid");
    if (quotes)
      quotes.innerHTML = (S.trust.images || [])
        .map(
          (q) => `
        <figure class="shot">
          <img src="${esc(q.src)}" alt="${esc(q.alt)}" loading="lazy" width="${esc(q.w || 720)}" height="${esc(q.h || 600)}">
        </figure>`
        )
        .join("");

    const note = $("#trustDemoNote");
    if (note && S.demo) { note.textContent = S.trust.demoNote; note.hidden = false; }
  }

  /* ---------------- الأسئلة ---------------- */
  function renderFaq() {
    setText("faqIntro", S.faq.intro);
    const list = $("#faqList");
    if (!list) return;
    list.innerHTML = S.faq.items
      .map(
        (f, i) => `
        <details${i === 0 ? " open" : ""}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
      )
      .join("");
  }

  /* ---------------- عن الأكاديمية ---------------- */
  function renderAbout() {
    setText("aboutQuote", S.about.quote);
    setText("aboutQuoteBy", S.about.quoteBy);
    const quoteCard = document.querySelector("#aboutQuote");
    const quoteFig = quoteCard ? quoteCard.closest("figure") : null;
    if (quoteFig) quoteFig.hidden = !S.about.quote;
    const body = $("#aboutParagraphs");
    if (body) body.innerHTML = S.about.paragraphs.map((p) => "<p>" + esc(p) + "</p>").join("");
    const points = $("#aboutPoints");
    if (points) points.innerHTML = S.about.points.map((p) => "<li>" + esc(p) + "</li>").join("");
    const mgr = $("#managerCard");
    if (mgr)
      mgr.innerHTML = `
        <span class="manager__avatar" aria-hidden="true">${esc(S.about.manager.name.replace(/^أ\.\s*/, "").charAt(0))}</span>
        <div>
          <strong>${esc(S.about.manager.name)}</strong>
          <span>${esc(S.about.manager.role)}</span>
        </div>`;
  }

  /* ---------------- عندك سؤال ---------------- */
  function renderAsk() {
    if (!S.ask) return;
    setText("askTitle", S.ask.title);
    setText("askText", S.ask.text);
    const btn = $("#askBtn");
    if (btn) { btn.textContent = S.ask.button; btn.href = waLink(S.ask.message || ""); }

    const moreBtn = $("#aboutMoreBtn");
    const moreBox = $("#aboutMore");
    if (moreBtn && moreBox) {
      moreBtn.addEventListener("click", () => {
        const open = moreBox.hidden;
        moreBox.hidden = !open;
        moreBtn.setAttribute("aria-expanded", open ? "true" : "false");
        moreBtn.textContent = open ? "أقل" : "اقرئي المزيد";
      });
    }
  }

  /* ---------------- الفورم ---------------- */
  function renderForm() {
    setText("bookingIntro", S.booking.intro);
    setText("consentLabel", S.booking.consent);
    setText("submitBtn", S.booking.submit);
    setText("reviewTitle", S.booking.reviewTitle);
    setText("reviewNote", S.booking.reviewNote);
    setText("editBtn", S.booking.edit);
    setText("sendWhatsapp", S.booking.confirm);
    setText("footerNote", S.footer.note);

    const prog = $("#fProgram");
    if (prog) {
      prog.innerHTML =
        '<option value="">اختاري البرنامج</option>' +
        S.programs.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("");
    }

    const pkg = $("#fPackage");
    if (pkg) {
      let html = `<option value="">${esc(S.booking.unsure)}</option>`;
      S.packages.groups.forEach((g) => {
        html += `<optgroup label="${esc(g.title)}">`;
        g.items.forEach((it) => {
          html += `<option value="${esc(it.id)}">${esc(it.sessions)} حلقات · ${esc(it.price)} ${esc(
            S.packages.currency
          )} ${esc(S.packages.unit)}</option>`;
        });
        html += "</optgroup>";
      });
      pkg.innerHTML = html;
    }

    const lvl = $("#fLevel");
    if (lvl)
      lvl.innerHTML =
        '<option value="">اختاري المستوى</option>' +
        S.booking.levels.map((l) => `<option value="${esc(l)}">${esc(l)}</option>`).join("");

    const time = $("#fTime");
    if (time) time.innerHTML = S.booking.times.map((t) => `<option value="${esc(t.value)}">${esc(t.label)}</option>`).join("");

    const days = $("#fDays");
    if (days)
      days.innerHTML = S.booking.days
        .map(
          (d) => `<label><input type="checkbox" name="days" value="${esc(d)}"><span>${esc(d)}</span></label>`
        )
        .join("");
  }

  /* ---------------- التواصل ---------------- */
  function renderContact() {
    const link = waLink("");
    const contact = $("#contactWa");
    if (contact) contact.href = link;
    setText("contactNumber", S.contact.whatsappDisplay);
    const mwa = $("#mobileWa");
    if (mwa) mwa.href = link;

    const iconEl = $('[data-icon="whatsapp"]');
    if (iconEl) iconEl.innerHTML = ICONS.whatsapp;

    renderSocialIcons();

    const list = $("#socialList");
    if (!list) return;
    list.innerHTML = S.social
      .map(
        (s) => `
      <a class="social" href="${esc(s.href)}" target="_blank" rel="noopener">
        <span class="social__icon" aria-hidden="true">${ICONS[s.icon] || ICONS.mail}</span>
        <span class="social__body">
          <strong>${esc(s.label)}</strong>
          <span dir="ltr">${esc(s.href.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span>
        </span>
      </a>`
      )
      .join("");
  }

  function renderSocialIcons() {
    const html = S.social
      .map(
        (s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)}"><span aria-hidden="true">${ICONS[s.icon] || ICONS.mail}</span></a>`
      )
      .join("");
    ["#headerSocials", "#drawerSocials", "#footerSocials"].forEach((sel) => {
      const el = $(sel);
      if (el) el.innerHTML = html;
    });
  }

  /* ---------------- التحقق ---------------- */
  const AR_DIGITS = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9" };

  function toAsciiDigits(s) {
    return String(s).replace(/[٠-٩۰-۹]/g, (d) => AR_DIGITS[d] || d);
  }

  function normalizePhone(raw) {
    let v = toAsciiDigits(raw).replace(/[\s\-().]/g, "");
    if (v.startsWith("+")) v = v.slice(1);
    if (v.startsWith("00")) v = v.slice(2);
    if (/^01[0125]\d{8}$/.test(v)) return { ok: true, value: "20" + v.slice(1), display: v };
    if (/^1[0125]\d{8}$/.test(v)) return { ok: true, value: "20" + v, display: "0" + v };
    if (/^201[0125]\d{8}$/.test(v)) return { ok: true, value: v, display: "0" + v.slice(2) };
    if (/^\d{8,15}$/.test(v)) return { ok: true, value: v, display: v };
    return { ok: false };
  }

  function showError(field, msg) {
    const input = $("#" + field);
    const err = $("#err" + field.charAt(0).toUpperCase() + field.slice(1));
    if (err) err.textContent = msg || "";
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validate() {
    const errors = [];
    const name = $("#fName").value.trim().replace(/\s+/g, " ");
    const phoneRaw = $("#fPhone").value.trim();
    const program = $("#fProgram").value;
    const consent = $("#fConsent").checked;

    if (!name) {
      showError("name", "اكتبي اسمك الأول والأخير.");
      errors.push("fName");
    } else if (name.length < 3) {
      showError("name", "الاسم قصير جدًا، ٣ حروف على الأقل.");
      errors.push("fName");
    } else if (!/^[\p{L}\s'’.\-]{3,60}$/u.test(name)) {
      showError("name", "اكتبي الاسم بحروف من غير أرقام أو رموز.");
      errors.push("fName");
    } else {
      showError("name", "");
    }

    const phone = normalizePhone(phoneRaw);
    if (!phoneRaw) {
      showError("phone", "اكتبي رقم الواتساب.");
      errors.push("fPhone");
    } else if (!phone.ok) {
      showError("phone", "الرقم مش مظبوط. اكتبيه بالشكل ده: 01012345678.");
      errors.push("fPhone");
    } else {
      showError("phone", "");
    }

    if (!program) {
      showError("program", "اختاري البرنامج اللي تحبي تحجزي فيه.");
      errors.push("fProgram");
    } else {
      showError("program", "");
    }

    const errConsent = $("#errConsent");
    if (!consent) {
      if (errConsent) errConsent.textContent = "لازم توافقي على التواصل على واتساب.";
      errors.push("fConsent");
    } else if (errConsent) {
      errConsent.textContent = "";
    }

    return { errors, name, phone, program };
  }

  /* ---------------- المراجعة والإرسال ---------------- */
  let currentRef = "";
  let lastLink = "";

  function makeRef() {
    const stamp = Date.now().toString(36).toUpperCase().slice(-5);
    return "RY-" + stamp;
  }

  function collect() {
    const days = $$('#fDays input:checked').map((i) => i.value);
    const pkgId = $("#fPackage").value;
    const pkg = pkgId ? packageById(pkgId) : null;
    const programId = $("#fProgram").value;
    const program = S.programs.find((p) => p.id === programId);

    return {
      name: $("#fName").value.trim().replace(/\s+/g, " "),
      phone: normalizePhone($("#fPhone").value),
      program: program ? program.title : "",
      packageText: pkg
        ? `${ar(pkg.item.sessions)} حلقات · ${ar(pkg.item.price)} ${S.packages.currency} ${S.packages.unit} (${pkg.group.title})`
        : S.booking.unsure,
      level: $("#fLevel").value,
      days: days.length ? days.join("، ") : "",
      time: $("#fTime").value,
      notes: $("#fNotes").value.trim()
    };
  }

  function buildMessage(d) {
    const lines = [
      `*طلب حجز جديد · ${S.name}*`,
      "",
      `الاسم: ${d.name}`,
      `الواتساب: ${d.phone.display}`,
      `البرنامج: ${d.program}`,
      `الباقة: ${d.packageText}`
    ];
    if (d.level) lines.push(`المستوى: ${d.level}`);
    if (d.days) lines.push(`الأيام المناسبة: ${d.days}`);
    if (d.time) lines.push(`الفترة: ${d.time}`);
    if (d.notes) lines.push(`ملاحظات: ${d.notes}`);
    lines.push("", `رقم الطلب: ${currentRef}`);
    return lines.join("\n");
  }

  function renderReview(d) {
    const rows = [
      ["الاسم", d.name],
      ["الواتساب", d.phone.display],
      ["البرنامج", d.program],
      ["الباقة", d.packageText]
    ];
    if (d.level) rows.push(["المستوى", d.level]);
    if (d.days) rows.push(["الأيام", d.days]);
    if (d.time) rows.push(["الفترة", d.time]);
    if (d.notes) rows.push(["ملاحظات", d.notes]);

    const dl = $("#reviewRows");
    dl.innerHTML = rows
      .map((r) => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`)
      .join("");
    setText("reviewRef", currentRef);

    lastLink = waLink(buildMessage(d));
    const send = $("#sendWhatsapp");
    if (send) send.href = lastLink;

    const fb = $("#reviewFallback");
    if (fb) {
      fb.innerHTML =
        'لو واتساب مفتحش معاكي، اضغطي <a href="' +
        esc(lastLink) +
        '" target="_blank" rel="noopener">هنا لإرسال الطلب</a>، أو كلّمي الأكاديمية على ' +
        '<span dir="ltr">' + esc(S.contact.whatsappDisplay) + '</span>' +
        ".";
      fb.hidden = false;
    }
  }

  function goToBooking() {
    const target = document.getElementById("booking");
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    const panel = $("#reviewPanel");
    const form = $("#bookingForm");
    if (panel && !panel.hidden) {
      panel.hidden = true;
      form.hidden = false;
    }
    window.setTimeout(() => {
      const name = $("#fName");
      if (name) name.focus({ preventScroll: true });
    }, 500);
  }

  function setupForm() {
    const form = $("#bookingForm");
    const panel = $("#reviewPanel");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const res = validate();
      if (res.errors.length) {
        const first = document.getElementById(res.errors[0]);
        if (first) first.focus({ preventScroll: false });
        const summary = $("#errName");
        if (summary && res.errors[0] === "fName") summary.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      currentRef = makeRef();
      const data = collect();
      renderReview(data);
      form.hidden = true;
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
      const send = $("#sendWhatsapp");
      if (send) send.focus({ preventScroll: true });
    });

    $$("#bookingForm input, #bookingForm select, #bookingForm textarea").forEach((el) => {
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          const key = el.id.replace(/^f/, "");
          showError(key.charAt(0).toLowerCase() + key.slice(1), "");
        }
      });
    });

    const edit = $("#editBtn");
    if (edit)
      edit.addEventListener("click", () => {
        panel.hidden = true;
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        const name = $("#fName");
        if (name) name.focus({ preventScroll: true });
      });

    const send = $("#sendWhatsapp");
    if (send)
      send.addEventListener("click", () => {
        const badge = $(".review__badge");
        if (badge) badge.textContent = "تم فتح واتساب";
      });
  }

  /* ---------------- التنقل ---------------- */
  function setupNav() {
    const toggle = $("#navToggle");
    const nav = $("#nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      $$("a", nav).forEach((a) =>
        a.addEventListener("click", () => {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        })
      );
    }

    // تمييز القسم الحالي في القائمة
    const links = $$('.tabbar a[href^="#"], .nav a[href^="#"]');
    const map = new Map();
    links.forEach((a) => {
      const sec = document.querySelector(a.getAttribute("href"));
      if (sec) map.set(sec, a);
    });
    const spyLinks = links.slice();
    const secs = [];
    spyLinks.forEach((a) => {
      const sec = document.querySelector(a.getAttribute("href"));
      if (sec && secs.indexOf(sec) === -1) secs.push(sec);
    });
    const onScroll = () => {
      if (!secs.length) return;
      const pos = window.scrollY + window.innerHeight * 0.35;
      let current = secs[0];
      secs.forEach((sec) => { if (sec.offsetTop <= pos) current = sec; });
      const next = secs[secs.indexOf(current) + 1];
      if (next && next.offsetTop - pos <= 240) current = next;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = secs[secs.length - 1];
      spyLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + current.id));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // إخفاء شريط الموبايل فوق قسم الحجز
    const bar = $("#mobileBar");
    const booking = $("#booking");
    if (bar && booking && "IntersectionObserver" in window) {
      const io2 = new IntersectionObserver(
        (entries) => entries.forEach((en) => bar.classList.toggle("is-hidden", en.isIntersecting)),
        { threshold: 0.08 }
      );
      io2.observe(booking);
    }
  }

  /* ---------------- تثبيت PWA ---------------- */
  let deferredPrompt = null;

  function toast(msg) {
    let el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.setAttribute("role", "status");
      el.style.cssText =
        "position:fixed;inset-inline:16px;bottom:90px;z-index:80;background:#24301a;color:#eaf2e9;" +
        "padding:12px 16px;border-radius:14px;font-family:var(--font-head);font-size:13.5px;line-height:1.7;" +
        "text-align:center;box-shadow:0 12px 30px rgba(0,0,0,.3);opacity:0;transform:translateY(8px);" +
        "transition:opacity .25s ease,transform .25s ease;max-width:420px;margin-inline:auto";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
    }, 5200);
  }

  function setupInstall() {
    const btn = $("#installBtn");
    if (!btn) return;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (!isStandalone) btn.hidden = false;
    });

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS && !isStandalone) {
      btn.hidden = false;
      btn.textContent = "إضافة للشاشة";
    }

    btn.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice && choice.outcome === "accepted") btn.hidden = true;
        return;
      }
      toast("من زر المشاركة في المتصفح ← «إضافة إلى الشاشة الرئيسية».");
    });

    window.addEventListener("appinstalled", () => {
      btn.hidden = true;
    });
  }

  function setupServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol === "file:") return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* ---------------- التشغيل ---------------- */
  function init() {
    applyTheme();
    applyBrand();
    renderHero();
    renderServices();
    renderHow();
    renderPrograms();
    renderPackages();
    renderTrust();
    renderFaq();
    renderAbout();
    renderAsk();
    renderForm();
    renderContact();
    setupForm();
    setupNav();
    setupInstall();
    setupServiceWorker();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
