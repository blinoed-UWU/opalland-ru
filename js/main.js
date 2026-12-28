import { SERVER, WORLDS, FEATURES, BETA_SMP_CONFIG, RELICS, RULES, SPONSOR, FAQ_ITEMS } from './data.js';

const spritePath = (id) => `assets/sprites/${id}.png`;

/* Copy IP control */
function initIpCopy() {
  const buttons = document.querySelectorAll('[data-copy-ip]');
  buttons.forEach((btn) => {
    const label = btn.querySelector('.ip-btn-state');
    const original = label ? label.textContent : 'Копировать';
    let timer = null;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(SERVER.ip);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = SERVER.ip;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      if (label) {
        label.textContent = 'Скопировано';
        clearTimeout(timer);
        timer = setTimeout(() => { label.textContent = original; }, 2200);
      }
    });
  });
}

/* Mobile navigation */
function initNav() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* Live server status from api.mcstatus.io */
async function loadStatus() {
  const dots = document.querySelectorAll('[data-status-dot]');
  const textEls = document.querySelectorAll('[data-status-text]');
  const headerEl = document.getElementById('headerStatusText');

  const setOffline = () => {
    dots.forEach((d) => { d.classList.remove('online'); d.classList.add('offline'); });
    textEls.forEach((t) => { t.textContent = 'Статус недоступен'; });
    if (headerEl) headerEl.textContent = 'Офлайн';
  };

  try {
    const res = await fetch(`https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER.ip)}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data.online) {
      dots.forEach((d) => { d.classList.remove('online'); d.classList.add('offline'); });
      textEls.forEach((t) => { t.textContent = 'Сервер выключен'; });
      if (headerEl) headerEl.textContent = 'Офлайн';
      return;
    }
    const online = data.players?.online ?? 0;
    const max = data.players?.max ?? SERVER.maxPlayers;
    dots.forEach((d) => { d.classList.remove('offline'); d.classList.add('online'); });
    textEls.forEach((t) => { t.textContent = `Онлайн: ${online} / ${max}`; });
    if (headerEl) headerEl.textContent = `${online} / ${max}`;
  } catch {
    setOffline();
  }
}

/* Worlds comparison table */
function renderWorlds() {
  const tbody = document.getElementById('worldsTableBody');
  if (!tbody) return;
  tbody.innerHTML = WORLDS.matrix.map((row) => `
    <tr>
      <td>${row.feature}</td>
      <td>${row.pvp}</td>
      <td>${row.safe}</td>
    </tr>
  `).join('');
}

/* Live features grid (Update 5.1) */
function renderFeatures() {
  const el = document.getElementById('featuresGrid');
  if (!el) return;
  el.innerHTML = FEATURES.map((f) => `
    <article class="world-panel feature-panel">
      <div class="world-head">
        <h3 class="feature-title">${f.title}</h3>
        <span class="world-tag ${f.tagKind}">${f.tag}</span>
      </div>
      <p class="world-desc">${f.text}</p>
      <div class="feature-meta"><code class="inline-code">${f.cmd}</code></div>
    </article>
  `).join('');
}

/* Optional Beta SMP teaser/card — stays hidden while BETA_SMP_CONFIG.publicEnabled is false */
function renderBetaSlot() {
  const slot = document.getElementById('betaModeSlot');
  if (!slot) return;
  if (!BETA_SMP_CONFIG.publicEnabled) {
    slot.innerHTML = `<p class="beta-note">Третий режим, ${BETA_SMP_CONFIG.name} (данжи, реликвии, руны, дуэли 1х1, чёрный рынок), сейчас находится в закрытом тестировании.</p>`;
    return;
  }
  slot.innerHTML = `
    <article class="world-panel beta-launch-card">
      <div class="world-head">
        <h3 class="world-name">${BETA_SMP_CONFIG.name}</h3>
        <span class="world-tag safe">${BETA_SMP_CONFIG.badge}</span>
      </div>
      <p class="world-desc">${BETA_SMP_CONFIG.tagline}</p>
      <ul class="cmd-list">${BETA_SMP_CONFIG.highlights.map((h) => `<li><span>•</span><span>${h}</span></li>`).join('')}</ul>
    </article>
  `;
}

/* Relic Codex inspector */
function renderRelics() {
  const listEl = document.getElementById('relicList');
  const detailEl = document.getElementById('relicDetail');
  if (!listEl || !detailEl) return;

  let activeId = RELICS[0].id;

  const drawDetail = (relic) => {
    detailEl.innerHTML = `
      <div class="relic-detail-top">
        <div class="relic-hero-box">
          <img class="relic-sprite" src="${spritePath(relic.id)}" alt="${relic.name}" width="48" height="48" />
        </div>
        <div>
          <h3 class="relic-title">${relic.name}</h3>
          <p class="relic-subtitle">${relic.baseItem}</p>
        </div>
      </div>
      <p class="relic-lore">${relic.lore}</p>
      <div class="ability-box">
        <div class="ability-meta">
          <span class="ability-name">${relic.ability.trigger}: ${relic.ability.name}</span>
          <span class="ability-cd">Откат: ${relic.ability.cooldown}</span>
        </div>
        <p class="ability-desc">${relic.ability.description}</p>
      </div>
      <dl class="relic-specs">
        ${relic.stats.map((s) => `
          <div class="spec-row">
            <dt>${s.label}</dt>
            <dd>${s.value}</dd>
          </div>
        `).join('')}
      </dl>
      <div class="relic-enchants">
        ${relic.enchants.map((e) => `<span class="chip">${e}</span>`).join('')}
      </div>
      <p class="relic-note">${relic.note}</p>
    `;
  };

  const drawList = () => {
    listEl.innerHTML = RELICS.map((r) => `
      <button type="button" class="relic-item" role="tab" aria-selected="${r.id === activeId}" data-relic-id="${r.id}">
        <span class="relic-thumb">
          <img class="relic-sprite" src="${spritePath(r.id)}" alt="" width="24" height="24" />
        </span>
        <span class="relic-item-text">
          <span class="relic-item-name">${r.name}</span>
          <span class="relic-item-kind">${r.shortKind}, лимит ${r.craftLimit}</span>
        </span>
      </button>
    `).join('');

    listEl.querySelectorAll('[data-relic-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.relicId;
        listEl.querySelectorAll('[data-relic-id]').forEach((b) => {
          b.setAttribute('aria-selected', String(b.dataset.relicId === activeId));
        });
        const found = RELICS.find((x) => x.id === activeId);
        if (found) drawDetail(found);
      });
    });
  };

  drawList();
  drawDetail(RELICS[0]);
}

/* Support commands & titles */
function renderSupport() {
  const cmdEl = document.getElementById('sponsorCommands');
  if (cmdEl) {
    cmdEl.innerHTML = SPONSOR.commands.map((c) => `
      <li><code>${c.cmd}</code><span>${c.desc}</span></li>
    `).join('');
  }
  const titlesEl = document.getElementById('titlesList');
  if (titlesEl) {
    titlesEl.innerHTML = SPONSOR.titles.map((t) => `
      <div class="title-row">
        <div class="title-head">
          <span class="title-name">${t.name}</span>
          <span class="title-price">${t.price}</span>
        </div>
        <p class="world-desc">${t.desc}</p>
      </div>
    `).join('');
  }
}

/* Rules & FAQ */
function renderRulesAndFaq() {
  const rulesEl = document.getElementById('rulesList');
  if (rulesEl) {
    rulesEl.innerHTML = RULES.global.map((r, i) => `
      <li class="rule-item">
        <span class="rule-num">${i + 1}</span>
        <div>
          <h3 class="rule-title">${r.title}</h3>
          <p class="rule-text">${r.text}</p>
        </div>
      </li>
    `).join('');
  }
  const faqEl = document.getElementById('faqList');
  if (faqEl) {
    faqEl.innerHTML = FAQ_ITEMS.map((item, idx) => `
      <details class="faq-item"${idx === 0 ? ' open' : ''}>
        <summary>
          <span>${item.q}</span>
          <span class="faq-plus" aria-hidden="true">+</span>
        </summary>
        <p class="faq-answer">${item.a}</p>
      </details>
    `).join('');
  }
}

initIpCopy();
initNav();
renderWorlds();
renderFeatures();
renderBetaSlot();
renderRelics();
renderSupport();
renderRulesAndFaq();
loadStatus();
