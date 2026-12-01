const docsTopbarTemplate = document.createElement('template');

docsTopbarTemplate.innerHTML = `
  <style>
    :host {
      --a: var(--accent, var(--primary, #b794f6));
      --on-a: #1a1030;
      --ease: cubic-bezier(.2, 0, 0, 1);
      position: sticky; top: 0; z-index: 200; display: block;
      font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    :focus-visible { outline: 2px solid var(--a); outline-offset: 2px; }

    .top-bar {
      position: relative; height: 56px; padding: 0 20px;
      background: var(--bg); border-bottom: 1px solid var(--border);
      transition: height .2s var(--ease), border-color .2s;
      animation: fade .3s ease backwards;
    }
    .top-bar.scrolled { height: 50px; border-bottom-color: var(--border-strong); }
    .top-bar-inner { max-width: 1320px; width: 100%; height: 100%; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .progress { position: absolute; left: 0; right: 0; bottom: -1px; height: 1px; background: var(--a); transform-origin: left; transform: scaleX(var(--p, 0)); opacity: 0; transition: opacity .2s; }
    .top-bar.scrolled .progress { opacity: 1; }

    .brand { display: flex; align-items: center; gap: 10px; color: var(--text); font-weight: 700; font-size: 14.5px; letter-spacing: -.005em; text-decoration: none; padding: 6px 8px 6px 0; }
    .brand-mark { width: 28px; height: 28px; border-radius: 4px; object-fit: cover; flex: none; border: 1px solid var(--border-strong); background: var(--soft); }
    .brand-sub { font-size: 10.5px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .1em; border: 1px solid var(--border-strong); padding: 2px 6px; border-radius: 3px; }
    .brand:hover .brand-name { color: var(--a); }
    .brand-name { transition: color .15s; }

    .top-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; position: relative; }
    .icon-btn { width: 36px; height: 36px; border-radius: 6px; border: 1px solid var(--border-strong); background: transparent; color: var(--text); display: none; place-items: center; cursor: pointer; transition: background .15s; }
    .icon-btn:hover { background: var(--soft); }
    .burger { position: relative; width: 16px; height: 12px; }
    .burger i { position: absolute; left: 0; width: 100%; height: 2px; background: currentColor; transition: transform .2s var(--ease), top .2s var(--ease), opacity .15s; }
    .burger i:nth-child(1) { top: 0; }
    .burger i:nth-child(2) { top: 5px; }
    .burger i:nth-child(3) { top: 10px; }
    .icon-btn[aria-expanded="true"] .burger i:nth-child(1) { top: 5px; transform: rotate(45deg); }
    .icon-btn[aria-expanded="true"] .burger i:nth-child(2) { opacity: 0; }
    .icon-btn[aria-expanded="true"] .burger i:nth-child(3) { top: 5px; transform: rotate(-45deg); }

    .signin-btn { display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; background: var(--a); color: var(--on-a); border: 0; border-radius: 6px; font: 600 13px Inter, system-ui, sans-serif; cursor: pointer; white-space: nowrap; transition: filter .15s; }
    .signin-btn:hover { filter: brightness(1.08); }
    .signin-btn:active { filter: brightness(.95); }
    .signin-btn svg { width: 15px; height: 15px; }
    .signin-label { font-weight: 600; font-size: 13px; }

    .profile-surface { display: flex; align-items: center; gap: 8px; height: 36px; padding: 0 10px 0 5px; color: var(--text); background: transparent; border: 1px solid var(--border-strong); border-radius: 6px; font: 600 13px Inter, system-ui, sans-serif; cursor: pointer; white-space: nowrap; transition: background .15s; }
    .profile-surface:hover, .profile-surface[aria-expanded="true"] { background: var(--soft); }
    .signin-avatar, .av-fallback { width: 24px; height: 24px; border-radius: 4px; flex: none; }
    .signin-avatar { object-fit: cover; }
    .av-fallback { display: grid; place-items: center; background: var(--soft); color: var(--muted); }
    .av-fallback svg { width: 14px; height: 14px; }
    .profile-surface .signin-label { max-width: 140px; overflow: hidden; text-overflow: ellipsis; }
    .signin-verif { width: 14px; height: 14px; flex-shrink: 0; }
    .chev { width: 14px; height: 14px; opacity: .6; transition: transform .2s var(--ease); }
    .profile-surface[aria-expanded="true"] .chev { transform: rotate(180deg); }

    .profile-menu { position: absolute; top: calc(100% + 8px); right: 0; width: 220px; padding: 4px; background: var(--panel); border: 1px solid var(--border-strong); border-radius: 8px; opacity: 0; visibility: hidden; pointer-events: none; transform: translateY(-4px); transition: opacity .15s, transform .2s var(--ease), visibility 0s .2s; }
    .profile-menu.open { opacity: 1; visibility: visible; pointer-events: auto; transform: none; transition-delay: 0s; }
    .menu-head { display: grid; gap: 2px; padding: 8px 10px 10px; margin-bottom: 4px; border-bottom: 1px solid var(--border); }
    .menu-name { font-weight: 600; font-size: 13px; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .menu-mail { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .profile-menu-item { display: block; width: 100%; min-height: 36px; padding: 0 10px; border: 0; border-radius: 4px; background: transparent; color: var(--text); text-align: left; cursor: pointer; font: 500 13px Inter, system-ui, sans-serif; transition: background .12s; }
    .profile-menu-item:hover, .profile-menu-item:focus-visible { background: var(--soft); outline-offset: -2px; }
    .profile-menu-item.danger { color: #ff8b8b; }
    .profile-menu-item.danger:hover { background: rgba(255, 107, 107, .1); }
    .profile-menu-divider { height: 1px; margin: 4px 0; background: var(--border); }

    @keyframes fade { from { opacity: 0; } }

    @media (max-width: 860px) { .icon-btn { display: grid; } .brand-name { display: none; } }
    @media (max-width: 640px) {
      .top-bar { padding: 0 12px; }
      .profile-menu { width: min(240px, calc(100vw - 24px)); }
    }
    @media (max-width: 480px) { .profile-surface .signin-label { display: none; } .profile-surface { padding-right: 8px; } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
  </style>
  <div class="top-bar">
    <div class="top-bar-inner">
      <a class="brand" href="/docs/" aria-label="Docs home">
        <img class="brand-mark" src="/org-owner.jpg" alt="Platform logo">
        <span class="brand-name">DarkPurpleOF's Website</span>
        <span class="brand-sub">DOCS</span>
      </a>
      <div class="top-actions">
        <button class="icon-btn" type="button" title="Menu" aria-label="Menu" aria-expanded="false"><span class="burger"><i></i><i></i><i></i></span></button>
        <button class="signin-btn" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg><span class="signin-label">Log in</span></button>
        <button class="profile-surface" type="button" aria-haspopup="menu" aria-expanded="false" hidden></button>
        <div class="profile-menu" role="menu" aria-hidden="true">
          <div class="menu-head"><span class="menu-name"></span><span class="menu-mail"></span></div>
          <button class="profile-menu-item" type="button" role="menuitem" data-action="create">Create</button>
          <button class="profile-menu-item" type="button" role="menuitem" data-action="home">Main Home</button>
          <button class="profile-menu-item" type="button" role="menuitem" data-action="docs">Docs Home</button>
          <div class="profile-menu-divider"></div>
          <button class="profile-menu-item danger" type="button" role="menuitem" data-action="logout">Logout</button>
        </div>
      </div>
    </div>
    <div class="progress"></div>
  </div>`;

