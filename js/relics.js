/* ==========================================================================
   OPAL LAND — Interactive Relic Codex (4 Legendaries + 3 Spheres)
   Multi-layered faceted crystalline SVG emblems, ARIA tablist navigation,
   filter-aware URL sync, and horizontal scroll reveal on mobile.
   ========================================================================== */

import { RELICS } from './data.js';

const RELIC_SVGS = {
  /* Faceted runic greatsword with frost crossguard & crystal pommel */
  frostmourne: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="55,7 51,19 29,41 23,35 45,13" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="55,7 45,13 26,38 51,19" fill="currentColor" fill-opacity="0.16"/>
    <path d="M51 11L28 34" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.85"/>
    <path d="M44 16L48 20M37 23L41 27M31 29L35 33" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.65"/>
    <polygon points="15,27 23,31 33,41 37,49 28,45 19,36" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="24,38 28,42 17,53 13,49" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <polygon points="13,49 17,53 11,57 9,51" fill="currentColor" fill-opacity="0.8"/>
    <polygon points="26,38 29,35 31,38 29,41" fill="#F1F8F7" fill-opacity="0.9"/>
    <polygon points="16,13 18,17 22,19 18,21 16,25 14,21 10,19 14,17" fill="currentColor" fill-opacity="0.45"/>
    <polygon points="49,38 50.5,41 53.5,42.5 50.5,44 49,47 47.5,44 44.5,42.5 47.5,41" fill="currentColor" fill-opacity="0.45"/>
  </svg>`,

  /* Heavy beveled Nordic warhammer / mace with lightning rune core */
  mjolnir: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="14,12 50,12 55,18 55,29 50,35 14,35 9,29 9,18" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="14,12 50,12 46,18 18,18" fill="currentColor" fill-opacity="0.28"/>
    <polygon points="18,29 46,29 50,35 14,35" fill="#071314" fill-opacity="0.42"/>
    <path d="M18 12V35M46 12V35" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.55"/>
    <polygon points="34,15 27,24 32,24 29,32 38,22 33,22" fill="#F1F8F7" fill-opacity="0.9" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="28.5" y="35" width="7" height="18" rx="1.5" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.8"/>
    <path d="M29 40H35M29 44H35M29 48H35" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.65"/>
    <polygon points="25,53 39,53 36,58 28,58" fill="currentColor" fill-opacity="0.65" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`,

  /* Volcanic broadsword with twin bevels, horned guard and ember core */
  ragnarok: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="54,8 50,24 30,43 21,34 40,14" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="54,8 40,14 27,37 50,24" fill="currentColor" fill-opacity="0.18"/>
    <path d="M49 13L30 32" stroke="#F1F8F7" stroke-width="1.4" stroke-opacity="0.75"/>
    <polygon points="13,25 22,31 33,42 39,51 28,47 17,36" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    <polygon points="24,39 28,43 17,54 13,50" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="12.5" cy="53.5" r="3.2" fill="currentColor" fill-opacity="0.85"/>
    <polygon points="27,35 31,37 29,41 25,39" fill="#F1F8F7" fill-opacity="0.95"/>
    <path d="M16 14C19 10 25 11 23 17C20 20 15 18 16 14Z" fill="currentColor" fill-opacity="0.35"/>
    <path d="M45 42C48 39 53 41 51 46C48 48 44 46 45 42Z" fill="currentColor" fill-opacity="0.35"/>
  </svg>`,

  /* Curved shadow darkblade / crescent reaper with soul gem */
  soul_eater: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M53 9C52 24 44 36 28 45L21 38C32 23 41 15 53 9Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M53 9C47 19 39 29 25 41L21 38C32 23 41 15 53 9Z" fill="currentColor" fill-opacity="0.22"/>
    <path d="M46 16C42 24 36 31 28 37" stroke="#F1F8F7" stroke-width="1.3" stroke-opacity="0.72" stroke-linecap="round"/>
    <polygon points="15,31 23,35 31,43 35,51 25,46 19,40" fill="currentColor" fill-opacity="0.46" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <polygon points="22,41 26,45 16,55 12,51" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.7"/>
    <polygon points="26,38 30,36 31,40 27,42" fill="#F1F8F7" fill-opacity="0.92"/>
    <path d="M14 23C16 15 24 11 32 12" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.55" stroke-linecap="round"/>
    <path d="M38 52C46 51 52 44 53 36" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.55" stroke-linecap="round"/>
  </svg>`,

  /* Multi-faceted emerald crystal orb with orbital ring */
  emerald_sphere: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(-24 32 32)" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.48"/>
    <circle cx="32" cy="32" r="19" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
    <polygon points="32,14 45,25 41,45 23,45 19,25" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
    <polygon points="32,14 45,25 32,30 19,25" fill="#F1F8F7" fill-opacity="0.32"/>
    <polygon points="32,30 45,25 41,45 32,41" fill="currentColor" fill-opacity="0.22"/>
    <polygon points="32,20 38,27 32,40 26,27" fill="#F1F8F7" fill-opacity="0.55"/>
  </svg>`,

  /* Armored faceted obsidian orb with violet runic core */
  obsidian_sphere: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="32,9 48,16 55,32 48,48 32,55 16,48 9,32 16,16" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="32,15 44,21 49,32 44,43 32,49 20,43 15,32 20,21" fill="#071314" fill-opacity="0.45" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.65"/>
    <polygon points="32,19 42,32 32,45 22,32" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="32,19 42,32 32,31" fill="#F1F8F7" fill-opacity="0.35"/>
    <polygon points="32,26 36,32 32,38 28,32" fill="#F1F8F7" fill-opacity="0.9"/>
  </svg>`,

  /* Oceanic vortex pearl sphere with swirling currents & droplet crest */
  water_sphere: `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="32" cy="32" r="21" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
    <path d="M13 36C18 30 25 30 32 35C39 40 46 39 51 33C49 44 41 52 32 52C22 52 15 45 13 36Z" fill="currentColor" fill-opacity="0.34"/>
    <path d="M16 29C22 23 29 24 35 29C41 34 46 33 50 28" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M32 15C35 20 38 22 38 26A6 6 0 0 1 26 26C26 22 29 20 32 15Z" fill="currentColor" fill-opacity="0.42" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="24" cy="21" r="2.8" fill="#F1F8F7" fill-opacity="0.82"/>
    <circle cx="29" cy="18" r="1.2" fill="#F1F8F7" fill-opacity="0.7"/>
  </svg>`,
};

