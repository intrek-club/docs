/* ==========================================================================
   InTrek Club — Interactive Onboarding Walkthrough Logic
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. Top Plain-English Pill Tabs & URL Hash Sync
     ------------------------------------------------------------------------ */
  const pageTabs = Array.from(document.querySelectorAll('.page-tab[data-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel[data-panel]'));
  const VALID_TABS = new Set(pageTabs.map((t) => t.dataset.tab));
  const accordionAnims = new WeakMap();

  function cancelAccordionAnim(item) {
    const prev = accordionAnims.get(item);
    if (prev) {
      prev.cancel();
      accordionAnims.delete(item);
    }
  }

  function resetAccordions() {
    document.querySelectorAll('.accordion-item').forEach((item) => {
      cancelAccordionAnim(item);
      item.classList.remove('is-closing');
      item.style.height = '';
      item.style.overflow = '';
      item.open = false;
    });
  }

  function setActiveTab(tabKey, options = {}) {
    const key = VALID_TABS.has(tabKey) ? tabKey : 'guidelines';
    const { updateHash = true, scrollTop = false } = options;

    resetAccordions();

    pageTabs.forEach((btn) => {
      const active = btn.dataset.tab === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.panel === key);
    });

    if (updateHash && window.location.hash !== `#${key}`) {
      history.replaceState(null, '', `#${key}`);
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  pageTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActiveTab(btn.dataset.tab, { updateHash: true, scrollTop: true });
    });
  });

  document.querySelectorAll('[data-go-tab]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      setActiveTab(el.dataset.goTab, { updateHash: true, scrollTop: true });
    });
  });

  window.addEventListener('hashchange', () => {
    const hashKey = window.location.hash.replace(/^#/, '');
    if (VALID_TABS.has(hashKey)) {
      setActiveTab(hashKey, { updateHash: false, scrollTop: true });
    }
  });

  const initialHash = window.location.hash.replace(/^#/, '');
  setActiveTab(VALID_TABS.has(initialHash) ? initialHash : 'guidelines', {
    updateHash: false,
    scrollTop: false
  });

  /* ------------------------------------------------------------------------
     1. Entry Lobby Bot Flow Preview
     ------------------------------------------------------------------------ */
  const botPreviewBody = document.getElementById('bot-preview-body');
  const botTabButtons = Array.from(document.querySelectorAll('[data-bot-view]'));

  const BOT_AVATAR = '<div class="dc-avatar"><img class="dc-avatar-img" src="bot.svg" alt="InTrek Bot"></div>';

  const BOT_VIEWS = {
    lobby: `
      <div class="dc-message">
        ${BOT_AVATAR}
        <div style="flex:1; min-width:0;">
          <div class="dc-message-header">
            <span class="dc-username">InTrek Bot</span>
            <span class="dc-bot-tag">APP</span>
            <span class="dc-timestamp">#👋-start-here</span>
          </div>
          <div class="dc-embed is-green">
            <div class="dc-embed-title">Welcome to InTrek Club!</div>
            <div class="dc-embed-body">
              Click <strong>Verify Registration</strong> below, enter the <strong>email address</strong> you used in the InTrek registration form, and select your <strong>State</strong>.
            </div>
          </div>
          <div class="dc-btn-row">
            <span class="dc-btn dc-btn-static dc-btn-success">Verify Registration</span>
          </div>
        </div>
      </div>
    `,
    notfound: `
      <div class="dc-message">
        ${BOT_AVATAR}
        <div style="flex:1; min-width:0;">
          <div class="dc-message-header">
            <span class="dc-username">InTrek Bot</span>
            <span class="dc-bot-tag">APP</span>
            <span class="dc-timestamp">Only visible to you</span>
          </div>
          <div class="dc-embed is-warn">
            <div class="dc-embed-title">Email not found in registration records</div>
            <div class="dc-embed-body">
              Haven’t registered yet? Click <strong>Fill Registration Form</strong>, wait 1–2 minutes, and verify again. Already registered? Click <strong>Request Help</strong> (or write to our support email with your email &amp; <code>@username</code>).
            </div>
          </div>
          <div class="dc-btn-row">
            <span class="dc-btn dc-btn-static dc-btn-secondary">Fill Registration Form ↗</span>
            <span class="dc-btn dc-btn-static dc-btn-secondary">Request Help</span>
          </div>
        </div>
      </div>
    `,
    unlocked: `
      <div class="dc-message">
        ${BOT_AVATAR}
        <div style="flex:1; min-width:0;">
          <div class="dc-message-header">
            <span class="dc-username">InTrek Bot</span>
            <span class="dc-bot-tag">APP</span>
            <span class="dc-timestamp">Only visible to you</span>
          </div>
          <div class="dc-embed-body" style="margin-top: var(--space-8);">
            <strong>You're verified!</strong> Welcome to InTrek Club — your zone channels are now unlocked.
            <ul style="margin: var(--space-8) 0; padding-left: var(--space-16);">
              <li><strong>📣 Announcements</strong> — Official trek updates and club news</li>
              <li><strong>💬 General / #city</strong> — Say hello and chat with trekkers in your zone</li>
            </ul>
            💡 <strong>Switching channels:</strong> Tap a button below to jump in.
          </div>
          <div class="dc-btn-row">
            <span class="dc-btn dc-btn-static dc-btn-secondary">📣 Go to Announcements</span>
            <span class="dc-btn dc-btn-static dc-btn-secondary">💬 Go to General</span>
          </div>
        </div>
      </div>
    `
  };

  function setBotView(viewKey) {
    botTabButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.botView === viewKey);
    });
    botPreviewBody.innerHTML = BOT_VIEWS[viewKey] || BOT_VIEWS.lobby;
  }

  botTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => setBotView(btn.dataset.botView));
  });

  setBotView('lobby');

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Phone Simulator
     ------------------------------------------------------------------------ */
  const phoneSim = document.getElementById('phone-sim');
  const phoneBackBtn = document.getElementById('phone-back-btn');
  const phoneCloseDrawer = document.getElementById('phone-close-drawer');
  const phoneGeneralBtn = document.getElementById('phone-general-btn');
  const phoneEdgeZone = document.getElementById('phone-edge-zone');
  const phoneMiddleZone = document.getElementById('phone-middle-zone');
  const phoneToast = document.getElementById('phone-toast');

  function setDrawerOpen(open, msg) {
    phoneSim.classList.toggle('is-drawer-open', open);
    if (msg) {
      phoneToast.innerHTML = msg;
    }
  }

  if (phoneGeneralBtn) {
    phoneGeneralBtn.addEventListener('click', () => {
      setDrawerOpen(false, 'Back in <strong>#💬-general</strong>. Tap <strong>←</strong> or swipe from the middle.');
    });
  }

  if (phoneBackBtn) {
    phoneBackBtn.addEventListener('click', () => {
      setDrawerOpen(true, 'Channel list opened via <strong>←</strong>! Tap <strong>#💬-general</strong> or ✕.');
    });
  }

  if (phoneCloseDrawer) {
    phoneCloseDrawer.addEventListener('click', () => {
      setDrawerOpen(false, 'Back in chat. Tap <strong>←</strong> or swipe from the middle.');
    });
  }

  if (phoneEdgeZone) {
    phoneEdgeZone.addEventListener('click', () => {
      setDrawerOpen(
        false,
        '⚠️ <strong>Edge swipe = Phone OS Back!</strong> Swipe from the middle instead.'
      );
    });
  }

  // Pointer drag/swipe support on the middle zone
  if (phoneMiddleZone) {
    let startX = null;

    phoneMiddleZone.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      phoneMiddleZone.setPointerCapture(e.pointerId);
    });

    phoneMiddleZone.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const deltaX = e.clientX - startX;
      startX = null;
      if (deltaX > 28) {
        setDrawerOpen(true, '✓ <strong>Nice!</strong> Middle swipe opened your channel list.');
      } else {
        phoneToast.innerHTML = 'Drag slightly right (→) from the middle box, or tap <strong>←</strong>.';
      }
    });

    phoneMiddleZone.addEventListener('pointercancel', () => {
      startX = null;
    });
  }

  /* ------------------------------------------------------------------------
     5. Smooth Single-Open Accordion Expand & Collapse Animation
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function scrollAccordionToTop() {
    if (window.scrollY > 0) {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
      });
    }
  }

  function animateAccordion(item, expand) {
    const summary = item.querySelector('.accordion-summary');
    const body = item.querySelector('.accordion-body');
    if (!summary || !body) return;

    cancelAccordionAnim(item);

    if (prefersReducedMotion.matches) {
      item.classList.remove('is-closing');
      item.open = expand;
      if (expand) scrollAccordionToTop();
      return;
    }

    const startHeight = `${item.offsetHeight}px`;

    if (expand) {
      item.classList.remove('is-closing');
      item.open = true;
      const endHeight = `${summary.offsetHeight + body.offsetHeight}px`;
      item.style.overflow = 'hidden';

      const anim = item.animate(
        [{ height: startHeight }, { height: endHeight }],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
      accordionAnims.set(item, anim);
      anim.onfinish = () => {
        item.style.height = '';
        item.style.overflow = '';
        accordionAnims.delete(item);
        scrollAccordionToTop();
      };
      anim.oncancel = () => {
        item.style.height = '';
        item.style.overflow = '';
      };
    } else {
      item.classList.add('is-closing');
      const endHeight = `${summary.offsetHeight}px`;
      item.style.overflow = 'hidden';

      const anim = item.animate(
        [{ height: startHeight }, { height: endHeight }],
        { duration: 190, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
      );
      accordionAnims.set(item, anim);
      anim.onfinish = () => {
        item.open = false;
        item.classList.remove('is-closing');
        item.style.height = '';
        item.style.overflow = '';
        accordionAnims.delete(item);
      };
      anim.oncancel = () => {
        item.classList.remove('is-closing');
        item.style.height = '';
        item.style.overflow = '';
      };
    }
  }

  document.querySelectorAll('.accordion-list').forEach((list) => {
    const items = Array.from(list.querySelectorAll('.accordion-item'));
    items.forEach((item) => {
      const summary = item.querySelector('.accordion-summary');
      if (!summary) return;

      summary.addEventListener('click', (e) => {
        e.preventDefault();
        const isOpen = item.open && !item.classList.contains('is-closing');

        if (isOpen) {
          animateAccordion(item, false);
        } else {
          items.forEach((other) => {
            if (other !== item && other.open && !other.classList.contains('is-closing')) {
              animateAccordion(other, false);
            }
          });
          animateAccordion(item, true);
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Synced Mobile / Desktop Platform Toggle
     ------------------------------------------------------------------------ */
  const platformBtns = Array.from(document.querySelectorAll('[data-set-platform]'));

  function setPlatform(platform) {
    const next = platform === 'desktop' ? 'desktop' : 'mobile';
    document.documentElement.dataset.platform = next;
    platformBtns.forEach((btn) => {
      const active = btn.dataset.setPlatform === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  platformBtns.forEach((btn) => {
    btn.addEventListener('click', () => setPlatform(btn.dataset.setPlatform));
  });
})();
