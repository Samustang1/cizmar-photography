(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const photos = window.PHOTOS || [];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const labels = { exterier: "Exteriér", interier: "Interiér", motorsport: "Motorsport", detail: "Detaily" };

  /* mobilné menu */
  const menuBtn = $("#menuBtn"), nav = $("#nav");
  if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", e => {
    if (e.target.tagName === "A") { nav.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });
  }

  /* meno v hero sa pri scrollovaní zúži z wdth 125 na 62 */
  const name = $(".hero__name");
  if (!reduce && name) {
    let ticking = false;
    const update = () => {
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.9)));
      name.style.setProperty("--wdth", (125 - p * 63).toFixed(1));
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* mriežka fotiek */
  const grid = $("#grid"), count = $("#workCount");
  const featuredOnly = grid && grid.dataset.featured === "1";
  if (grid) photos.forEach((p, i) => {
    if (featuredOnly && !p.featured) return;
    const li = document.createElement("li");
    li.className = p.shape || "wide";
    li.dataset.type = p.type;
    li.innerHTML = `<button type="button" class="shot" data-i="${i}" aria-label="Zväčšiť: ${p.alt}">
        <img src="${p.thumb || p.src}" alt="${p.alt}" loading="lazy" decoding="async"
             onerror="this.onerror=null;this.src='assets/img/placeholder.svg';">
        <span class="shot__cap"><b>${p.title}</b><span>${[labels[p.type], p.place].filter(Boolean).join(", ")}</span></span>
      </button>`;
    grid.appendChild(li);
  });

  let visible = photos.map((_, i) => i).filter(i => !featuredOnly || photos[i].featured);
  const empty = $("#workEmpty");
  const setCount = () => { if (empty) empty.hidden = visible.length > 0; if (count) count.textContent = `${visible.length} ${visible.length === 1 ? "fotka" : visible.length > 1 && visible.length < 5 ? "fotky" : "fotiek"}`; };
  setCount();

  document.querySelectorAll(".filters button").forEach(btn => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      document.querySelectorAll(".filters button").forEach(b => {
        const on = b === btn; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on);
      });
      visible = [];
      grid.querySelectorAll("li").forEach(li => {
        const show = f === "all" || li.dataset.type === f;
        li.hidden = !show;
        if (show) visible.push(+li.querySelector(".shot").dataset.i);
      });
      setCount();
    });
  });

  /* lightbox */
  const lb = $("#lb"), img = $("#lbImg"), cap = $("#lbCap");
  if (lb && grid) {
  let cur = 0, lastFocus = null;
  const show = i => {
    cur = (i + visible.length) % visible.length;
    const p = photos[visible[cur]];
    img.src = p.src.includes("unsplash.com") ? p.src.replace(/w=\d+/, "w=2200") : p.src;
    img.alt = p.alt;
    cap.textContent = `${[p.title, p.place].filter(Boolean).join(", ")}   ${cur + 1} / ${visible.length}`;
  };
  grid.addEventListener("click", e => {
    const b = e.target.closest(".shot"); if (!b) return;
    lastFocus = b;
    show(visible.indexOf(+b.dataset.i));
    lb.showModal();
  });
  $("#lbPrev").addEventListener("click", () => show(cur - 1));
  $("#lbNext").addEventListener("click", () => show(cur + 1));
  $("#lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(cur - 1);
    if (e.key === "ArrowRight") show(cur + 1);
  });
  lb.addEventListener("close", () => lastFocus && lastFocus.focus());
  let sx = null;
  lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });
  }

  /* ---------- formulár ---------- */
  const form = $("#form"), status = $("#formStatus");
  const CAL_LINK = "cizmar.photo/automobilove-fotenie";

  /* chybové hlásenie priamo pri poli + zvýraznený rámik */
  const fieldOf = el => el.closest(".field") || el.closest("fieldset") || el.parentElement;
  const msgFor = el => {
    if (el.id === "termin") return "Vyber si termín v kalendári.";
    if (el.validity.typeMismatch) return "Zadaj platný e-mail, napríklad meno@gmail.com.";
    if (el.id === "miesto") return (form.querySelector("input[name=miesto_volba]:checked")?.value === "navrh")
      ? "Napíš, odkiaľ budeš." : "Napíš, kde chceš fotiť.";
    return "Toto treba vyplniť.";
  };
  const setError = (el, text) => {
    const f = fieldOf(el); if (!f) return;
    let m = f.querySelector(".field__error");
    if (!m) { m = document.createElement("p"); m.className = "field__error"; m.id = (el.id || el.name) + "-err"; f.appendChild(m); }
    m.textContent = text;
    f.classList.add("is-invalid");
    if (el.type !== "hidden") { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", m.id); }
  };
  const clearError = el => {
    const f = fieldOf(el); if (!f) return;
    f.classList.remove("is-invalid");
    f.querySelector(".field__error")?.remove();
    el.removeAttribute("aria-invalid");
  };
  const validate = () => {
    let first = null;
    form.querySelectorAll("[required]").forEach(el => {
      const bad = el.id === "termin" ? !el.value : !el.checkValidity() || !el.value.trim();
      if (bad) { setError(el, msgFor(el)); first = first || el; } else clearError(el);
    });
    return first;
  };
  let triedSubmit = false;
  if (form) form.querySelectorAll("input, textarea").forEach(el => {
    el.addEventListener("input", () => { if (fieldOf(el)?.classList.contains("is-invalid") && el.checkValidity() && el.value.trim()) clearError(el); });
    el.addEventListener("blur", () => { if (triedSubmit && fieldOf(el)?.classList.contains("is-invalid")) { if (el.checkValidity() && el.value.trim()) clearError(el); else setError(el, msgFor(el)); } });
  });

  /* miesto: vyberie klient, alebo navrhnem ja podľa toho, odkiaľ bude */
  const miesto = $("#miesto"), miestoLabel = $("#miestoLabel"), miestoHint = $("#miestoHint");
  const updateMiesto = () => {
    if (!miesto) return;
    const navrh = form.querySelector("input[name=miesto_volba]:checked")?.value === "navrh";
    miestoLabel.textContent = navrh ? "Odkiaľ budeš (mesto alebo obec)" : "Kde chceš fotiť";
    miesto.placeholder = navrh ? "Napríklad Kežmarok" : "Napríklad Štrbské Pleso, parkovisko pri OC Max";
    miestoHint.hidden = !navrh;
    if (fieldOf(miesto).classList.contains("is-invalid")) setError(miesto, msgFor(miesto));
  };
  if (form) form.querySelectorAll("input[name=miesto_volba]").forEach(r => r.addEventListener("change", updateMiesto));

  /* termín cez Cal.com: kalendár sa načíta až po kliknutí */
  const termin = $("#termin"), terminBtn = $("#terminBtn"), calBox = $("#calInline"), picked = $("#terminPicked");
  let calStarted = false;
  const fmt = iso => {
    const d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleString("sk-SK", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bratislava" });
  };
  const startCal = () => {
    calBox.hidden = false;
    if (calStarted) { calBox.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); return; }
    calStarted = true;
    calBox.innerHTML = '<p class="cal__loading">Načítavam kalendár…</p>';
    const calObs = new MutationObserver(() => {
      const fr = calBox.querySelector("iframe");
      if (fr) { fr.addEventListener("load", () => calBox.querySelector(".cal__loading")?.remove(), { once: true }); setTimeout(() => calBox.querySelector(".cal__loading")?.remove(), 4000); calObs.disconnect(); }
    });
    calObs.observe(calBox, { childList: true, subtree: true });
    (function (C, A, L) {
      const p = (a, ar) => a.q.push(ar), d = C.document;
      C.Cal = C.Cal || function () {
        const cal = C.Cal, ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
        if (ar[0] === L) { const api = function () { p(api, arguments); }; api.q = api.q || []; p(cal, ar); return; }
        p(cal, ar);
      };
    })(window, "https://app.cal.com/embed/embed.js", "init");
    const v = n => (form.querySelector(`[name=${n}]`)?.value || "").trim();
    Cal("init", { origin: "https://cal.com" });
    Cal("inline", {
      elementOrSelector: "#calInline",
      calLink: CAL_LINK,
      config: {
        layout: "month_view", theme: "light",
        name: v("meno"), email: v("email"),
        notes: [v("auto"), v("miesto")].filter(Boolean).join(", ")
      }
    });
    Cal("ui", { hideEventTypeDetails: false, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#1C1F22" } } });
    const done = e => {
      const data = (e && e.detail && e.detail.data) || {};
      const start = data.startTime || data.booking?.startTime || (data.date ? data.date : "");
      termin.value = start || "rezervované cez Cal.com";
      picked.textContent = start ? `Vybraný termín: ${fmt(start)}` : "Termín je rezervovaný v Cal.com.";
      picked.hidden = false;
      terminBtn.textContent = "Zmeniť termín";
      clearError(termin);
      setTimeout(() => { calBox.hidden = true; }, 1800);
    };
    Cal("on", { action: "bookingSuccessfulV2", callback: done });
    Cal("on", { action: "bookingSuccessful", callback: done });
    Cal("on", { action: "linkFailed", callback: () => {
      calBox.innerHTML = '<p class="cal__loading">Kalendár sa nepodarilo načítať. Napíš mi termín do správy alebo na cizsamko@gmail.com.</p>';
    } });
    calBox.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  if (terminBtn) terminBtn.addEventListener("click", startCal);

  /* odoslanie: vlastný server (FORM_API) s databázou, inak náhradne FormSubmit */
  const send = async (url, body, asJson) => {
    const r = await fetch(url, asJson
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : { method: "POST", headers: { Accept: "application/json" }, body: (() => { const f = new FormData(); Object.entries(body).forEach(([k, v]) => f.append(k, v)); return f; })() });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(data.error || "Chyba"); e.status = r.status; throw e; }
    return data;
  };
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    status.classList.remove("is-err");
    triedSubmit = true;
    const first = validate();
    if (first) {
      status.textContent = "";
      const target = first.id === "termin" ? terminBtn : first;
      fieldOf(first).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setTimeout(() => target.focus({ preventScroll: true }), reduce ? 0 : 350);
      return;
    }
    const body = Object.fromEntries(new FormData(form));
    body.miesto = body.miesto_volba === "navrh" ? `Navrhni miesto, klient je v: ${body.miesto}` : body.miesto;
    delete body.miesto_volba;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; status.textContent = "Odosielam…";
    try {
      const api = (window.FORM_API || "").trim();
      if (api) {
        try { await send(api, body, true); }
        catch (err) {
          if (err.status === 422 || err.status === 429) throw err;
          await send("https://formsubmit.co/ajax/cizsamko@gmail.com", body, false);
        }
      } else {
        await send("https://formsubmit.co/ajax/cizsamko@gmail.com", body, false);
      }
      form.reset(); triedSubmit = false; updateMiesto();
      termin.value = ""; picked.hidden = true; terminBtn.textContent = "Vybrať termín v kalendári";
      status.textContent = "Ďakujem, dopyt je odoslaný. Ozvem sa do 24 hodín.";
    } catch (err) {
      status.textContent = (err.status === 422 || err.status === 429) && err.message !== "Chyba"
        ? err.message
        : "Správu sa nepodarilo odoslať. Napíš mi priamo na cizsamko@gmail.com.";
      status.classList.add("is-err");
    } finally { btn.disabled = false; }
  });

  /* upozornenie na ukážkové fotky ukáž len kým sú na webe fotky z Unsplash */
  const hasSample = photos.some(p => /unsplash\.com/.test(p.src));
  document.querySelectorAll(".js-sample-note").forEach(n => { n.hidden = !hasSample; });

  /* vlastná úvodná fotka (fotky/uvod.jpg) */
  const heroImg = $(".hero__img img");
  if (heroImg && window.HERO) heroImg.src = window.HERO;

  /* Instagram: odkaz sa nastavuje v photos.js (window.INSTAGRAM) */
  const ig = (window.INSTAGRAM || "").trim();
  document.querySelectorAll(".js-ig").forEach(a => {
    if (!ig) { (a.closest(".js-ig-row") || a).hidden = true; return; }
    a.href = ig;
    if (a.classList.contains("js-ig-handle")) {
      const m = ig.match(/instagram\.com\/([^/?#]+)/i);
      if (m) a.textContent = "@" + m[1];
    }
  });

  const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
})();