class DpDocsTopbar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(docsTopbarTemplate.content.cloneNode(true));
    this.labels = { docs: 'DOCS', login: 'Log in', create: 'Create', home: 'Main Home', docsHome: 'Docs Home', logout: 'Logout' };
    this.user = null;
    this.profileData = null;
    this._menuOpen = false;
  }

  connectedCallback() {
    const root = this.shadowRoot;
    this.bar = root.querySelector('.top-bar');
    this.menuButton = root.querySelector('.icon-btn');
    this.signInButton = root.querySelector('.signin-btn');
    this.profileSurface = root.querySelector('.profile-surface');
    this.profileMenu = root.querySelector('.profile-menu');
    const items = [...root.querySelectorAll('.profile-menu-item')];

    this.menuButton.addEventListener('click', () => {
      this.setMenuOpen(!this._menuOpen);
      this.dispatchEvent(new CustomEvent('docs-menu-toggle', { bubbles: true, detail: { open: this._menuOpen } }));
    });
    this.signInButton.addEventListener('click', () => { window.location.href = '/login'; });
    this.profileSurface.addEventListener('click', event => { event.stopPropagation(); this.toggleProfileMenu(); });
    this.profileSurface.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') { event.preventDefault(); this.toggleProfileMenu(true, true); }
    });
    this.profileMenu.addEventListener('keydown', event => {
      const i = items.indexOf(root.activeElement);
      if (event.key === 'ArrowDown') { event.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (event.key === 'ArrowUp') { event.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    items.forEach(item => item.addEventListener('click', () => this.handleMenuAction(item.dataset.action)));

    this.onDocumentClick = () => this.toggleProfileMenu(false);
    this.onKey = event => {
      if (event.key === 'Escape' && this.profileMenu.classList.contains('open')) { this.toggleProfileMenu(false); this.profileSurface.focus(); }
    };
    // Scroll: compact bar + thin reading-progress line, one update per frame.
    this.onScroll = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = 0;
        const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
        this.bar.classList.toggle('scrolled', y > 8);
        this.bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max) : 0);
      });
    };
    document.addEventListener('click', this.onDocumentClick);
    document.addEventListener('keydown', this.onKey);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.onScroll();
    this.render();
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.onDocumentClick);
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('scroll', this.onScroll);
    cancelAnimationFrame(this._raf);
  }

  setLabels(labels) { this.labels = { ...this.labels, ...labels }; this.render(); }
  setUser(user, profileData) { this.user = user || null; this.profileData = profileData || null; this.render(); }
  // Lets the page keep the hamburger icon in sync with its sidebar (shows an X while open).
  setMenuOpen(open) { this._menuOpen = Boolean(open); this.menuButton?.setAttribute('aria-expanded', String(this._menuOpen)); }

  get isSignedIn() { return Boolean(this.user?.email || this.user?.displayName || this.user?.photoURL || this.profileData); }

  render() {
    if (!this.shadowRoot || !this.signInButton) return;
    const root = this.shadowRoot;
    root.querySelector('.brand-sub').textContent = this.labels.docs;
    this.signInButton.querySelector('.signin-label').textContent = this.labels.login;
    root.querySelector('[data-action="create"]').textContent = this.labels.create;
    root.querySelector('[data-action="home"]').textContent = this.labels.home;
    root.querySelector('[data-action="docs"]').textContent = this.labels.docsHome;
    root.querySelector('[data-action="logout"]').textContent = this.labels.logout;
    const signedIn = this.isSignedIn;
    this.signInButton.hidden = signedIn;
    this.profileSurface.hidden = !signedIn;
    this.profileMenu.classList.remove('open');
    this.profileMenu.setAttribute('aria-hidden', 'true');
    this.profileSurface.setAttribute('aria-expanded', 'false');
    if (!signedIn) return;
    const displayName = this.profileData?.['display name'] || this.profileData?.displayName || this.user?.displayName || this.user?.email?.split('@')[0] || '';
    const avatarUrl = this.profileData?.profile_picture || this.user?.photoURL || '';
    const verified = this.profileData?.is_verified === true;
    root.querySelector('.menu-name').textContent = displayName || this.labels.login;
    root.querySelector('.menu-mail').textContent = this.user?.email || '';
    this.profileSurface.replaceChildren();
    if (avatarUrl) { const avatar = new Image(); avatar.className = 'signin-avatar'; avatar.src = avatarUrl; avatar.alt = ''; this.profileSurface.append(avatar); }
    else this.profileSurface.insertAdjacentHTML('beforeend', '<span class="av-fallback"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-7 16a7 7 0 0 1 14 0"/></svg></span>');
    const label = document.createElement('span'); label.className = 'signin-label'; label.textContent = displayName || this.labels.login; this.profileSurface.append(label);
    if (verified) { const badge = new Image(); badge.className = 'signin-verif'; badge.src = '/assets/verified.png'; badge.alt = 'Verified'; this.profileSurface.append(badge); }
    this.profileSurface.insertAdjacentHTML('beforeend', '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 9l6 6 6-6"/></svg>');
  }

  toggleProfileMenu(force, focusFirst) {
    if (!this.isSignedIn) return;
    const open = typeof force === 'boolean' ? force : !this.profileMenu.classList.contains('open');
    this.profileMenu.classList.toggle('open', open);
    this.profileMenu.setAttribute('aria-hidden', String(!open));
    this.profileSurface.setAttribute('aria-expanded', String(open));
    if (open && focusFirst) this.profileMenu.querySelector('.profile-menu-item').focus();
  }

  handleMenuAction(action) {
    this.toggleProfileMenu(false);
    if (action === 'create') window.location.href = '/creator/dashboard';
    if (action === 'home') window.location.href = '/home';
    if (action === 'docs') window.location.href = '/docs/';
    if (action === 'logout' && window.firebase?.auth) window.firebase.auth().signOut().finally(() => { window.location.href = '/login'; });
  }
}

customElements.define('dp-docs-topbar', DpDocsTopbar);