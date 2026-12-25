/* Shared code for every page: header, footer, language, data. No need to edit. */
{
  const S = window.SITE || {};
  const root = document.documentElement;
  const page = document.body.dataset.page || "";

  /* ---------- Language (default English, remembered per visitor) ---------- */
  let lang = "en";
  try { lang = localStorage.getItem("iise-lang") || "en"; } catch (e) {}
  const setLang = (l) => {
    lang = l;
    root.dataset.lang = l;
    root.lang = l;
    try { localStorage.setItem("iise-lang", l); } catch (e) {}
    const b = document.getElementById("lang-btn");
    if (b) b.textContent = l === "en" ? "ES" : "EN";
  };

  /* ---------- Helpers ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bi = (en, es, tag = "span") => `<${tag} lang="en">${esc(en)}</${tag}><${tag} lang="es">${esc(es || en)}</${tag}>`;
  const safeUrl = (u) => /^https?:\/\//i.test(u || "") ? u : "";

  /* ---------- Header ---------- */
  const links = [
    ["index.html", "home", "Home", "Inicio"],
    ["about.html", "about", "About", "Nosotros"],
    ["directiva.html", "directiva", "Executive Board", "Directiva"],
    ["events.html", "events", "Events", "Eventos"],
    ["membership.html", "membership", "Membership", "Membresía"],
    ["sponsors.html", "sponsors", "Sponsors", "Auspiciadores"],
    ["faq.html", "faq", "FAQ", "FAQ"],
    ["contact.html", "contact", "Contact", "Contacto"]
  ];
  const head = document.getElementById("site-head");
  if (head) {
    head.className = "site-head";
    head.innerHTML = `<div class="head-in">
      <a class="logo" href="index.html"><img class="logo-img" src="img/logo.jpg" alt="IISE | RUM" width="400" height="289"><span>IISE UPRM<small>Chapter 891</small></span></a>
      <button class="menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      <nav class="nav" id="nav">${links.map(([h, k, en, es]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ""}>${bi(en, es)}</a>`).join("")}</nav>
      <button class="lang" id="lang-btn" aria-label="Cambiar idioma / Change language">ES</button>
    </div>`;
    document.getElementById("lang-btn").addEventListener("click", () => setLang(lang === "en" ? "es" : "en"));
    const mb = document.getElementById("menu-btn"), nav = document.getElementById("nav");
    mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  }

  /* ---------- Footer ---------- */
  const soon = bi("Coming soon", "Próximamente");
  const emailHtml = S.email ? `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>` : `<span class="soon">${soon}</span>`;
  const socials = [["instagram", "Instagram"], ["facebook", "Facebook"], ["linkedin", "LinkedIn"]].filter(([k]) => safeUrl(S[k]));
  const igHtml = socials.length ? socials.map(([k, n]) => `<a href="${esc(S[k])}">${n}</a>`).join(" · ") : `Instagram: <span class="soon">${soon}</span>`;
  const foot = document.getElementById("site-foot");
  if (foot) {
    foot.className = "site-foot band";
    foot.innerHTML = `<div class="wrap"><div class="foot-grid">
      <div><h3>IISE UPRM Chapter 891</h3><p>${bi("Institute of Industrial and Systems Engineers student chapter at the University of Puerto Rico, Mayagüez.", "Capítulo estudiantil del Institute of Industrial and Systems Engineers en la Universidad de Puerto Rico, Mayagüez.")}</p></div>
      <div><h3>${bi("Contact", "Contacto")}</h3><p>${emailHtml}<br>${igHtml}</p></div>
      <div><h3>${bi("Find us", "Encuéntranos")}</h3><p><a href="new-students.html">${bi("New students: start here", "Estudiantes nuevos: empieza aquí")}</a></p><p>${bi("Department of Industrial Engineering", "Departamento de Ingeniería Industrial")}<br>${bi("University of Puerto Rico, Mayagüez", "Universidad de Puerto Rico, Mayagüez")}<br>Mayagüez, PR</p></div>
    </div><div class="foot-base">© ${new Date().getFullYear()} IISE UPRM Chapter 891</div></div>`;
  }

  /* ---------- Fill links from config ---------- */
  document.querySelectorAll("[data-link]").forEach((a) => {
    const u = safeUrl(S[a.dataset.link]);
    if (u) a.href = u; else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.title = "Coming soon"; a.style.opacity = ".6"; }
  });

  /* ---------- CSV loading: Google Sheet first, local /data file as backup ---------- */
  const parseCSV = (text) => {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const [h, ...body] = rows.filter((r) => r.some((x) => x.trim()));
    return body.map((r) => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] || "").trim()])));
  };
  const getText = async (u) => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(r.status); return r.text(); };
  window.loadData = async (name) => {
    const sheet = S.sheets && safeUrl(S.sheets[name]);
    if (sheet) { try { return parseCSV(await getText(sheet)); } catch (e) {} }
    return parseCSV(await getText(`data/${name}.csv`));
  };

  /* ---------- Shared event rendering ---------- */
  const cats = {
    professional: ["Professional & Academic", "Profesional y Académico"],
    community: ["Community", "Comunitario"],
    social: ["Social", "Social"],
    fundraiser: ["Fundraiser", "Recaudación"],
    chapter: ["Chapter", "Capítulo"]
  };
  const d = (s) => new Date(s + "T12:00:00");
  window.eventCard = (e) => {
    const dt = d(e.date);
    const mon = (l) => dt.toLocaleDateString(l, { month: "short" }).replace(".", "");
    const end = e.end_date ? d(e.end_date) : null;
    const range = end ? bi(`Until ${end.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`, `Hasta el ${end.toLocaleDateString("es-PR", { day: "numeric", month: "long" })}`) : "";
    const c = cats[e.category] || [e.category, e.category];
    const more = [range, e.location ? esc(e.location) : ""].filter(Boolean).join(" · ");
    const pic = e.photo && !/^\s*javascript:/i.test(e.photo) ? `<img class="ev-pic" src="${esc(e.photo)}" alt="" loading="lazy">` : "";
    return `<article class="ev${pic ? " has-pic" : ""}${endOf(e) < today() ? " past" : ""}">
      <div class="ev-date"><b>${dt.getDate()}</b>${bi(mon("en-US"), mon("es-PR"))}</div>
      <div>${c[0] ? `<span class="tag">${bi(c[0], c[1])}</span>` : ""}
        <h3>${bi(e.title_en, e.title_es)}</h3>
        ${e.description_en ? `<p>${bi(e.description_en, e.description_es, "span")}</p>` : ""}
        ${more ? `<p>${more}</p>` : ""}
        ${safeUrl(e.link) ? `<p><a href="${esc(e.link)}">${bi("More info", "Más información")}</a></p>` : ""}
        ${endOf(e) >= today() ? calLinks(e) : ""}</div>${pic}
    </article>`;
  };
  /* Add to calendar: Google Calendar link + .ics file (Apple / Outlook) */
  const ymd = (s) => s.replace(/-/g, "");
  const nextDay = (s) => { const t = d(s); t.setDate(t.getDate() + 1); return t.toISOString().slice(0, 10).replace(/-/g, ""); };
  const calLinks = (e) => {
    const start = ymd(e.date), end = nextDay(e.end_date || e.date);
    const g = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.title_en + " | IISE UPRM") +
      "&dates=" + start + "/" + end + "&location=" + encodeURIComponent(e.location || "") + "&details=" + encodeURIComponent(e.description_en || "");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IISE UPRM//Events//EN", "BEGIN:VEVENT",
      "UID:" + start + "-" + (e.title_en || "").replace(/\W+/g, "") + "@iiseuprm", "DTSTAMP:" + start + "T000000Z",
      "DTSTART;VALUE=DATE:" + start, "DTEND;VALUE=DATE:" + end,
      "SUMMARY:" + (e.title_en || "") + " | IISE UPRM", "LOCATION:" + (e.location || "").replace(/,/g, "\\,"), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
    return `<p class="cal"><a href="${esc(g)}">+ Google Calendar</a><a href="${href}" download="iise-${start}.ics">+ Apple / Outlook</a></p>`;
  };
  window.today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
  window.endOf = (e) => d(e.end_date || e.date);
  window.bi = bi;
  window.esc = esc;

  /* Instagram posts (official embed) into #ig-posts */
  const igBox = document.getElementById("ig-posts");
  if (igBox) {
    const posts = (S.instagramPosts || []).map((u) => (u.match(/^https:\/\/www\.instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+/) || [])[0]).filter(Boolean).slice(0, 6);
    if (!posts.length) igBox.closest("section").remove();
    else {
      igBox.innerHTML = posts.map((u) => `<div class="ig-item"><blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}/" data-instgrm-version="14"><a href="${esc(u)}/">${bi("View this post on Instagram", "Ver esta publicación en Instagram")}</a></blockquote></div>`).join("");
      const sc = document.createElement("script"); sc.async = true; sc.src = "https://www.instagram.com/embed.js"; document.body.appendChild(sc);
    }
  }

  /* Analytics (GoatCounter): only runs if SITE.goatcounter has a code */
  if (/^[a-z0-9-]+$/i.test(S.goatcounter || "")) {
    const g = document.createElement("script");
    g.async = true; g.src = "https://gc.zgo.at/count.js";
    g.dataset.goatcounter = `https://${S.goatcounter}.goatcounter.com/count`;
    document.head.appendChild(g);
    document.addEventListener("click", (ev) => {
      const a = ev.target.closest("a[data-link], a.btn"); if (!a || !window.goatcounter || !window.goatcounter.count) return;
      window.goatcounter.count({ path: "click-" + (a.dataset.link || a.getAttribute("href") || "button"), title: a.textContent.trim(), event: true });
    });
  }

  /* Gold Award medal (15 medallions around a gold medal). Draws into every <svg class="medal-icon"> */
  document.querySelectorAll("svg.medal-icon").forEach((svg, k) => {
    const N = 15, cx = 200, cy = 200, R = 168, g1 = "mg1-" + k, g2 = "mg2-" + k;
    let ring = "";
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      const x = (cx + R * Math.cos(a)).toFixed(1), y = (cy + R * Math.sin(a)).toFixed(1);
      ring += `<circle cx="${x}" cy="${y}" r="17" fill="url(#${g2})"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fff6d6" stroke-opacity=".7" stroke-width="2"/>`;
    }
    svg.innerHTML = `<defs>
      <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d877"/><stop offset="1" stop-color="#b8861a"/></linearGradient>
      <linearGradient id="${g2}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3cf63"/><stop offset="1" stop-color="#c3921f"/></linearGradient></defs>
      <path d="M150 250 L118 372 L152 352 L170 384 L196 270 Z" fill="#83a0db"/>
      <path d="M250 250 L282 372 L248 352 L230 384 L204 270 Z" fill="#5f6f94"/>
      ${ring}
      <circle cx="${cx}" cy="${cy}" r="112" fill="#0d1838" opacity=".25" transform="translate(5 7)"/>
      <circle cx="${cx}" cy="${cy}" r="112" fill="url(#${g1})"/>
      <circle cx="${cx}" cy="${cy}" r="94" fill="none" stroke="#fff6d6" stroke-width="3" stroke-opacity=".75"/>
      <circle cx="${cx}" cy="${cy}" r="86" fill="none" stroke="#9c7212" stroke-width="2" stroke-dasharray="3 6"/>
      <text x="${cx}" y="218" text-anchor="middle" font-family="League Gothic, Oswald, Arial Narrow, sans-serif" font-size="120" fill="#213360">15</text>
      <text x="${cx}" y="250" text-anchor="middle" font-family="League Gothic, Oswald, Arial Narrow, sans-serif" font-size="30" letter-spacing="3" fill="#213360">GOLD</text>`;
  });

  setLang(lang);
}
