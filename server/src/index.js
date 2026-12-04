// Cizmar Photography – formulár na fotenie
// Cloudflare Worker: uloží dopyt do databázy D1 a pošle e-mail cez Bird.
//
// Premenné (wrangler.toml [vars]):  NOTIFY_EMAIL, FROM_EMAIL, FROM_NAME, ALLOWED_ORIGINS
// Tajné (GitHub secret -> wrangler secret): BIRD_API_KEY
// Databáza: binding DB (D1 "cizmar-rezervacie")

const TYPY = ["Fotenie auta", "Motorsport"];
const LIMITY = { meno: 80, email: 120, telefon: 30, auto: 120, typ: 20, miesto: 180, termin: 40, sprava: 3000 };
const MAX_ZA_HODINU = 5;          // ochrana proti spamu z jednej IP
const DNI_UCHOVAVANIA = 365;      // dopyty staršie ako rok sa mažú (Ochrana osobných údajov)

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (url.pathname === "/zdravie") return json({ ok: true }, 200, cors);
    if (url.pathname !== "/dopyt" || request.method !== "POST") return json({ error: "Nenájdené" }, 404, cors);
    if (!cors["Access-Control-Allow-Origin"]) return json({ error: "Nepovolený pôvod" }, 403, cors);

    let data;
    try { data = await request.json(); } catch { return json({ error: "Neplatné údaje" }, 400, cors); }

    // honeypot: boty vyplnia skryté pole, ľudia nie
    if (data._honey) return json({ ok: true }, 200, cors);

    const d = {};
    for (const [k, max] of Object.entries(LIMITY)) d[k] = String(data[k] ?? "").trim().slice(0, max);
    if (!d.meno || !d.sprava || !d.miesto || !d.termin || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
      return json({ error: "Vyplň meno, e-mail, miesto, termín a správu." }, 422, cors);
    }
    if (!TYPY.includes(d.typ)) d.typ = "Fotenie auta";


    const ip = request.headers.get("CF-Connecting-IP") || "";
    const ipHash = await sha256(ip + (env.BIRD_API_KEY || "").slice(-8)); // IP neukladáme v čitateľnej podobe
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM dopyty WHERE ip_hash = ? AND vytvorene > datetime('now', '-1 hour')"
    ).bind(ipHash).first();
    if (recent && recent.n >= MAX_ZA_HODINU) {
      return json({ error: "Príliš veľa správ. Skús to neskôr alebo napíš priamo na e-mail." }, 429, cors);
    }

    const res = await env.DB.prepare(
      `INSERT INTO dopyty (meno, email, telefon, auto, typ, miesto, termin, sprava, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(d.meno, d.email, d.telefon, d.auto, d.typ, d.miesto, d.termin, d.sprava, ipHash).run();
    const id = res.meta.last_row_id;

    // e-maily posielame v pozadí, odpoveď webu nečaká
    const work = sendEmails(env, d, id).then(ok =>
      env.DB.prepare("UPDATE dopyty SET email_odoslany = ? WHERE id = ?").bind(ok ? 1 : 0, id).run()
    ).catch(e => console.error("e-mail", e));
    ctx.waitUntil(work);

    return json({ ok: true, id }, 200, cors);
  },

  // každý deň: vymaž dopyty staršie ako rok
  async scheduled(_event, env) {
    await env.DB.prepare(`DELETE FROM dopyty WHERE vytvorene < datetime('now', '-${DNI_UCHOVAVANIA} days')`).run();
  },
};

async function sendEmails(env, d, id) {
  if (!env.BIRD_API_KEY) { console.warn("Chýba BIRD_API_KEY"); return false; }
  const rows = [
    ["Meno", d.meno], ["E-mail", d.email], ["Telefón", d.telefon], ["Auto", d.auto],
    ["Typ fotenia", d.typ], ["Miesto", d.miesto], ["Termín", formatDate(d.termin)],
  ].filter(([, v]) => v);
  const table = rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#5E6266">${esc(k)}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  const from = { email: env.FROM_EMAIL || "onboarding@messagebird.dev", name: env.FROM_NAME || "Cizmar Photography" };

  // 1) upozornenie pre Samuela, "Odpovedať" ide rovno klientovi
  const ok = await birdSend(env, {
    from,
    to: [env.NOTIFY_EMAIL],
    reply_to: [{ email: d.email, name: d.meno }],
    subject: `Nový dopyt #${id}: ${d.auto || d.typ || d.meno}`,
    html: `<div style="font-family:Arial,sans-serif;color:#1C1F22">
      <h2 style="margin:0 0 12px">Nový dopyt na fotenie</h2>
      <table style="border-collapse:collapse;font-size:15px">${table}</table>
      <p style="white-space:pre-wrap;font-size:15px;border-left:3px solid #F2B705;padding-left:12px">${esc(d.sprava)}</p>
      <p style="color:#5E6266;font-size:13px">Stačí kliknúť na Odpovedať, odpoveď pôjde na ${esc(d.email)}.</p></div>`,
    category: "transactional",
    reference: `dopyt-${id}`,
  });

  // 2) potvrdenie pre klienta – len keď máš overenú vlastnú doménu
  //    (zdieľaná doména Bird doručuje iba členom tvojho workspace)
  if (env.FROM_EMAIL && !env.FROM_EMAIL.endsWith("@messagebird.dev")) {
    await birdSend(env, {
      from,
      to: [{ email: d.email, name: d.meno }],
      reply_to: [env.NOTIFY_EMAIL],
      subject: "Dostal som tvoju správu – Cizmar Photography",
      html: `<div style="font-family:Arial,sans-serif;color:#1C1F22;font-size:15px">
        <p>Ahoj ${esc(d.meno.split(" ")[0])},</p>
        <p>ďakujem za správu. Ozvem sa do 24 hodín s cenou a celkovým časom aj s cestou. Fotenie samotné trvá najviac hodinu.</p>
        <table style="border-collapse:collapse">${table}</table>
        <p>Podmienky fotenia: https://samustang1.github.io/cizmar-photography/podmienky-fotenia.html<br>
        Ochrana osobných údajov: https://samustang1.github.io/cizmar-photography/ochrana-osobnych-udajov.html</p>
        <p>Samuel Čižmár<br>Cizmar Photography</p></div>`,
      category: "transactional",
      reference: `dopyt-${id}-potvrdenie`,
    });
  }
  return ok;
}

async function birdSend(env, body) {
  const region = (env.BIRD_API_KEY.match(/^b[km]_([a-z]+\d)_/) || [])[1] || "eu1";
  const r = await fetch(`https://${region}.platform.bird.com/v1/email/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.BIRD_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": body.reference,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) console.error("Bird", r.status, await r.text());
  return r.ok;
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const h = { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" };
  if (allowed.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const formatDate = iso => {
  const t = new Date(iso);
  return isNaN(t) ? iso : t.toLocaleString("sk-SK", { weekday: "long", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bratislava" });
};

async function sha256(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
