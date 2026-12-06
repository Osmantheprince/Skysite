// Årstall i bunnteksten.
var year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Tynn strek under menyen når man har scrollet.
(function () {
  var top = document.getElementById("top");
  function check() { top.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", check, { passive: true }); check();
})();

// Mobilmeny.
(function () {
  var top = document.getElementById("top");
  var btn = top.querySelector(".menu-btn");
  if (!btn) return;
  function set(open) {
    top.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Lukk meny" : "Åpne meny");
  }
  btn.addEventListener("click", function () { set(!top.classList.contains("open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
})();

// Send skjemaet uten å forlate siden. Fungerer også uten JavaScript (vanlig POST).
(function () {
  var form = document.getElementById("kontaktskjema");
  if (!form) return;
  var status = document.getElementById("takk");
  var btn = form.querySelector("button");
  var sent = "Meldingen er sendt. Vi svarer innen én virkedag.";
  var failed = "Meldingen ble ikke sendt. Send e-post til post@skysite.no eller ring 484 27 504.";
  function show(type, msg) { status.className = "status " + type; status.textContent = msg; }
  function reset() { btn.disabled = false; btn.textContent = "Send melding"; }

  // Etter vanlig POST (uten JavaScript) sender Web3Forms brukeren tilbake til #takk.
  if (location.hash === "#takk") {
    show("ok", sent);
    status.scrollIntoView({ block: "center" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.botcheck.checked) return;
    var captcha = form.querySelector("[name=h-captcha-response]");
    if (captcha && !captcha.value) { show("err", "Kryss av i boksen «Jeg er et menneske» først."); return; }
    btn.disabled = true; btn.textContent = "Sender …";

    // Gi opp etter 20 sekunder, så knappen aldri blir hengende på «Sender …».
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 20000);

    fetch(form.action, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.success) throw d; }); })
      .then(function () { form.reset(); show("ok", sent); status.scrollIntoView({ block: "nearest" }); })
      .catch(function (d) { if (window.console) console.error("Web3Forms:", d); show("err", failed); })
      .finally(function () { clearTimeout(timer); reset(); if (window.hcaptcha) try { hcaptcha.reset(); } catch (x) {} });
  });
})();

// Skaler PC-eksemplene slik at hele 1280px-bredden passer i vinduet
(function () {
  var screens = document.querySelectorAll(".screen");
  if (!screens.length) return;
  function fit(s) { var f = s.querySelector("iframe"); if (f) f.style.transform = "scale(" + s.clientWidth / 1280 + ")"; }
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { fit(e.target); }); });
    screens.forEach(function (s) { ro.observe(s); });
  } else {
    var all = function () { screens.forEach(fit); };
    all(); window.addEventListener("resize", all);
  }
})();

// Animasjon når man scroller: kort, bilder og overskrifter glir rolig inn.
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sel = [
    "main h2", ".block .intro", ".cards > li", ".features > li", ".person",
    ".faq-cards > details", ".trio > figure", ".steps > li", ".duo", ".faq > details",
    ".contact.cta > .wrap", ".price", ".faq-more", ".tool-index > li", ".tool", ".plans > li", ".plans-more", ".proof-rings > li", ".proof-form", ".promises > li"
  ].join(",");
  var els = [].slice.call(document.querySelectorAll(sel)).filter(function (el) {
    return !el.closest(".hero");
  });
  if (!els.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  els.forEach(function (el) {
    // Søsken kommer litt etter hverandre (maks 0,4 s forsinkelse).
    var i = [].indexOf.call(el.parentNode.children, el);
    el.style.setProperty("--d", Math.min(i, 5) * 80 + "ms");
    el.classList.add("reveal");
    io.observe(el);
  });
})();

// Eksempelsidene i telefonene lastes først når man nærmer seg dem, så forsiden åpner raskere.
(function () {
  var frames = document.querySelectorAll("iframe[data-src]");
  if (!frames.length) return;
  function load(f) { f.src = f.getAttribute("data-src"); f.removeAttribute("data-src"); }
  if (!("IntersectionObserver" in window)) { [].forEach.call(frames, load); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } });
  }, { rootMargin: "400px 0px" });
  [].forEach.call(frames, function (f) { io.observe(f); });
})();

// Kontaktlinje nederst: dukker opp når man har scrollet, skjules ved bunnteksten og på kontaktsiden.
(function () {
  if (/^\/kontakt\/?$/.test(location.pathname)) return;
  var foot = document.querySelector(".glass-footer");
  if (!foot) return;
  try { if (sessionStorage.getItem("ctaLukket")) return; } catch (e) {}
  var bar = document.createElement("div");
  bar.className = "cta-bar";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Kontakt oss");
  bar.innerHTML =
    '<form action="/kontakt/" method="get">' +
      '<label class="field"><span class="badge" aria-hidden="true"><img src="/logo.svg" alt="" width="30" height="30"></span>' +
      '<input name="bedrift" type="text" placeholder="Navn på bedriften din" autocomplete="organization" aria-label="Navn på bedriften din"></label>' +
      '<button type="submit"><span class="d">Få <span class="long">gratis </span>forslag →</span><span class="m">Forslag →</span></button>' +
      '<a class="ring" href="tel:+4748427504" aria-label="Ring 484 27 504" title="Ring 484 27 504">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>' +
        '<span>Ring</span></a>' +
      '<a class="sms" href="sms:+4748427504?&body=Hei!%20Jeg%20vil%20gjerne%20h%C3%B8re%20mer%20om%20en%20nettside." aria-label="Send SMS til 484 27 504" title="Send SMS">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>' +
        '<span>SMS</span></a>' +
      '<button type="button" class="x" aria-label="Lukk">×</button>' +
    '</form>';
  document.body.appendChild(bar);
  var inp = bar.querySelector("input");
  if (window.matchMedia && matchMedia("(max-width:640px)").matches) inp.placeholder = matchMedia("(max-width:400px)").matches ? "Bedrift" : "Din bedrift";
  var nearFoot = false, closed = false;
  function update() {
    var show = !closed && !nearFoot && window.scrollY > 500;
    bar.classList.toggle("show", show);
    document.body.style.paddingBottom = show ? bar.offsetHeight + "px" : "";
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { nearFoot = es[0].isIntersecting; update(); }).observe(foot);
  }
  window.addEventListener("scroll", update, { passive: true });
  bar.querySelector(".x").addEventListener("click", function () {
    closed = true; update();
    try { sessionStorage.setItem("ctaLukket", "1"); } catch (e) {}
  });
  update();
})();

// Fyll inn bedriftsnavnet i kontaktskjemaet når man kommer fra kontaktlinjen.
(function () {
  var form = document.getElementById("kontaktskjema");
  if (!form || !window.URLSearchParams) return;
  var b = new URLSearchParams(location.search).get("bedrift");
  if (!b) return;
  if (form.Bedrift) form.Bedrift.value = b.slice(0, 120);
  if (form.Behov) { for (var i = 0; i < form.Behov.options.length; i++) { if (/ny nettside/i.test(form.Behov.options[i].text)) { form.Behov.selectedIndex = i; break; } } }
  var name = form.Navn; if (name) setTimeout(function () { name.focus({ preventScroll: true }); form.scrollIntoView({ block: "start" }); }, 50);
})();
