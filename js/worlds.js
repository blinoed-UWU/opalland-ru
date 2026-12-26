/* ==========================================================================
   OPAL LAND — Interactive Worlds Comparison (PvP SMP vs Safe SMP)
   Hydrates both world cards and the comparison matrix directly from data.js
   ========================================================================== */

import { WORLDS } from './data.js';

function hydrateWorldPane(worldKey, worldData) {
  const badgeEl = document.querySelector(`[data-world-badge="${worldKey}"]`);
  const taglineEl = document.querySelector(`[data-world-tagline="${worldKey}"]`);
  const pointsEl = document.querySelector(`[data-world-points="${worldKey}"]`);

  if (badgeEl) badgeEl.textContent = worldData.badge;
  if (taglineEl) taglineEl.textContent = worldData.tagline;

  if (pointsEl) {
    pointsEl.replaceChildren();
    for (const pt of worldData.points) {
      const li = document.createElement('li');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'icon icon-sm');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#ic-check');
      svg.append(use);

      const box = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${pt.label}: `;
      box.append(strong, document.createTextNode(pt.text));

      li.append(svg, box);
      pointsEl.append(li);
    }
  }
}

export function initWorlds() {
  hydrateWorldPane('pvp', WORLDS.pvp);
  hydrateWorldPane('safe', WORLDS.safe);

  const tbody = document.getElementById('worldsMatrixBody');
  if (tbody) {
    tbody.replaceChildren();
    for (const row of WORLDS.matrix) {
      const tr = document.createElement('tr');

      const tdFeat = document.createElement('td');
      tdFeat.textContent = row.feature;

      const tdPvp = document.createElement('td');
      tdPvp.dataset.worldLabel = 'PvP SMP';
      tdPvp.dataset.worldKind = 'pvp';
      tdPvp.textContent = row.pvp;

      const tdSafe = document.createElement('td');
      tdSafe.dataset.worldLabel = 'Safe SMP';
      tdSafe.dataset.worldKind = 'safe';
      tdSafe.textContent = row.safe;

      tr.append(tdFeat, tdPvp, tdSafe);
      tbody.append(tr);
    }
  }

  const tabs = Array.from(document.querySelectorAll('[data-world-switch]'));
  const panes = Array.from(document.querySelectorAll('[data-world-pane]'));
  if (!tabs.length || !panes.length) return;

  function selectMode(mode) {
    tabs.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.worldSwitch === mode));
    });
    panes.forEach((pane) => {
      const hide = mode !== 'both' && pane.dataset.worldPane !== mode;
      pane.classList.toggle('is-hidden-mobile', hide);
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => selectMode(btn.dataset.worldSwitch));
  });

  selectMode('both');
}
