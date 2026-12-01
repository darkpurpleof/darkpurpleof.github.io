// dp-diag.js
// Reusable dialog utility for terms, alerts, confirms, custom actions, etc.
// Usage:
//   const result = await DPDiag.open({
//     title: 'Updated Terms of Service',
//     description: 'The Terms of Service have changed.',
//     text: 'By accepting, you confirm that you agree to the current terms.',
//     link: { label: 'Read the full Terms', href: 'https://example.com', target: '_blank' },
//     buttons: [
//       { id: 'decline', label: 'Decline', variant: 'secondary', value: false },
//       { id: 'accept', label: 'Accept', variant: 'primary', value: true, autofocus: true }
//     ]
//   });
//
// Optional quick helpers:
//   await DPDiag.alert({ title, text });
//   const ok = await DPDiag.confirm({ title, text });
//
// Theming: the dialog picks up the page's own colors (chat: --md-*, profile: --surface/--text/--accent).
// Override anything with --dp-diag-bg, --dp-diag-text, --dp-diag-muted, --dp-diag-line,
// --dp-diag-accent, --dp-diag-danger, --dp-diag-link.

(function () {
  const STYLE_ID = 'dp-diag-styles';
  const ROOT_ID = 'dp-diag-overlay';

  const defaults = {
    title: 'Dialog',
    description: '',
    text: '',
    html: '',
    link: null,
    buttons: [],
    maxWidth: 520,
    closeOnBackdrop: true,
    closeOnEscape: true,
    showCloseButton: false,
    preserveScroll: true,
    autofocus: true,
  };

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${ROOT_ID} {
        --dpd-bg: var(--dp-diag-bg, var(--md-surface-container-high, var(--surface, #1f1f1f)));
        --dpd-bg-2: var(--dp-diag-bg-2, var(--md-surface-container, var(--raised, #242424)));
        --dpd-text: var(--dp-diag-text, var(--md-on-surface, var(--text, #eaeaea)));
        --dpd-muted: var(--dp-diag-muted, var(--md-on-surface-variant, var(--muted, #a8a8a8)));
        --dpd-line: var(--dp-diag-line, var(--md-outline-variant, var(--line, rgba(255,255,255,0.16))));
        --dpd-accent: var(--dp-diag-accent, var(--brand-deep, var(--accent, #6b21a8)));
        --dpd-accent-h: var(--dp-diag-accent-hover, var(--brand-vivid, var(--accent-h, #5b21b6)));
        --dpd-danger: var(--dp-diag-danger, #a4262c);
        --dpd-link: var(--dp-diag-link, var(--md-primary, #c4b5fd));
        --dpd-hover: color-mix(in srgb, var(--dpd-text) 8%, transparent);

        position: fixed;
        inset: 0;
        z-index: 999999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
        background: rgba(0, 0, 0, 0.62);
        font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        opacity: 0;
        animation: dpDiagFade 140ms ease-out forwards;
      }

      @keyframes dpDiagFade {
        to { opacity: 1; }
      }

      #${ROOT_ID} *,
      #${ROOT_ID} *::before,
      #${ROOT_ID} *::after {
        box-sizing: border-box;
      }

      #${ROOT_ID} .dp-diag-shell {
        position: relative;
        width: min(var(--dp-diag-maxw, 520px), 100%);
        max-height: min(86vh, 860px);
        overflow: hidden;
        border: 1px solid var(--dpd-line);
        border-radius: 3px;
        background: var(--dpd-bg);
        color: var(--dpd-text);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      }

      /* thin accent bar, same language as the rest of the site */
      #${ROOT_ID} .dp-diag-shell::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--dpd-accent);
      }

      #${ROOT_ID} .dp-diag-card {
        display: flex;
        flex-direction: column;
        max-height: min(86vh, 860px);
      }

      #${ROOT_ID} .dp-diag-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding: 20px 20px 0 23px;
      }

      #${ROOT_ID} .dp-diag-title-wrap {
        min-width: 0;
      }

      #${ROOT_ID} .dp-diag-kicker {
        margin-bottom: 6px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--dpd-muted);
        user-select: none;
      }

      #${ROOT_ID} .dp-diag-title {
        margin: 0;
        font-size: 18px;
        line-height: 1.3;
        font-weight: 700;
        letter-spacing: -0.005em;
        word-break: break-word;
      }

      #${ROOT_ID} .dp-diag-close {
        appearance: none;
        flex: 0 0 auto;
        width: 34px;
        height: 34px;
        margin: -4px -6px 0 0;
        border: 1px solid transparent;
        border-radius: 2px;
        background: transparent;
        color: var(--dpd-muted);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 120ms ease, color 120ms ease;
      }

      #${ROOT_ID} .dp-diag-close:hover {
        background: var(--dpd-hover);
        color: var(--dpd-text);
      }

      #${ROOT_ID} .dp-diag-close:focus-visible,
      #${ROOT_ID} .dp-diag-action:focus-visible,
      #${ROOT_ID} a:focus-visible {
        outline: 2px solid var(--dpd-accent-h);
        outline-offset: 2px;
      }

      #${ROOT_ID} .dp-diag-body {
        padding: 14px 20px 0 23px;
        overflow: auto;
        overscroll-behavior: contain;
      }

      #${ROOT_ID} .dp-diag-copy {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      #${ROOT_ID} .dp-diag-description {
        margin: 0;
        font-size: 14px;
        line-height: 1.6;
        color: var(--dpd-muted);
      }

      #${ROOT_ID} .dp-diag-text {
        margin: 0;
        font-size: 14px;
        line-height: 1.6;
        color: var(--dpd-text);
        white-space: pre-wrap;
        word-break: break-word;
      }

      #${ROOT_ID} .dp-diag-html {
        font-size: 14px;
        line-height: 1.6;
        color: var(--dpd-text);
      }

      #${ROOT_ID} .dp-diag-html a,
      #${ROOT_ID} .dp-diag-link {
        color: var(--dpd-link);
        text-decoration: underline;
        text-underline-offset: 2px;
      }

      #${ROOT_ID} .dp-diag-link-row {
        font-size: 14px;
      }

      #${ROOT_ID} .dp-diag-footer {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 20px;
        padding: 14px 20px 16px 23px;
        border-top: 1px solid var(--dpd-line);
        background: var(--dpd-bg-2);
      }

      #${ROOT_ID} .dp-diag-action {
        appearance: none;
        min-height: 40px;
        padding: 9px 18px;
        border: 1px solid var(--dpd-line);
        border-radius: 3px;
        background: transparent;
        color: var(--dpd-text);
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        user-select: none;
        transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
      }

      #${ROOT_ID} .dp-diag-action:hover {
        background: var(--dpd-hover);
      }

      #${ROOT_ID} .dp-diag-action:active {
        background: color-mix(in srgb, var(--dpd-text) 14%, transparent);
      }

      #${ROOT_ID} .dp-diag-primary {
        background: var(--dpd-accent);
        border-color: var(--dpd-accent);
        color: #fff;
      }

      #${ROOT_ID} .dp-diag-primary:hover {
        background: var(--dpd-accent-h);
        border-color: var(--dpd-accent-h);
      }

      #${ROOT_ID} .dp-diag-primary:active {
        background: var(--dpd-accent);
      }

      #${ROOT_ID} .dp-diag-danger {
        background: var(--dpd-danger);
        border-color: var(--dpd-danger);
        color: #fff;
      }

      #${ROOT_ID} .dp-diag-danger:hover {
        background: color-mix(in srgb, var(--dpd-danger) 85%, #fff);
        border-color: color-mix(in srgb, var(--dpd-danger) 85%, #fff);
      }

      #${ROOT_ID} .dp-diag-danger:active {
        background: var(--dpd-danger);
      }

      #${ROOT_ID} .dp-diag-secondary,
      #${ROOT_ID} .dp-diag-ghost {
        background: transparent;
      }

      #${ROOT_ID} .dp-diag-subtle {
        background: var(--dpd-hover);
        border-color: transparent;
      }

      #${ROOT_ID} .dp-diag-action[disabled] {
        opacity: 0.5;
        cursor: not-allowed;
        background: transparent;
      }

      @media (max-width: 640px) {
        #${ROOT_ID} {
          padding: 12px;
        }

        #${ROOT_ID} .dp-diag-shell {
          max-height: 90vh;
        }

        #${ROOT_ID} .dp-diag-head {
          padding: 16px 16px 0 19px;
        }

        #${ROOT_ID} .dp-diag-body {
          padding: 12px 16px 0 19px;
        }

        #${ROOT_ID} .dp-diag-footer {
          padding: 12px 16px 14px 19px;
          justify-content: stretch;
        }

        #${ROOT_ID} .dp-diag-action {
          flex: 1 1 100%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #${ROOT_ID} {
          animation-duration: 0.01ms;
        }
        #${ROOT_ID} * {
          transition-duration: 0.01ms !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function normalizeButtons(buttons) {
    if (!Array.isArray(buttons) || !buttons.length) {
      return [
        { id: 'ok', label: 'OK', variant: 'primary', value: true, autofocus: true },
      ];
    }

    return buttons.map((btn, index) => {
      if (typeof btn === 'string') {
        return {
          id: `btn-${index}`,
          label: btn,
          variant: index === buttons.length - 1 ? 'primary' : 'secondary',
          value: btn,
          autofocus: index === buttons.length - 1,
        };
      }

      return {
        id: btn.id || `btn-${index}`,
        label: btn.label ?? `Button ${index + 1}`,
        variant: btn.variant || (index === buttons.length - 1 ? 'primary' : 'secondary'),
        value: Object.prototype.hasOwnProperty.call(btn, 'value') ? btn.value : (btn.id || btn.label || index),
        autofocus: !!btn.autofocus,
        disabled: !!btn.disabled,
        icon: btn.icon || '',
        onClick: btn.onClick,
      };
    });
  }

  function closeExisting() {
    const existing = document.getElementById(ROOT_ID);
    if (existing) existing.remove();
  }

  function open(opts = {}) {
    ensureStyles();
    closeExisting();

    const config = {
      ...defaults,
      ...opts,
    };

    const buttons = normalizeButtons(config.buttons);

    return new Promise((resolve) => {
      const previousActive = document.activeElement;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const root = document.createElement('div');
      root.id = ROOT_ID;
      root.setAttribute('role', 'presentation');

      root.style.setProperty('--dp-diag-maxw', `${Number(config.maxWidth) || 520}px`);

      const shell = document.createElement('div');
      shell.className = 'dp-diag-shell';
      shell.setAttribute('role', 'dialog');
      shell.setAttribute('aria-modal', 'true');
      shell.setAttribute('aria-labelledby', 'dp-diag-title');

      const card = document.createElement('div');
      card.className = 'dp-diag-card';

      const head = document.createElement('div');
      head.className = 'dp-diag-head';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'dp-diag-title-wrap';

      const kicker = document.createElement('div');
      kicker.className = 'dp-diag-kicker';
      kicker.textContent = config.kicker || 'Notice';

      const title = document.createElement('h2');
      title.className = 'dp-diag-title';
      title.id = 'dp-diag-title';
      title.textContent = config.title;

      titleWrap.appendChild(kicker);
      titleWrap.appendChild(title);

      head.appendChild(titleWrap);

      if (config.showCloseButton) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'dp-diag-close';
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'Close dialog');
        closeBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
          </svg>
        `;
        closeBtn.addEventListener('click', () => finish(config.onCloseValue ?? null));
        head.appendChild(closeBtn);
      }

      const body = document.createElement('div');
      body.className = 'dp-diag-body';

      const copy = document.createElement('div');
      copy.className = 'dp-diag-copy';

      if (config.description) {
        const desc = document.createElement('p');
        desc.className = 'dp-diag-description';
        desc.textContent = config.description;
        copy.appendChild(desc);
      }

      if (config.text) {
        const text = document.createElement('p');
        text.className = 'dp-diag-text';
        text.textContent = config.text;
        copy.appendChild(text);
      }

      if (config.html) {
        const htmlWrap = document.createElement('div');
        htmlWrap.className = 'dp-diag-html';
        htmlWrap.innerHTML = config.html;
        copy.appendChild(htmlWrap);
      }

      if (config.link && config.link.href) {
        const linkRow = document.createElement('div');
        linkRow.className = 'dp-diag-link-row';
        const a = document.createElement('a');
        a.className = 'dp-diag-link';
        a.href = config.link.href;
        a.textContent = config.link.label || config.link.href;
        a.target = config.link.target || '_blank';
        a.rel = config.link.rel || 'noopener noreferrer';
        linkRow.appendChild(a);
        copy.appendChild(linkRow);
      }

      body.appendChild(copy);

      const footer = document.createElement('div');
      footer.className = 'dp-diag-footer';

      const cleanup = () => {
        document.removeEventListener('keydown', onKeydown, true);
        document.removeEventListener('focus', onFocus, true);
        if (config.preserveScroll) window.scrollTo(0, scrollY);
        root.remove();
        if (previousActive && typeof previousActive.focus === 'function') {
          try { previousActive.focus(); } catch (_) {}
        }
      };

      const finish = (value) => {
        cleanup();
        resolve(value);
      };

      const onKeydown = (e) => {
        if (e.key === 'Escape' && config.closeOnEscape) {
          e.preventDefault();
          finish(false);
          return;
        }

        if (e.key !== 'Tab') return;

        const focusable = root.querySelectorAll('button, a, input, textarea, select, [tabindex]:not([tabindex="-1"])');
        const list = Array.from(focusable).filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null);
        if (!list.length) return;

        const first = list[0];
        const last = list[list.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      };

      const onFocus = (e) => {
        if (!root.contains(e.target)) {
          const firstFocusable = root.querySelector('button:not([disabled]), a, [tabindex]:not([tabindex="-1"])');
          if (firstFocusable && typeof firstFocusable.focus === 'function') {
            firstFocusable.focus();
          }
        }
      };

      root.addEventListener('click', (e) => {
        const clickedBackdrop = e.target === root;
        if (clickedBackdrop && config.closeOnBackdrop) {
          finish(false);
        }
      });

      buttons.forEach((btn, index) => {
        const action = document.createElement('button');
        action.type = 'button';
        action.className = `dp-diag-action dp-diag-${btn.variant || 'secondary'}`;
        action.dataset.buttonId = btn.id;
        action.textContent = btn.label;
        action.disabled = !!btn.disabled;

        if (btn.icon) {
          const icon = document.createElement('span');
          icon.innerHTML = btn.icon;
          action.prepend(icon);
        }

        action.addEventListener('click', () => {
          if (btn.onClick && typeof btn.onClick === 'function') {
            const maybe = btn.onClick({ close: finish, root, button: btn });
            if (maybe === false) return;
            if (maybe && typeof maybe.then === 'function') {
              maybe.then(result => {
                if (result !== undefined) finish(result);
                else finish(btn.value);
              }).catch(() => finish(btn.value));
              return;
            }
          }
          finish(btn.value);
        });

        footer.appendChild(action);

        if (config.autofocus && (btn.autofocus || (!buttons.some(b => b.autofocus) && index === buttons.length - 1))) {
          requestAnimationFrame(() => action.focus());
        }
      });

      card.appendChild(head);
      card.appendChild(body);
      card.appendChild(footer);
      shell.appendChild(card);
      root.appendChild(shell);
      document.body.appendChild(root);

      document.addEventListener('keydown', onKeydown, true);
      document.addEventListener('focus', onFocus, true);

      if (!config.autofocus) {
        shell.setAttribute('tabindex', '-1');
        shell.focus();
      }
    });
  }

  function alert(options = {}) {
    return open({
      ...options,
      buttons: options.buttons || [
        { id: 'ok', label: 'OK', variant: 'primary', value: true, autofocus: true },
      ],
      closeOnBackdrop: options.closeOnBackdrop ?? true,
      closeOnEscape: options.closeOnEscape ?? true,
    });
  }

  function confirm(options = {}) {
    return open({
      ...options,
      buttons: options.buttons || [
        { id: 'cancel', label: options.cancelText || 'Cancel', variant: 'secondary', value: false },
        { id: 'ok', label: options.okText || 'Accept', variant: 'primary', value: true, autofocus: true },
      ],
    });
  }

  function promptLike(options = {}) {
    return open(options);
  }

  window.DPDiag = {
    open,
    alert,
    confirm,
    promptLike,
    close: closeExisting,
  };
})();