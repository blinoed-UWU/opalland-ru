/* ==========================================================================
   OPAL LAND — Main App Bootstrap
   Wires Copy-IP (rapid-click safe + aria-live), Mobile Drawer (focus trap,
   inert background, icon toggle), Scroll-Spy, dynamic hydration from data.js.
   ========================================================================== */

import { SERVER, RULES, SPONSOR, FAQ_ITEMS } from './data.js';
import { initServerStatus } from './status.js';
import { initWorlds } from './worlds.js';
import { initRelicsCodex } from './relics.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Copy IP micro-interaction + accessible toast & screen-reader live region
   -------------------------------------------------------------------------- */
function initCopyIp() {
  const toast = document.getElementById('toast');
  const live = document.getElementById('liveAnnouncer');
  let toastTimer = null;

  function showToast(message) {
    if (live) {
      live.textContent = '';
      requestAnimationFrame(() => {
        live.textContent = message;
      });
    }
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-shown'), 2200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  }

  document.querySelectorAll('[data-copy-ip]').forEach((btn) => {
    const labelEl = btn.querySelector('.copy-label');
    if (labelEl && !btn.dataset.defaultLabel) {
      btn.dataset.defaultLabel = labelEl.textContent.trim();
    }

    btn.addEventListener('click', async () => {
      const ip = btn.dataset.copyIp || SERVER.ip;
      const ok = await copyText(ip);
      const defaultLabel = btn.dataset.defaultLabel || 'Копировать IP';

      btn.classList.add('is-copied');
      if (labelEl) {
        labelEl.textContent = ok ? 'Скопировано' : ip;
      }
      showToast(ok ? `IP ${ip} скопирован в буфер` : `Скопируйте вручную: ${ip}`);

      clearTimeout(btn._copyResetTimer);
      btn._copyResetTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (labelEl) labelEl.textContent = defaultLabel;
      }, 1900);
    });
  });
}

