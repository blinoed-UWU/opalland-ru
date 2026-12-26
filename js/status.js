/* ==========================================================================
   OPAL LAND — Live Server Status Module
   Primary: api.mcstatus.io/v2/status/java/<ip> (fast, reliable, returns max)
   Fallback: api.mcsrvstat.us/3/<ip>
   Caches for 60s in sessionStorage; supports manual refresh with cooldown.
   ========================================================================== */

import { SERVER } from './data.js';

const CACHE_KEY = `opalland_status_v2_${SERVER.ip}`;
const CACHE_TTL_MS = 60_000;

function pluralPlayers(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'игрок';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'игрока';
  return 'игроков';
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function queryMcStatus() {
  const data = await fetchJsonWithTimeout(
    `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(SERVER.ip)}`,
    7000
  );
  return {
    online: Boolean(data.online),
    playersOnline: Number(data.players?.online ?? 0),
    playersMax: Number(data.players?.max ?? SERVER.maxPlayers),
    version: data.version?.name_clean || SERVER.versionRecommended,
    source: 'mcstatus.io',
  };
}

async function queryMcSrvStat() {
  const data = await fetchJsonWithTimeout(
    `https://api.mcsrvstat.us/3/${encodeURIComponent(SERVER.ip)}`,
    9000
  );
  return {
    online: Boolean(data.online),
    playersOnline: Number(data.players?.online ?? 0),
    playersMax: Number(data.players?.max ?? SERVER.maxPlayers),
    version: data.version || SERVER.versionRecommended,
    source: 'mcsrvstat.us',
  };
}

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts < CACHE_TTL_MS) return parsed.data;
  } catch {
    /* sessionStorage unavailable */
  }
  return null;
}

function writeCache(data) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    /* ignore storage quota errors */
  }
}

async function fetchLiveStatus(force = false) {
  if (!force) {
    const cached = readCache();
    if (cached) return cached;
  }
  try {
    const primary = await queryMcStatus();
    writeCache(primary);
    return primary;
  } catch {
    try {
      const fallback = await queryMcSrvStat();
      writeCache(fallback);
      return fallback;
    } catch {
      return null;
    }
  }
}

export function initServerStatus() {
  const bar = document.getElementById('statusBar');
  const textEl = document.getElementById('statusText');
  const refreshBtn = document.getElementById('statusRefresh');
  const navPillCount = document.getElementById('navOnlineCount');
  if (!bar || !textEl) return;

  let busy = false;

  function renderState(state, manual = false) {
    bar.classList.remove('is-online', 'is-offline');
    textEl.replaceChildren();

    if (!state) {
      const span = document.createElement('span');
      span.textContent = manual
        ? `Статус временно недоступен · ${SERVER.ip}`
        : `${SERVER.ip} · Java ${SERVER.versionRecommended}`;
      textEl.append(span);
      if (navPillCount) navPillCount.textContent = SERVER.versionRecommended;
      return;
    }

    if (state.online) {
      bar.classList.add('is-online');

      const label = document.createElement('span');
      label.textContent = 'Онлайн';

      const sep1 = document.createElement('span');
      sep1.className = 'status-sep';
      sep1.setAttribute('aria-hidden', 'true');
      sep1.textContent = '·';

      const count = document.createElement('span');
      count.className = 'status-count tabular';
      count.textContent = `${state.playersOnline} / ${state.playersMax}`;

      const suffix = document.createElement('span');
      suffix.textContent = ` ${pluralPlayers(state.playersOnline)}`;

      const sep2 = document.createElement('span');
      sep2.className = 'status-sep';
      sep2.setAttribute('aria-hidden', 'true');
      sep2.textContent = '·';

      const ver = document.createElement('span');
      ver.className = 'mono';
      ver.textContent = SERVER.versionRecommended;

      textEl.append(label, sep1, count, suffix, sep2, ver);

      if (navPillCount) {
        navPillCount.textContent = `${state.playersOnline}/${state.playersMax}`;
      }
    } else {
      bar.classList.add('is-offline');
      const msg = document.createElement('span');
      msg.textContent = 'Сервер временно офлайн или перезагружается';
      textEl.append(msg);
      if (navPillCount) navPillCount.textContent = 'офлайн';
    }
  }

  async function load(force = false) {
    if (busy) return;
    busy = true;
    if (refreshBtn) {
      refreshBtn.classList.add('is-spinning');
      refreshBtn.disabled = true;
    }
    if (force) {
      textEl.textContent = 'Обновляем статус…';
    }

    const result = await fetchLiveStatus(force);
    renderState(result, force);

    busy = false;
    if (refreshBtn) {
      refreshBtn.classList.remove('is-spinning');
      setTimeout(() => {
        refreshBtn.disabled = false;
      }, 1200);
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => load(true));
  }

  load(false);
}
