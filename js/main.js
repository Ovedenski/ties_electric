/* ===== Ties Electric — общ скрипт =====
   Редактирайте CONFIG на едно място — хедърът, футърът и контактите се обновяват на всички страници. */
const CONFIG = {
  company: "Ties Electric",
  legalName: "[ПЪЛНО ИМЕ НА ФИРМАТА]",
  tagline: "Електроинженерство и консултации за строителния сектор",
  phone: "[+359 000 000 000]",
  email: "[office@example.com]",
  address: "[ул. Улица № 0, Град, България]",
  hours: "[Пон–Пет, 08:30–17:30]",
  regNumber: "[ЕИК / ДДС №]",
  linkedin: "#",
  // Адрес, към който се изпращат формите (Formspree / Netlify / собствен сървър).
  formEndpoint: "[FORM_ENDPOINT_URL]"
};

const NAV = [
  ["index.html", "Начало"],
  ["services.html", "Услуги"],
  ["consultation.html", "Консултации"],
  ["projects.html", "Проекти"],
  ["contact.html", "Контакти"]
];

function buildChrome() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = NAV.map(([href, label]) =>
    `<li><a href="${href}" class="${href === page ? "active" : ""}">${label}</a></li>`).join("");

  document.getElementById("site-header").innerHTML = `
    <div class="topbar"><div class="wrap">
      <span>${CONFIG.tagline}</span>
      <span>${CONFIG.phone} &nbsp;·&nbsp; ${CONFIG.email}</span>
    </div></div>
    <header class="site"><div class="wrap">
      <a class="logo" href="index.html"><span class="logo-mark">⚡</span>${CONFIG.company}</a>
      <button class="menu-btn" aria-label="Меню" aria-expanded="false">☰ Меню</button>
      <nav class="main"><ul>${links}
        <li><a class="btn btn-primary" href="consultation.html" style="border:0;padding:10px 20px">Запазете консултация</a></li>
      </ul></nav>
    </div></header>`;

  document.getElementById("site-footer").innerHTML = `
    <footer class="site"><div class="wrap">
      <div class="cols">
        <div>
          <a class="logo" href="index.html"><span class="logo-mark">⚡</span>${CONFIG.company}</a>
          <p>${CONFIG.tagline}. Проектиране, изпълнение и техническа експертиза за строителни фирми, инвеститори и собственици.</p>
        </div>
        <div><h4>Фирма</h4><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
        <div><h4>Услуги</h4><ul>
          <li><a href="services.html#design">Проектиране</a></li>
          <li><a href="services.html#install">Изпълнение</a></li>
          <li><a href="services.html#testing">Измервания и въвеждане</a></li>
          <li><a href="consultation.html">Консултации</a></li></ul></div>
        <div><h4>Контакти</h4><ul>
          <li>${CONFIG.address}</li><li>${CONFIG.phone}</li><li>${CONFIG.email}</li><li>${CONFIG.hours}</li></ul></div>
      </div>
      <div class="copy">
        <span>© <span id="yr"></span> ${CONFIG.legalName} · ${CONFIG.regNumber}</span>
        <span><a href="#">Политика за поверителност</a> · <a href="#">Общи условия</a></span>
      </div>
    </div></footer>`;
  document.getElementById("yr").textContent = new Date().getFullYear();

  const btn = document.querySelector(".menu-btn"), nav = document.querySelector("nav.main");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  els.forEach(e => io.observe(e));
}

function initCounters() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;
    let n = 0; const step = Math.max(1, Math.ceil(target / 50));
    const t = setInterval(() => { n = Math.min(target, n + step); el.textContent = n + (el.dataset.suffix || ""); if (n >= target) clearInterval(t); }, 30);
  });
}

function initFilters() {
  const bar = document.querySelector(".filters"); if (!bar) return;
  bar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    document.querySelectorAll("[data-cat]").forEach(c => {
      c.style.display = (b.dataset.f === "all" || c.dataset.cat === b.dataset.f) ? "" : "none";
    });
  });
}

function initForms() {
  document.querySelectorAll("form[data-form]").forEach(form => {
    const t = new URLSearchParams(location.search).get("type");
    const sel = form.querySelector("[name=type]"); if (t && sel) sel.value = t;

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = form.querySelector(".form-msg");
      const data = Object.fromEntries(new FormData(form));
      const live = !CONFIG.formEndpoint.startsWith("[");
      try {
        if (live) await fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        else console.info("Формата още не е свързана (задайте CONFIG.formEndpoint в js/main.js). Данни:", data);
        msg.textContent = "Благодарим Ви! Получихме запитването и ще отговорим в рамките на [1–2] работни дни.";
        msg.style.display = "block"; form.reset();
      } catch (err) {
        msg.textContent = "Възникна грешка. Моля, пишете ни на " + CONFIG.email + ".";
        msg.style.display = "block";
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => { buildChrome(); initReveal(); initCounters(); initFilters(); initForms(); });