/* --------------------------------------------------------------------------
   Mobile Navigation Drawer (focus trap, inert background, Escape, icon swap)
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const burger = document.getElementById('navBurger');
  const burgerIcon = document.getElementById('navBurgerIcon');
  const drawer = document.getElementById('mobileDrawer');
  const mainEl = document.getElementById('main');
  const footerEl = document.querySelector('.site-footer');
  const scrollTopEl = document.getElementById('scrollTop');
  if (!burger || !drawer) return;

  function getTrapFocusable() {
    const inside = Array.from(
      drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
    return [burger, ...inside];
  }

  function setOpen(open, restoreFocus = false) {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (burgerIcon) burgerIcon.setAttribute('href', open ? '#ic-close' : '#ic-menu');
    document.body.style.overflow = open ? 'hidden' : '';

    [mainEl, footerEl, scrollTopEl].forEach((el) => {
      if (!el) return;
      el.inert = open;
    });

    if (open) {
      const firstLink = drawer.querySelector('a[href], button:not([disabled])');
      if (firstLink) firstLink.focus();
    } else if (restoreFocus) {
      burger.focus();
    }
  }

  burger.addEventListener('click', () => {
    const willOpen = !drawer.classList.contains('is-open');
    setOpen(willOpen, !willOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false, false));
  });

  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false, true);
      return;
    }
    if (e.key === 'Tab') {
      const items = getTrapFocusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !items.includes(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !items.includes(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080 && drawer.classList.contains('is-open')) {
      setOpen(false, false);
    }
  });
}

/* --------------------------------------------------------------------------
   Scroll-spy via IntersectionObserver (zero layout reads during scroll)
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (!navLinks.length || !('IntersectionObserver' in window)) return;

  const map = new Map();
  navLinks.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    const sec = document.getElementById(id);
    if (sec) map.set(sec, link);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((l) => l.removeAttribute('aria-current'));
        const active = map.get(entry.target);
        if (active) active.setAttribute('aria-current', 'location');
      }
    },
    { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
  );

  map.forEach((_link, sec) => observer.observe(sec));
}

/* --------------------------------------------------------------------------
   Scroll to Top Button
   -------------------------------------------------------------------------- */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  const sentinel = document.getElementById('topSentinel');
  if (sentinel && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        btn.classList.toggle('is-visible', !entries[0].isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(sentinel);
  }

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   Hydrate Rules, Sponsor, Titles & FAQ from data.js (single source of truth)
   -------------------------------------------------------------------------- */
function renderDynamicLists() {
  const rulesList = document.getElementById('rulesList');
  if (rulesList) {
    rulesList.replaceChildren();
    RULES.global.forEach((rule) => {
      const li = document.createElement('li');
      li.className = 'rule-row';
      li.innerHTML = `
        <span class="rule-index tabular">${rule.num}</span>
        <div>
          <h3>${rule.title}</h3>
          <p>${rule.text}</p>
        </div>
      `;
      rulesList.append(li);
    });
  }

  const rulePvp = document.getElementById('ruleWorldPvp');
  const ruleSafe = document.getElementById('ruleWorldSafe');
  if (rulePvp) rulePvp.textContent = RULES.worldNotes.pvp;
  if (ruleSafe) ruleSafe.textContent = RULES.worldNotes.safe;

  const sponsorTitle = document.getElementById('sponsorTitle');
  const sponsorDesc = document.getElementById('sponsorDesc');
  const sponsorPriceForever = document.getElementById('sponsorPriceForever');
  const sponsorPriceMonth = document.getElementById('sponsorPriceMonth');
  const sponsorPerk = document.getElementById('sponsorPerk');
  const sponsorPvpNotice = document.getElementById('sponsorPvpNotice');

  if (sponsorTitle) sponsorTitle.textContent = `Привилегия «${SPONSOR.name}»`;
  if (sponsorDesc) sponsorDesc.textContent = SPONSOR.description;
  if (sponsorPriceForever) sponsorPriceForever.textContent = SPONSOR.priceForever;
  if (sponsorPriceMonth) sponsorPriceMonth.textContent = SPONSOR.priceMonth;
  if (sponsorPerk) sponsorPerk.textContent = `+ ${SPONSOR.perk}`;
  if (sponsorPvpNotice) sponsorPvpNotice.textContent = SPONSOR.pvpNotice;

  const sponsorCmds = document.getElementById('sponsorCmds');
  if (sponsorCmds) {
    sponsorCmds.replaceChildren();
    SPONSOR.commands.forEach((item) => {
      const li = document.createElement('li');
      const code = document.createElement('code');
      code.className = 'cmd';
      code.setAttribute('translate', 'no');
      code.textContent = item.cmd;
      const span = document.createElement('span');
      span.textContent = `— ${item.desc}`;
      li.append(code, span);
      sponsorCmds.append(li);
    });
  }

  const titlesList = document.getElementById('titlesList');
  if (titlesList) {
    titlesList.replaceChildren();
    SPONSOR.titles.forEach((tier) => {
      const art = document.createElement('article');
      art.className = 'title-tier';

      const head = document.createElement('div');
      head.className = 'title-tier-head';
      const h3 = document.createElement('h3');
      h3.textContent = tier.name;
      const price = document.createElement('span');
      price.className = 'title-price tabular';
      price.textContent = tier.price;
      head.append(h3, price);

      const desc = document.createElement('p');
      desc.textContent = tier.desc;

      art.append(head, desc);

      if (tier.examples?.length) {
        const ex = document.createElement('div');
        ex.className = 'title-examples';
        tier.examples.forEach((txt) => {
          const chip = document.createElement('span');
          chip.className = 'title-chip';
          chip.textContent = txt;
          ex.append(chip);
        });
        art.append(ex);
      }

      titlesList.append(art);
    });
  }

  const faqList = document.getElementById('faqList');
  if (faqList) {
    faqList.replaceChildren();
    FAQ_ITEMS.forEach((item, idx) => {
      const details = document.createElement('details');
      details.className = 'faq-item';
      if (idx === 0) details.open = true;

      const summary = document.createElement('summary');
      const qSpan = document.createElement('span');
      qSpan.textContent = item.q;
      const chev = document.createElement('span');
      chev.className = 'faq-chevron';
      chev.setAttribute('aria-hidden', 'true');
      chev.innerHTML = `<svg class="icon icon-sm"><use href="#ic-chevron"/></svg>`;
      summary.append(qSpan, chev);

      const ans = document.createElement('div');
      ans.className = 'faq-answer';
      const p = document.createElement('p');
      p.textContent = item.a;
      ans.append(p);

      details.append(summary, ans);
      faqList.append(details);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderDynamicLists();
  initCopyIp();
  initMobileNav();
  initScrollSpy();
  initScrollTop();
  initServerStatus();
  initWorlds();
  initRelicsCodex();
});