export function initRelicsCodex() {
  const listEl = document.getElementById('codexList');
  const stageEl = document.getElementById('codexStage');
  const filterButtons = Array.from(document.querySelectorAll('[data-relic-filter]'));
  if (!listEl || !stageEl) return;

  let activeFilter = 'all';
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('relic');
  let activeId = RELICS.some((r) => r.id === requestedId) ? requestedId : RELICS[0].id;

  function visibleRelics() {
    if (activeFilter === 'all') return RELICS;
    return RELICS.filter((r) => r.category === activeFilter);
  }

  function syncUrl(id) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('relic', id);
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* ignore file:// origin URL limitations */
    }
  }

  function centerActiveTabInHorizontalList(btn) {
    if (!btn || listEl.scrollWidth <= listEl.clientWidth + 2) return;
    const targetLeft = btn.offsetLeft - (listEl.clientWidth - btn.clientWidth) / 2;
    listEl.scrollLeft = Math.max(0, Math.min(targetLeft, listEl.scrollWidth - listEl.clientWidth));
  }

  function renderStage(relic) {
    stageEl.style.setProperty('--relic-accent', relic.accent);
    stageEl.setAttribute('aria-labelledby', `relic-tab-${relic.id}`);

    const limitPill = relic.craftLimit
      ? `<span class="relic-pill relic-pill-limit">Лимит: ${relic.craftLimit} на сервер</span>`
      : `<span class="relic-pill relic-pill-limit">Слот: левая рука</span>`;

    const enchantsHtml = relic.enchants.length
      ? `<div>
          <div class="relic-stat-label" style="margin-bottom:8px;">Зачарования</div>
          <div class="relic-enchants">
            ${relic.enchants.map((e) => `<span class="enchant-tag">${e}</span>`).join('')}
          </div>
        </div>`
      : '';

    const tradeoffsHtml = relic.tradeoffs.length
      ? `<div>
          <div class="relic-stat-label" style="margin-bottom:8px;">Баланс эффектов в левой руке</div>
          <div class="relic-stats-grid">
            ${relic.tradeoffs
              .map(
                (t) => `<div class="relic-stat-card">
                  <span class="relic-stat-label">${t.kind === 'pos' ? 'Бонус' : 'Компромисс'}</span>
                  <span class="relic-stat-value ${t.kind === 'pos' ? 'tradeoff-pos' : 'tradeoff-neg'}">${t.text}</span>
                </div>`
              )
              .join('')}
          </div>
        </div>`
      : '';

    const statsHtml = relic.stats
      .map(
        (s) => `<div class="relic-stat-card">
          <span class="relic-stat-label">${s.label}</span>
          <span class="relic-stat-value">${s.value}</span>
        </div>`
      )
      .join('');

    stageEl.innerHTML = `
      <div class="codex-stage-top">
        <div class="relic-emblem-box">
          ${RELIC_SVGS[relic.id] || ''}
        </div>
        <div class="relic-header-meta">
          <div class="relic-badges">
            <span class="relic-pill relic-pill-accent">${relic.categoryLabel}</span>
            ${limitPill}
          </div>
          <h3>${relic.name}</h3>
          <p class="relic-lore">«${relic.lore}»</p>
        </div>
      </div>

      <div class="relic-ability-box">
        <div class="relic-ability-head">
          <span class="relic-ability-title">[${relic.ability.trigger}] ${relic.ability.name}</span>
          <span class="relic-cooldown tabular">КД: ${relic.ability.cooldown}</span>
        </div>
        <p>${relic.ability.description}</p>
      </div>

      <div class="relic-stats-grid">
        ${statsHtml}
      </div>

      ${enchantsHtml}
      ${tradeoffsHtml}

      <div class="codex-stage-foot">
        <span>${relic.baseItem}</span>
        <span>${relic.note}</span>
      </div>
    `;
  }

  function renderList(focusActive = false, shouldSyncUrl = false) {
    const items = visibleRelics();
    const prevId = activeId;
    if (!items.some((r) => r.id === activeId)) {
      activeId = items[0].id;
    }
    if (shouldSyncUrl || (prevId !== activeId && new URLSearchParams(window.location.search).has('relic'))) {
      syncUrl(activeId);
    }

    listEl.replaceChildren();
    let activeBtn = null;

    items.forEach((relic) => {
      const isSelected = relic.id === activeId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.id = `relic-tab-${relic.id}`;
      btn.className = 'codex-tab';
      btn.style.setProperty('--tab-accent', relic.accent);
      btn.setAttribute('aria-selected', String(isSelected));
      btn.setAttribute('aria-controls', 'codexStage');
      btn.tabIndex = isSelected ? 0 : -1;

      const left = document.createElement('span');
      left.className = 'codex-tab-left';

      const dot = document.createElement('span');
      dot.className = 'codex-tab-dot';
      dot.setAttribute('aria-hidden', 'true');

      const name = document.createElement('span');
      name.className = 'codex-tab-name';
      name.textContent = relic.name;

      left.append(dot, name);

      const kind = document.createElement('span');
      kind.className = 'codex-tab-kind';
      kind.textContent = relic.craftLimit ? `до ${relic.craftLimit} шт.` : relic.shortKind;

      btn.append(left, kind);

      btn.addEventListener('click', () => selectRelic(relic.id, true, false));
      btn.addEventListener('keydown', (e) => {
        const idx = items.findIndex((r) => r.id === relic.id);
        let nextIdx = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = items.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          selectRelic(items[nextIdx].id, true, true);
        }
      });

      listEl.append(btn);
      if (isSelected) activeBtn = btn;
    });

    if (activeBtn) {
      if (focusActive) activeBtn.focus();
      requestAnimationFrame(() => centerActiveTabInHorizontalList(activeBtn));
    }

    const current = RELICS.find((r) => r.id === activeId) || items[0];
    renderStage(current);
  }

  function selectRelic(id, updateUrl, moveFocus) {
    activeId = id;
    renderList(moveFocus, updateUrl);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.relicFilter;
      filterButtons.forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.relicFilter === activeFilter))
      );
      renderList(false, true);
    });
  });

  renderList(false, false);
}
