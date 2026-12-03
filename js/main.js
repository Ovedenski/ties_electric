/* ===== Ties Electric — общ скрипт =====
   Редактирайте CONFIG на едно място: хедърът, футърът и контактите се обновяват на всички страници. */
const CONFIG = {
  company: "Ties Electric",
  legalName: "[ПЪЛНО ИМЕ НА ФИРМАТА]",
  tagline: "Електроинженерство и консултации за строителния сектор",
  phone: "[+359 000 000 000]",
  email: "[office@example.com]",
  address: "[ул. Улица № 0, Град, България]",
  hours: "[Пон–Пет, 08:30–17:30]",
  regNumber: "[ЕИК / ДДС №]",
  // Адрес, към който се изпращат формите (Formspree / Netlify / собствен сървър).
  formEndpoint: "[FORM_ENDPOINT_URL]"
};

const NAV = [
  ["services.html", "Услуги"],
  ["consultation.html", "Консултации"],
  ["projects.html", "Проекти"],
  ["contact.html", "Контакти"]
];

function buildChrome() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = NAV.map(([href, label]) =>
    `<a href="${href}"${href === page ? ' aria-current="page"' : ""}>${label}</a>`).join("");

  document.getElementById("site-header").innerHTML = `
    <div class="wrap"><div class="top">
      <a class="logo" href="index.html"><i>⚡</i>${CONFIG.company}</a>
      <button class="burger" aria-expanded="false" aria-controls="nav" type="button">Меню</button>
      <nav class="nav" id="nav" aria-label="Основна навигация">${links}
        <a class="btn btn-red" href="contact.html">Поискайте оферта</a>
      </nav>
    </div></div>`;

  document.getElementById("site-footer").innerHTML = `
    <footer class="site bleed"><div class="wrap">
      <div><strong>${CONFIG.company}</strong><br>${CONFIG.address}<br>${CONFIG.phone} · ${CONFIG.email}<br>${CONFIG.hours}</div>
      <div>© <span id="yr"></span> ${CONFIG.legalName} · ${CONFIG.regNumber}<br><a href="#">Политика за поверителност</a> · <a href="#">Общи условия</a></div>
    </div></footer>`;
  document.getElementById("yr").textContent = new Date().getFullYear();

  const btn = document.querySelector(".burger"), nav = document.getElementById("nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

// Разпределително табло: едно включено на веднъж, със стрелки нагоре/надолу
function initBoard() {
  const tabs = [...document.querySelectorAll(".breaker")];
  if (!tabs.length) return;
  const select = i => tabs.forEach((t, n) => {
    const on = n === i;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i));
    t.addEventListener("keydown", e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const n = (i + (e.key === "ArrowDown" ? 1 : tabs.length - 1)) % tabs.length;
      select(n); tabs[n].focus();
    });
  });
}

function initFilters() {
  const bar = document.querySelector(".filters"); if (!bar) return;
  bar.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    bar.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    document.querySelectorAll("[data-cat]").forEach(c => {
      c.hidden = !(b.dataset.f === "all" || c.dataset.cat === b.dataset.f);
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

function fillContact() {
  const el = document.getElementById("contact-details"); if (!el) return;
  el.innerHTML = `
    <dt>Телефон</dt><dd>${CONFIG.phone}</dd>
    <dt>Имейл</dt><dd>${CONFIG.email}</dd>
    <dt>Адрес</dt><dd>${CONFIG.address}</dd>
    <dt>Работно време</dt><dd>${CONFIG.hours}</dd>`;
}

document.addEventListener("DOMContentLoaded", () => { buildChrome(); initBoard(); initFilters(); initForms(); fillContact(); });
