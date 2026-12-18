// dp-topbar.js
// Usage: ensure firebase is initialized globally (firebase, firebase.auth(), firebase.firestore())
// Then include in your HTML: <script src="/path/to/dp-topbar.js"></script>
// Use <dp-topbar></dp-topbar> anywhere in your pages.
//
// Legacy mode: on /legacy/* (and /es|ru|de|ja/legacy/*) the bar turns pitch black, hides everything
// except the logo and shows a "Return to the present" button (search, seasonal effects, DF$ and the
// hamburger are not rendered/initialised there).

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      width: 100%;
      font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial;
      --tb-r: 3px;
      --tb-bar-h: 56px;
      --tb-bg: var(--md-surface-container-low, var(--topbar-bg, #1f1f1f));
      --tb-text: var(--md-on-surface, var(--topbar-text, #e9e9e9));
      --tb-muted: var(--md-on-surface-variant, color-mix(in srgb, var(--tb-text) 68%, transparent));
      --tb-border: var(--md-outline-variant, var(--topbar-border, rgba(255, 255, 255, 0.08)));
      --tb-field: var(--md-surface-container-high, var(--chip-bg, rgba(255, 255, 255, 0.05)));
      --tb-pop: var(--md-surface-container, var(--dropdown-bg, #262626));
      --tb-accent: var(--accent, #a855f7);
      --tb-hover: color-mix(in srgb, var(--tb-text) 8%, transparent);
      --tb-focus: var(--focus-ring, rgba(168, 85, 247, 0.45));
      --tb-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    }

    :host { position: sticky; top: 0; z-index: 100; }
:host([webview]) { display: none !important; }

    * { box-sizing: border-box; }

    .bar {
      width: 100%;
      min-height: var(--tb-bar-h);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 16px;
      position: relative;
      z-index: 30;
      background: var(--tb-bg);
      color: var(--tb-text);
      border-bottom: 1px solid var(--tb-border);
    }

    .left { display: flex; align-items: stretch; align-self: stretch; gap: 8px; min-width: 0; flex: 0 0 auto; }
    .right { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 0 0 auto; }

    .center { flex: 1 1 auto; display: flex; justify-content: center; min-width: 0; max-width: 520px; margin-inline: 8px; }

    /* ---------- focus ---------- */
    .brand:focus-visible, .hamburger:focus-visible, .balance:focus-visible, .profile:focus-visible,
    .dropdown a:focus-visible, .dropdown button:focus-visible, .search-box:focus-within,
    .search-item:focus-visible, .icon-button:focus-visible, nav.nav a:focus-visible,
    .mobile-menu a:focus-visible, .search-back:focus-visible {
      outline: 2px solid var(--tb-focus);
      outline-offset: 2px;
    }

    /* ---------- brand ---------- */
    .brand {
      display: inline-flex; align-items: center; align-self: center; cursor: pointer;
      color: inherit; text-decoration: none; border-radius: var(--tb-r); padding: 4px; flex-shrink: 0;
      transition: background-color 140ms ease;
    }
    .brand:hover { background: var(--tb-hover); }
    .brand img { width: 34px; height: 34px; border-radius: var(--tb-r); object-fit: cover; border: 1px solid var(--tb-border); flex-shrink: 0; }

    /* ---------- desktop nav ---------- */
    nav.nav { display: flex; gap: 2px; align-items: stretch; align-self: stretch; min-width: 0; overflow: hidden; }
    nav.nav a {
      display: inline-flex; align-items: center; padding: 0 14px;
      color: var(--tb-muted); text-decoration: none; white-space: nowrap;
      font-weight: 700; font-size: 12.5px; letter-spacing: .08em; text-transform: uppercase;
      box-shadow: inset 0 -2px 0 transparent;
      transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
    }
    nav.nav a:hover { background: var(--tb-hover); color: var(--tb-text); }
    nav.nav a.active { color: var(--tb-text); box-shadow: inset 0 -2px 0 var(--tb-accent); }

    /* ---------- search ---------- */
    .search-shell { position: relative; width: min(100%, 520px); }

    .search-box {
      display: flex; align-items: center; gap: 10px; padding: 0 12px; min-height: 38px;
      border-radius: var(--tb-r); background: var(--tb-field); border: 1px solid var(--tb-border);
      transition: background-color 140ms ease, border-color 140ms ease;
    }
    .search-box:hover { border-color: color-mix(in srgb, var(--tb-text) 30%, transparent); }
    .search-box:focus-within { border-color: var(--tb-accent); }
    .search-box > svg { width: 16px; height: 16px; flex-shrink: 0; opacity: .72; }
    .search-box input {
      width: 100%; border: none; outline: none; background: transparent; color: inherit;
      font: inherit; font-size: 14px; min-width: 0; padding: 9px 0;
    }
    .search-box input::placeholder { color: inherit; opacity: .6; }

    .search-kbd {
      flex-shrink: 0; min-width: 20px; padding: 1px 6px; border-radius: 2px; text-align: center;
      border: 1px solid var(--tb-border); border-bottom-width: 2px; color: var(--tb-muted);
      font: 600 11px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; user-select: none;
    }
    .search-box:focus-within .search-kbd,
    .search-box input:not(:placeholder-shown) ~ .search-kbd { display: none; }
    @media (hover: none) { .search-kbd { display: none; } }

    .search-back {
      display: none; width: 36px; height: 36px; margin-left: -8px; padding: 0; border: 0;
      border-radius: var(--tb-r); background: transparent; color: inherit; cursor: pointer;
      place-items: center; flex-shrink: 0;
    }
    .search-back svg { width: 20px; height: 20px; }
    .search-back:hover { background: var(--tb-hover); }

    .search-dropdown {
      display: none; position: absolute; left: 0; right: 0; top: calc(100% + 6px);
      background: var(--tb-pop); color: var(--tb-text);
      border-radius: var(--tb-r); border: 1px solid var(--tb-border); box-shadow: var(--tb-shadow);
      padding: 6px; z-index: 60; overflow: hidden;
    }
    .search-dropdown.show { display: block; }

    .search-meta { padding: 6px 10px 8px; font-size: 12px; color: var(--tb-muted); user-select: none; }
    .search-hint { display: none; padding: 8px 10px 4px; font-size: 11px; line-height: 1.4; color: var(--tb-muted); user-select: none; }
    .search-hint.show { display: block; }

    .search-results {
      display: flex; flex-direction: column; gap: 2px; max-height: min(420px, 62vh);
      overflow-y: auto; overflow-x: hidden; scrollbar-width: thin;
      scrollbar-color: color-mix(in srgb, var(--tb-text) 30%, transparent) transparent;
    }

    .search-section {
      padding: 10px 10px 4px; font-size: 11px; font-weight: 700; letter-spacing: .12em;
      text-transform: uppercase; color: var(--tb-muted); display: flex; align-items: center; gap: 8px; user-select: none;
    }
    .search-section::after { content: ""; flex: 1; height: 1px; background: var(--tb-border); }

    .search-item {
      display: flex; align-items: center; gap: 12px; width: 100%; padding: 8px 10px;
      border: none; border-radius: var(--tb-r); background: transparent; color: inherit;
      text-align: left; cursor: pointer; font: inherit; flex-shrink: 0;
      box-shadow: inset 3px 0 0 transparent;
      transition: background-color 140ms ease, box-shadow 140ms ease;
    }
    .search-item:hover, .search-item:focus-visible { background: var(--tb-hover); box-shadow: inset 3px 0 0 var(--tb-accent); }

    .search-avatar-wrap { position: relative; width: 36px; height: 36px; flex-shrink: 0; }
    .search-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--tb-border); display: block; }
    .search-avatar-frame { position: absolute; inset: 0; background-size: cover; background-position: center; pointer-events: none; display: none; }

    .search-text { min-width: 0; display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; }
    .search-name { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .search-name .nm { overflow: hidden; text-overflow: ellipsis; }
    .search-name strong.hl { font-weight: 800; color: var(--tb-accent); }
    .search-email { font-size: 12px; color: var(--tb-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .search-badge {
      flex-shrink: 0; padding: 1px 6px; border-radius: 2px; font-size: 10px; font-weight: 800;
      letter-spacing: .06em; text-transform: uppercase; line-height: 1.5;
      background: color-mix(in srgb, #ef4444 22%, transparent); color: #fca5a5;
    }
    :host-context(body.light) .search-badge { color: #b91c1c; }

    .search-empty { padding: 14px 10px; font-size: 13px; color: var(--tb-muted); user-select: none; }
    .search-preset-list { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; border-top: 1px solid var(--tb-border); padding-top: 6px; }
    .search-preset-list .search-name { font-weight: 500; font-size: 13.5px; }
    .search-chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; padding: 0 4px; }
    .search-chip {
      display: inline-flex; align-items: center; padding: 6px 10px; border-radius: var(--tb-r);
      border: 1px solid var(--tb-border); background: var(--tb-field); color: inherit;
      font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: border-color 140ms ease;
    }
    .search-chip:hover { border-color: var(--tb-accent); }
    .search-preset-icon { width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--tb-muted); }
    .search-preset-icon svg { width: 20px; height: 20px; fill: currentColor !important; stroke: none; }

    /* ---------- buttons ---------- */
    .icon-button {
      display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0;
      background: transparent; border: 1px solid transparent; border-radius: var(--tb-r); color: inherit;
      cursor: pointer; flex-shrink: 0; transition: background-color 140ms ease;
    }
    .icon-button img { width: 20px; height: 20px; display: block; }
    .icon-button:hover { background: var(--tb-hover); }
    .mobile-only { display: none; }

    .hamburger {
      display: none; align-items: center; justify-content: center; align-self: center; width: 40px; height: 40px;
      background: transparent; border: 1px solid transparent; border-radius: var(--tb-r); color: inherit;
      padding: 0; margin: 0; appearance: none; -webkit-appearance: none; cursor: pointer; flex-shrink: 0;
      transition: background-color 140ms ease;
    }
    .hamburger:hover { background: var(--tb-hover); }
    .hamburger svg { width: 22px; height: 22px; display: block; }

    /* ---------- mobile drawer ---------- */
    .drawer-scrim {
      display: none; position: fixed; inset: 0; z-index: 44;
      background: color-mix(in srgb, #000 55%, transparent);
    }
    .drawer-scrim.show { display: block; }

    .mobile-menu {
      position: fixed; top: 0; bottom: 0; left: 0; width: min(80vw, 300px); z-index: 45;
      display: flex; flex-direction: column; gap: 2px; padding: 0 0 calc(12px + env(safe-area-inset-bottom, 0px));
      background: var(--tb-bg); color: var(--tb-text); border-right: 1px solid var(--tb-border);
      box-shadow: var(--tb-shadow); transform: translateX(-102%); visibility: hidden;
      transition: transform 200ms ease, visibility 0s linear 200ms; overflow-y: auto;
    }
    .mobile-menu.show { transform: none; visibility: visible; transition: transform 240ms cubic-bezier(.2, .8, .2, 1); }
    .drawer-head {
      display: flex; align-items: center; gap: 12px; padding: calc(12px + env(safe-area-inset-top, 0px)) 16px 12px;
      margin-bottom: 8px; border-bottom: 1px solid var(--tb-border); font-weight: 700; font-size: 14px;
    }
    .drawer-head img { width: 36px; height: 36px; border-radius: var(--tb-r); object-fit: cover; border: 1px solid var(--tb-border); }
    .mobile-menu a {
      color: var(--tb-muted); text-decoration: none; padding: 14px 16px; display: block; font-weight: 700; font-size: 14px;
      letter-spacing: .06em; text-transform: uppercase; box-shadow: inset 3px 0 0 transparent;
      transition: background-color 140ms ease;
    }
    .mobile-menu a:hover { background: var(--tb-hover); }
    .mobile-menu a.active { color: var(--tb-text); background: var(--tb-hover); box-shadow: inset 3px 0 0 var(--tb-accent); }

    /* ---------- balance / profile ---------- */
    .balance-wrap { position: relative; flex-shrink: 0; }
    .balance {
      display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 12px; min-height: 38px;
      border-radius: var(--tb-r); font-weight: 700; font-size: 13px; background: var(--tb-field);
      border: 1px solid var(--tb-border); min-width: 104px; cursor: pointer; user-select: none;
      transition: border-color 140ms ease;
    }
    .balance:hover { border-color: color-mix(in srgb, var(--tb-text) 30%, transparent); }
    .balance::after {
      content: ""; width: 7px; height: 7px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor;
      transform: rotate(45deg) translateY(-1px); opacity: .6; margin-left: 2px; flex-shrink: 0;
    }

    .profile {
      display: flex; align-items: center; gap: 10px; cursor: pointer; position: relative;
      padding: 5px 8px 5px 5px; border-radius: var(--tb-r); user-select: none; flex-shrink: 0;
      transition: background-color 140ms ease;
    }
    .profile:hover { background: var(--tb-hover); }
    .pfp {
      width: 36px; height: 36px; border-radius: 50%; background-repeat: no-repeat; background-size: 105%;
      background-position: center; border: 1px solid var(--tb-border); flex-shrink: 0; position: relative;
    }
    .pfp .migration-dot {
      position: absolute; top: -1px; right: -1px; width: 10px; height: 10px; border-radius: 50%;
      background: var(--tb-accent); border: 2px solid var(--tb-bg); display: none;
    }
    .pfp .migration-dot.show { display: block; }

    .pinfo { display: flex; flex-direction: column; line-height: 1.1; min-width: 100px; max-width: 200px; }
    .pinfo .name { font-weight: 700; font-size: 13px; display: flex; align-items: center; gap: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pinfo .small { display: none; font-size: 12px; color: var(--tb-muted); margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .verified-icon { width: 14px; height: 14px; object-fit: contain; flex-shrink: 0; }

    .dropdown {
      position: absolute; top: calc(100% + 6px); right: 0; min-width: 230px;
      border-radius: var(--tb-r); background: var(--tb-pop); color: var(--tb-text);
      box-shadow: var(--tb-shadow); border: 1px solid var(--tb-border); padding: 6px;
      display: none; flex-direction: column; gap: 2px; z-index: 40;
    }
    .dropdown.show { display: flex; }
    .dropdown a, .dropdown button {
      color: inherit; text-decoration: none; background: transparent; border: none; padding: 10px 12px; text-align: left;
      border-radius: var(--tb-r); cursor: pointer; font: inherit; font-size: 14px; line-height: 1.2;
      box-shadow: inset 3px 0 0 transparent; transition: background-color 140ms ease, box-shadow 140ms ease;
    }
    .dropdown a:hover, .dropdown button:hover { background: var(--tb-hover); box-shadow: inset 3px 0 0 var(--tb-accent); }
    .dropdown .migration-link { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .dropdown .migration-link .migrate-badge { color: var(--tb-accent); font-weight: 800; font-size: 15px; line-height: 1; margin-left: auto; }
    .dropdown a.disabled, .dropdown button.disabled { opacity: .6; cursor: not-allowed; pointer-events: none; }
    .dropdown .separator { height: 1px; margin: 4px 0; background: var(--tb-border); }
    .dropdown.left-align { right: auto; left: 0; }
    .dropdown.banned-menu > :not(#settings-link):not(#support-link):not(#logout-btn) { display: none !important; }

    .coin-dropdown-header { display: none; padding: 10px 12px 10px; border-bottom: 1px solid var(--tb-border); margin-bottom: 6px; }
    .coin-dropdown-label { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--tb-muted); }
    .coin-dropdown-value { margin-top: 4px; font-weight: 700; font-size: 16px; }

    /* ---------- profile preview (phones) ---------- */
    .dropdown .profile-preview {
      display: none; align-items: center; gap: 12px; width: 100%; padding: 12px 14px 14px; margin: 0 0 6px;
      border-bottom: 1px solid var(--tb-border); border-radius: var(--tb-r) var(--tb-r) 0 0; text-align: left;
      background: color-mix(in srgb, var(--tb-accent) 10%, transparent); box-shadow: none;
    }
    .dropdown .profile-preview:hover { box-shadow: none; background: color-mix(in srgb, var(--tb-accent) 16%, transparent); }
    .pp-avatar { position: relative; width: 52px; height: 52px; flex-shrink: 0; }
    .pp-pfp, .pp-frame { position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat; }
    .pp-pfp { border-radius: 50%; border: 1px solid var(--tb-border); }
    .pp-frame { pointer-events: none; }
    .pp-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 auto; }
    .pp-name { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 16px; line-height: 1.2; white-space: nowrap; overflow: hidden; }
    .pp-name .pp-name-text { overflow: hidden; text-overflow: ellipsis; }
    .pp-email { font-size: 12.5px; color: var(--tb-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .drawer-close {
      margin-left: auto; width: 40px; height: 40px; padding: 0; border: 0; border-radius: var(--tb-r);
      background: transparent; color: var(--tb-muted); cursor: pointer; display: grid; place-items: center; flex-shrink: 0;
      transition: background-color 140ms ease, transform 120ms ease;
    }
    .drawer-close svg { width: 20px; height: 20px; }
    .drawer-close:hover { background: var(--tb-hover); }
    .drawer-close:active { transform: scale(.9) rotate(90deg); }

    /* ---------- seasonal chip (own effects toggle) ---------- */
    .season {
      display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 10px; flex-shrink: 0; max-width: 230px;
      border-radius: var(--tb-r); cursor: pointer; color: inherit; font: 700 12px Inter, system-ui, sans-serif;
      border: 1px solid color-mix(in srgb, var(--tb-accent) 55%, var(--tb-border));
      background: color-mix(in srgb, var(--tb-accent) 14%, transparent);
      transition: background-color 140ms ease, opacity 140ms ease, transform 120ms ease;
    }
    .season[hidden] { display: none; }
    .season:hover { background: color-mix(in srgb, var(--tb-accent) 24%, transparent); }
    .season:active { transform: scale(.96); }
    .season:focus-visible { outline: 2px solid var(--tb-focus); outline-offset: 2px; }
    .season-emoji { font-size: 16px; line-height: 1; }
    .season-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .season[aria-pressed="false"] { opacity: .6; }
    .season[aria-pressed="false"] .season-emoji { filter: grayscale(1); }
    @media (max-width: 900px) { .season { height: 40px; padding: 0 8px; } .season-text { display: none; } }

    /* ---------- legacy "Return to the present" button (only shown on /legacy/*) ---------- */
    .legacy-return {
      display: none; align-items: center; justify-content: center; gap: 8px; flex-shrink: 0;
      padding: 10px 16px; border: 1px solid #6700B5; border-radius: 2px; background: #6700B5; color: #fff;
      font: 700 12.5px/16px Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      letter-spacing: .07em; text-transform: uppercase; text-decoration: none; white-space: nowrap; cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease, transform 120ms ease;
    }
    .legacy-return svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: square; stroke-linejoin: miter; flex-shrink: 0; }
    .legacy-return:hover { background: #8800EC; border-color: #8800EC; }
    .legacy-return:active { transform: scale(.98); }
    .legacy-return:focus-visible { outline: 2px solid #DCB8FF; outline-offset: 2px; }

    /* ---------- legacy pages (/legacy/*): pitch black, stripped down ---------- */
    :host([legacy]) {
      --tb-bar-h: 52px;
      --tb-bg: #000;
      --tb-text: #c58bd6;
      --tb-muted: #9a62ad;
      --tb-border: purple;
      --tb-accent: #a855f7;
      --tb-hover: rgba(128, 0, 128, 0.22);
      --tb-focus: rgba(168, 85, 247, 0.6);
      background: #000;
    }
    :host([legacy]) .bar { background: #000; }
    :host([legacy]) nav.nav,
    :host([legacy]) .hamburger,
    :host([legacy]) .drawer-scrim,
    :host([legacy]) .mobile-menu,
    :host([legacy]) .center,
    :host([legacy]) .balance-wrap,
    :host([legacy]) .season,
    :host([legacy]) .mobile-only,
    :host([legacy]) .profile { display: none !important; }
    :host([legacy]) .legacy-return { display: inline-flex; }
    @media (max-width: 900px) {
      :host([legacy]) .legacy-return { padding: 10px 12px; font-size: 11.5px; letter-spacing: .05em; }
    }

    /* ---------- motion ---------- */
    @keyframes tb-pop { from { opacity: 0; transform: translateY(-8px) scale(.96); } to { opacity: 1; transform: none; } }
    @keyframes tb-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @keyframes tb-slide-in { from { opacity: 0; transform: translateX(-14px); } to { opacity: 1; transform: none; } }
    @keyframes tb-fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes tb-search-in { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: none; } }
    @keyframes tb-avatar-pop { 0% { transform: scale(1); } 40% { transform: scale(.88); } 100% { transform: scale(1); } }

    .dropdown.show { transform-origin: top right; animation: tb-pop 170ms cubic-bezier(.2, .8, .2, 1); }
    .dropdown.left-align.show { transform-origin: top left; }
    .dropdown.show > * { animation: tb-rise 220ms cubic-bezier(.2, .8, .2, 1) both; }
    .dropdown.show > :nth-child(1) { animation-delay: 15ms; }
    .dropdown.show > :nth-child(2) { animation-delay: 40ms; }
    .dropdown.show > :nth-child(3) { animation-delay: 65ms; }
    .dropdown.show > :nth-child(4) { animation-delay: 90ms; }
    .dropdown.show > :nth-child(5) { animation-delay: 115ms; }
    .dropdown.show > :nth-child(6) { animation-delay: 140ms; }
    .dropdown.show > :nth-child(n+7) { animation-delay: 165ms; }

    .drawer-scrim.show { animation: tb-fade 200ms ease; }
    .mobile-menu.show a, .mobile-menu.show .drawer-head { animation: tb-slide-in 260ms cubic-bezier(.2, .8, .2, 1) both; }
    .mobile-menu.show a:nth-of-type(1) { animation-delay: 70ms; }
    .mobile-menu.show a:nth-of-type(2) { animation-delay: 110ms; }
    .mobile-menu.show a:nth-of-type(3) { animation-delay: 150ms; }
    .mobile-menu.show a:nth-of-type(4) { animation-delay: 190ms; }
    .mobile-menu.show a:nth-of-type(5) { animation-delay: 230ms; }
    .center.mobile-visible { animation: tb-search-in 200ms cubic-bezier(.2, .8, .2, 1); }

    /* press feedback */
    .icon-button, .hamburger, .brand, .balance, .search-item, .search-chip, .dropdown a, .dropdown button, .mobile-menu a {
      -webkit-tap-highlight-color: transparent;
    }
    .icon-button:active, .hamburger:active, .brand:active { transform: scale(.9); }
    .icon-button, .hamburger, .brand, .balance { transition: background-color 140ms ease, border-color 140ms ease, transform 120ms ease; }
    .balance:active { transform: scale(.96); }
    .profile:active .pfp { animation: tb-avatar-pop 220ms ease; }
    .dropdown a:active, .dropdown button:active, .mobile-menu a:active, .search-item:active {
      background: color-mix(in srgb, var(--tb-accent) 22%, transparent);
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }

    /* ======================= mobile (<= 900px) ======================= */
    @media (max-width: 900px) {
      .bar { padding: 0 8px; gap: 4px; }
      .mobile-only { display: inline-flex; }
      nav.nav { display: none; }
      .hamburger { display: inline-flex; }
      .pinfo, .balance { display: none; }
      .icon-button { width: 44px; height: 44px; }
      .profile { padding: 4px; }
      .right { gap: 0; }

      .center { display: none; }
      .center.mobile-visible {
        display: flex; flex-direction: column; justify-content: flex-start;
        position: fixed; inset: 0; z-index: 60; max-width: none; margin: 0;
        padding: calc(8px + env(safe-area-inset-top, 0px)) 8px calc(8px + env(safe-area-inset-bottom, 0px));
        background: var(--tb-bg); color: var(--tb-text);
      }
      .center.mobile-visible .search-shell { width: 100%; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
      .center.mobile-visible .search-box { min-height: 46px; }
      .center.mobile-visible .search-box > svg, .center.mobile-visible .search-kbd { display: none; }
      .center.mobile-visible .search-box input { font-size: 16px; } /* >=16px stops iOS zoom-on-focus */
      .center.mobile-visible .search-back { display: grid; }
      .center.mobile-visible .search-dropdown {
        position: static; margin-top: 8px; flex: 1 1 auto; min-height: 0; background: transparent;
        border: 0; box-shadow: none; padding: 0; overflow-y: auto;
      }
      .center.mobile-visible .search-results { max-height: none; overflow: visible; }
      .center.mobile-visible .search-item { padding: 10px; }

      .dropdown, .dropdown.left-align, #coin-dropdown {
        position: fixed; top: calc(var(--tb-bar-h) + 4px); right: 8px; left: auto;
        width: min(320px, calc(100vw - 16px)); max-height: calc(100vh - var(--tb-bar-h) - 16px); overflow-y: auto;
      }
      .dropdown a, .dropdown button { padding: 13px 14px; }
      .coin-dropdown-header { display: block; }
      .dropdown .profile-preview:not([hidden]) { display: flex; }
    }
  </style>

  <div class="bar" role="navigation" aria-label="Topbar">
    <div class="left">
      <a class="brand" id="brand" href="/home" aria-label="Go to home">
        <img id="brand-logo" src="/org-owner.jpg" alt="Platform logo">
      </a>

      <nav class="nav" id="nav" aria-label="Main navigation">
        <a href="/home" data-target="/home">Home</a>
        <a href="/ugc/posts" data-target="/ugc/posts">Posts</a>
        <a href="/creator/dashboard" data-target="/creator/dashboard">Create</a>
        <a href="/marketplace" data-target="/marketplace">Marketplace</a>
        <a href="/chat" data-target="/chat">Chats</a>
      </nav>

      <button class="hamburger" id="hamburger" aria-label="Open menu" aria-haspopup="true" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </button>

      <div class="drawer-scrim" id="drawer-scrim"></div>

      <div class="mobile-menu" id="mobile-menu" role="menu" aria-hidden="true">
        <div class="drawer-head"><img src="/org-owner.jpg" alt=""><span>DarkPurpleOF's Website</span><button class="drawer-close" id="drawer-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>
        <a href="/home" data-target="/home">Home</a>
        <a href="/ugc/posts" data-target="/ugc/posts">Posts</a>
        <a href="/creator/dashboard" data-target="/creator/dashboard">Create</a>
        <a href="/marketplace" data-target="/marketplace">Marketplace</a>
        <a href="/chat" data-target="/chat">Chats</a>
      </div>
    </div>

    <div class="center">
      <div class="search-shell" id="search-shell">
        <div class="search-box" id="search-box">
          <button class="search-back" id="search-back" type="button" aria-label="Back">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>
          </button>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z"></path>
          </svg>
          <input id="top-search-input" type="text" placeholder="Search users and friends" autocomplete="off" spellcheck="false" aria-label="Search users and friends" aria-keyshortcuts="/">
          <kbd class="search-kbd" aria-hidden="true">/</kbd>
        </div>
        <div class="search-dropdown" id="search-dropdown" aria-hidden="true">
          <div class="search-meta" id="search-meta">Search users</div>
          <div class="search-results" id="search-results"></div>
          <div class="search-hint" id="search-hint">To look up posts, marketplace and more, press ⏎</div>
        </div>
      </div>
    </div>

    <div class="right">
      <a class="legacy-return" id="legacy-return" href="/home">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        <span id="legacy-return-text">Return to the present</span>
      </a>
      <button class="season" id="season-chip" type="button" hidden aria-pressed="true"><span class="season-emoji" id="season-emoji" aria-hidden="true"></span><span class="season-text" id="season-text"></span></button>
      <button class="icon-button mobile-only" id="mobile-search-btn" type="button" aria-label="Open search">
        <img src="/assets/search.png" alt="Search icon">
      </button>
      <div class="balance-wrap">
        <button class="icon-button mobile-only" id="mobile-coin-btn" type="button" aria-label="Open DF options">
          <img src="/assets/df.png" alt="DF icon">
        </button>
        <div class="balance" id="coin-display" tabindex="0" aria-haspopup="true" aria-expanded="false">DF$ 0</div>
        <div class="dropdown left-align" id="coin-dropdown" role="menu" aria-hidden="true">
          <div class="coin-dropdown-header">
            <div class="coin-dropdown-label">Balance</div>
            <div class="coin-dropdown-value" id="coin-balance-summary">DF$ 0</div>
          </div>
          <a id="redeem-link" href="/redeem">Redeem DarkPurpleOF's Website codes</a>
          <a id="gifts-link" href="/gifts">My Gifts</a>
          <a id="trans-link" href="/transactions">My transactions</a>
        </div>
      </div>

      <div class="profile" id="profile-area" tabindex="0" aria-haspopup="true" aria-expanded="false">
        <div class="pfp" id="top-pfp" style="background-image: url('/org-owner.jpg')">
          <span class="migration-dot" id="migration-dot" aria-hidden="true"></span>
        </div>
        <div class="pinfo">
          <div class="name" id="top-name">Not signed in</div>
          <div class="small" id="top-email"></div>
        </div>

        <div class="dropdown" id="profile-dropdown" role="menu" aria-hidden="true">
          <button class="profile-preview" id="profile-preview" type="button" hidden>
            <span class="pp-avatar"><span class="pp-pfp" id="pp-pfp"></span><span class="pp-frame" id="pp-frame"></span></span>
            <span class="pp-text">
              <span class="pp-name" id="pp-name"></span>
              <span class="pp-email" id="pp-email"></span>
            </span>
          </button>
          <a id="login-link" href="/login" style="display:none;">Login</a>
          <a id="settings-link" href="/my/account">Settings</a>
          <a id="migrate-link" href="/migrate" class="migration-link" style="display:none;">
            <span class="migrate-label">Migrate Account</span>
            <span class="migrate-badge">!</span>
          </a>
          <a id="connections-link" href="/connections">Connections</a>
          <a id="support-link" href="/support">Support</a>
          <a id="manage-blocked" href="/manageblockedusers">Manage Blocked Users</a>
          <a id="beta-link" href="/creator/beta-features">Beta Program</a>
          <button id="fx-toggle" type="button" hidden></button>
          <div id="profile-separator" class="separator" style="display:none;"></div>
          <a id="edit-profile" href="/profile" style="display:none;">Edit Profile</a>
          <button id="logout-btn" style="display:none;">Logout</button>
        </div>
      </div>
    </div>
  </div>
`;

// ---------------------------------------------------------------------------
// Search helpers, ported from the Android UserSearchActivity (norm / Matcher / parseUser)
// ---------------------------------------------------------------------------
const SEARCH_EMAIL_RX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const SEARCH_NAME_KEYS = ['display name', 'display_name', 'displayName', 'username'];
const SEARCH_DEFAULT_PFP = '/org-owner.jpg';
const SEARCH_MAX_FRIENDS = 5;
const SEARCH_MAX_USERS = 8;
const SEARCH_RX_MARKS = /\p{Mn}+/gu;
const SEARCH_RX_NON_WORD = /[^\p{L}\p{N}]+/gu;

/** Unicode-safe normalisation: lowercase, strips Latin accents only (kana/Cyrillic untouched), punctuation -> space. */
function searchNorm(value) {
  const s = String(value || '');
  if (!s) return '';
  if (/^[\x00-\x7f]*$/.test(s)) return s.toLowerCase().replace(SEARCH_RX_NON_WORD, ' ').trim();
  let out = '';
  for (const ch of s) out += ch.codePointAt(0) < 0x250 ? ch.normalize('NFD') : ch;
  return out.toLowerCase().replace(SEARCH_RX_MARKS, '').replace(SEARCH_RX_NON_WORD, ' ').trim();
}

/** true when the edit distance between a and b is <= 1 */
function searchNear(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; } else {
      if (++edits > 1) return false;
      if (a.length > b.length) i++;
      else if (a.length < b.length) j++;
      else { i++; j++; }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

class SearchMatcher {
  constructor(raw) {
    this.q = searchNorm(raw);
    this.tokens = this.q.split(' ').filter(Boolean);
    this.isEmpty = this.tokens.length === 0;
  }

  /** All arguments must already be normalised with searchNorm. Secondary fields count half. */
  scoreN(primary, ...secondary) {
    if (this.isEmpty) return 0;
    let best = this._scoreText(primary);
    for (const s of secondary) if (s) best = Math.max(best, Math.floor(this._scoreText(s) / 2));
    return best;
  }

  _scoreText(t) {
    const q = this.q;
    if (!t) return 0;
    if (t === q) return 1000;
    if (t.startsWith(q)) return 800;
    if (t.includes(' ' + q)) return 600;
    if (t.includes(q)) return 400;
    let fuzzy = false;
    let words = null;
    for (const tok of this.tokens) {
      if (t.includes(tok)) continue;
      if (tok.length >= 4) {
        words = words || t.split(' ');
        if (words.some(w => searchNear(w, tok) || (w.length > tok.length && searchNear(w.slice(0, tok.length), tok)))) {
          fuzzy = true;
          continue;
        }
      }
      return 0;
    }
    return fuzzy ? 100 : 300;
  }
}

function searchRank(items, matcher, score, name) {
  return items
    .map(item => ({ item, s: score(item) }))
    .filter(x => x.s > 0)
    .sort((a, b) => (b.s - a.s) || name(a.item).toLowerCase().localeCompare(name(b.item).toLowerCase()))
    .map(x => x.item);
}

function searchParseUser(doc) {
  const data = (doc && typeof doc.data === 'function' ? doc.data() : null) || {};
  let name = '';
  for (const key of SEARCH_NAME_KEYS) {
    const v = data[key];
    if (typeof v === 'string' && v.trim()) { name = v.trim(); break; }
  }
  if (!name) return null;
  const lower = name.toLowerCase();
  if (lower === '[content deleted]' || lower === '[contenido eliminado]') return null;
  if (lower.startsWith('https://')) return null;
  const photo = typeof data.profile_picture === 'string' ? data.profile_picture.trim() : '';
  const frame = typeof data.profile_picture_frame === 'string' ? data.profile_picture_frame.trim() : '';
  return {
    email: doc.id,
    displayName: name,
    photoUrl: photo || SEARCH_DEFAULT_PFP,
    verified: data.is_verified === true,
    frame: frame || null,
    nName: searchNorm(name),
    isPrivate: data.isProfilePublic === false || data.is_profile_public === false,
    blockedList: [].concat(data.blockedUsers || [], data.blocked_users || []).filter(e => typeof e === 'string').map(e => e.toLowerCase())
  };
}

// Only genuine locale prefixes. A bare /[a-z]{2}/ test also matched /my/account, /ai/..., etc.
const LOCALE_PATH_RX = /^\/(es|ru|de|ja)(?=\/|$)/;
// Pages that must never be redirected away from: the page itself sends the user on once signed in.
const LOCALE_REDIRECT_SKIP = ['/login', '/signup', '/register', '/logout', '/reactivate'];
// Legacy pages: /legacy/*, optionally behind a locale prefix
const LEGACY_PATH_RX = /^\/(?:(?:es|ru|de|ja)\/)?legacy(?:\/|$)/;

const SUPPORTED_LOCALES = ['en', 'es', 'ru', 'de', 'ja'];
const LOCALE_FALLBACK = 'en';
const LOCALE_ROUTE_PREFIX = {
  en: '',
  es: '/es',
  ru: '/ru',
  de: '/de',
  ja: '/ja'
};

const LOCALE_STRINGS = {
  en: {
    brandAria: 'Go to home',
    returnPresent: 'Return to the present',
    mobileSearchAria: 'Open search',
    mobileCoinAria: 'Open DF options',
    coinAria: 'Open DF options',
    searchPlaceholder: 'Search users and friends',
    searchDiscoverHint: 'To look up posts, marketplace and more, press ⏎',
    searchUsers: 'Search users',
    searchSearching: 'Searching...',
    searchUnavailable: 'Search unavailable',
    noResults: 'No results',
    foundResults: 'Found {count} result{s}',
    searchPresetMarketplace: '{query} in Marketplace',
    searchPresetPosts: '{query} in Posts',
    searchPresetDevMarketplace: '{query} in Development Marketplace',
    searchPresetSettings: '{query} in Settings',
    searchPresetPlaygroundsFlags: '{query} in Playgrounds Flags',
    navHome: 'Home',
    navPosts: 'Posts',
    navCreate: 'Create',
    navMarketplace: 'Marketplace',
    navChats: 'Chats',
    login: 'Login',
    settings: 'Settings',
    migrateAccount: 'Migrate Account',
    connections: 'Connections',
    support: 'Support',
    manageBlocked: 'Manage Blocked Users',
    beta: 'Beta Program',
    editProfile: 'Edit Profile',
    logout: 'Logout',
    redeem: "Redeem DarkPurpleOF's Website codes",
    transactions: 'My transactions',
    balanceLabel: 'Balance',
    myGifts: 'My Gifts',
    termsTitle: 'Updated Terms of Service',
    termsIntro: 'The Terms of Service have changed. You need to accept the latest version to keep using the site.',
    termsConfirm: 'By accepting, you confirm that you agree to the current terms and can continue.',
    termsReadMore: 'Read the full Terms of Service',
    acceptButton: 'Accept',
    declineButton: 'Decline',
    signedOutName: 'Not signed in',
    noUsersFoundFor: 'No users found for "{query}"',
    sectionFriends: 'Friends',
    sectionUsers: 'Users',
    badgeBlocked: 'Blocked',
    badgeBanned: 'Banned',
    backAria: 'Back',
    closeAria: 'Close'
  },
  es: {
    brandAria: 'Ir a inicio',
    returnPresent: 'Volver al presente',
    mobileSearchAria: 'Abrir búsqueda',
    mobileCoinAria: 'Abrir opciones DF',
    coinAria: 'Abrir opciones DF',
    searchPlaceholder: 'Buscar usuarios y amigos',
    searchDiscoverHint: 'Para buscar publicaciones, marketplace y más, presiona ⏎',
    searchUsers: 'Buscar usuarios',
    searchSearching: 'Buscando...',
    searchUnavailable: 'Búsqueda no disponible',
    noResults: 'Sin resultados',
    foundResults: 'Encontrado {count} resultado{s}',
    searchPresetMarketplace: '{query} en Marketplace',
    searchPresetPosts: '{query} en Publicaciones',
    searchPresetDevMarketplace: '{query} en Marketplace de desarrollo',
    searchPresetSettings: '{query} en Ajustes',
    searchPresetPlaygroundsFlags: '{query} en Playgrounds Flags',
    navHome: 'Inicio',
    navPosts: 'Publicaciones',
    navCreate: 'Crear',
    navMarketplace: 'Marketplace',
    navChats: 'Chats',
    login: 'Iniciar sesión',
    settings: 'Ajustes',
    migrateAccount: 'Migrar cuenta',
    connections: 'Conexiones',
    support: 'Soporte',
    manageBlocked: 'Gestionar usuarios bloqueados',
    beta: 'Programa beta',
    editProfile: 'Editar perfil',
    logout: 'Cerrar sesión',
    redeem: 'Canjear códigos del sitio',
    transactions: 'Mis transacciones',
    myGifts: 'Mis regalos',
    balanceLabel: 'Saldo',
    termsTitle: 'Términos de servicio actualizados',
    termsIntro: 'Los Términos de Servicio han cambiado. Debes aceptar la versión más reciente para seguir usando el sitio.',
    termsConfirm: 'Al aceptar, confirmas que estás de acuerdo con los términos actuales y puedes continuar.',
    termsReadMore: 'Lee los Términos de Servicio completos',
    acceptButton: 'Aceptar',
    declineButton: 'Rechazar',
    signedOutName: 'No has iniciado sesión',
    noUsersFoundFor: 'No se encontraron usuarios para "{query}"',
    sectionFriends: 'Amigos',
    sectionUsers: 'Usuarios',
    badgeBlocked: 'Bloqueado',
    badgeBanned: 'Baneado',
    backAria: 'Atrás',
    closeAria: 'Cerrar'
  },
  ru: {
    brandAria: 'Перейти на главную',
    returnPresent: 'Вернуться в настоящее',
    mobileSearchAria: 'Открыть поиск',
    mobileCoinAria: 'Открыть DF опции',
    coinAria: 'Открыть DF опции',
    searchPlaceholder: 'Поиск пользователей и друзей',
    searchDiscoverHint: 'Чтобы искать посты, маркетплейс и другое, нажмите ⏎',
    searchUsers: 'Поиск пользователей',
    searchSearching: 'Поиск...',
    searchUnavailable: 'Поиск недоступен',
    noResults: 'Нет результатов',
    foundResults: 'Найдено {count} результатов',
    searchPresetMarketplace: '{query} в Marketplace',
    searchPresetPosts: '{query} в Постах',
    searchPresetDevMarketplace: '{query} в Marketplace для разработчиков',
    searchPresetSettings: '{query} в Настройках',
    searchPresetPlaygroundsFlags: '{query} в Playgrounds Flags',
    navHome: 'Главная',
    navPosts: 'Посты',
    navCreate: 'Создать',
    navMarketplace: 'Маркетплейс',
    navChats: 'Чаты',
    login: 'Войти',
    settings: 'Настройки',
    migrateAccount: 'Перенести аккаунт',
    connections: 'Связи',
    support: 'Поддержка',
    manageBlocked: 'Управление заблокированными',
    beta: 'Бета-программа',
    editProfile: 'Редактировать профиль',
    logout: 'Выйти',
    redeem: 'Обменять коды сайта',
    transactions: 'Мои транзакции',
    myGifts: 'Мои подарки',
    balanceLabel: 'Баланс',
    termsTitle: 'Обновлённые Условия использования',
    termsIntro: 'Условия использования изменились. Необходимо принять последнюю версию, чтобы продолжать пользоваться сайтом.',
    termsConfirm: 'Приняв, вы подтверждаете согласие с текущими условиями и можете продолжить.',
    termsReadMore: 'Прочитать полные Условия использования',
    acceptButton: 'Принять',
    declineButton: 'Отклонить',
    signedOutName: 'Не вошли в систему',
    noUsersFoundFor: 'Пользователей не найдено для "{query}"',
    sectionFriends: 'Друзья',
    sectionUsers: 'Пользователи',
    badgeBlocked: 'Заблокирован',
    badgeBanned: 'Забанен',
    backAria: 'Назад',
    closeAria: 'Закрыть'
  },
  de: {
    brandAria: 'Zur Startseite',
    returnPresent: 'Zurück in die Gegenwart',
    mobileSearchAria: 'Suche öffnen',
    mobileCoinAria: 'DF-Optionen öffnen',
    coinAria: 'DF-Optionen öffnen',
    searchPlaceholder: 'Benutzer und Freunde suchen',
    searchDiscoverHint: 'Um Beiträge, Marketplace und mehr zu suchen, drücke ⏎',
    searchUsers: 'Benutzer suchen',
    searchSearching: 'Suche...',
    searchUnavailable: 'Suche nicht verfügbar',
    noResults: 'Keine Ergebnisse',
    foundResults: '{count} Ergebnis{s} gefunden',
    searchPresetMarketplace: '{query} im Marketplace',
    searchPresetPosts: '{query} in Beiträgen',
    searchPresetDevMarketplace: '{query} im Entwicklungs-Marketplace',
    searchPresetSettings: '{query} in Einstellungen',
    searchPresetPlaygroundsFlags: '{query} in Playgrounds Flags',
    navHome: 'Start',
    navPosts: 'Beiträge',
    navCreate: 'Erstellen',
    navMarketplace: 'Marketplace',
    navChats: 'Chats',
    login: 'Anmelden',
    settings: 'Einstellungen',
    migrateAccount: 'Konto migrieren',
    connections: 'Verbindungen',
    support: 'Support',
    manageBlocked: 'Blockierte Benutzer verwalten',
    beta: 'Beta-Programm',
    editProfile: 'Profil bearbeiten',
    logout: 'Abmelden',
    redeem: 'Website-Codes einlösen',
    transactions: 'Meine Transaktionen',
    myGifts: 'Meine Geschenke',
    balanceLabel: 'Kontostand',
    termsTitle: 'Aktualisierte Nutzungsbedingungen',
    termsIntro: 'Die Nutzungsbedingungen wurden geändert. Du musst die neueste Version akzeptieren, um die Seite weiterhin nutzen zu können.',
    termsConfirm: 'Durch Akzeptieren bestätigst du, dass du den aktuellen Bedingungen zustimmst und fortfahren kannst.',
    termsReadMore: 'Lies die vollständigen Nutzungsbedingungen',
    acceptButton: 'Akzeptieren',
    declineButton: 'Ablehnen',
    signedOutName: 'Nicht angemeldet',
    noUsersFoundFor: 'Für "{query}" wurden keine Nutzer gefunden',
    sectionFriends: 'Freunde',
    sectionUsers: 'Benutzer',
    badgeBlocked: 'Blockiert',
    badgeBanned: 'Gesperrt',
    backAria: 'Zurück',
    closeAria: 'Schließen'
  },
  ja: {
    brandAria: 'ホームへ移動',
    returnPresent: '現在に戻る',
    mobileSearchAria: '検索を開く',
    mobileCoinAria: 'DFオプションを開く',
    coinAria: 'DFオプションを開く',
    searchPlaceholder: 'ユーザーと友だちを検索',
    searchDiscoverHint: '投稿、マーケットプレイスなどを検索するには ⏎ を押してください',
    searchUsers: 'ユーザーを検索',
    searchSearching: '検索中...',
    searchUnavailable: '検索できません',
    noResults: '結果がありません',
    foundResults: '{count}件の結果',
    searchPresetMarketplace: '{query} をマーケットプレイスで',
    searchPresetPosts: '{query} を投稿で',
    searchPresetDevMarketplace: '{query} を開発マーケットプレイスで',
    searchPresetSettings: '{query} を設定で',
    searchPresetPlaygroundsFlags: '{query} を Playgrounds Flags で',
    navHome: 'ホーム',
    navPosts: '投稿',
    navCreate: '作成',
    navMarketplace: 'マーケットプレイス',
    navChats: 'チャット',
    login: 'ログイン',
    settings: '設定',
    migrateAccount: 'アカウントを移行',
    connections: 'つながり',
    support: 'サポート',
    manageBlocked: 'ブロックユーザー管理',
    beta: 'ベータプログラム',
    editProfile: 'プロフィール編集',
    logout: 'ログアウト',
    redeem: 'サイトコードを交換',
    transactions: 'マイトランザクション',
    myGifts: 'マイギフト',
    balanceLabel: '残高',
    termsTitle: '利用規約が更新されました',
    termsIntro: '利用規約が変更されました。サイトの利用を継続するには最新バージョンに同意する必要があります。',
    termsConfirm: '同意することで、現在の利用規約に同意し、続行できることを確認します。',
    termsReadMore: '利用規約全文を読む',
    acceptButton: '同意する',
    declineButton: '拒否する',
    signedOutName: 'ログインしていません',
    noUsersFoundFor: '「{query}」のユーザーは見つかりませんでした',
    sectionFriends: '友だち',
    sectionUsers: 'ユーザー',
    badgeBlocked: 'ブロック済み',
    badgeBanned: '停止中',
    backAria: '戻る',
    closeAria: '閉じる'
  }
};

// Ensure the ProfileBottomSheet module is loaded so `window.ProfileBottomSheet` is available.
(async () => {
  if (typeof window.ProfileBottomSheet === 'undefined') {
    try {
      await import('/dp-profile-sheet.js');
    } catch (err) {
      console.warn('Could not load /dp-profile-sheet.js', err);
    }
  }
})();

// ---------------------------------------------------------------------------
// Seasonal themes (holidays, birthdays). Lives in the topbar so every page gets it:
//  - sets html[data-season] + the accent/brand CSS variables (dark and light) and the topbar's own accent
//  - draws a decoration strip and a particle canvas, with its own on/off toggle (chip + profile menu)
// On http://development.darkpurpleof.local:8000/ pick one with ?theme=<id>|off (and ?date=YYYY-MM-DD);
// everywhere else it follows the real date plus the signed-in user's birth_date / region.
// ---------------------------------------------------------------------------
const DPSeasonal = (() => {
  const DEV = location.hostname === 'development.darkpurpleof.local' && location.port === '8000';
  const qs = new URLSearchParams(location.search);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const FX_KEY = 'dp-season-fx';
  let today = new Date();
  const dp = DEV && /^(\d{4})-(\d{2})-(\d{2})$/.exec(qs.get('date') || '');
  if (dp) today = new Date(+dp[1], +dp[2] - 1, +dp[3], 12);
  let userBday = false, userName = '', userRegion = '';

    const RAINBOW = ['#ff5252', '#ffd740', '#ff80ab', '#40c4ff', '#e040fb', '#ff9100'];
    // c: v vivid, d deep, t tint, p pale, h hero end, s/sd/sp secondary accent (mid/deep/pale)
    const THEMES = {
      christmas: { e: '🎅', title: { en: 'Merry Christmas', es: 'Feliz Navidad', ru: 'С Рождеством', de: 'Frohe Weihnachten', ja: 'メリークリスマス' },
        c: { v: '#d32f2f', d: '#8e1c1c', t: '#ffb3ab', p: '#ffe3df', h: '#3b0a0a', s: '#f9a825', sd: '#8a5a00', sp: '#fff3c4' },
        fx: [{ k: 'snow' }, { k: 'emoji', g: ['⭐', '🎁', '🔔'], d: 'down', n: 6 }] },
      newyear: { e: '🎆', title: { en: 'Happy New Year', es: 'Feliz Año Nuevo', ru: 'С Новым годом', de: 'Frohes neues Jahr', ja: 'あけましておめでとうございます' },
        c: { v: '#c9961a', d: '#7a5a0a', t: '#ffe08a', p: '#fff4cf', h: '#2a1f05', s: '#8d6e63', sd: '#5d4037', sp: '#f5e6df' },
        col: ['#ffd54f', '#fff3c4', '#c0c0c0', '#ffffff'], fx: [{ k: 'fireworks' }, { k: 'confetti' }] },
      valentines: { e: '💖', title: { en: "Happy Valentine's Day", es: 'Feliz Día de San Valentín', ru: 'С Днём святого Валентина', de: 'Alles Gute zum Valentinstag', ja: 'ハッピーバレンタイン' },
        c: { v: '#e91e63', d: '#a0124a', t: '#ffb1cf', p: '#ffe0ec', h: '#3a0720', s: '#ad1457', sd: '#7b0f3f', sp: '#ffd9e8' },
        fx: [{ k: 'emoji', g: ['💖', '💗', '💘', '💕'], d: 'up', n: 26 }] },
      easter: { e: '🐣', title: { en: 'Happy Easter', es: 'Felices Pascuas', ru: 'С Пасхой', de: 'Frohe Ostern', ja: 'ハッピーイースター' },
        c: { v: '#d65db1', d: '#8a2f72', t: '#ffc2ea', p: '#ffe6f6', h: '#2d1030', s: '#f9a825', sd: '#8a5a00', sp: '#fff3c4' },
        fx: [{ k: 'emoji', g: ['🥚', '🌸', '🐣', '🐰'], d: 'down', n: 20 }] },
      halloween: { e: '🎃', title: { en: 'Happy Halloween', es: 'Feliz Halloween', ru: 'Счастливого Хэллоуина', de: 'Frohes Halloween', ja: 'ハッピーハロウィン' },
        c: { v: '#f57c00', d: '#a24e00', t: '#ffc180', p: '#ffe9d1', h: '#1d1030', s: '#7e57c2', sd: '#4a2c85', sp: '#e8dcff' },
        fx: [{ k: 'emoji', g: ['👻', '🦇'], d: 'up', n: 12 }, { k: 'emoji', g: ['🎃', '🍂'], d: 'down', n: 12 }] },
      birthday: { e: '🎂', title: { en: 'Happy birthday', es: 'Feliz cumpleaños', ru: 'С днём рождения', de: 'Alles Gute zum Geburtstag', ja: 'お誕生日おめでとうございます' },
        c: { v: '#e040fb', d: '#8a1fa0', t: '#f3b3ff', p: '#fbe3ff', h: '#35073f', s: '#ffa000', sd: '#8a5700', sp: '#fff0c9' },
        col: RAINBOW, fx: [{ k: 'confetti' }, { k: 'emoji', g: ['🎈'], d: 'up', n: 12 }, { k: 'fireworks' }] },
      independence: { e: '🎆', regions: ['US'], title: { en: 'Happy Independence Day', es: 'Feliz Día de la Independencia', ru: 'С Днём независимости', de: 'Schönen Unabhängigkeitstag', ja: '独立記念日おめでとう' },
        c: { v: '#2f5fd0', d: '#14307a', t: '#b3c8ff', p: '#e3ecff', h: '#0b1535', s: '#d32f2f', sd: '#8e1c1c', sp: '#ffe3df' },
        col: ['#ff5252', '#ffffff', '#4d8dff'], fx: [{ k: 'fireworks' }, { k: 'confetti' }] },
      thanksgiving: { e: '🦃', regions: ['US'], title: { en: 'Happy Thanksgiving', es: 'Feliz Día de Acción de Gracias', ru: 'С Днём благодарения', de: 'Frohes Thanksgiving', ja: '感謝祭おめでとう' },
        c: { v: '#d9731a', d: '#8a4208', t: '#ffc999', p: '#ffe8d4', h: '#2b1405', s: '#8d4b2f', sd: '#5c2f1c', sp: '#f5e0d6' },
        fx: [{ k: 'emoji', g: ['🍂', '🍁', '🦃', '🥧'], d: 'down', n: 20 }] },
      canada: { e: '🍁', regions: ['CA'], title: { en: 'Happy Canada Day', es: 'Feliz Día de Canadá', ru: 'С Днём Канады', de: 'Alles Gute zum Kanada-Tag', ja: 'カナダデーおめでとう' },
        c: { v: '#e53935', d: '#9a1b1b', t: '#ffb4b0', p: '#ffe5e3', h: '#330909', s: '#b71c1c', sd: '#7f1010', sp: '#ffe3df' },
        col: ['#ff5252', '#ffffff'], fx: [{ k: 'emoji', g: ['🍁'], d: 'down', n: 22 }, { k: 'fireworks' }] },
      bastille: { e: '🥖', regions: ['FR'], title: { en: 'Happy Bastille Day', es: 'Feliz Día de la Bastilla', ru: 'С Днём взятия Бастилии', de: 'Schönen Nationalfeiertag', ja: 'パリ祭おめでとう' },
        c: { v: '#3055c9', d: '#17307f', t: '#b8c8ff', p: '#e6ecff', h: '#0c1538', s: '#d32f2f', sd: '#8e1c1c', sp: '#ffe3df' },
        col: ['#4d73ff', '#ffffff', '#ff5252'], fx: [{ k: 'fireworks' }, { k: 'emoji', g: ['🥖', '🥐'], d: 'down', n: 8 }] },
      cinco: { e: '🎉', regions: ['MX', 'US'], title: { en: 'Happy Cinco de Mayo', es: '¡Feliz Cinco de Mayo', ru: 'С Синко де Майо', de: 'Frohen Cinco de Mayo', ja: 'シンコ・デ・マヨおめでとう' },
        c: { v: '#e4572e', d: '#9c2d12', t: '#ffb9a3', p: '#ffe5dc', h: '#33120a', s: '#fbc02d', sd: '#8a6500', sp: '#fff3c4' },
        col: RAINBOW, fx: [{ k: 'confetti' }, { k: 'emoji', g: ['🌮', '🎉', '🌶️'], d: 'up', n: 14 }] },
      lunar: { e: '🧧', title: { en: 'Happy Lunar New Year', es: 'Feliz Año Nuevo Lunar', ru: 'С Лунным Новым годом', de: 'Frohes Neujahrsfest', ja: '春節おめでとうございます' },
        c: { v: '#e02424', d: '#8f1111', t: '#ffcf70', p: '#fff1cc', h: '#3a0505', s: '#f9a825', sd: '#8a5a00', sp: '#fff3c4' },
        col: ['#ff5252', '#ffd54f', '#fff3c4'], fx: [{ k: 'fireworks' }, { k: 'emoji', g: ['🏮', '🧧'], d: 'down', n: 12 }] },
      diwali: { e: '🪔', title: { en: 'Happy Diwali', es: 'Feliz Diwali', ru: 'С Дивали', de: 'Frohes Diwali', ja: 'ディワリおめでとう' },
        c: { v: '#f59e0b', d: '#9a5a00', t: '#ffd98a', p: '#fff0cf', h: '#2a1700', s: '#c2185b', sd: '#7b0f3f', sp: '#ffd9e8' },
        col: ['#ffd54f', '#ff9100', '#ff80ab'], fx: [{ k: 'emoji', g: ['🪔', '✨'], d: 'up', n: 16 }, { k: 'fireworks' }] }
    };

    /* ---------- date logic ---------- */
    function easter(y) {
      const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
        mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1;
      return new Date(y, mo - 1, da, 12);
    }
    function isBday(raw, d) { // user_data.birth_date = "DD/MM/YYYY"; Feb 29 is celebrated on Feb 28 in non-leap years
      const m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(String(raw || ''));
      if (!m) return false;
      let bd = +m[1]; const bm = +m[2], y = d.getFullYear();
      if (bm === 2 && bd === 29 && !((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0)) bd = 28;
      return bd === d.getDate() && bm === d.getMonth() + 1;
    }
    // Lunar New Year and Diwali move every year (lunisolar): known dates, MM-DD (2026-2030 / 2032)
    const LUNAR = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2032: '02-11' };
    const DIWALI = { 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26' };
    function nthWeekday(y, mo, wd, n) { const f = new Date(y, mo, 1, 12); return new Date(y, mo, 1 + (wd - f.getDay() + 7) % 7 + 7 * (n - 1), 12); }
    function auto(bday) {
      if (bday) return 'birthday';
      const y = today.getFullYear(), m = today.getMonth() + 1, d = today.getDate(), R = userRegion;
      const day0 = new Date(y, m - 1, d, 12);
      const since = md => { if (!md) return -1; const t = md.split('-'); return Math.round((day0 - new Date(y, +t[0] - 1, +t[1], 12)) / 864e5); };
      const at = (mm, dd) => m === mm && d === dd;
      if (m === 12 && d >= 20 && d <= 26) return 'christmas';
      if (at(12, 31) || at(1, 1)) return 'newyear';
      if (at(2, 14)) return 'valentines';
      const lu = since(LUNAR[y]); if (lu >= 0 && lu <= 2) return 'lunar';
      const es = Math.round((day0 - easter(y)) / 864e5); if (es === 0 || es === -1) return 'easter'; // Easter Saturday + Sunday
      // Country events only show once the user's region (user_data.region) is known and matches
      for (const [id, mm, dd] of [['independence', 7, 4], ['canada', 7, 1], ['bastille', 7, 14], ['cinco', 5, 5]])
        if (at(mm, dd) && THEMES[id].regions.includes(R)) return id;
      if (m === 10 && d >= 25) return 'halloween';
      if (R === 'US' && +day0 === +nthWeekday(y, 10, 4, 4)) return 'thanksgiving'; // 4th Thursday of November
      const di = since(DIWALI[y]); if (di >= 0 && di <= 2) return 'diwali';
      return null;
    }
    function resolve() {
      if (DEV && qs.has('theme')) {
        const v = (qs.get('theme') || '').toLowerCase();
        if (v === 'off' || v === 'none') return null;
        if (THEMES[v]) return v;
      }
      return auto(userBday);
    }

    /* ---------- particles ---------- */
    const FX = {
      snow(W, H) {
        const p = Array.from({ length: Math.min(110, Math.round(W / 12)) }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(1.4, 4), v: rnd(.5, 1.6), ph: rnd(0, 6.28) }));
        return {
          step(dt) { for (const s of p) { s.y += s.v * dt; s.ph += .01 * dt; s.x += Math.sin(s.ph) * .5 * dt; if (s.y > H + 5) { s.y = -5; s.x = rnd(0, W); } } },
          draw(c) { c.fillStyle = document.body.classList.contains('light') ? 'rgba(120,160,215,.85)' : 'rgba(255,255,255,.85)'; for (const s of p) { c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill(); } }
        };
      },
      confetti(W, H, o, col) {
        const cols = col || RAINBOW;
        const p = Array.from({ length: Math.min(80, Math.round(W / 14)) }, () => ({ x: rnd(0, W), y: rnd(-H, H), w: rnd(5, 9), h: rnd(8, 14), v: rnd(1, 2.6), ph: rnd(0, 6.28), r: rnd(0, 6.28), vr: rnd(-.08, .08), c: cols[Math.floor(rnd(0, cols.length))] }));
        return {
          step(dt) { for (const s of p) { s.y += s.v * dt; s.ph += .05 * dt; s.r += s.vr * dt; s.x += Math.sin(s.ph) * .6 * dt; if (s.y > H + 14) { s.y = -14; s.x = rnd(0, W); } } },
          draw(c) { for (const s of p) { c.save(); c.translate(s.x, s.y); c.rotate(s.r); c.scale(1, Math.cos(s.ph)); c.fillStyle = s.c; c.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); c.restore(); } }
        };
      },
      emoji(W, H, o) {
        const up = o.d === 'up';
        const mk = fresh => ({ x: rnd(0, W), y: fresh ? rnd(0, H) : (up ? H + 40 : -40), s: rnd(16, 34), v: rnd(.4, 1.3), ph: rnd(0, 6.28), g: o.g[Math.floor(rnd(0, o.g.length))] });
        const p = Array.from({ length: Math.min(o.n, Math.max(6, Math.round(W / 55))) }, () => mk(true));
        return {
          step(dt) { for (let i = 0; i < p.length; i++) { const s = p[i]; s.y += (up ? -s.v : s.v) * dt; s.ph += .02 * dt; s.x += Math.sin(s.ph) * .6 * dt; if (up ? s.y < -40 : s.y > H + 40) p[i] = mk(false); } },
          draw(c) { c.globalAlpha = .8; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const s of p) { c.font = s.s + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillText(s.g, s.x, s.y); } c.globalAlpha = 1; }
        };
      },
      fireworks(W, H, o, col) {
        const cols = col || ['#ffd54f', '#ff8a80', '#80d8ff', '#ff80ab'];
        let sp = [], timer = 0;
        return {
          step(dt) {
            timer -= dt * 16.67;
            if (timer <= 0) {
              timer = rnd(700, 1400); const cx = rnd(W * .15, W * .85), cy = rnd(H * .12, H * .45), c = cols[Math.floor(rnd(0, cols.length))];
              for (let i = 0; i < 46; i++) { const a = rnd(0, 6.283), v = rnd(1.5, 4.5); sp.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(55, 90), max: 90, c }); }
            }
            for (const s of sp) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += .04 * dt; s.vx *= .985; s.life -= dt; }
            sp = sp.filter(s => s.life > 0);
          },
          draw(c) { for (const s of sp) { c.globalAlpha = Math.max(0, s.life / s.max); c.fillStyle = s.c; c.beginPath(); c.arc(s.x, s.y, 2, 0, 6.283); c.fill(); } c.globalAlpha = 1; }
        };
      }
    };

    function startFx(T) {
      const cv = document.createElement('canvas');
cv.className = 'dp-season-canvas';
cv.setAttribute('aria-hidden', 'true');
// inline fallback so it overlays the page even if the stylesheet hasn't applied yet
cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90;';
document.body.appendChild(cv);
      const c = cv.getContext('2d'); let W, H, effs, raf, last = performance.now(), alive = true;
      function size() {
        const r = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
        cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
        effs = T.fx.map(o => FX[o.k](W, H, o, T.col));
      }
      function loop(now) {
        if (!alive) return;
        const dt = Math.min(3, (now - last) / 16.67); last = now;
        c.clearRect(0, 0, W, H);
        for (const e of effs) { e.step(dt); e.draw(c); }
        raf = requestAnimationFrame(loop);
      }
      size(); addEventListener('resize', size); raf = requestAnimationFrame(loop);
      return { stop() { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', size); cv.remove(); } };
    }

    /* ---------- apply / render ---------- */
    const STR = { en: ['Seasonal effects', 'On', 'Off'], es: ['Efectos de temporada', 'Activados', 'Desactivados'], ru: ['Сезонные эффекты', 'вкл.', 'выкл.'], de: ['Saisonale Effekte', 'An', 'Aus'], ja: ['季節エフェクト', 'オン', 'オフ'] };
    let locale = 'en', cur = null, fx = null, els = [], styleEl = null, devSel = null, inited = false;
    let pref = (() => { try { return localStorage.getItem(FX_KEY) !== 'off'; } catch (e) { return true; } })();
    const fxActive = () => !reduce && pref;
    const lang = () => (STR[locale] ? locale : 'en');
    const subs = new Set();
    const notify = () => subs.forEach(f => { try { f(); } catch (e) { console.warn('season subscriber failed', e); } });

    const BASE_CSS = `
      .dp-season-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:90}
      .dp-season-deco{position:fixed;left:0;right:0;top:0;z-index:101;pointer-events:none}
      .dp-season-deco[data-k=christmas]{height:20px;background:
        radial-gradient(circle at 8px 12px,#ff5252 0 4px,transparent 5px) 0 0/64px 20px repeat-x,
        radial-gradient(circle at 24px 14px,#ffd54f 0 4px,transparent 5px) 0 0/64px 20px repeat-x,
        radial-gradient(circle at 40px 12px,#b388ff 0 4px,transparent 5px) 0 0/64px 20px repeat-x,
        radial-gradient(circle at 56px 14px,#42a5f5 0 4px,transparent 5px) 0 0/64px 20px repeat-x,
        linear-gradient(#2b2b2b,#2b2b2b) 0 5px/100% 1.5px no-repeat;animation:dp-lights 1.8s steps(1) infinite}
      @keyframes dp-lights{0%{filter:brightness(1.35) saturate(1.2)}50%{filter:brightness(.8)}}
      .dp-season-deco[data-k=birthday]{height:30px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='30'%3E%3Cpath d='M0 4h72' stroke='%23fff' stroke-opacity='.6'/%3E%3Cpath d='M0 4h24l-12 24z' fill='%23ff5252'/%3E%3Cpath d='M24 4h24l-12 24z' fill='%23ffd740'/%3E%3Cpath d='M48 4h24l-12 24z' fill='%2340c4ff'/%3E%3C/svg%3E") 0 0/72px 30px repeat-x}
      .dp-season-deco[data-k=newyear]{height:3px;background:linear-gradient(90deg,transparent,#ffd54f,#fff6d0,#ffd54f,transparent) 0 0/200% 100%;animation:dp-shine 3s linear infinite}
      @keyframes dp-shine{to{background-position:-200% 0}}
      .dp-season-deco[data-k=valentines]{inset:0;z-index:89;box-shadow:inset 0 0 140px color-mix(in srgb,#ff4f8b 30%,transparent)}
      .dp-season-deco[data-k=easter]{height:6px;background:repeating-linear-gradient(90deg,#ffb3c6 0 24px,#ffd1a8 24px 48px,#fff3b0 48px 72px,#c7b8ff 72px 96px)}
      .dp-season-deco[data-k=independence]{height:8px;background:linear-gradient(90deg,#2f5fd0 0 18%,transparent 18%),repeating-linear-gradient(90deg,#d32f2f 0 14px,#fff 14px 28px)}
      .dp-season-deco[data-k=bastille]{height:6px;background:linear-gradient(90deg,#3055c9 0 33.3%,#fff 33.3% 66.6%,#e53935 66.6%)}
      .dp-season-deco[data-k=canada]{height:6px;background:linear-gradient(90deg,#e53935 0 25%,#fff 25% 75%,#e53935 75%)}
      .dp-season-deco[data-k=thanksgiving]{height:6px;background:repeating-linear-gradient(90deg,#d9731a 0 30px,#8d4b2f 30px 60px,#f2b134 60px 90px)}
      .dp-season-deco[data-k=cinco]{height:6px;background:repeating-linear-gradient(90deg,#e4572e 0 20px,#fbc02d 20px 40px,#ec407a 40px 60px,#29b6f6 60px 80px)}
      .dp-season-deco[data-k=lunar]{height:6px;background:repeating-linear-gradient(90deg,#e02424 0 40px,#ffd54f 40px 44px)}
      .dp-season-deco[data-k=diwali]{height:16px;background:radial-gradient(circle at 12px 8px,#ffd54f 0 3px,transparent 5px) 0 0/40px 16px repeat-x,radial-gradient(circle at 32px 10px,#ff9100 0 3px,transparent 5px) 0 0/40px 16px repeat-x;animation:dp-lights 1.8s steps(1) infinite}
      .dp-season-deco[data-k=halloween]{top:auto;bottom:0;height:150px;z-index:89;background:
        radial-gradient(60% 100% at 20% 100%,color-mix(in srgb,#b388ff 26%,transparent),transparent) 0 0/200% 100%,
        radial-gradient(60% 100% at 80% 100%,color-mix(in srgb,#ff9100 18%,transparent),transparent) 0 0/200% 100%;animation:dp-fog 14s ease-in-out infinite alternate}
      @keyframes dp-fog{to{background-position:100% 0,-100% 0}}
      @media (prefers-reduced-motion:reduce){.dp-season-deco{animation:none!important}}
      .dp-season-dev{position:fixed;left:12px;bottom:12px;z-index:99998;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:3px;background:#332F35;color:#F6EEF6;font:600 12px/16px Inter,system-ui,sans-serif}
      .dp-season-dev select{font:inherit;background:transparent;color:inherit;border:1px solid currentColor;border-radius:2px;padding:2px 4px}
      .dp-season-dev select option{color:#000}`;

    function css(id) {
      const c = THEMES[id].c, e = THEMES[id].e;
      const dark = `--accent:${c.v};--accent-strong:${c.d};--accent-soft:${c.v}2e;--community:${c.v};--community-hover:${c.v};--brand-vivid:${c.v};--brand-deep:${c.d};--brand-tint:${c.t};--brand-pale:${c.p};--md-primary:${c.t};--md-primary-container:${c.d};--md-on-primary-container:${c.p};--md-inverse-primary:${c.v};--md-tertiary:${c.s};--md-tertiary-container:${c.sd};--tertiary-deep:${c.sd};--tertiary-pale:${c.sp};--hero-end:${c.h};--season-emoji:"${e}";`;
      const light = `--md-primary:${c.v};--md-primary-container:${c.p};--md-on-primary-container:${c.d};--md-inverse-primary:${c.t};--md-tertiary:${c.s};--md-tertiary-container:${c.sd};--md-on-tertiary-container:${c.sp};--accent-soft:${c.v}1f;`;
      return `html[data-season],html[data-season] body{${dark}}html[data-season] body.light{${light}}`;
    }

    function state() {
      const T = cur && THEMES[cur];
      if (!T) return { id: null };
      const l = lang(), bang = l === 'ja' ? '！' : '!', nm = cur === 'birthday' && userName ? ', ' + userName : '';
      return {
        id: cur, emoji: T.e, c: T.c, fxOn: fxActive(), canFx: !reduce,
        title: (l === 'es' ? '¡' : '') + (T.title[l] || T.title.en) + nm + bang,
        fxLabel: STR[l][0] + ': ' + (fxActive() ? STR[l][1] : STR[l][2])
      };
    }

    function clear() {
      if (fx) { fx.stop(); fx = null; }
      els.forEach(e => e.remove()); els = [];
      if (styleEl) styleEl.textContent = '';
      document.documentElement.removeAttribute('data-season');
    }
    function apply(id) {
      if (id === cur) { notify(); return; }
      clear(); cur = id; syncDev();
      if (id) {
        const T = THEMES[id];
        document.documentElement.dataset.season = id;
        styleEl.textContent = css(id);
        const deco = document.createElement('div'); deco.className = 'dp-season-deco'; deco.dataset.k = id; deco.setAttribute('aria-hidden', 'true');
        document.body.appendChild(deco); els.push(deco);
        if (fxActive()) fx = startFx(T);
      }
      notify();
    }

    function toggleFx() {
      if (reduce) return;
      pref = !pref;
      try { localStorage.setItem(FX_KEY, pref ? 'on' : 'off'); } catch (e) {}
      if (cur) {
        if (fxActive() && !fx) fx = startFx(THEMES[cur]);
        else if (!fxActive() && fx) { fx.stop(); fx = null; }
      }
      notify();
    }

    function setUser(d) {
      userBday = false; userName = ''; userRegion = '';
      if (d) {
        userBday = isBday(d.birth_date, today);
        userName = String(d.name || '').trim().split(' ')[0];
        const rg = /^([A-Za-z]{2})/.exec(String(d.region || '').trim());
        userRegion = rg ? rg[1].toUpperCase() : '';
      }
      if (inited) apply(resolve());
    }

    function syncDev() { if (devSel) devSel.value = DEV && qs.has('theme') ? (qs.get('theme') || 'auto').toLowerCase() : 'auto'; }

    function init() {
      if (inited) return;
      inited = true;
      const base = document.createElement('style'); base.id = 'dp-season-css'; base.textContent = BASE_CSS; document.head.appendChild(base);
      styleEl = document.createElement('style'); styleEl.id = 'dp-season-vars'; document.head.appendChild(styleEl);
      if (DEV) { // dev-only theme switcher
        const box = document.createElement('div'); box.className = 'dp-season-dev';
        box.innerHTML = '<span>Theme</span><select aria-label="Theme preview"></select>';
        devSel = box.querySelector('select');
        ['auto', 'off', ...Object.keys(THEMES)].forEach(v => { const o = document.createElement('option'); o.value = o.textContent = v; devSel.appendChild(o); });
        devSel.addEventListener('change', () => { const p = new URLSearchParams(location.search); if (devSel.value === 'auto') p.delete('theme'); else p.set('theme', devSel.value); location.search = p.toString(); });
        document.body.appendChild(box);
      }
      apply(resolve());
    }

    function destroy() { clear(); cur = null; subs.clear(); }
    function setLocale(l) { locale = l; notify(); }
    function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

    return { init, destroy, setUser, setLocale, toggleFx, subscribe, state };
})();
window.DPSeasonal = { state: DPSeasonal.state, subscribe: DPSeasonal.subscribe, toggleFx: DPSeasonal.toggleFx };

// ---------------------------------------------------------------------------
// April Fools. Runs on April 1 (local date) or with ?itsnowaprilone=true (remembered for the tab);
// ?itsnowaprilone=false turns it off again. Nothing is announced: effects start at random, or when a
// word is typed anywhere outside a text field: ball, logo, spin, askew, dvd, zerg, gravity, float, shy.
// Everything is visual (transforms / overlays), so whatever gets moved keeps working.
// ---------------------------------------------------------------------------
const DPAprilFools = (() => {
  const SS = 'dp-aprilfools';
  const warn = e => console.warn('[april fools]', e);
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  const SKIP = 'dp-topbar,dialog,[aria-modal="true"],#ed,#pg,#dt,.ov,.dp-af,script,style,svg *';
  const SKIPTAG = /^(SCRIPT|STYLE|NOSCRIPT|LINK|META|BR|HEAD|TEMPLATE|DP-TOPBAR|OPTION|OPTGROUP|SOURCE|TRACK|AREA|COL|COLGROUP|TBODY|THEAD|TFOOT|TR)$/;
  const REPLACED = /^(IMG|VIDEO|CANVAS|SVG|INPUT|SELECT|TEXTAREA)$/;
  // ownership: mv = translate is driven by gravity/float, rt = rotate is driven by spin/askew/gravity/float, dg = dodging right now
  const mv = new WeakSet(), rt = new WeakSet(), dg = new WeakSet();
  const undo = [], timers = [], active = {};
  let on = false, inited = false, fake = null, styleEl = null, buf = '', pendingLogo = false, uid = 0;
  const mouse = { x: -1, y: -1, t: performance.now(), seen: false };
  const cnt = p => Object.keys(active).filter(k => k.startsWith(p)).length;

  function mode() {
    let q = '';
    try { q = (new URLSearchParams(location.search).get('itsnowaprilone') || '').toLowerCase(); } catch (e) { warn(e); }
    const yes = q === 'true' || q === '1', no = q === 'false' || q === '0' || q === 'off';
    try { if (yes) sessionStorage.setItem(SS, '1'); else if (no) sessionStorage.removeItem(SS); } catch (e) { warn(e); }
    if (no) return false;
    let forced = yes;
    try { forced = forced || sessionStorage.getItem(SS) === '1'; } catch (e) { warn(e); }
    if (forced) return true;
    const d = new Date(), reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    return d.getMonth() === 3 && d.getDate() === 1 && !reduce;
  }

  const fieldy = el => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
  function typing() { let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return fieldy(a); }
  const modalOpen = () => !!document.querySelector('dialog[open],#ed.on,#pg.on,#dt.on,.ov');

  // every element on the page (cards, divs, anything): visible ones by default, the whole document with o.all
  function scan(o = {}) {
    const W = innerWidth, H = innerHeight, nodes = document.body.getElementsByTagName('*'), out = [], fx = new Map(), skip = o.skip || [];
    const isFixed = el => {
      if (!el || el === document.body || el === document.documentElement) return false;
      if (fx.has(el)) return fx.get(el);
      const p = getComputedStyle(el).position, v = p === 'fixed' || p === 'sticky' || isFixed(el.parentElement); fx.set(el, v); return v;
    };
    for (let i = 0; i < nodes.length && i < 3500; i++) {
      const el = nodes[i];
      if (SKIPTAG.test(el.tagName) || skip.some(s => s.has(el)) || el.closest(SKIP)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 14 || r.width * r.height > W * H * (o.maxFrac || .45)) continue;
      if (!o.all && (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || (cs.display === 'inline' && !REPLACED.test(el.tagName))) continue;
      if (isFixed(el)) continue;
      out.push({ el, r });
    }
    shuffle(out);
    if (!o.flat) return out.slice(0, o.max || 9999);
    const res = []; // flat: no element inside another chosen one, so nothing moves twice
    for (const x of out) { if (res.length >= (o.max || 9999)) break; if (res.some(y => y.el.contains(x.el) || x.el.contains(y.el))) continue; res.push(x); }
    return res;
  }

  /* ---------- shared pointer / idle tracking ---------- */
  const touch = () => { mouse.t = performance.now(); };
  function track(e) {
    if (e.pointerType === 'touch' || (e.clientX === mouse.x && e.clientY === mouse.y)) return; // synthetic moves after layout changes
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = true; touch();
    if (fake) { fake.remove(); fake = null; }
    document.documentElement.classList.remove('dp-af-nocursor');
    if (pendingLogo && !active.logo) { pendingLogo = false; timers.push(setTimeout(logo, 3000)); } // the logo comes back after it dragged the cursor away
  }

  /* ---------- anything near the cursor recedes / anything you click gets squished (max 2 times per element) ---------- */
  const Dodge = (() => {
    let used = new WeakMap(), t0 = 0;
    const n = el => used.get(el) || 0;
    function candidate(el) { // the element under the cursor, or the nearest ancestor that still has dodges left
      if (!el) return null;
      if (el instanceof SVGElement && el.ownerSVGElement) el = el.ownerSVGElement;
      if (!el.closest || el.closest(SKIP)) return null;
      const W = innerWidth, H = innerHeight;
      for (let e = el; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
        if (n(e) >= 2 || mv.has(e) || dg.has(e)) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 16 || r.height < 12) continue;
        if (r.width * r.height > W * H * .3) return null;
        const cs = getComputedStyle(e);
        if (cs.position === 'fixed' || cs.position === 'sticky') return null;
        if (cs.display === 'inline' && !REPLACED.test(e.tagName)) continue;
        return { el: e, r };
      }
      return null;
    }
    function flee(c, x, y) {
      const { el, r } = c, W = innerWidth, H = innerHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let vx = cx - x, vy = cy - y, l = Math.hypot(vx, vy);
      if (l < 1) { vx = Math.random() - .5; vy = Math.random() - .5; l = Math.hypot(vx, vy); }
      const m = rnd(60, 120), dx = clamp(vx / l * m, 8 - r.left, W - 8 - r.right), dy = clamp(vy / l * m, 8 - r.top, H - 8 - r.bottom);
      if (Math.hypot(dx, dy) < 14) return false; // cornered, stay put
      used.set(el, n(el) + 1); dg.add(el);
      const to = { translate: `${dx}px ${dy}px`, scale: .88 }, home = { translate: '0px 0px', scale: 1 };
      const a = el.animate([home, to], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' });
      timers.push(setTimeout(() => { const b = el.animate([to, home], { duration: 450, easing: 'ease-in-out' }); a.cancel(); b.onfinish = b.oncancel = () => dg.delete(el); }, rnd(1800, 3200)));
      return true;
    }
    const PTS = [[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18]];
    function onMove(e) {
      if (e.pointerType === 'touch') return;
      const t = performance.now(); if (t - t0 < 90) return; t0 = t;
      for (const [px, py] of PTS) { const c = candidate(document.elementFromPoint(e.clientX + px, e.clientY + py)); if (c && flee(c, e.clientX, e.clientY)) break; }
    }
    function onClick(e) { // the click itself always goes through; the squish plays alongside it and never moves the hit area
      if (!e.isTrusted) return;
      const c = candidate(e.target); if (!c) return;
      const el = c.el; used.set(el, n(el) + 1); dg.add(el);
      const a = el.animate([{ scale: 1, opacity: 1 }, { scale: .6, opacity: .35, offset: .35 }, { scale: 1, opacity: 1 }], { duration: 900, easing: 'ease-in-out' });
      a.onfinish = a.oncancel = () => dg.delete(el);
    }
    return {
      start() { addEventListener('pointermove', onMove, { passive: true }); addEventListener('click', onClick, true); },
      stop() { removeEventListener('pointermove', onMove); removeEventListener('click', onClick, true); },
      reset() { used = new WeakMap(); }
    };
  })();

  /* ---------- 3 FPS badly drawn pink bouncy ball (forever) ---------- */
  function ball() {
    if (!on || cnt('ball') >= 3) return;
    const id = 'ball' + (++uid), S = 84, cv = document.createElement('canvas'); cv.width = cv.height = S; cv.className = 'dp-af';
    cv.style.cssText = 'position:fixed;left:0;top:0;width:84px;height:84px;pointer-events:none;z-index:2147483000';
    const c = cv.getContext && cv.getContext('2d'); if (!c) return;
    document.body.appendChild(cv);
    let x = rnd(0, Math.max(1, innerWidth - S)), y = rnd(0, Math.max(1, innerHeight - S)), vx = pick([-1, 1]) * rnd(220, 330), vy = pick([-1, 1]) * rnd(180, 280), sq = 0;
    const wob = (r, j) => { c.beginPath(); const N = 13, st = rnd(0, 6.28); for (let i = 0; i <= N + 1; i++) { const a = st + i / N * 6.283, rr = r + rnd(-j, j), px = S / 2 + Math.cos(a) * rr * (1 + sq), py = S / 2 + Math.sin(a) * rr * (1 - sq); i ? c.lineTo(px, py) : c.moveTo(px, py); } };
    function draw() {
      c.clearRect(0, 0, S, S); c.lineJoin = c.lineCap = 'round';
      c.fillStyle = '#ff8ccb'; wob(27, 3); c.fill();
      c.strokeStyle = '#e0268a'; c.lineWidth = 3; wob(27, 3.5); c.stroke(); c.lineWidth = 2; wob(29, 4.5); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(S / 2 - 14 + rnd(-2, 2), S / 2 - 10 + rnd(-2, 2)); c.lineTo(S / 2 - 8 + rnd(-2, 2), S / 2 - 17 + rnd(-2, 2)); c.stroke();
      c.strokeStyle = 'rgba(180,20,100,.45)'; c.lineWidth = 2;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(S / 2 + 4 + rnd(-3, 3), S / 2 + 8 + i * 5 + rnd(-2, 2)); c.lineTo(S / 2 + 20 + rnd(-3, 3), S / 2 - 2 + i * 5 + rnd(-2, 2)); c.stroke(); }
    }
    function place() { cv.style.transform = `translate(${x}px,${y}px)`; draw(); }
    const iv = setInterval(() => { // 3 frames per second
      const W = innerWidth, H = innerHeight; x += vx / 3; y += vy / 3; sq = 0;
      if (x < 0) { x = 0; vx = Math.abs(vx); sq = .18; } else if (x > W - S) { x = Math.max(0, W - S); vx = -Math.abs(vx); sq = .18; }
      if (y < 0) { y = 0; vy = Math.abs(vy); sq = -.18; } else if (y > H - S) { y = Math.max(0, H - S); vy = -Math.abs(vy); sq = -.18; }
      place();
    }, 333);
    active[id] = () => { clearInterval(iv); cv.remove(); delete active[id]; }; place();
  }

  /* ---------- 3 FPS confetti (forever) ---------- */
  function confetti() {
    if (!on || active.confetti) return;
    const cv = document.createElement('canvas'); cv.className = 'dp-af';
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482999';
    const c = cv.getContext && cv.getContext('2d'); if (!c) return;
    const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
    size(); addEventListener('resize', size); document.body.appendChild(cv);
    const COL = ['#ff5252', '#ffd740', '#ff80ab', '#40c4ff', '#e040fb', '#ff9100', '#3b0cd3'];
    const P = Array.from({ length: clamp(Math.round(innerWidth / 9), 40, 140) }, () => ({ x: rnd(0, innerWidth), y: rnd(0, innerHeight), w: rnd(6, 12), h: rnd(10, 18), a: rnd(0, 6.28), va: rnd(-.9, .9), vx: rnd(-30, 30), vy: rnd(90, 200), col: pick(COL) }));
    const iv = setInterval(() => { // 3 frames per second
      const W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y += p.vy / 3; p.x += p.vx / 3 + Math.sin(p.a * 2) * 6; p.a += p.va;
        if (p.y > H + 20) { p.y = -20; p.x = rnd(0, W); }
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
      }
    }, 333);
    active.confetti = () => { clearInterval(iv); removeEventListener('resize', size); cv.remove(); delete active.confetti; };
  }

  /* ---------- mini logo follows the cursor forever, drags it away when you go AFK (PC only) ---------- */
  function mkFake() {
    const f = document.createElement('div'); f.className = 'dp-af';
    f.style.cssText = 'position:fixed;left:0;top:0;width:16px;height:22px;pointer-events:none;z-index:2147483002';
    f.innerHTML = '<svg width="16" height="22" viewBox="0 0 16 22"><path d="M1 1v17l4.5-4.2 3 6.7 3-1.4-3-6.5H15z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    document.body.appendChild(f); return f;
  }
  function logo() {
    if (!on || active.logo || !FINE) return;
    const el = document.createElement('div'); el.className = 'dp-af';
    el.style.cssText = "position:fixed;left:0;top:0;width:22px;height:22px;border-radius:5px;background:#6a1b9a url('/org-owner.jpg') center/cover;border:1px solid rgba(255,255,255,.35);box-shadow:0 2px 6px rgba(0,0,0,.4);pointer-events:none;z-index:2147483001;opacity:0;transition:opacity .3s";
    document.body.appendChild(el);
    let x = mouse.seen ? mouse.x + 24 : -50, y = mouse.seen ? mouse.y + 24 : -50, m = 'follow', last = performance.now(), raf, ex = 0, ey = 0, vs = 0, gone = false;
    const AFK = rnd(7000, 12000);
    const exit = () => { const W = innerWidth, H = innerHeight, d = [x, W - x, y, H - y], i = d.indexOf(Math.min(...d)); return [[-60, y], [W + 60, y], [x, -60], [x, H + 60]][i]; };
    function walk(dt, acc) {
      vs = Math.min(520, vs + acc * dt); const dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy);
      if (d < 8) return true;
      const s = Math.min(d, vs * dt); x += dx / d * s; y += dy / d * s; return false;
    }
    function stop() {
      if (gone) return; gone = true; cancelAnimationFrame(raf); el.remove(); if (fake) { fake.remove(); fake = null; } delete active.logo;
      if (on) pendingLogo = true; // it will be back as soon as the mouse moves again
    }
    function loop(now) {
      if (gone) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; const idle = now - mouse.t;
      if (m === 'follow') {
        if (mouse.seen) {
          el.style.opacity = 1; const k = Math.min(1, dt * 7); x += (mouse.x + 18 - x) * k; y += (mouse.y + 18 - y) * k;
          if (idle > AFK) m = 'grab';
        }
      } else if (m === 'grab') {
        if (idle < AFK - 1500) m = 'follow';
        else {
          const k = Math.min(1, dt * 8); x += (mouse.x + 6 - x) * k; y += (mouse.y + 8 - y) * k;
          if (Math.hypot(mouse.x + 6 - x, mouse.y + 8 - y) < 3) { m = 'drag'; fake = mkFake(); document.documentElement.classList.add('dp-af-nocursor'); [ex, ey] = exit(); vs = 60; }
        }
      } else if (m === 'drag') {
        if (!fake) { m = 'leave'; [ex, ey] = exit(); vs = 200; } // the real mouse moved: cursor is back, logo runs
        else {
          const end = walk(dt, 260); fake.style.transform = `translate(${x - 6}px,${y - 8}px)`;
          if (end) { stop(); return; } // cursor stays hidden until the mouse moves again
        }
      } else if (walk(dt, 300)) { stop(); return; }
      el.style.transform = `translate(${x}px,${y}px)`; raf = requestAnimationFrame(loop);
    }
    active.logo = stop; raf = requestAnimationFrame(loop);
  }

  /* ---------- spinning content / askew: they never stop, and they pick any element in the whole document ---------- */
  function spin() {
    scan({ all: true, max: ri(3, 6), maxFrac: .35, skip: [rt] }).forEach(({ el }) => {
      rt.add(el);
      const a = el.animate([{ rotate: '0deg' }, { rotate: `${pick([-1, 1]) * 360}deg` }], { duration: rnd(3000, 12000), iterations: Infinity, easing: 'linear' });
      undo.push(() => { a.cancel(); rt.delete(el); });
    });
  }
  function askew() {
    scan({ all: true, max: ri(15, 30), maxFrac: .6, skip: [rt] }).forEach(({ el, r }) => {
      rt.add(el);
      const big = r.width * r.height > innerWidth * innerHeight * .35, deg = +(rnd(-5, 5) * (big ? .3 : 1)).toFixed(2), sr = el.style.rotate;
      const a = el.animate([{ rotate: '0deg' }, { rotate: `${deg}deg` }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
      a.onfinish = () => { el.style.rotate = `${deg}deg`; a.cancel(); };
      undo.push(() => { a.cancel(); el.style.rotate = sr; rt.delete(el); });
    });
  }

  /* ---------- DVD screensaver (forever, up to 2) ---------- */
  function dvd() {
    if (!on || cnt('dvd') >= 2) return;
    const id = 'dvd' + (++uid), w = 130, h = 64, el = document.createElement('div'); el.className = 'dp-af';
    el.style.cssText = 'position:fixed;left:0;top:0;width:130px;height:64px;pointer-events:none;z-index:2147483000';
    el.innerHTML = '<svg viewBox="0 0 130 64" width="130" height="64"><text x="65" y="38" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-weight="900" font-style="italic" font-size="44" fill="currentColor">DVD</text><ellipse cx="65" cy="52" rx="46" ry="8" fill="currentColor"/><text x="65" y="55.5" text-anchor="middle" font-family="Arial Black,sans-serif" font-weight="900" font-size="10" fill="#000">VIDEO</text></svg>';
    document.body.appendChild(el);
    const cols = ['#ff3b30', '#bd34c761', '#0a84ff', '#ffcc00', '#bf5af2', '#ff9f0a', '#64d2ff'];
    let ci = ri(0, cols.length - 1), x = rnd(0, Math.max(1, innerWidth - w)), y = rnd(0, Math.max(1, innerHeight - h)), vx = pick([-1, 1]) * rnd(130, 190), vy = pick([-1, 1]) * rnd(100, 150), last = performance.now(), raf;
    el.style.color = cols[ci];
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; const W = innerWidth, H = innerHeight; let hx = false, hy = false;
      x += vx * dt; y += vy * dt;
      if (x < 0) { x = 0; vx = Math.abs(vx); hx = true; } else if (x > W - w) { x = Math.max(0, W - w); vx = -Math.abs(vx); hx = true; }
      if (y < 0) { y = 0; vy = Math.abs(vy); hy = true; } else if (y > H - h) { y = Math.max(0, H - h); vy = -Math.abs(vy); hy = true; }
      if (hx || hy) { ci = (ci + 1) % cols.length; el.style.color = cols[ci]; if (hx && hy) el.animate([{ scale: 1 }, { scale: 1.6 }, { scale: 1 }], { duration: 600 }); }
      el.style.transform = `translate(${x}px,${y}px)`; raf = requestAnimationFrame(loop);
    }
    active[id] = () => { cancelAnimationFrame(raf); el.remove(); delete active[id]; };
    raf = requestAnimationFrame(loop);
  }

  /* ---------- zerg rush: a swarm of rings eats holes into every element of the page, forever; click them to squash ---------- */
  const Zerg = (() => {
    const COL = ['#ea4335', '#4285f4', '#fbbc05', '#771cc1'], bugs = [], bitten = new Map();
    let raf = 0, last = 0, pool = [], poolAt = -1e9, pending = 0, had = false;
    const maskOK = !!(window.CSS && CSS.supports && CSS.supports('mask-image', 'radial-gradient(#000,#000)'));
    const getPool = now => { if (now - poolAt > 1500) { pool = scan({ max: 500, maxFrac: .6 }).map(x => x.el); poolAt = now; } return pool; };
    const bitesOf = el => (bitten.get(el) || { bites: [] }).bites.length;
    const pickTarget = now => { const p = getPool(now).filter(el => el.isConnected && bitesOf(el) < 10); return p.length ? pick(p) : null; };
    function retarget(b, now) { b.tgt = pickTarget(now); b.ox = rnd(.15, .85); b.oy = rnd(.15, .85); b.since = now; b.chew = 0; }
    function kill(b) { if (b.dead) return; b.dead = true; b.el.classList.add('dp-af-splat'); setTimeout(() => b.el.remove(), 260); }
    function spawn(now) {
      const W = innerWidth, H = innerHeight, p = [[rnd(0, W), -24], [W + 24, rnd(0, H)], [rnd(0, W), H + 24], [-24, rnd(0, H)]][ri(0, 3)];
      const el = document.createElement('div'); el.className = 'dp-af dp-af-bug'; el.style.borderColor = pick(COL); document.body.appendChild(el);
      const b = { el, x: p[0], y: p[1], tgt: null, ox: 0, oy: 0, sp: rnd(90, 150), chew: 0, since: now, rt: 0, wx: undefined, wt: 0, dead: false };
      retarget(b, now);
      el.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); kill(b); });
      bugs.push(b); had = true;
    }
    function bite(el, r, x, y) {
      let st = bitten.get(el);
      if (!st) { st = { bites: [], o: el.style.opacity, mi: el.style.maskImage, mc: el.style.maskComposite, wmi: el.style.webkitMaskImage, wmc: el.style.webkitMaskComposite }; bitten.set(el, st); }
      st.bites.push({ x, y, r: clamp(Math.min(r.width, r.height) * .2, 9, 30) * rnd(.8, 1.2) });
      if (maskOK) {
        const g = st.bites.map(b => `radial-gradient(circle ${b.r}px at ${b.x}px ${b.y}px,transparent 96%,#000 100%)`).join(',');
        el.style.maskImage = g; el.style.webkitMaskImage = g; el.style.maskComposite = 'intersect'; el.style.webkitMaskComposite = st.bites.map(() => 'source-in').join(',');
      } else el.style.opacity = String(Math.max(.35, 1 - st.bites.length * .08));
    }
    function gg() { const g = document.createElement('div'); g.className = 'dp-af dp-af-gg'; g.textContent = 'GG'; document.body.appendChild(g); setTimeout(() => g.remove(), 1900); }
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; const W = innerWidth, H = innerHeight;
      for (let i = bugs.length - 1; i >= 0; i--) {
        const b = bugs[i]; if (b.dead) { bugs.splice(i, 1); continue; }
        let r = b.tgt && b.tgt.isConnected ? b.tgt.getBoundingClientRect() : null, px, py;
        const out = !r || r.bottom < 10 || r.top > H - 10 || r.right < 10 || r.left > W - 10 || r.width < 4;
        if ((out || now - b.since > 4500 || (b.tgt && bitesOf(b.tgt) >= 10)) && now > b.rt) { b.rt = now + 400; retarget(b, now); r = b.tgt ? b.tgt.getBoundingClientRect() : null; }
        if (r && !(r.bottom < 0 || r.top > H || r.right < 0 || r.left > W)) { px = r.left + r.width * b.ox; py = r.top + r.height * b.oy; }
        else { if (b.wx === undefined || now > b.wt) { b.wx = rnd(20, W - 20); b.wy = rnd(20, H - 20); b.wt = now + 2500; } px = b.wx; py = b.wy; r = null; } // nothing left to eat here: roam
        const dx = px - b.x, dy = py - b.y, d = Math.hypot(dx, dy);
        if (d > 5) { const s = Math.min(d, b.sp * dt); b.x += dx / d * s + Math.sin(now / 90 + b.ox * 20) * .6; b.y += dy / d * s + Math.cos(now / 80 + b.oy * 20) * .6; }
        else if (r) { b.chew += dt; if (b.chew > .5) { b.chew = 0; bite(b.tgt, r, b.x - r.left, b.y - r.top); if (bitesOf(b.tgt) >= 10) retarget(b, now); } }
        b.el.style.transform = `translate(${b.x - 9}px,${b.y - 9}px)`;
      }
      if (!bugs.length && !pending) { raf = 0; if (had) { had = false; gg(); } return; }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    function wave(n) {
      if (!on) return;
      for (let i = 0; i < n; i++) { pending++; timers.push(setTimeout(() => { pending--; if (on && bugs.length < 40) spawn(performance.now()); start(); }, i * rnd(150, 450))); }
    }
    function reset() { cancelAnimationFrame(raf); raf = 0; bugs.splice(0).forEach(b => b.el.remove()); bitten.forEach((st, el) => { el.style.opacity = st.o; el.style.maskImage = st.mi; el.style.maskComposite = st.mc; el.style.webkitMaskImage = st.wmi; el.style.webkitMaskComposite = st.wmc; }); bitten.clear(); pending = 0; had = false; }
    return { wave, reset, count: () => bugs.length };
  })();

  /* ---------- gravity / floating: elements fall and stay piled up, or drift around forever (transforms only, all still work) ---------- */
  const bodies = [], piles = new Map();
  let engRaf = 0, engLast = 0;
  const put = p => { p.el.style.translate = `${p.dx}px ${p.dy}px`; p.el.style.rotate = `${p.rot}deg`; };
  function engine(now) {
    const dt = Math.min(.04, (now - engLast) / 1000); engLast = now;
    for (let i = bodies.length - 1; i >= 0; i--) {
      const p = bodies[i]; if (now < p.t0) continue;
      if (p.kind === 'float') {
        const k = Math.min(1, (now - p.t0) / 1500);
        p.dx += p.vx * dt * k; p.dy += p.vy * dt * k; p.rot += p.vr * dt * k;
        if (p.dx < p.mnx) { p.dx = p.mnx; p.vx = Math.abs(p.vx); } else if (p.dx > p.mxx) { p.dx = p.mxx; p.vx = -Math.abs(p.vx); }
        if (p.dy < p.mny) { p.dy = p.mny; p.vy = Math.abs(p.vy); } else if (p.dy > p.mxy) { p.dy = p.mxy; p.vy = -Math.abs(p.vy); }
        if (Math.abs(p.rot) > 20) { p.rot = clamp(p.rot, -20, 20); p.vr = -p.vr; }
        put(p); continue;
      }
      const c = p.c;
      p.vy += 2200 * dt; p.dy += p.vy * dt; p.dx += p.vx * dt; p.rot += p.vr * dt;
      if (Math.abs(p.rot) > 25) { p.rot = clamp(p.rot, -25, 25); p.vr = -p.vr; }
      const L = p.l + p.dx;
      if (L < c.sx) { p.dx += c.sx - L; p.vx = Math.abs(p.vx); } else if (L + p.w > c.sx + c.W) { p.dx -= L + p.w - c.sx - c.W; p.vx = -Math.abs(p.vx); }
      const c0 = clamp(Math.floor((p.l + p.dx - c.sx) / c.cw), 0, c.cols - 1), c1 = clamp(Math.floor((p.l + p.dx + p.w - c.sx) / c.cw), 0, c.cols - 1);
      let top = 0; for (let k = c0; k <= c1; k++) top = Math.max(top, c.colH[k]);
      const pile = c.floorY - top, bottom = p.t + p.h + p.dy;
      if (bottom >= pile) {
        p.dy += pile - bottom;
        if (Math.abs(p.vy) < 140 || pile - p.h < c.sy) { p.done = true; p.rot = rnd(-12, 12); for (let k = c0; k <= c1; k++) c.colH[k] = c.floorY - (p.t + p.dy); }
        else { p.vy *= -.3; p.vx *= .6; p.vr *= .5; }
      }
      put(p);
      if (p.done) bodies.splice(i, 1); // settled for good: the inline transform stays, no more work per frame
    }
    engRaf = bodies.length ? requestAnimationFrame(engine) : 0;
  }
  function physBatch(kind) {
    const its = scan({ flat: true, max: kind === 'fall' ? 40 : 30, maxFrac: .3, skip: [mv, rt] }); if (its.length < 2) return;
    if (kind === 'float' && bodies.filter(b => b.kind === 'float').length > 120) return;
    const sx = scrollX, sy = scrollY, W = innerWidth, H = innerHeight, now = performance.now(), floorY = sy + H, key = Math.round(floorY), cols = 48;
    if (!piles.has(key)) piles.set(key, new Float32Array(cols));
    const c = { sx, sy, W, H, floorY, cols, cw: W / cols, colH: piles.get(key) };
    its.sort((a, b) => (b.r.bottom) - (a.r.bottom)); // lowest first so they land first
    its.forEach(({ el, r }, i) => {
      mv.add(el); rt.add(el);
      const st = el.style.translate, sr = el.style.rotate;
      const p = { kind, el, l: r.left + sx, t: r.top + sy, w: r.width, h: r.height, dx: 0, dy: 0, vx: 0, vy: 0, rot: 0, vr: 0, done: false, t0: now + (kind === 'fall' ? i * 35 + rnd(0, 400) : 0), c };
      if (kind === 'fall') { p.vx = rnd(-60, 60); p.vr = rnd(-40, 40); }
      else {
        p.vx = rnd(-50, 50); p.vy = rnd(-90, -20); p.vr = rnd(-14, 14);
        p.mnx = sx - p.l; p.mxx = sx + W - (p.l + p.w); p.mny = sy - p.t; p.mxy = sy + H - (p.t + p.h);
        if (p.mxx < p.mnx) p.mnx = p.mxx = 0; if (p.mxy < p.mny) p.mny = p.mxy = 0;
      }
      bodies.push(p);
      undo.push(() => { el.style.translate = st; el.style.rotate = sr; mv.delete(el); rt.delete(el); });
    });
    if (!engRaf) { engLast = performance.now(); engRaf = requestAnimationFrame(engine); }
  }
  const gravity = () => physBatch('fall'), floatFx = () => physBatch('float');

  /* ---------- scheduling + invisible typed triggers ---------- */
  const EFFECTS = [
    { n: 'ball', w: 3, ok: () => cnt('ball') < 3, f: ball },
    { n: 'confetti', w: 2, ok: () => !active.confetti, f: confetti },
    { n: 'logo', w: 2, ok: () => FINE && !active.logo && !pendingLogo, f: logo },
    { n: 'dvd', w: 1.5, ok: () => cnt('dvd') < 2, f: dvd },
    { n: 'zerg', w: 3, ok: () => Zerg.count() < 30, f: () => Zerg.wave(ri(6, 10)) },
    { n: 'spin', w: 3, f: spin }, { n: 'askew', w: 3, f: askew },
    { n: 'gravity', w: 2, f: gravity }, { n: 'float', w: 2, f: floatFx }
  ];
  function fire() {
    if (!on || document.hidden || typing() || modalOpen()) return;
    const opts = EFFECTS.filter(e => !e.ok || e.ok());
    let r = Math.random() * opts.reduce((s, e) => s + e.w, 0);
    for (const e of opts) if ((r -= e.w) <= 0) { try { e.f(); } catch (err) { warn(err); } break; }
  }
  function schedule(first) {
    timers.push(setTimeout(() => { fire(); if (on) schedule(false); }, first ? rnd(3000, 6000) : rnd(9000, 22000)));
  }
  const run = n => () => { const e = EFFECTS.find(x => x.n === n); try { if (e && (!e.ok || e.ok())) e.f(); } catch (err) { warn(err); } };
  const WORDS = { ball: run('ball'), confetti: run('confetti'), logo: run('logo'), spin: run('spin'), askew: run('askew'), dvd: run('dvd'), zerg: run('zerg'), gravity: run('gravity'), float: run('float'), shy: () => Dodge.reset(), aprilfools: fire };
  function onKey(e) {
    touch();
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !e.key || e.key.length !== 1) return;
    const t = e.composedPath ? e.composedPath()[0] : e.target;
    if (fieldy(t)) { buf = ''; return; }
    buf = (buf + e.key.toLowerCase()).slice(-12);
    for (const w in WORDS) if (buf.endsWith(w)) { buf = ''; WORDS[w](); break; }
  }

  const CSS_TEXT = `
    html.dp-af-nocursor, html.dp-af-nocursor * { cursor: none !important; }
    .dp-af-bug { position: fixed; left: 0; top: 0; width: 18px; height: 18px; border: 4px solid; border-radius: 50%; box-sizing: border-box; z-index: 2147483001; cursor: crosshair; touch-action: none; animation: dp-af-wob .35s linear infinite; }
    .dp-af-bug::after { content: ''; position: absolute; inset: -9px; border-radius: 50%; }
    .dp-af-splat { pointer-events: none; animation: dp-af-splat .25s ease-out forwards; }
    @keyframes dp-af-wob { 50% { scale: 1.15 .85; } }
    @keyframes dp-af-splat { to { scale: 2.4; opacity: 0; } }
    .dp-af-gg { position: fixed; left: 50%; top: 40%; translate: -50% -50%; font: 900 96px/1 system-ui, sans-serif; color: #fff; text-shadow: 0 4px 24px rgba(0,0,0,.6); pointer-events: none; z-index: 2147483002; animation: dp-af-gg 1.8s ease-out forwards; }
    @keyframes dp-af-gg { 0% { opacity: 0; scale: .6; } 15% { opacity: 1; scale: 1.1; } 100% { opacity: 0; scale: 1; } }`;

  function init() {
    if (inited || !mode()) return;
    inited = true; on = true;
    document.documentElement.setAttribute('data-april-fools', '');
    styleEl = document.createElement('style'); styleEl.id = 'dp-af-css'; styleEl.textContent = CSS_TEXT; document.head.appendChild(styleEl);
    addEventListener('pointermove', track, { passive: true });
    ['pointerdown', 'wheel', 'scroll'].forEach(ev => addEventListener(ev, touch, { passive: true, capture: true }));
    addEventListener('keydown', onKey);
    Dodge.start(); schedule(true);
  }
  function destroy() { // only used when the topbar is removed or the page is taken over: puts everything back
    if (!inited) return;
    inited = false; on = false; pendingLogo = false;
    timers.forEach(clearTimeout); timers.length = 0;
    Object.values(active).slice().forEach(f => { try { f(); } catch (e) { warn(e); } });
    cancelAnimationFrame(engRaf); engRaf = 0; bodies.length = 0; piles.clear();
    undo.splice(0).forEach(f => { try { f(); } catch (e) { warn(e); } });
    Zerg.reset(); Dodge.stop();
    removeEventListener('pointermove', track); removeEventListener('keydown', onKey);
    ['pointerdown', 'wheel', 'scroll'].forEach(ev => removeEventListener(ev, touch, true));
    if (fake) { fake.remove(); fake = null; }
    document.documentElement.classList.remove('dp-af-nocursor'); document.documentElement.removeAttribute('data-april-fools');
    if (styleEl) { styleEl.remove(); styleEl = null; }
  }
  return { init, destroy };
})();

class DPTopbar extends HTMLElement {
  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.appendChild(template.content.cloneNode(true));

    this._authUnsub = null;
    this._currentUser = null;
    this._currentUserEmail = null;
    this._deactivated = false; // deactivated accounts have no Firebase session but are shown as a signed-in "No One!"
    this._mobileMenuOpen = false;
    this._mobileSearchOpen = false;
    this._verifiedIcon = null;
    this._pageLocked = false;
    this._legacy = false;
    this._locale = LOCALE_FALLBACK;
    this._localeRedirectEnabled = false;
    this._globalGatePromise = null;
    this._globalGatesChecked = false;
    this._social = null;
    this._profileCache = new Map();
    this._bannedCache = new Map();
    this._wasMobile = window.innerWidth <= 900;
    this._searchRequestId = 0;
    this._searchTimer = null;
    this._boundOnDocumentClick = this._onDocumentClick.bind(this);
    this._boundOnWindowKeydown = this._onWindowKeydown.bind(this);
    this._boundOnResize = this._onResize.bind(this);
  }

  connectedCallback() {
    this._setupElements();
    // Pages set overflow-x:hidden on both <html> and <body>, which silently breaks position:sticky.
// With <html> visible, <body>'s overflow moves to the viewport and the bar stays pinned.
if (!document.getElementById('dp-topbar-sticky-fix')) {
  const fix = document.createElement('style');
  fix.id = 'dp-topbar-sticky-fix';
  fix.textContent = 'html{overflow:visible!important}';
  document.head.appendChild(fix);
}
this._applyWebViewMode();
    this._applyLegacyMode();
    this._setupTheme();
    this._wireUI();
    this._seasonUnsub = DPSeasonal.subscribe(() => this._renderSeason());
    // no seasonal effects on legacy pages
    if (!this._legacy) DPSeasonal.init();
    if (!this._legacy) DPAprilFools.init();
    this._renderSeason();
    this._setLocale(this._getBrowserLocale(), { redirect: false });

    if (this._shouldRedirectToReactivate()) {
      this._redirectToReactivate();
      return;
    }

    this._markActiveNav();
    this._waitForFirebaseAndInit();
    
    // If the current URL contains a supported search query, populate the
    // topbar search input immediately so users see the query in the topbar.
    try {
      this._maybePopulateSearchFromURL();
    } catch (err) {
      console.warn('Could not populate search from URL', err);
    }
    // Detect URL changes and update locale
    this._lastPathname = window.location.pathname;
    this._boundOnUrlChange = this._onUrlChange.bind(this);
    window.addEventListener('popstate', this._boundOnUrlChange);
    // Also monitor for SPA navigation
    const originalPushState = window.history.pushState;
    const originalReplaceState = window.history.replaceState;
    this._patchedPush = (...args) => {
      originalPushState.apply(window.history, args);
      this._onUrlChange();
    };
    this._patchedReplace = (...args) => {
      originalReplaceState.apply(window.history, args);
      this._onUrlChange();
    };
    this._originalPush = originalPushState;
    this._originalReplace = originalReplaceState;
    window.history.pushState = this._patchedPush;
    window.history.replaceState = this._patchedReplace;
  }

  disconnectedCallback() {
    if (this._authUnsub) this._authUnsub();
    if (this._seasonUnsub) this._seasonUnsub();
    DPAprilFools.destroy();
    document.removeEventListener('click', this._boundOnDocumentClick, true);
    window.removeEventListener('keydown', this._boundOnWindowKeydown);
    window.removeEventListener('resize', this._boundOnResize);
    window.removeEventListener('popstate', this._boundOnUrlChange);
    if (window.history.pushState === this._patchedPush) window.history.pushState = this._originalPush;
    if (window.history.replaceState === this._patchedReplace) window.history.replaceState = this._originalReplace;
    if (this._searchTimer) clearTimeout(this._searchTimer);
    document.documentElement.style.overflow = '';
  }

  _onUrlChange() {
    const currentPathname = window.location.pathname;
    if (currentPathname !== this._lastPathname) {
      this._lastPathname = currentPathname;
      this._applyLegacyMode();
      this._markActiveNav();
      const pathLocale = this._getPathLocale();
      const newLocale = pathLocale || (this._currentUser ? this._locale : this._getBrowserLocale());
      if (newLocale !== this._locale) {
        this._setLocale(newLocale, { redirect: this._localeRedirectEnabled });
      }
      // Update search input if URL changed to a supported search route
      try {
        this._maybePopulateSearchFromURL();
      } catch (err) {
        console.warn('Could not populate search from URL on navigation', err);
      }
    }
  }

  /** /legacy/* (any locale prefix): pitch-black bar with only the logo and "Return to the present". */
  _applyLegacyMode() {
    const on = LEGACY_PATH_RX.test(window.location.pathname || '/');
    this._legacy = on;
    this.toggleAttribute('legacy', on);
    // inline + !important so page rules like `dp-topbar { background: var(--bg-color) }` (white on body.light) can't win
    if (on) this.style.setProperty('background', '#000', 'important');
    else this.style.removeProperty('background');
    if (on) {
      this._hideDropdown();
      this._hideCoinDropdown();
      this._closeMobileMenu();
      this._hideSearchDropdown();
      this._hideMobileSearchPanel();
    }
  }

  _setupElements() {
    const s = this._shadow;
    this.$coin = s.getElementById('coin-display');
    this.$coinDropdown = s.getElementById('coin-dropdown');
    this.$redeem = s.getElementById('redeem-link');
    this.$gifts = s.getElementById('gifts-link');
    this.$trans = s.getElementById('trans-link');
    this.$pfp = s.getElementById('top-pfp');
    this.$name = s.getElementById('top-name');
    this.$email = s.getElementById('top-email');
    this.$dropdown = s.getElementById('profile-dropdown');
    this.$profileArea = s.getElementById('profile-area');
    this.$logout = s.getElementById('logout-btn');
    this.$edit = s.getElementById('edit-profile');
    this.$login = s.getElementById('login-link');
    this.$brand = s.getElementById('brand');
    this.$legacyReturn = s.getElementById('legacy-return');
    this.$legacyReturnText = s.getElementById('legacy-return-text');
    this.$nav = s.getElementById('nav');
    this.$hamburger = s.getElementById('hamburger');
    this.$drawerScrim = s.getElementById('drawer-scrim');
    this.$drawerClose = s.getElementById('drawer-close');
    this.$ppPreview = s.getElementById('profile-preview');
    this.$ppPfp = s.getElementById('pp-pfp');
    this.$ppFrame = s.getElementById('pp-frame');
    this.$ppName = s.getElementById('pp-name');
    this.$ppEmail = s.getElementById('pp-email');
    this.$mobileMenu = s.getElementById('mobile-menu');
    this.$center = s.querySelector('.center');
    this.$mobileSearchBtn = s.getElementById('mobile-search-btn');
    this.$mobileCoinBtn = s.getElementById('mobile-coin-btn');
    this.$coinBalanceSummary = s.getElementById('coin-balance-summary');
    this.$coinLabel = s.querySelector('.coin-dropdown-label');

    this.$settings = s.getElementById('settings-link');
    this.$migrateLink = s.getElementById('migrate-link');
    this.$migrateLabel = s.querySelector('#migrate-link .migrate-label');
    this.$migrationDot = s.getElementById('migration-dot');
    this.$profileSeparator = s.getElementById('profile-separator');
    this.$connections = s.getElementById('connections-link');
    this.$support = s.getElementById('support-link');
    this.$manageBlocked = s.getElementById('manage-blocked');
    this.$beta = s.getElementById('beta-link');
    this.$season = s.getElementById('season-chip');
    this.$seasonEmoji = s.getElementById('season-emoji');
    this.$seasonText = s.getElementById('season-text');
    this.$fxToggle = s.getElementById('fx-toggle');

    this.$searchShell = s.getElementById('search-shell');
    this.$searchBox = s.getElementById('search-box');
    this.$searchInput = s.getElementById('top-search-input');
    this.$searchDropdown = s.getElementById('search-dropdown');
    this.$searchMeta = s.getElementById('search-meta');
    this.$searchHint = s.getElementById('search-hint');
    this.$searchResults = s.getElementById('search-results');
  }

  _wireUI() {
    this._shadow.addEventListener('click', e => {
      if (!this._isTermsPage()) return;
      const a = e.composedPath().find(n => n && n.tagName === 'A');
      if (a) e.preventDefault();
    }, true);

    this.$coin.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.stopPropagation();
      if (this.$coinDropdown.contains(e.target)) return;
      if (!this._currentUser && !this._deactivated) {
        this._go(this._localizePath('/login'));
        return;
      }
      this._toggleCoinDropdown();
      this._hideDropdown();
      this._closeMobileMenu();
      this._hideSearchDropdown();
    });

    this.$coin.addEventListener('keydown', e => {
      if (this._pageLocked) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!this._currentUser && !this._deactivated) {
          this._go(this._localizePath('/login'));
          return;
        }
        this._toggleCoinDropdown();
        this._hideDropdown();
        this._closeMobileMenu();
        this._hideSearchDropdown();
      }
      if (e.key === 'Escape') this._hideCoinDropdown();
    });

    // Left-click or keyboard press toggles the profile dropdown; right-click opens profile sheet
    this.$profileArea.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.stopPropagation();
      // clicks on the menu's own rows must not collapse it (the menu lives inside the profile area)
      if (e.target && e.target.closest && e.target.closest('.dropdown')) return;
      this._toggleDropdown();
      this._hideCoinDropdown();
      this._closeMobileMenu();
      this._hideSearchDropdown();
    });

    this.$profileArea.addEventListener('contextmenu', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      e.stopPropagation();
      if (navigator.vibrate) try { navigator.vibrate(50); } catch (er) {}
      this._openProfileSheetForEmail(this._currentUserEmail);
      this._hideCoinDropdown();
      this._closeMobileMenu();
      this._hideSearchDropdown();
    });

    this.$profileArea.addEventListener('keydown', e => {
      if (this._pageLocked) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this._toggleDropdown();
        this._hideCoinDropdown();
        this._closeMobileMenu();
        this._hideSearchDropdown();
      }
      if (e.key === 'Escape') this._hideDropdown();
    });

    this.$hamburger.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.stopPropagation();
      this._toggleMobileMenu();
      this._hideDropdown();
      this._hideCoinDropdown();
      this._hideSearchDropdown();
    });

    if (this.$mobileSearchBtn) {
      this.$mobileSearchBtn.addEventListener('click', e => {
        if (this._pageLocked) return;
        e.stopPropagation();
        this._toggleMobileSearch();
        this._hideDropdown();
        this._hideCoinDropdown();
        this._closeMobileMenu();
      });
    }

    if (this.$mobileCoinBtn) {
      this.$mobileCoinBtn.addEventListener('click', e => {
        if (this._pageLocked) return;
        e.stopPropagation();
        if (!this._currentUser && !this._deactivated) {
          this._go(this._localizePath('/login'));
          return;
        }
        this._toggleCoinDropdown();
        this._hideDropdown();
        this._hideSearchDropdown();
        this._closeMobileMenu();
      });
    }

    this._shadow.querySelectorAll('.nav a, .mobile-menu a').forEach(a => {
      a.addEventListener('click', e => {
        if (this._pageLocked) return;
        e.preventDefault();
        const target = this._resolveNavigationTarget(a);
        if (target) this._go(target);
      });
    });


    this._openProfileSheetForEmail = async (email) => {
    if (!email) {
      // No user email — open login instead
      this._go(this._localizePath('/login'));
      return;
    }

    if (this._deactivated) {
      if (window.ProfileBottomSheet && typeof window.ProfileBottomSheet.open === 'function') {
        window.ProfileBottomSheet.open({ email, username: 'No One!', bio: '', banner: '/assets/default_banner.png', pfp: '/org-owner.jpg', frame: '', verified: false });
      }
      return;
    }

    try {
      const db = firebase.firestore();
      const snap = await db.collection('user_data').doc(email).get();
      const data = snap.exists ? snap.data() || {} : {};

      const username = data['display name'] || data.display_name || this._currentUserEmail || email;
      const bio = data.bio || '';
      const banner = data.profile_banner || data.banner || '/assets/default_banner.png';
      const pfp = data.profile_picture || '/org-owner.jpg';
      const frame = data.profile_picture_frame || '';
      const verified = Boolean(data.is_verified);

      if (window.ProfileBottomSheet && typeof window.ProfileBottomSheet.open === 'function') {
        window.ProfileBottomSheet.open({
          email,
          username,
          bio,
          banner,
          pfp,
          frame,
          verified
        });
      }
    } catch (err) {
      console.warn('Failed to open profile sheet for', email, err);
      if (window.ProfileBottomSheet && typeof window.ProfileBottomSheet.open === 'function') {
        window.ProfileBottomSheet.open({ email, username: email, bio: '', banner: '/assets/default_banner.png', pfp: '/org-owner.jpg', frame: '', verified: false });
      }
    }
  }
    this.$brand.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/home'));
    });

    if (this.$legacyReturn) this.$legacyReturn.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/home'));
    });

    this.$login.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/login'));
    });

    this.$edit.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/profile'));
    });

    this.$logout.addEventListener('click', async () => {
      if (this._pageLocked) return;
      try { sessionStorage.removeItem('reactivate_ticket'); } catch (_) {}
      try {
        if (!window.firebase || !firebase.auth) {
          console.warn('Firebase not available');
          return;
        }
        await firebase.auth().signOut();
        window.location.reload();
      } catch (err) {
        console.error(err);
        window.location.reload();
      }
    });

    if (this.$redeem) this.$redeem.addEventListener('click', e => { if (this._pageLocked) e.preventDefault(); });
    // Removed preventDefault for transactions link to enable navigation
    if (this.$settings) this.$settings.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/my/account'));
    });
    if (this.$migrateLink) this.$migrateLink.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/migrate'));
    });
    if (this.$connections) this.$connections.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/connections'));
    });
    if (this.$support) {
  this.$support.addEventListener("click", e => {
    if (this._pageLocked) return;

    e.preventDefault();
    this._go(this._localizePath("/support"));
  });
}

    if (this.$manageBlocked) this.$manageBlocked.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/manageblockedusers'));
    });

    if (this.$beta) this.$beta.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.preventDefault();
      this._go(this._localizePath('/creator/beta-features'));
    });

    if (this.$drawerClose) this.$drawerClose.addEventListener('click', e => { e.stopPropagation(); this._closeMobileMenu(); });
    if (this.$ppPreview) this.$ppPreview.addEventListener('click', e => {
      e.stopPropagation();
      if (this._pageLocked || !this._currentUserEmail) return;
      this._hideDropdown();
      this._openProfileSheetForEmail(this._currentUserEmail);
    });

    if (this.$season) this.$season.addEventListener('click', e => { if (this._pageLocked) return; e.stopPropagation(); DPSeasonal.toggleFx(); });
    if (this.$fxToggle) this.$fxToggle.addEventListener('click', e => { if (this._pageLocked) return; DPSeasonal.toggleFx(); });

    this._setupSearch();

    document.addEventListener('click', this._boundOnDocumentClick, true);
    window.addEventListener('resize', this._boundOnResize);
    window.addEventListener('keydown', this._boundOnWindowKeydown);
  }

  _setupSearch() {
    if (!this.$searchInput) return;

    const back = this._shadow.getElementById('search-back');
    if (back) back.addEventListener('click', e => {
      e.stopPropagation();
      this._hideSearchDropdown();
      this._hideMobileSearchPanel();
    });

    this.$searchInput.addEventListener('focus', () => {
      if (this._pageLocked) return;
      if (!this._currentUserEmail) return;
      if (this.$searchInput.value.trim()) {
        this._showSearchDropdown();
        this._scheduleSearch(this.$searchInput.value);
      }
    });

    this.$searchInput.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.stopPropagation();
      if (!this._currentUserEmail) {
        this._go(this._localizePath('/login'));
        return;
      }
      if (this.$searchInput.value.trim()) {
        this._showSearchDropdown();
      }
    });

    this.$searchInput.addEventListener('input', e => {
      if (this._pageLocked) return;
      if (!this._currentUserEmail) {
        this._go(this._localizePath('/login'));
        return;
      }
      this._updateSearchHintVisibility();
      this._scheduleSearch(e.target.value);
    });

    // Arrow keys walk through the result rows; Escape/ArrowUp from the first row returns to the input
    const rows = () => Array.from(this.$searchResults.querySelectorAll('.search-item'));
    this.$searchResults.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Escape') return;
      e.preventDefault();
      const list = rows();
      const i = list.indexOf(this._shadow.activeElement);
      if (e.key === 'Escape' || (e.key === 'ArrowUp' && i <= 0)) { this.$searchInput.focus(); return; }
      const next = list[e.key === 'ArrowDown' ? Math.min(i + 1, list.length - 1) : i - 1];
      if (next) next.focus();
    });

    this.$searchInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' && this.$searchDropdown.classList.contains('show')) {
        const first = rows()[0];
        if (first) { e.preventDefault(); first.focus(); return; }
      }
      if (e.key === 'Escape') {
        if (!this.$searchInput.value && !this.$searchDropdown.classList.contains('show')) this.$searchInput.blur();
        this._hideSearchDropdown();
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const query = String(this.$searchInput?.value || '').trim();
        if (!query) return;
        const discoverPath = this._localizePath(`/discover?q=${encodeURIComponent(query)}`);
        this._go(discoverPath);
      }
    });

    this.$searchBox.addEventListener('click', e => {
      if (this._pageLocked) return;
      e.stopPropagation();
      if (!this._currentUserEmail) {
        this._go(this._localizePath('/login'));
        return;
      }
      if (this.$searchInput.value.trim()) {
        this._showSearchDropdown();
      }
    });
  }

  _maybePopulateSearchFromURL() {
    if (!this.$searchInput) return;

    try {
      const pathnameRaw = window.location.pathname || '/';
      // strip optional locale prefix like /es
      let pathname = pathnameRaw.replace(LOCALE_PATH_RX, '');
      if (!pathname.startsWith('/')) pathname = '/' + pathname;
      // remove .html suffix for file-based pages
      const pathNoHtml = pathname.replace(/\.html$/, '');
      const params = new URLSearchParams(window.location.search || '');

      const routes = [
        { prefix: '/discover', param: 'q' },
        { prefix: '/marketplace', param: 'filter' },
        { prefix: '/ugc/posts', param: 'query' },
        { prefix: '/playgrounds', param: 'experiments' },
        { prefix: '/my/account', param: 'search' }
      ];

      for (const r of routes) {
        if (pathNoHtml === r.prefix || pathNoHtml.startsWith(r.prefix + '/')) {
          const raw = params.get(r.param) || '';
          const value = String(raw).trim();
          if (value) {
            this.$searchInput.value = value;
            this._updateSearchHintVisibility();
            // If user is signed in, run search and show dropdown; otherwise
            // just leave the value visible for the user.
            if (this._currentUserEmail && !this._legacy) {
              try {
                this._showSearchDropdown();
                this._scheduleSearch(value);
              } catch (e) {
                // Non-fatal
              }
            }
          }
          break;
        }
      }
    } catch (err) {
      console.warn('Error parsing URL for search population', err);
    }
  }

  /* ---------- user + friend search (logic ported from the Android UserSearchActivity) ---------- */

  _scheduleSearch(rawQuery) {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => this._searchUsers(rawQuery), 250);
  }

  async _searchUsers(rawQuery) {
    const query = String(rawQuery || '').trim();
    const token = ++this._searchRequestId;

    if (!query) {
      this._clearSearchResults(this._getStrings().searchUsers);
      this._hideSearchDropdown();
      return;
    }

    if (!this._currentUserEmail) {
      this._go(this._localizePath('/login'));
      return;
    }

    if (this._deactivated || !window.firebase || !firebase.firestore) {
      this._setSearchState(this._getStrings().searchUnavailable);
      this._showSearchDropdown();
      return;
    }

    const matcher = new SearchMatcher(query);
    const me = this._currentUserEmail.toLowerCase();
    const state = { friends: null, users: null, error: false, blocked: new Set() };
    const paint = () => {
      if (token !== this._searchRequestId) return;
      this._renderSearchResults(state, query);
    };

    this._showSearchDropdown();
    this._setSearchState(this._getStrings().searchSearching);

    const social = this._getSocial();
    social.blocked.then(set => { state.blocked = set; paint(); });

    // Friends: local, fuzzy-ranked against the friend list (blank matches nothing here)
    social.profiles.then(profiles => {
      const entries = matcher.isEmpty ? [] : Array.from(profiles.values());
      state.friends = searchRank(
        entries, matcher,
        u => matcher.scoreN(u.nName, searchNorm(u.email)),
        u => u.displayName
      ).slice(0, SEARCH_MAX_FRIENDS);
      paint();
    });

    // Users: server prefix query on "display name" (rules only allow bounded listing)
    const usersP = matcher.isEmpty ? Promise.resolve([]) : this._searchUsersRemote(query);
    Promise.all([usersP, social.ids]).then(([found, friendIds]) => {
      const friendSet = new Set(friendIds.map(e => e.toLowerCase()));
      state.users = searchRank(
        found.filter(u => {
          const em = u.email.toLowerCase();
          if (em === me || friendSet.has(em)) return false;
          if (u.isPrivate) return false;
          if (u.blockedList && u.blockedList.includes(me)) return false;
          return true;
        }),
        matcher,
        u => (u.email.toLowerCase() === query.toLowerCase() ? 1000 : matcher.scoreN(u.nName)),
        u => u.displayName
      ).slice(0, SEARCH_MAX_USERS);
      paint();
    }).catch(err => {
      console.warn('User search failed:', err);
      state.users = [];
      state.error = true;
      paint();
    });
  }

  /** Friend ids, their resolved profiles and the viewer's block list. Cached for a minute per signed-in user. */
  _getSocial() {
    const email = this._currentUserEmail;
    const now = Date.now();
    const cached = this._social;
    if (cached && cached.email === email && now - cached.ts < 60000) return cached;

    const db = firebase.firestore();
    const ids = db.collection('friends').doc(email).collection('friendlist').get()
      .then(snap => snap.docs.map(d => d.id))
      .catch(err => { console.warn('Could not load friends', err); return []; });
    const profiles = ids.then(list => this._resolveProfiles(list)).catch(() => new Map());
    const blocked = db.collection('user_data').doc(email).get()
      .then(doc => {
        const data = (doc.exists && doc.data()) || {};
        const list = [].concat(data.blockedUsers || [], data.blocked_users || []);
        return new Set(list.filter(e => typeof e === 'string').map(e => e.toLowerCase()));
      })
      .catch(() => new Set());

    this._social = { email, ts: now, ids, profiles, blocked };
    return this._social;
  }

  /**
   * Direct doc reads. Rules deny `get` when that user blocked you (permission-denied) -> they are skipped.
   * Other failures fall back to an email-prefix placeholder.
   */
  async _resolveProfiles(emails) {
    const db = firebase.firestore();
    const unique = Array.from(new Set(emails)).slice(0, 150);
    await Promise.all(unique.map(async e => {
      const key = e.toLowerCase();
      if (this._profileCache.has(key)) return;
      try {
        const doc = await db.collection('user_data').doc(e).get();
        this._profileCache.set(key, doc.exists ? searchParseUser(doc) : null);
      } catch (err) {
        if (err && err.code === 'permission-denied') {
          this._profileCache.set(key, null);
        } else {
          const base = e.split('@')[0];
          this._profileCache.set(key, {
            email: e, displayName: base, photoUrl: SEARCH_DEFAULT_PFP, verified: false,
            frame: null, nName: searchNorm(base), isPrivate: false
          });
        }
      }
    }));
    const out = new Map();
    unique.forEach(e => {
      const entry = this._profileCache.get(e.toLowerCase());
      if (entry) out.set(e.toLowerCase(), entry);
    });
    return out;
  }

  /**
   * Firestore prefix queries are case sensitive, so the same prefix is queried in a few casings
   * (as typed, lower, UPPER, Capitalised, Title Case) and merged. Matches are prefix-of-display-name only;
   * an exact full email is fetched by document id.
   */
  async _searchUsersRemote(q) {
    const db = firebase.firestore();
    const cap = w => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w);
    const variants = Array.from(new Set([q, q.toLowerCase(), q.toUpperCase(), cap(q), q.split(' ').map(cap).join(' ')]));

    const prefix = variants.map(v =>
      db.collection('user_data').orderBy('display name').startAt(v).endAt(v + '\uf8ff').limit(40).get()
        .then(snap => ({ ok: true, docs: snap.docs }))
        .catch(error => ({ ok: false, error }))
    );
    const exact = SEARCH_EMAIL_RX.test(q)
      ? Array.from(new Set([q, q.toLowerCase()])).map(e =>
          db.collection('user_data').doc(e).get().then(d => (d.exists ? d : null)).catch(() => null))
      : [];

    const [prefixRes, exactRes] = await Promise.all([Promise.all(prefix), Promise.all(exact)]);
    if (prefixRes.every(r => !r.ok)) throw prefixRes[0].error;

    const docs = prefixRes.flatMap(r => (r.ok ? r.docs : [])).concat(exactRes.filter(Boolean));
    const seen = new Set();
    const users = [];
    for (const doc of docs) {
      if (seen.has(doc.id)) continue;
      seen.add(doc.id);
      const user = searchParseUser(doc);
      if (user) {
        users.push(user);
        this._profileCache.set(doc.id.toLowerCase(), user);
      }
    }
    return users;
  }

  _highlightInto(el, text, query) {
    const tokens = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const lower = text.toLowerCase();
    if (!tokens.length || lower.length !== text.length) {
      el.textContent = text;
      return;
    }
    const marked = new Array(text.length).fill(false);
    tokens.forEach(tok => {
      let i = lower.indexOf(tok);
      while (i >= 0) {
        for (let k = i; k < i + tok.length; k++) marked[k] = true;
        i = lower.indexOf(tok, i + tok.length);
      }
    });
    let i = 0;
    while (i < text.length) {
      let j = i;
      while (j < text.length && marked[j] === marked[i]) j++;
      const chunk = text.slice(i, j);
      if (marked[i]) {
        const strong = document.createElement('strong');
        strong.className = 'hl';
        strong.textContent = chunk;
        el.appendChild(strong);
      } else {
        el.appendChild(document.createTextNode(chunk));
      }
      i = j;
    }
  }

  _buildUserRow(user, query, blockedSet) {
    const strings = this._getStrings();
    const item = document.createElement('button');
    item.className = 'search-item';
    item.type = 'button';
    item.dataset.email = user.email;

    const wrap = document.createElement('div');
    wrap.className = 'search-avatar-wrap';

    const img = document.createElement('img');
    img.className = 'search-avatar';
    img.alt = '';
    img.loading = 'lazy';
    img.src = user.photoUrl || SEARCH_DEFAULT_PFP;
    img.onerror = () => { img.onerror = null; img.src = SEARCH_DEFAULT_PFP; };

    const frame = document.createElement('div');
    frame.className = 'search-avatar-frame';
    if (user.frame) {
      frame.style.backgroundImage = `url("${String(user.frame).replace(/"/g, '%22')}")`;
      frame.style.display = 'block';
    }
    wrap.appendChild(img);
    wrap.appendChild(frame);

    const text = document.createElement('div');
    text.className = 'search-text';

    const nameLine = document.createElement('div');
    nameLine.className = 'search-name';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'nm';
    this._highlightInto(nameSpan, user.displayName, query);
    nameLine.appendChild(nameSpan);

    if (user.verified) {
      const badge = document.createElement('img');
      badge.src = '/assets/verified.png';
      badge.alt = 'Verified';
      badge.className = 'verified-icon';
      nameLine.appendChild(badge);
    }
    if (blockedSet && blockedSet.has(user.email.toLowerCase())) {
      const b = document.createElement('span');
      b.className = 'search-badge';
      b.textContent = strings.badgeBlocked;
      nameLine.appendChild(b);
    }

    const emailLine = document.createElement('div');
    emailLine.className = 'search-email';
    emailLine.textContent = user.email;

    text.appendChild(nameLine);
    text.appendChild(emailLine);
    item.appendChild(wrap);
    item.appendChild(text);

    item.addEventListener('click', () => {
      this._go(this._localizePath(`/viewprofile?profile=${encodeURIComponent(user.email)}`));
    });
    return item;
  }

  _buildSectionHeader(label) {
    const h = document.createElement('div');
    h.className = 'search-section';
    h.textContent = label;
    return h;
  }

  _buildPresetList(safeQuery) {
    const presets = [
      {
        label: this._formatMessage('searchPresetMarketplace', { query: safeQuery }),
        href: this._localizePath(`/marketplace?filter=${encodeURIComponent(safeQuery)}`),
        icon: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#FFFFFF"><path d="M841-518v318q0 33-23.5 56.5T761-120H201q-33 0-56.5-23.5T121-200v-318q-23-21-35.5-54t-.5-72l42-136q8-26 28.5-43t47.5-17h556q27 0 47 16.5t29 43.5l42 136q12 39-.5 71T841-518Zm-272-42q27 0 41-18.5t11-41.5l-22-140h-78v148q0 21 14 36.5t34 15.5Zm-180 0q23 0 37.5-15.5T441-612v-148h-78l-22 140q-4 24 10.5 42t37.5 18Zm-178 0q18 0 31.5-13t16.5-33l22-154h-78l-40 134q-6 20 6.5 43t41.5 23Zm540 0q29 0 42-23t6-43l-42-134h-76l22 154q3 20 16.5 33t31.5 13ZM201-200h560v-282q-5 2-6.5 2H751q-27 0-47.5-9T663-518q-18 18-41 28t-49 10q-27 0-50.5-10T481-518q-17 18-39.5 28T393-480q-29 0-52.5-10T299-518q-21 21-41.5 29.5T211-480h-4.5q-2.5 0-5.5-2v282Zm560 0H201h560Z"/></svg>'
      },
      {
        label: this._formatMessage('searchPresetPosts', { query: safeQuery }),
        href: this._localizePath(`/ugc/posts?query=${encodeURIComponent(safeQuery)}`),
        icon: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M240-80q-50 0-85-35t-35-85v-120h120v-560h600v680q0 50-35 85t-85 35H240Zm480-80q17 0 28.5-11.5T760-200v-600H320v480h360v120q0 17 11.5 28.5T720-160ZM360-600v-80h360v80H360Zm0 120v-80h360v80H360ZM240-160h360v-80H200v40q0 17 11.5 28.5T240-160Zm0 0h-40 400-360Z"/></svg>'
      },
      {
        label: this._formatMessage('searchPresetDevMarketplace', { query: safeQuery }),
        href: this._localizePath(`/marketplace?filter=${encodeURIComponent(safeQuery)}&type=dev`),
        icon: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M200-200h520v-184l45-22q16-8 25.5-22t9.5-32q0-17-9.5-31.5T765-514l-45-21v-185H528l-10-68q-3-22-19.5-37T460-840q-23 0-39.5 15T401-788l-10 68H200v86q56 21 88 68t32 106q0 60-32 107t-88 68v85Zm0 80q-34 0-57-23t-23-57v-152q48 0 84-30.5t36-77.5q0-46-36-76t-84-32v-152q0-33 23.5-56.5T200-800h122q7-51 46-85.5t92-34.5q52 0 91 34.5t47 85.5h122q33 0 56.5 23.5T800-720v134q36 18 58 52t22 74q0 41-22 75t-58 51v134q0 34-23.5 57T720-120H200Zm300-340Z"/></svg>'
      },
      {
        label: this._formatMessage('searchPresetSettings', { query: safeQuery }),
        href: this._localizePath(`/my/account?search=${encodeURIComponent(safeQuery)}`),
        icon: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="m370-80-16-128q-13-5-24.5-12T307-235l-119 50L78-375l103-78q-1-7-1-13.5v-27q0-6.5 1-13.5L78-585l110-190 119 50q11-8 23-15t24-12l16-128h220l16 128q13 5 24.5 12t22.5 15l119-50 110 190-103 78q1 7 1 13.5v27q0 6.5-2 13.5l103 78-110 190-118-50q-11 8-23 15t-24 12L590-80H370Zm112-260q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Z"/></svg>'
      },
      {
        label: this._formatMessage('searchPresetPlaygroundsFlags', { query: safeQuery }),
        href: this._localizePath(`/playgrounds/?experiments=${encodeURIComponent(safeQuery)}`),
        icon: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M80-160v-480h120v-160h240v160h80v-160h240v160h120v480H80Zm80-80h640v-320H160v320Zm120-400h80v-80h-80v80Zm320 0h80v-80h-80v80ZM160-240h640-640Zm120-400h80-80Zm320 0h80-80Z"/></svg>'
      }
    ];

    const presetList = document.createElement('div');
    presetList.className = 'search-preset-list';
    presets.forEach(preset => {
      const item = document.createElement('button');
      item.className = 'search-item';
      item.type = 'button';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'search-preset-icon';
      iconWrap.innerHTML = preset.icon;

      const text = document.createElement('div');
      text.className = 'search-text';

      const title = document.createElement('div');
      title.className = 'search-name';
      title.textContent = preset.label;

      text.appendChild(title);

      item.appendChild(iconWrap);
      item.appendChild(text);
      item.addEventListener('click', () => {
        this._go(preset.href);
      });

      presetList.appendChild(item);
    });

    return presetList;
  }

  _buildChipRow() {
      const chipRow = document.createElement('div');
      chipRow.className = 'search-chip-row';

      const chipSuggestions = [
  'Featured',
  'Plugins',
  'Games',
  'Open Source',
  'Themes',
  'Development',
  'Creator Tools',
  'Verified Creators',
  'New Releases',
  'Free',
  'Popular',
  'Staff Picks',
  'Utilities',
  'Experimental'
].filter(Boolean);

      chipSuggestions.forEach(suggestion => {
        const chip = document.createElement('button');
        chip.className = 'search-chip';
        chip.type = 'button';
        chip.textContent = suggestion;
        chip.addEventListener('click', () => {
          this._go(this._localizePath(`/discover?q=${encodeURIComponent(suggestion)}`));
        });
        chipRow.appendChild(chip);
      });

      return chipRow;
  }

  _renderSearchResults(state, query) {
    if (!this.$searchResults) return;
    const safeQuery = String(query || '').trim();
    this.$searchResults.innerHTML = '';

    if (!safeQuery) {
      this._setSearchState(this._getStrings().searchUsers);
      this._hideSearchDropdown();
      return;
    }

    const strings = this._getStrings();
    const friends = state.friends || [];
    const users = state.users || [];
    const pending = state.friends === null || state.users === null;
    const total = friends.length + users.length;

    if (friends.length) {
      this.$searchResults.appendChild(this._buildSectionHeader(strings.sectionFriends));
      friends.forEach(u => this.$searchResults.appendChild(this._buildUserRow(u, safeQuery, state.blocked)));
    }
    if (users.length) {
      this.$searchResults.appendChild(this._buildSectionHeader(strings.sectionUsers));
      users.forEach(u => this.$searchResults.appendChild(this._buildUserRow(u, safeQuery, state.blocked)));
    }

    if (!total) {
      if (pending) {
        this._setSearchState(strings.searchSearching);
      } else if (state.error) {
        this._setSearchState(strings.searchUnavailable);
        this.$searchResults.appendChild(this._buildPresetList(safeQuery));
      } else {
        this._setSearchState(this._formatMessage('noUsersFoundFor', { query: safeQuery }));
        this.$searchResults.appendChild(this._buildChipRow());
        this.$searchResults.appendChild(this._buildPresetList(safeQuery));
      }
    } else {
      this._setSearchState(pending ? strings.searchSearching : this._formatMessage('foundResults', { count: total }));
      if (!pending) this.$searchResults.appendChild(this._buildPresetList(safeQuery));
    }

    this._showSearchDropdown();
    if (total) this._checkBanned();
  }

  /** Android shows a "banned" tag on search rows; same lookup here, applied once it resolves. */
  async _checkBanned() {
    const rows = Array.from(this.$searchResults.querySelectorAll('.search-item[data-email]'));
    const db = firebase.firestore();
    const todo = rows.map(r => r.dataset.email).filter(e => !this._bannedCache.has(e.toLowerCase()));
    await Promise.all(Array.from(new Set(todo)).map(async e => {
      try {
        const doc = await db.collection('banned_users').doc(e).get();
        this._bannedCache.set(e.toLowerCase(), doc.exists);
      } catch (_) { /* rules may deny; just no tag */ }
    }));
    this.$searchResults.querySelectorAll('.search-item[data-email]').forEach(row => {
      if (this._bannedCache.get(row.dataset.email.toLowerCase()) !== true) return;
      const line = row.querySelector('.search-name');
      if (!line || line.querySelector('.search-badge.banned')) return;
      const b = document.createElement('span');
      b.className = 'search-badge banned';
      b.textContent = this._getStrings().badgeBanned;
      line.appendChild(b);
    });
  }

  _setSearchState(text) {
    if (this.$searchMeta) this.$searchMeta.textContent = text;
  }

  _clearSearchResults(metaText) {
    if (this.$searchResults) this.$searchResults.innerHTML = '';
    if (this.$searchMeta && metaText) this.$searchMeta.textContent = metaText;
    this._updateSearchHintVisibility();
  }

  _updateSearchHintVisibility() {
    const hasQuery = String(this.$searchInput?.value || '').trim();
    if (!this.$searchHint) return;
    const shouldShow = Boolean(this.$searchDropdown?.classList.contains('show') && hasQuery);
    this.$searchHint.classList.toggle('show', shouldShow);
  }

  _showSearchDropdown() {
    if (!this.$searchDropdown) return;
    this.$searchDropdown.classList.add('show');
    this.$searchDropdown.setAttribute('aria-hidden', 'false');
    this._updateSearchHintVisibility();
  }

  _hideSearchDropdown() {
    if (!this.$searchDropdown) return;
    this.$searchDropdown.classList.remove('show');
    this.$searchDropdown.setAttribute('aria-hidden', 'true');
    this.$searchHint?.classList.remove('show');
  }

  _onDocumentClick(e) {
    if (this._pageLocked) return;
    // Ignore the synthetic document click that Chrome Android fires immediately
    // after .focus() is called — this would otherwise close the panel instantly.
    if (this._mobileSearchJustOpened) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];

    const clickedInsideCoin = path.includes(this.$coin) || path.includes(this.$coinDropdown) || path.includes(this.$coin?.parentElement);
    const clickedInsideProfile = path.includes(this.$profileArea) || path.includes(this.$dropdown);
    const clickedInsideMobile = path.includes(this.$mobileMenu) || path.includes(this.$hamburger);
    const clickedInsideSearch = path.includes(this.$searchShell) || path.includes(this.$searchDropdown) || path.includes(this.$center);

    if (!clickedInsideCoin) this._hideCoinDropdown();
    if (!clickedInsideProfile) this._hideDropdown();
    if (!clickedInsideMobile) this._closeMobileMenu();
    if (!clickedInsideSearch) {
      this._hideSearchDropdown();
      this._hideMobileSearchPanel();
    }
  }

  _focusSearch() {
    if (this._pageLocked || this._legacy || !this.$searchInput) return;
    this._hideDropdown();
    this._hideCoinDropdown();
    this._closeMobileMenu();
    if (window.innerWidth <= 900) {
      this._showMobileSearchPanel();
      return;
    }
    this.$searchInput.focus();
    this.$searchInput.select();
    if (this.$searchInput.value.trim() && this._currentUserEmail) {
      this._showSearchDropdown();
      this._scheduleSearch(this.$searchInput.value);
    }
  }

  _onWindowKeydown(e) {
    // "/" jumps to search (like GitHub / YouTube), unless the user is already typing somewhere (or search is hidden on legacy pages)
    if (e.key === '/' && !this._legacy && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.defaultPrevented && !this._pageLocked) {
      const target = (typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target) || {};
      const typing = target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || '');
      if (!typing) {
        e.preventDefault();
        this._focusSearch();
        return;
      }
    }
    if (e.key === 'Escape') {
      this._hideDropdown();
      this._hideCoinDropdown();
      this._closeMobileMenu();
      this._hideSearchDropdown();
    }
  }

  _onResize() {
    const isMobile = window.innerWidth <= 900;
    if (isMobile === this._wasMobile) return;
    this._wasMobile = isMobile;
    this._hideDropdown();
    this._hideCoinDropdown();
    this._closeMobileMenu();
    this._hideSearchDropdown();
    this._hideMobileSearchPanel();
  }

  _syncScrollLock() {
    const lock = Boolean(this._mobileMenuOpen || this._mobileSearchOpen);
    document.documentElement.style.overflow = lock ? 'hidden' : '';
    if (this.$drawerScrim) this.$drawerScrim.classList.toggle('show', Boolean(this._mobileMenuOpen));
  }

  _markActiveNav() {
    const path = (window.location.pathname || '/')
      .replace(/^\/(en|es|ru|de|ja)(?=\/|$)/, '')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
    this._shadow.querySelectorAll('.nav a, .mobile-menu a').forEach(a => {
      const target = a.getAttribute('data-target') || '';
      const on = target === '/home' ? (path === '/home' || path === '/') : (path === target || path.startsWith(target + '/'));
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  _toggleMobileMenu() {
    if (this._pageLocked) return;
    this._mobileMenuOpen = !this._mobileMenuOpen;
    if (this._mobileMenuOpen) {
      this.$mobileMenu.classList.add('show');
      this.$mobileMenu.setAttribute('aria-hidden', 'false');
      this.$hamburger.setAttribute('aria-expanded', 'true');
      this._syncScrollLock();
    } else {
      this._closeMobileMenu();
    }
  }

  _showMobileSearchPanel() {
    if (this._pageLocked) return;
    this._mobileSearchOpen = true;
    this._mobileSearchJustOpened = true;
    if (this.$center) this.$center.classList.add('mobile-visible');
    this._syncScrollLock();
    if (this.$searchInput) {
      // Defer focus to the next animation frame so that the current tap/click
      // event cycle fully completes first. On Chrome Android, calling .focus()
      // synchronously during a click handler causes a synthetic document click
      // which immediately triggers _onDocumentClick and closes the panel.
      requestAnimationFrame(() => {
        this.$searchInput.focus();
        // Clear the guard after a short delay so normal outside-clicks still close
        setTimeout(() => { this._mobileSearchJustOpened = false; }, 150);
      });
    }
  }

  _hideMobileSearchPanel() {
    this._mobileSearchOpen = false;
    if (this.$center) this.$center.classList.remove('mobile-visible');
    this._syncScrollLock();
  }

  _toggleMobileSearch() {
    if (this._pageLocked) return;
    if (this._mobileSearchOpen) {
      this._hideMobileSearchPanel();
    } else {
      this._showMobileSearchPanel();
    }
  }

  _closeMobileMenu() {
    this._mobileMenuOpen = false;
    this.$mobileMenu.classList.remove('show');
    this.$mobileMenu.setAttribute('aria-hidden', 'true');
    this.$hamburger.setAttribute('aria-expanded', 'false');
    this._syncScrollLock();
  }

  /** Phone-only header of the profile menu: avatar (+frame), name, verified badge and full email. */
  _syncProfilePreview() {
    if (!this.$ppPreview) return;
    const signedIn = Boolean(this._currentUserEmail);
    this.$ppPreview.hidden = !signedIn;
    if (!signedIn) return;

    this.$ppPfp.style.backgroundImage = this.$pfp.style.backgroundImage;
    const frame = String(this._profileFrame || '').trim();
    this.$ppFrame.style.backgroundImage = frame ? `url("${frame.replace(/"/g, '%22')}")` : '';

    this.$ppName.replaceChildren();
    const label = document.createElement('span');
    label.className = 'pp-name-text';
    label.textContent = (this.$name.firstChild && this.$name.firstChild.nodeType === Node.TEXT_NODE
      ? this.$name.firstChild.textContent : this.$name.textContent) || this._currentUserEmail;
    this.$ppName.appendChild(label);
    if (this._verifiedIcon) this.$ppName.appendChild(this._verifiedIcon.cloneNode(true));
    this.$ppEmail.textContent = this._currentUserEmail;
  }

  _toggleDropdown() {
    if (this._pageLocked) return;
    const show = !this.$dropdown.classList.contains('show');
    if (show) {
      this.$dropdown.classList.add('show');
      this.$profileArea.setAttribute('aria-expanded', 'true');
      this.$dropdown.setAttribute('aria-hidden', 'false');
      this._syncProfilePreview();
      this._hideCoinDropdown();
    } else {
      this._hideDropdown();
    }
  }

  _hideDropdown() {
    this.$dropdown.classList.remove('show');
    this.$profileArea.setAttribute('aria-expanded', 'false');
    this.$dropdown.setAttribute('aria-hidden', 'true');
  }

  _toggleCoinDropdown() {
    if (this._pageLocked) return;
    const show = !this.$coinDropdown.classList.contains('show');
    if (show) {
      this.$coinDropdown.classList.add('show');
      this.$coin.setAttribute('aria-expanded', 'true');
      this.$coinDropdown.setAttribute('aria-hidden', 'false');
      this._hideDropdown();
    } else {
      this._hideCoinDropdown();
    }
  }

  _hideCoinDropdown() {
    if (!this.$coinDropdown) return;
    this.$coinDropdown.classList.remove('show');
    this.$coin.setAttribute('aria-expanded', 'false');
    this.$coinDropdown.setAttribute('aria-hidden', 'true');
  }

  /** Seasonal chip + profile-menu toggle; the page-wide accent comes from DPSeasonal, this sets the topbar's own. */
  _renderSeason() {
    if (!this.$season) return;
    const S = DPSeasonal.state(), on = !!S.id && !this._legacy;
    this.$season.hidden = !on;
    if (this.$fxToggle) this.$fxToggle.hidden = !on;
    if (!on) { this.style.removeProperty('--tb-accent'); this.style.removeProperty('--tb-focus'); return; }
    this.$seasonEmoji.textContent = S.emoji;
    this.$seasonText.textContent = S.title;
    this.$season.setAttribute('aria-pressed', String(S.fxOn));
    this.$season.title = S.fxLabel;
    this.$season.setAttribute('aria-label', S.title + ' — ' + S.fxLabel);
    if (this.$fxToggle) this.$fxToggle.textContent = S.emoji + ' ' + S.fxLabel;
    this.style.setProperty('--tb-accent', S.c.v);
    this.style.setProperty('--tb-focus', 'color-mix(in srgb, ' + S.c.v + ' 45%, transparent)');
  }

  _setupTheme() {
    const saved = localStorage.getItem('dp-theme') || (document.body.classList.contains('light') ? 'light' : 'dark');
    this._applyTheme(saved);
  }

  /** /terms, /terms-de, /terms-* (optionally behind /es|/ru|/de|/ja): the topbar must not send the user anywhere. */
  _isTermsPage() {
    const path = (window.location.pathname || '/')
      .replace(LOCALE_PATH_RX, '')
      .replace(/\.html$/i, '')
      .replace(/\/+$/, '') || '/';
    return /^\/terms(?:-[a-z0-9-]+)?(?:\/|$)/i.test(path);
  }

  /** Single exit point for every topbar navigation. */
  _go(url) {
    if (!url || this._isTermsPage()) return;
    window.location.href = url;
  }

  _isReactivatePath() {
    const path = String(window.location.pathname || '').replace(/\.html$/, '').replace(/\/+/g, '/');
    return /^(?:\/(?:es|ru|de|ja))?\/reactivate(?:\/|$)/i.test(path);
  }

  _isDeactivatedAccount(data) {
    if (!data) return false;
    const status = String(data.status || data.accountStatus || data.account_status || '').trim().toLowerCase();
    return data.deactivated === true ||
      data.isDeactivated === true ||
      data.is_deactivated === true ||
      data.disabled === true ||
      data.accountDisabled === true ||
      data.account_disabled === true ||
      status === 'deactivated' || status === 'disabled';
  }

  _renderDeactivatedState() {
    DPSeasonal.setUser(null);
    if (this._verifiedIcon) {
      this._verifiedIcon.remove();
      this._verifiedIcon = null;
    }

    this._profileFrame = '';
    this.$coin.textContent = 'DF$ ?';
    if (this.$coinBalanceSummary) this.$coinBalanceSummary.textContent = 'DF$ ?';
    this.$pfp.style.backgroundImage = "url('/org-owner.jpg')";
    this.$name.textContent = 'No One!';
    this.$email.textContent = 'nobody@users.darkpurpleof.github.io';
    // behave like a logged-in account (coins, search, phone profile card) without a real session
    this._deactivated = true;
    this._currentUserEmail = 'nobody@users.darkpurpleof.github.io';

    this._showSignedInDropdownOptions();
    this._syncProfilePreview();
  }

  _shouldRedirectToReactivate() {
    if (this._isReactivatePath() || this._isTermsPage()) return false;
    try {
      if (sessionStorage.getItem('reactivate_ticket')) return true;
    } catch (_) {}
    return false;
  }

  _redirectToReactivate() {
    if (this._isReactivatePath() || this._isTermsPage()) return;
    const target = this._localizePath('/reactivate');
    window.location.replace(target);
  }

  _normalizeLocale(value) {
    if (!value || typeof value !== 'string') return LOCALE_FALLBACK;
    const code = String(value).trim().toLowerCase().split(/[-_]/)[0];
    return SUPPORTED_LOCALES.includes(code) ? code : LOCALE_FALLBACK;
  }

  _getBrowserLocale() {
    // First, try to get locale from URL path
    const pathMatch = LOCALE_PATH_RX.exec(window.location.pathname || '/');
    if (pathMatch) return pathMatch[1];

    // Fall back to browser language
    const source = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages[0] : navigator.language || navigator.userLanguage || LOCALE_FALLBACK;
    return this._normalizeLocale(source);
  }

  _getPathLocale() {
    const pathMatch = LOCALE_PATH_RX.exec(window.location.pathname || '/');
    return pathMatch ? pathMatch[1] : null;
  }

  _getStrings() {
    return LOCALE_STRINGS[this._locale] || LOCALE_STRINGS[LOCALE_FALLBACK];
  }

  _formatMessage(key, data = {}) {
    let message = String(this._getStrings()[key] || '');
    message = message.replace(/\{count\}/g, String(data.count ?? ''));
    message = message.replace(/\{query\}/g, String(data.query ?? ''));
    message = message.replace(/\{s\}/g, data.count === 1 ? '' : 's');
    return message;
  }

  _localizePath(rawPath) {
    if (!rawPath || typeof rawPath !== 'string') return rawPath || '';
    const path = rawPath.trim();
    if (!path.startsWith('/')) return path;
    if (/^\/\/[\w\W]/.test(path) || /^https?:\/\//.test(path)) return path;

    const ignoredPrefixes = ['/assets/', '/org-owner.jpg', '/favicon', '/site.webmanifest', '/manifest', '/robots.txt'];
    if (ignoredPrefixes.some(prefix => path.startsWith(prefix))) return path;

    if (SUPPORTED_LOCALES.some(loc => path === `/${loc}` || path.startsWith(`/${loc}/`))) {
      return path;
    }

    const prefix = LOCALE_ROUTE_PREFIX[this._locale] || '';
    if (!prefix) return path;

    const queryStart = path.indexOf('?');
    const hashStart = path.indexOf('#');
    const splitIndex = queryStart > -1 ? queryStart : hashStart > -1 ? hashStart : path.length;
    const base = path.slice(0, splitIndex);
    const rest = path.slice(splitIndex);
    if (base === '/home' || base === '/home/' || base === '/') return `${prefix}/${rest}`;
    return `${prefix}${base}${rest}`;
  }

  _resolveNavigationTarget(element) {
    const rawTarget = element.getAttribute('data-target') || element.getAttribute('href') || '';
    return this._localizePath(rawTarget);
  }

  _setLocale(locale, { redirect = true } = {}) {
    const normalized = this._normalizeLocale(locale);
    this._locale = normalized;
    DPSeasonal.setLocale(normalized);
    const strings = this._getStrings();

    if (this.$searchInput) {
      this.$searchInput.placeholder = strings.searchPlaceholder;
      this.$searchInput.setAttribute('aria-label', strings.searchPlaceholder);
    }
    if (this.$searchMeta) this.$searchMeta.textContent = strings.searchUsers;
    if (this.$searchHint) this.$searchHint.textContent = strings.searchDiscoverHint;
    this._updateSearchHintVisibility();
    if (this.$coin) this.$coin.setAttribute('aria-label', strings.coinAria);
    if (this.$brand) {
      this.$brand.setAttribute('aria-label', strings.brandAria);
      this.$brand.href = this._localizePath('/home');
    }
    if (this.$legacyReturn) {
      this.$legacyReturn.href = this._localizePath('/home');
      if (this.$legacyReturnText) this.$legacyReturnText.textContent = strings.returnPresent;
    }
    if (this.$mobileSearchBtn) this.$mobileSearchBtn.setAttribute('aria-label', strings.mobileSearchAria);
    { const dc = this._shadow.getElementById('drawer-close'); if (dc) dc.setAttribute('aria-label', strings.closeAria); }
    { const back = this._shadow.getElementById('search-back'); if (back) back.setAttribute('aria-label', strings.backAria); }
    if (this.$mobileCoinBtn) this.$mobileCoinBtn.setAttribute('aria-label', strings.mobileCoinAria);
    if (this.$coinLabel) this.$coinLabel.textContent = strings.balanceLabel;

    const navLabels = [strings.navHome, strings.navPosts, strings.navCreate, strings.navMarketplace, strings.navChats];
    this._shadow.querySelectorAll('.nav a').forEach((a, index) => {
      if (navLabels[index]) a.textContent = navLabels[index];
      a.href = this._localizePath(a.getAttribute('data-target') || a.getAttribute('href'));
    });
    this._shadow.querySelectorAll('.mobile-menu a').forEach((a, index) => {
      if (navLabels[index]) a.textContent = navLabels[index];
      a.href = this._localizePath(a.getAttribute('data-target') || a.getAttribute('href'));
    });

    if (this.$redeem) {
      this.$redeem.textContent = strings.redeem;
      this.$redeem.href = this._localizePath('/redeem');
    }
    if (this.$gifts) {
      this.$gifts.textContent = strings.myGifts;
      this.$gifts.href = this._localizePath('/gifts');
    }
    if (this.$trans) {
      this.$trans.textContent = strings.transactions;
      this.$trans.href = this._localizePath('/transactions');
    }
    if (this.$login) {
      this.$login.textContent = strings.login;
      this.$login.href = this._localizePath('/login');
    }
    if (this.$settings) {
      this.$settings.textContent = strings.settings;
      this.$settings.href = this._localizePath('/my/account');
    }
    if (this.$migrateLink && this.$migrateLabel) {
      this.$migrateLabel.textContent = strings.migrateAccount;
      this.$migrateLink.href = this._localizePath('/migrate');
    }
    if (this.$connections) {
      this.$connections.textContent = strings.connections;
      this.$connections.href = this._localizePath('/connections');
    }
    if (this.$support) {
      this.$support.textContent = strings.support;
      this.$support.href = this._localizePath('/support');
    }
    if (this.$manageBlocked) {
      this.$manageBlocked.textContent = strings.manageBlocked;
      this.$manageBlocked.href = this._localizePath('/manageblockedusers');
    }
    if (this.$beta) {
      this.$beta.textContent = strings.beta;
      this.$beta.href = this._localizePath('/creator/beta-features');
    }
    if (this.$edit) {
      this.$edit.textContent = strings.editProfile;
      this.$edit.href = this._localizePath('/profile');
    }
    if (this.$logout) {
      this.$logout.textContent = strings.logout;
    }
    if (this.$name && !this._currentUser) {
      this.$name.textContent = strings.signedOutName;
    }
    // After updating UI, ensure the URL matches the selected locale.
    try {
      if (redirect && this._localeRedirectEnabled && typeof this._maybeRedirectForLocale === 'function') this._maybeRedirectForLocale();
    } catch (err) {
      console.warn('Locale redirect check failed:', err);
    }
  }

  _maybeRedirectForLocale() {
    try {
      if (this._isTermsPage()) return;
      const pathname = window.location.pathname || '/';
      // Avoid redirecting for static assets or special paths
      const ignoredPrefixes = ['/assets/', '/org-owner.jpg', '/favicon', '/site.webmanifest', '/manifest', '/robots.txt', '/extras/', '/public/', '/flatpak/', '/release/', '/downloads/', '/legacy/', '/system/'];
      if (ignoredPrefixes.some(p => pathname.startsWith(p))) return;

      const match = LOCALE_PATH_RX.exec(pathname);
      const currentLocale = match ? match[1] : LOCALE_FALLBACK;
      const desiredLocale = this._locale || this._getBrowserLocale();
      if (!desiredLocale || currentLocale === desiredLocale) return;

      // Path without any locale prefix
      const base = match ? (pathname.slice(match[0].length) || '/') : pathname;
      const logical = base.replace(/\.html$/, '').replace(/\/+$/, '') || '/';

      // Don't yank the user off the login page: the sign-in flow navigates on by itself, and
      // bouncing /login -> /es/login right after authentication used to strand them there.
      if (LOCALE_REDIRECT_SKIP.some(p => logical === p || logical.startsWith(p + '/'))) return;

      // Home is /home in English and the locale root elsewhere (/es/, /ru/, ...)
      const desiredPrefix = LOCALE_ROUTE_PREFIX[desiredLocale] || '';
      let newPath;
      if (logical === '/' || logical === '/home') {
        newPath = desiredPrefix ? `${desiredPrefix}/` : '/home';
      } else {
        newPath = desiredPrefix + base;
      }
      if (!newPath.startsWith('/')) newPath = '/' + newPath;
      if (newPath === pathname) return;

      // Use replace to avoid adding back/forward history entries
      window.location.replace(newPath + (window.location.search || '') + (window.location.hash || ''));
    } catch (err) {
      console.warn('Locale redirect failed:', err);
    }
  }

  _applyTheme(name) {
    if (name === 'light') {
      document.body.classList.remove('dark');
      document.body.classList.add('light');
      document.documentElement.style.setProperty('--topbar-bg', '#ffffff');
      document.documentElement.style.setProperty('--topbar-text', '#111111');
      document.documentElement.style.setProperty('--topbar-border', 'rgba(0,0,0,0.06)');
      document.documentElement.style.setProperty('--chip-bg', 'rgba(0,0,0,0.04)');
      document.documentElement.style.setProperty('--chip-hover', 'rgba(0,0,0,0.06)');
      document.documentElement.style.setProperty('--dropdown-bg', '#ffffff');
      document.documentElement.style.setProperty('--dropdown-text', '#111111');
      document.documentElement.style.setProperty('--nav-hover', 'rgba(0,0,0,0.04)');
      document.documentElement.style.setProperty('--surface-border', 'rgba(0,0,0,0.08)');
      document.documentElement.style.setProperty('--surface-border-strong', 'rgba(0,0,0,0.11)');
      document.documentElement.style.setProperty('--focus-ring', 'rgba(0,0,0,0.18)');
    } else {
      document.body.classList.remove('light');
      document.body.classList.add('dark');
      document.documentElement.style.setProperty('--topbar-bg', '#1f1f1f');
      document.documentElement.style.setProperty('--topbar-text', '#e9e9e9');
      document.documentElement.style.setProperty('--topbar-border', 'rgba(255,255,255,0.06)');
      document.documentElement.style.setProperty('--chip-bg', 'rgba(255,255,255,0.03)');
      document.documentElement.style.setProperty('--chip-hover', 'rgba(255,255,255,0.05)');
      document.documentElement.style.setProperty('--dropdown-bg', '#262626');
      document.documentElement.style.setProperty('--dropdown-text', '#e9e9e9');
      document.documentElement.style.setProperty('--nav-hover', 'rgba(255,255,255,0.03)');
      document.documentElement.style.setProperty('--surface-border', 'rgba(255,255,255,0.06)');
      document.documentElement.style.setProperty('--surface-border-strong', 'rgba(255,255,255,0.09)');
      document.documentElement.style.setProperty('--focus-ring', 'rgba(168,85,247,0.35)');
    }
  }

  _waitForFirebaseAndInit() {
    const triesMax = 100;
    let tries = 0;

    const step = async () => {
      if (this._pageLocked) return;
      tries++;

      const sdkReady = Boolean(
        window.firebase &&
        typeof firebase.initializeApp === 'function' &&
        typeof firebase.auth === 'function' &&
        typeof firebase.firestore === 'function'
      );

      if (sdkReady) {
        try {
          await this._enableFirestorePersistence(firebase.firestore());
          await this._initFirebase();
        } catch (err) {
          console.error('Firebase init failed:', err);
          this._renderSignedOut();
        }
      } else if (tries < triesMax) {
        setTimeout(step, 100);
      } else {
        console.warn('Firebase SDK did not become ready. Topbar will show limited functionality.', {
          app: Boolean(window.firebase),
          auth: Boolean(window.firebase && typeof firebase.auth === 'function'),
          firestore: Boolean(window.firebase && typeof firebase.firestore === 'function')
        });
        this._localeRedirectEnabled = true;
        this._renderSignedOut();
      }
    };

    step();
  }

  async _initFirebase() {
    const auth = firebase.auth();
    const db = firebase.firestore();

    if (this._authUnsub) this._authUnsub();

    const blocked = await this._runGlobalAccessChecks(db);
    if (blocked) return;

    this._authUnsub = auth.onAuthStateChanged(async user => {
      if (this._pageLocked) return;
      if (!this._localeRedirectEnabled) this._localeRedirectEnabled = true;

      this._currentUser = user;
      this._currentUserEmail = user?.email || null;
      this._deactivated = false;

      if (this._shouldRedirectToReactivate()) {
        this._redirectToReactivate();
        return;
      }

      if (!user) {
        let hasReactivateTicket = false;
        try { hasReactivateTicket = Boolean(sessionStorage.getItem('reactivate_ticket')); } catch (_) {}
        if (this._isReactivatePath() && hasReactivateTicket) this._renderDeactivatedState();
        else this._renderSignedOut();
        return;
      }

      try {
        const deactivatedSnap = await db.collection('user_data').doc(user.email).get();
        const deactivatedData = deactivatedSnap.exists ? deactivatedSnap.data() || {} : {};
        if (this._isDeactivatedAccount(deactivatedData)) {
          this._renderDeactivatedState();
          this._redirectToReactivate();
          return;
        }

        const termsAccepted = await this._ensureTermsAccepted(user, db);
        if (!termsAccepted) return;

                let isBanned = false;

        try {
          const banned = await db.collection('banned_users').doc(user.email).get();
          if (banned.exists) {
            isBanned = true;
            this.$coin.textContent = 'DF$ ?';

            if (!window.location.pathname.includes('/not-approved') && !this._isBanRedirectExempt()) {
              window.location.replace(this._localizePath('/not-approved.html'));
              return;
            }
          }
        } catch (err) {
          console.warn('Failed checking banned_users', err);
        }

        this.$dropdown.classList.toggle('banned-menu', isBanned);

        // Banned users never get the terms dialog
        if (!isBanned) {
          const termsAccepted = await this._ensureTermsAccepted(user, db);
          if (!termsAccepted) return;
        }

        try {
          const snap = await db.collection('user_data').doc(user.email).get();
          const data = snap.exists ? snap.data() : {};
          DPSeasonal.setUser({ birth_date: data.birth_date, region: data.region || data.country, name: data['display name'] || data.display_name || '' });
          const accountLang = data.lang ? this._normalizeLocale(data.lang) : '';
          const locale = accountLang || this._getPathLocale() || LOCALE_FALLBACK;
          this._setLocale(locale);
          const coins = Number(data.coins || 0);

          if (!isBanned) {
            const compactBalance = `DF$ ${this._compact(coins)}`;
            this.$coin.textContent = compactBalance;
            if (this.$coinBalanceSummary) this.$coinBalanceSummary.textContent = compactBalance;
          } else {
            this.$coin.textContent = 'DF$ ?';
            if (this.$coinBalanceSummary) this.$coinBalanceSummary.textContent = 'DF$ ?';
          }

          this.$pfp.style.backgroundImage = `url(${data.profile_picture || '/org-owner.jpg'})`;
          this._profileFrame = data.profile_picture_frame || '';
          const display = data['display name'] || data.display_name || user.email;
          this.$name.textContent = display;
          this.$email.textContent = data.tagline || user.email.replace(/@.*/, '');

          if (data.is_verified) {
            if (!this._verifiedIcon) {
              const img = document.createElement('img');
              img.src = '/assets/verified.png';
              img.alt = 'Verified';
              img.className = 'verified-icon';
              this.$name.appendChild(img);
              this._verifiedIcon = img;
            }
          } else if (this._verifiedIcon) {
            this._verifiedIcon.remove();
            this._verifiedIcon = null;
          }

          this._showSignedInDropdownOptions();
        } catch (err) {
          console.warn('Failed loading user_data', err);
          this._renderSignedInBasic(user);
        }
      } catch (err) {
        console.warn('Auth handling failed:', err);
        this._renderSignedOut();
      }
    });
  }

  async _runGlobalAccessChecks(db) {
    if (this._globalGatesChecked && this._globalGatePromise) {
      const result = await this._globalGatePromise;
      if (result.locked) {
        await this._takeoverWithHTML(result.path);
        return true;
      }
      return false;
    }

    this._globalGatesChecked = true;
    this._globalGatePromise = this._evaluateGlobalGates(db);
    const result = await this._globalGatePromise;

    if (result.locked) {
      await this._takeoverWithHTML(result.path);
      return true;
    }

    return false;
  }

  async _evaluateGlobalGates(db) {
    try {
      const [ipInfo, generalSnap] = await Promise.all([
        this._fetchIpInfo(),
        db.doc('server_global_data/general').get()
      ]);

      const generalData = generalSnap.exists ? generalSnap.data() || {} : {};

      if (this._isTrue(generalData.maintenance)) {
        return { locked: true, path: '/extras/503.html' };
      }

      const rawBannedCountries =
        Array.isArray(generalData.banned_countries) ? generalData.banned_countries :
        Array.isArray(generalData.bannedCountries) ? generalData.bannedCountries :
        [];

      const bannedCountries = rawBannedCountries
        .map(v => String(v || '').trim().toUpperCase())
        .filter(Boolean);

      const country = String(ipInfo?.country || '').trim().toUpperCase();
      if (country && bannedCountries.includes(country)) {
        return { locked: true, path: '/extras/451.html' };
      }

      const ip = String(ipInfo?.ip || '').trim();
      if (ip) {
        const ipDoc = await db.collection('banned_ips').doc(ip).get();
        if (ipDoc.exists) {
          return { locked: true, path: '/extras/403.html' };
        }

        const altQuery = await db.collection('banned_ips').where('ip', '==', ip).limit(1).get();
        if (!altQuery.empty) {
          return { locked: true, path: '/extras/403.html' };
        }
      }
    } catch (err) {
      console.warn('Global gate evaluation failed, allowing page to continue:', err);
    }

    return { locked: false, path: null };
  }

  async _fetchIpInfo() {
    try {
      const res = await fetch('https://ipinfo.io/json', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        mode: 'cors'
      });

      if (!res.ok) throw new Error(`ipinfo status ${res.status}`);

      const data = await res.json();
      return {
        ip: data?.ip || '',
        country: data?.country || ''
      };
    } catch (err) {
      console.warn('IP info fetch failed:', err);
      return { ip: '', country: '' };
    }
  }

  async _ensureTermsAccepted(user, db) {
    if (!user || !user.email) return true;

    try {
      const banned = await db.collection('banned_users').doc(user.email).get();
      if (banned.exists) return true;
    } catch (err) {
      console.warn('Ban check inside terms gate failed:', err);
    }

    try {
      const generalSnap = await db.doc('server_global_data/general').get();
      const generalData = generalSnap.exists ? generalSnap.data() || {} : {};
      const serverTerms = generalData.TermsUpdated;

      if (!this._isFirestoreTimestamp(serverTerms)) {
        return true;
      }

      const userSnap = await db.collection('user_data').doc(user.email).get();
      const userData = userSnap.exists ? userSnap.data() || {} : {};
      const lastAgreed = userData.terms_service_lastagreed;

      const needsDialog =
        !this._isFirestoreTimestamp(lastAgreed) ||
        this._timestampToMillis(serverTerms) > this._timestampToMillis(lastAgreed);

      if (!needsDialog) return true;

      if (this._isInWebView()) {
        console.warn('WebView detected; skipping terms dialog.');
        return true;
      }

      const accepted = await this._showTermsDialog();
      if (!accepted) {
        await this._takeoverWithHTML('/extras/403.html');
        return false;
      }

      await db.collection('user_data').doc(user.email).set({
        terms_service_lastagreed: firebase.firestore.Timestamp.now()
      }, { merge: true });

      return true;
    } catch (err) {
      console.warn('Terms check failed:', err);
      return true;
    }
  }

  _showTermsDialog() {
    return new Promise(resolve => {
      if (this._pageLocked) {
        resolve(false);
        return;
      }

      const existing = document.getElementById('dp-terms-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'dp-terms-overlay';
      overlay.innerHTML = `
        <style>
          #dp-terms-overlay {
            position: fixed;
            inset: 0;
            z-index: 999999;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0, 0, 0, 0.72);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            padding: 20px;
            box-sizing: border-box;
            font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial;
          }
          #dp-terms-overlay .card {
            width: min(720px, 100%);
            max-height: min(80vh, 720px);
            overflow: auto;
            background: var(--terms-bg, #141414);
            color: var(--terms-text, #f2f2f2);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 20px;
            box-shadow: 0 20px 80px rgba(0,0,0,0.45);
            padding: 24px;
            box-sizing: border-box;
          }
          #dp-terms-overlay h2 {
            margin: 0 0 12px 0;
            font-size: 22px;
            line-height: 1.2;
          }
          #dp-terms-overlay p {
            margin: 0 0 12px 0;
            line-height: 1.6;
            opacity: 0.95;
          }
          #dp-terms-overlay a {
            color: #c4b5fd;
            text-decoration: underline;
          }
          #dp-terms-overlay .actions {
            display: flex;
            gap: 12px;
            justify-content: flex-end;
            margin-top: 20px;
            flex-wrap: wrap;
          }
          #dp-terms-overlay button {
            border: none;
            border-radius: 12px;
            padding: 12px 16px;
            font: inherit;
            font-weight: 700;
            cursor: pointer;
          }
          #dp-terms-overlay .accept {
            background: #6b21a8;
            color: white;
          }
          #dp-terms-overlay .decline {
            background: rgba(255,255,255,0.08);
            color: inherit;
          }
        </style>
        <div class="card" role="dialog" aria-modal="true" aria-labelledby="dp-terms-title">
          <h2 id="dp-terms-title">${this._getStrings().termsTitle}</h2>
          <p>${this._getStrings().termsIntro}</p>
          <p>${this._getStrings().termsConfirm}</p>
          <p><a href="https://darkpurpleof.github.io/terms" target="_blank" rel="noopener noreferrer">${this._getStrings().termsReadMore}</a></p>
          <div class="actions">
            <button class="decline" id="dp-terms-decline">${this._getStrings().declineButton}</button>
            <button class="accept" id="dp-terms-accept">${this._getStrings().acceptButton}</button>
          </div>
        </div>
      `;

      const cleanup = () => {
        const node = document.getElementById('dp-terms-overlay');
        if (node) node.remove();
      };

      const declineBtn = overlay.querySelector('#dp-terms-decline');
      const acceptBtn = overlay.querySelector('#dp-terms-accept');

      declineBtn.addEventListener('click', async () => {
        cleanup();
        resolve(false);
      });

      acceptBtn.addEventListener('click', async () => {
        cleanup();
        resolve(true);
      });

      overlay.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
          cleanup();
          resolve(false);
        }
      });

      document.body.appendChild(overlay);
      acceptBtn.focus();
    });
  }

  async _takeoverWithHTML(path) {
    if (this._pageLocked) return;
    this._pageLocked = true;
    try { DPSeasonal.destroy(); } catch (_) {}
    try { DPAprilFools.destroy(); } catch (e) { console.warn('April Fools cleanup failed', e); }

    try {
      if (this._authUnsub) {
        try { this._authUnsub(); } catch (_) {}
        this._authUnsub = null;
      }

      const res = await fetch(path, {
        cache: 'no-store',
        credentials: 'same-origin'
      });

      const html = await res.text();
      const parsed = new DOMParser().parseFromString(html, 'text/html');

      if (parsed && parsed.documentElement && parsed.documentElement.innerHTML) {
        document.documentElement.innerHTML = parsed.documentElement.innerHTML;
        if (parsed.title) document.title = parsed.title;
      } else {
        document.body.innerHTML = html;
      }
    } catch (err) {
      console.error('Failed loading takeover page:', err);
      document.documentElement.innerHTML = `
        <head>
          <title>Access blocked</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            html,body{margin:0;min-height:100%;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial;background:#111;color:#eee}
            .wrap{min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;text-align:center}
            .card{max-width:560px;padding:28px;border:1px solid rgba(255,255,255,.08);border-radius:20px;background:rgba(255,255,255,.04)}
            h1{margin:0 0 10px;font-size:32px}
            p{margin:0;opacity:.85;line-height:1.6}
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="card">
              <h1>Access blocked</h1>
              <p>The requested page could not be loaded.</p>
            </div>
          </div>
        </body>
      `;
    }
  }

  _showSignedInDropdownOptions() {
    if (this.$login) this.$login.style.display = 'none';
    if (this.$edit) this.$edit.style.display = '';
    if (this.$logout) this.$logout.style.display = '';
    if (this.$profileSeparator) this.$profileSeparator.style.display = '';

    if (this.$redeem) this.$redeem.style.display = '';

    if (this.$trans) {
      this.$trans.classList.remove('disabled');
      this.$trans.textContent = this._getStrings().transactions;
    }

    if (this.$support) {
    this.$support.classList.remove('disabled');
  }

    this._updateMigrationNotice(this._currentUserEmail);
  }

  _showSignedOutDropdownOptions() {
    if (this.$login) this.$login.style.display = '';
    if (this.$edit) this.$edit.style.display = 'none';
    if (this.$logout) this.$logout.style.display = 'none';
    if (this.$profileSeparator) this.$profileSeparator.style.display = 'none';

    if (this.$redeem) this.$redeem.style.display = 'none';

    this._updateMigrationNotice(null);
  }

  _updateMigrationNotice(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const isOfficialDomain = normalizedEmail.endsWith('@darkpurpleof.github.io') || normalizedEmail.endsWith('@users.darkpurpleof.github.io');
    const shouldShow = Boolean(this._currentUser && normalizedEmail && !isOfficialDomain);

    if (this.$migrationDot) {
      this.$migrationDot.classList.toggle('show', shouldShow);
    }

    if (this.$migrateLink) {
      this.$migrateLink.style.display = shouldShow ? '' : 'none';
    }
  }

  _renderSignedOut() {
    if (this._pageLocked) return;
    this.$dropdown.classList.remove('banned-menu');
    DPSeasonal.setUser(null);
    this._setLocale(this._getBrowserLocale(), { redirect: this._localeRedirectEnabled });
    this.$coin.textContent = `DF$ 0`;
    if (this.$coinBalanceSummary) this.$coinBalanceSummary.textContent = `DF$ 0`;
    this.$pfp.style.backgroundImage = `url('/org-owner.jpg')`;
    this.$name.textContent = this._getStrings().signedOutName;
    this.$email.textContent = '';
    this._showSignedOutDropdownOptions();
    this._currentUserEmail = null;
    this._deactivated = false;
  }

  _renderSignedInBasic(user) {
    if (this._pageLocked) return;
    DPSeasonal.setUser(null);
    const locale = this._getPathLocale() || LOCALE_FALLBACK;
    this._setLocale(locale, { redirect: this._localeRedirectEnabled });
    this.$coin.textContent = `DF$ 0`;
    if (this.$coinBalanceSummary) this.$coinBalanceSummary.textContent = `DF$ 0`;
    this.$pfp.style.backgroundImage = `url('/org-owner.jpg')`;
    this.$name.textContent = user.email;
    this.$email.textContent = '';
    if (this.$logout) this.$logout.style.display = '';
    if (this.$edit) this.$edit.style.display = '';
    if (this.$login) this.$login.style.display = 'none';
    this._updateMigrationNotice(user?.email || null);
  }

  _compact(n) {
    try {
      return Intl.NumberFormat('en', { notation: 'compact' }).format(n);
    } catch (e) {
      return String(n);
    }
  }

  _isFirestoreTimestamp(value) {
    return !!value && typeof value.toMillis === 'function';
  }

  _timestampToMillis(value) {
    if (!value) return 0;
    if (typeof value.toMillis === 'function') return value.toMillis();
    if (typeof value.seconds === 'number') return value.seconds * 1000;
    return 0;
  }

  async _enableFirestorePersistence(db) {
    if (!db || typeof db.enablePersistence !== 'function') return;
    if (this._firestorePersistenceEnabled) return;

    try {
      await db.enablePersistence({ synchronizeTabs: true });
      this._firestorePersistenceEnabled = true;
      console.info('Firestore persistence enabled for this document.');
    } catch (err) {
      if (err && err.code === 'failed-precondition') {
        console.warn('Firestore persistence could not be enabled because multiple tabs are open in this browser session.', err);
      } else if (err && err.code === 'unimplemented') {
        console.warn('Firestore persistence is not available in this browser.', err);
      } else {
        console.warn('Firestore persistence could not be enabled:', err);
      }
    }
  }

  _isInWebView() {
  // Manual override: open any page with ?webview=1 (remembered for the session) or ?webview=0 to clear it.
  // Your own app can also set window.DP_WEBVIEW = true before the topbar loads.
  try {
    const q = new URLSearchParams(location.search).get('webview');
    if (q === '1') sessionStorage.setItem('dp-webview', '1');
    else if (q === '0') sessionStorage.removeItem('dp-webview');
    if (sessionStorage.getItem('dp-webview') === '1') return true;
  } catch (_) {}
  if (window.DP_WEBVIEW === true) return true;

  const ua = String(navigator.userAgent || '');
  const android = /Android/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Android WebView: "; wv)" token, or the old "Version/x Chrome/x" combo that real Chrome never has
  if (android && (/;\s*wv\)/i.test(ua) ||
      (/Version\/[\d.]+/.test(ua) && /Chrome\/[\d.]+/.test(ua) && !/SamsungBrowser|OPR\/|EdgA|Firefox/i.test(ua)))) return true;
  // iOS WKWebView: WebKit without the "Safari/" token (Safari, Chrome and Firefox on iOS all have it)
  if (ios && /AppleWebKit/i.test(ua) && !/Safari\//i.test(ua)) return true;
  // in-app browsers
  return /FBAN|FBAV|FB_IAB|Instagram|Twitter|LinkedInApp|Snapchat|Discord|Pinterest|\bLine\/|TikTok|musical_ly|BytedanceWebview|MicroMessenger|GSA\//i.test(ua);
}

_applyWebViewMode() {
  const on = this._isInWebView();
  this.toggleAttribute('webview', on);
  this.hidden = on;
  if (on) this.style.setProperty('display', 'none', 'important');
  else this.style.removeProperty('display');
  // lets pages adapt, e.g. html[data-webview] main { min-height: 100dvh }
  document.documentElement.toggleAttribute('data-webview', on);
}

  _isBanRedirectExempt() {
    const path = (window.location.pathname || '/')
      .replace(/^\/(en|es|ru|de|ja)(?=\/|$)/, '')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
    const exempt = [
      '/support', '/help', '/my/account',
      '/terms', '/terms-es', '/terms-de', '/terms-ru', '/terms-ja'
    ];
    return exempt.some(p => path === p || path.startsWith(p + '/'));
  }

  _isTrue(value) {
    return value === true;
  }
}

customElements.define('dp-topbar', DPTopbar);