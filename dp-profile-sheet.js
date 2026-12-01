// Load firebase compat SDKs and initialize if needed so this script can
// use `firebase.auth()` safely.
(async () => {
  const firebaseConfig = {
    apiKey: "AIzaSyCAPZF2zwU6z5rhikrIVZ4TVxf1tS5aTbA",
    authDomain: "darkpurpleof-s-website.firebaseapp.com",
    databaseURL: "https://darkpurpleof-s-website-default-rtdb.firebaseio.com",
    projectId: "darkpurpleof-s-website",
    storageBucket: "darkpurpleof-s-website.firebasestorage.app",
    messagingSenderId: "520651082420",
    appId: "1:520651082420:web:bb05c0c3fd64517952e5e1",
    measurementId: "G-S2X2JYC8Z0"
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => resolve();
      s.onerror = (e) => reject(e);
      document.head.appendChild(s);
    });
  }

  try {
    if (!window.firebase) {
      await loadScript('https://www.gstatic.com/firebasejs/10.11.1/firebase-app-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/10.11.1/firebase-auth-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore-compat.js');
    }
  } catch (err) {
    console.warn('Failed to load Firebase SDKs:', err);
  }

  try {
    if (window.firebase && !firebase.apps?.length) {
      try {
        firebase.initializeApp(firebaseConfig);
      } catch (e) {
        console.warn('Firebase init error:', e);
      }
    }
  } catch (e) {
    console.warn('Firebase availability check failed:', e);
  }
})();

// Optional modules. Dynamic so that a missing file can't take the whole sheet down with it
// (a failed static import used to stop ProfileBottomSheet from existing at all).
import("/sendgift.js").catch(err => console.warn("sendgift.js not loaded:", err));
import("./dp-rich-components.js").catch(err => console.warn("dp-rich-components.js not loaded:", err));

(function () {
  const STYLE_ID = "profile-sheet-style";
  const DEFAULT_BANNER = "/assets/default_banner.png";
  const DEFAULT_PFP = "/org-owner.jpg";

  /* ------------------------------------------------------------------ i18n */
  const STRINGS = {
    en: { post: "Post to wall", chat: "Chat", gift: "Send gift", close: "Close", noName: "No display name", verified: "Verified" },
    es: { post: "Publicar en el muro", chat: "Chatear", gift: "Enviar regalo", close: "Cerrar", noName: "Sin nombre", verified: "Verificado" },
    ru: { post: "Написать на стене", chat: "Чат", gift: "Отправить подарок", close: "Закрыть", noName: "Без имени", verified: "Проверено" },
    de: { post: "Auf Pinnwand posten", chat: "Chat", gift: "Geschenk senden", close: "Schließen", noName: "Kein Anzeigename", verified: "Verifiziert" },
    ja: { post: "ウォールに投稿", chat: "チャット", gift: "ギフトを送る", close: "閉じる", noName: "表示名なし", verified: "認証済み" }
  };
  const ROUTE_PREFIX = { en: "", es: "/es", ru: "/ru", de: "/de", ja: "/ja" };

  function detectLocale() {
    const m = /^\/(es|ru|de|ja)(?=\/|$)/.exec(location.pathname || "/");
    if (m) return m[1];
    const lang = String(document.documentElement.lang || "").toLowerCase().split(/[-_]/)[0];
    return STRINGS[lang] ? lang : "en";
  }

  function route(path) {
    return (ROUTE_PREFIX[detectLocale()] || "") + path;
  }

  /* ----------------------------------------------------------------- icons */
  const ICONS = {
    wall: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v10A2.5 2.5 0 0 1 17.5 18H8l-4 3V5.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 7.5h8M8 11h8M8 14.5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A3.5 3.5 0 0 1 8.5 2h7A3.5 3.5 0 0 1 19 5.5v6A3.5 3.5 0 0 1 15.5 15H10l-4.5 3V5.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 6.8h8M8 10h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    gift: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10h16v10H4V10Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v10M3 7h18v3H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7c-1.5-3.2-5-3.6-5-1.6C7 7 9.5 7 12 7Zm0 0c1.5-3.2 5-3.6 5-1.6C17 7 14.5 7 12 7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  };

  /* ---------------------------------------------------------------- styles */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    // Everything is scoped to .dp-sheet-overlay. The old version declared --bg/--text/--accent/--radius on :root,
    // which silently overrode the host page's own tokens as soon as the sheet script loaded.
    style.textContent = `
      .dp-sheet-overlay {
        --ps-r: 3px;
        --ps-bg: var(--md-surface-container-low, #1b1b1b);
        --ps-bg-2: var(--md-surface-container-high, #262626);
        --ps-text: var(--md-on-surface, #eaeaea);
        --ps-muted: var(--md-on-surface-variant, #a8a8a8);
        --ps-border: var(--md-outline-variant, rgba(255,255,255,.12));
        --ps-accent: var(--md-primary, #c084fc);
        --ps-accent-ink: var(--md-on-primary, #2e1065);
        --ps-hover: color-mix(in srgb, var(--ps-text) 8%, transparent);
        --accent: var(--ps-accent);   /* picked up by <rich-markdown> links */
        --text: var(--ps-text);
        position: fixed; inset: 0; z-index: 99999; display: none;
        align-items: flex-end; justify-content: center;
        background: color-mix(in srgb, #000 62%, transparent);
        -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
        font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
        color: var(--ps-text);
      }
      .dp-sheet-overlay.open { display: flex; animation: ps-fade 200ms ease both; }
      .dp-sheet-overlay.closing { animation: ps-fade 200ms ease reverse both; }

      .dp-sheet-panel {
        position: relative; width: min(100%, 640px); max-height: 92vh; overflow: hidden;
        display: flex; flex-direction: column;
        background: var(--ps-bg); border: 1px solid var(--ps-border); border-bottom: 0;
        border-radius: var(--ps-r) var(--ps-r) 0 0; box-shadow: 0 -12px 40px rgba(0,0,0,.45);
        transform: translateY(var(--ps-drag, 0px));
      }
      .dp-sheet-overlay.open .dp-sheet-panel { animation: ps-up 340ms cubic-bezier(.2, .9, .25, 1) both; }
      .dp-sheet-overlay.closing .dp-sheet-panel { animation: ps-down 200ms cubic-bezier(.4, 0, 1, 1) both; }
      .dp-sheet-panel.dragging { transition: none; animation: none !important; }
      .dp-sheet-panel.settling { transition: transform 220ms cubic-bezier(.2, .9, .25, 1); }

      .dp-sheet-inner { overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }

      /* ---- banner ---- */
      .dp-sheet-banner { position: relative; height: 170px; background: var(--ps-bg-2); overflow: hidden; touch-action: none; cursor: grab; }
      .dp-sheet-banner-img {
        position: absolute; inset: 0; background-size: cover; background-position: center; background-repeat: no-repeat;
        opacity: 0; transform: scale(1.06); transition: opacity 400ms ease, transform 700ms cubic-bezier(.2, .8, .2, 1);
      }
      .dp-sheet-banner-img.loaded { opacity: 1; transform: none; }
      .dp-sheet-fade { position: absolute; inset: auto 0 0 0; height: 70px; background: linear-gradient(to top, var(--ps-bg), transparent); pointer-events: none; }
      .dp-sheet-grab { position: absolute; top: 8px; left: 50%; width: 36px; height: 4px; margin-left: -18px; border-radius: 2px; background: rgba(255,255,255,.55); box-shadow: 0 0 0 1px rgba(0,0,0,.25); z-index: 2; }

      .dp-sheet-close {
        position: absolute; top: 12px; right: 12px; z-index: 3; width: 38px; height: 38px; padding: 0;
        display: grid; place-items: center; cursor: pointer; color: #fff;
        background: rgba(0,0,0,.45); border: 1px solid rgba(255,255,255,.18); border-radius: var(--ps-r);
        transition: background-color 140ms ease, transform 140ms ease;
      }
      .dp-sheet-close svg { width: 20px; height: 20px; transition: transform 200ms ease; }
      .dp-sheet-close:hover { background: rgba(0,0,0,.65); }
      .dp-sheet-close:hover svg { transform: rotate(90deg); }
      .dp-sheet-close:active { transform: scale(.9); }

      /* ---- header ---- */
      .dp-sheet-head { display: flex; align-items: flex-end; gap: 16px; padding: 0 20px; margin-top: -44px; position: relative; z-index: 1; }
      .dp-sheet-avatar-wrap { position: relative; width: 92px; height: 92px; flex-shrink: 0; }
      .dp-sheet-avatar, .dp-sheet-avatar-frame {
        position: absolute; background-size: cover; background-position: center; background-repeat: no-repeat;
      }
      .dp-sheet-avatar {
        inset: 0; border-radius: 50%; background-color: var(--ps-bg-2);
        box-shadow: 0 0 0 4px var(--ps-bg);               /* cut-out ring against the banner */
        opacity: 0; transform: scale(.82);
        transition: opacity 250ms ease, transform 400ms cubic-bezier(.2, 1.3, .4, 1);
      }
      .dp-sheet-avatar.loaded { opacity: 1; transform: none; }
      .dp-sheet-avatar-wrap.has-frame .dp-sheet-avatar { inset: 6px; }
      .dp-sheet-avatar-frame { inset: 0; pointer-events: none; opacity: 0; transition: opacity 300ms ease 100ms; }
      .dp-sheet-avatar-frame.loaded { opacity: 1; }

      .dp-sheet-id { min-width: 0; flex: 1 1 auto; padding-bottom: 6px; }
      .dp-sheet-name { display: flex; align-items: center; gap: 6px; font-size: 20px; font-weight: 800; line-height: 1.2; letter-spacing: -.01em; }
      .dp-sheet-name span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dp-sheet-name img { width: 18px; height: 18px; flex-shrink: 0; object-fit: contain; }
      .dp-sheet-email { margin-top: 3px; color: var(--ps-muted); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* ---- body ---- */
      .dp-sheet-body { padding: 16px 20px calc(22px + env(safe-area-inset-bottom, 0px)); display: grid; gap: 16px; }
      .dp-sheet-bio { padding: 12px 14px; border: 1px solid var(--ps-border); border-left: 3px solid var(--ps-accent); border-radius: var(--ps-r); background: color-mix(in srgb, var(--ps-text) 3%, transparent); color: var(--ps-text); font-size: 14px; line-height: 1.55; word-break: break-word; max-height: 220px; overflow: auto; }
      .dp-sheet-bio[hidden] { display: none; }
      .dp-sheet-bio rich-markdown { --text: var(--ps-text); font-size: 14px; }

      .dp-sheet-actions { display: grid; gap: 8px; }
      .dp-sheet-action {
        width: 100%; display: flex; align-items: center; gap: 12px; padding: 13px 14px;
        border-radius: var(--ps-r); border: 1px solid var(--ps-border); background: transparent; color: var(--ps-text);
        cursor: pointer; text-align: left; font: inherit; font-weight: 700; font-size: 14px;
        box-shadow: inset 3px 0 0 transparent;
        transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 120ms ease;
      }
      .dp-sheet-action svg { width: 19px; height: 19px; flex-shrink: 0; }
      .dp-sheet-action span { flex: 1 1 auto; }
      .dp-sheet-action .chev { width: 16px; height: 16px; opacity: .45; transition: transform 160ms ease, opacity 160ms ease; }
      .dp-sheet-action:hover { background: var(--ps-hover); border-color: color-mix(in srgb, var(--ps-text) 30%, transparent); box-shadow: inset 3px 0 0 var(--ps-accent); }
      .dp-sheet-action:hover .chev { transform: translateX(3px); opacity: .9; }
      .dp-sheet-action:active { transform: scale(.985); }
      .dp-sheet-action.primary { background: var(--ps-accent); border-color: var(--ps-accent); color: var(--ps-accent-ink); }
      .dp-sheet-action.primary:hover { background: color-mix(in srgb, var(--ps-accent) 88%, #fff); box-shadow: none; }
      .dp-sheet-action:focus-visible, .dp-sheet-close:focus-visible { outline: 2px solid var(--ps-accent); outline-offset: 2px; }

      /* staggered entrance */
      .dp-sheet-overlay.open .dp-sheet-head, .dp-sheet-overlay.open .dp-sheet-bio, .dp-sheet-overlay.open .dp-sheet-action {
        animation: ps-rise 380ms cubic-bezier(.2, .9, .25, 1) both;
      }
      .dp-sheet-overlay.open .dp-sheet-head { animation-delay: 90ms; }
      .dp-sheet-overlay.open .dp-sheet-bio { animation-delay: 150ms; }
      .dp-sheet-overlay.open .dp-sheet-action:nth-child(1) { animation-delay: 190ms; }
      .dp-sheet-overlay.open .dp-sheet-action:nth-child(2) { animation-delay: 235ms; }
      .dp-sheet-overlay.open .dp-sheet-action:nth-child(3) { animation-delay: 280ms; }

      @keyframes ps-fade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes ps-up { from { transform: translateY(48px); opacity: 0; } to { transform: translateY(var(--ps-drag, 0px)); opacity: 1; } }
      @keyframes ps-down { from { transform: translateY(var(--ps-drag, 0px)); opacity: 1; } to { transform: translateY(60px); opacity: 0; } }
      @keyframes ps-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }

      @media (min-width: 700px) {
        .dp-sheet-overlay { align-items: center; }
        .dp-sheet-panel { border-bottom: 1px solid var(--ps-border); }
        .dp-sheet-grab { display: none; }
        .dp-sheet-banner { cursor: default; }
      }
      @media (max-width: 480px) {
        .dp-sheet-banner { height: 150px; }
        .dp-sheet-head { padding: 0 14px; gap: 12px; }
        .dp-sheet-body { padding: 14px 14px calc(18px + env(safe-area-inset-bottom, 0px)); }
        .dp-sheet-avatar-wrap { width: 84px; height: 84px; }
        .dp-sheet-name { font-size: 18px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dp-sheet-overlay *, .dp-sheet-overlay { animation: none !important; transition: none !important; }
        .dp-sheet-banner-img, .dp-sheet-avatar { transform: none; }
      }
    `;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------- helpers */
  function cssUrl(u) {
    return `url("${String(u).replace(/["\\\n\r]/g, c => encodeURIComponent(c))}")`;
  }

  // Preload first and only then paint. This is what fixes the white flashes / half-drawn and stale images:
  // the old <img> kept showing the previous profile's picture (and the broken-image glyph) while the new one loaded.
  function paintImage(el, url, fallback) {
    const token = (el._psToken = (el._psToken || 0) + 1);
    el.classList.remove("loaded");
    el.style.backgroundImage = "none";
    if (!url && !fallback) return;

    const load = (src, onFail) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (el._psToken !== token) return;
        el.style.backgroundImage = cssUrl(src);
        // next frame so the opacity transition actually runs
        requestAnimationFrame(() => { if (el._psToken === token) el.classList.add("loaded"); });
      };
      img.onerror = () => { if (el._psToken === token && onFail) onFail(); };
      img.src = src;
    };
    if (url) load(url, fallback ? () => load(fallback, null) : null);
    else load(fallback, null);
  }

  function createOverlay() {
    injectStyles();

    let overlay = document.getElementById("dp-profile-sheet");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = "dp-profile-sheet";
    overlay.className = "dp-sheet-overlay";
    overlay.innerHTML = `
      <div class="dp-sheet-panel" role="dialog" aria-modal="true">
        <div class="dp-sheet-inner" data-scroll>
          <div class="dp-sheet-banner" data-dragzone>
            <div class="dp-sheet-banner-img" data-banner></div>
            <div class="dp-sheet-fade"></div>
            <div class="dp-sheet-grab"></div>
            <button class="dp-sheet-close" type="button" data-close>${ICONS.close}</button>
          </div>

          <div class="dp-sheet-head">
            <div class="dp-sheet-avatar-wrap" data-avatar-wrap>
              <div class="dp-sheet-avatar" data-avatar></div>
              <div class="dp-sheet-avatar-frame" data-frame></div>
            </div>
            <div class="dp-sheet-id">
              <div class="dp-sheet-name">
                <span data-name></span>
                <img data-verified src="/assets/verified.png" alt="" hidden>
              </div>
              <div class="dp-sheet-email" data-email></div>
            </div>
          </div>

          <div class="dp-sheet-body">
            <div class="dp-sheet-bio" data-bio-wrap hidden>
              <rich-markdown data-bio mode="markdown"></rich-markdown>
            </div>
            <div class="dp-sheet-actions" data-actions>
              <button class="dp-sheet-action primary" data-chat type="button">${ICONS.chat}<span data-l-chat></span>${ICONS.chevron.replace("<svg", '<svg class="chev"')}</button>
              <button class="dp-sheet-action" data-post type="button">${ICONS.wall}<span data-l-post></span>${ICONS.chevron.replace("<svg", '<svg class="chev"')}</button>
              <button class="dp-sheet-action" data-gift type="button">${ICONS.gift}<span data-l-gift></span>${ICONS.chevron.replace("<svg", '<svg class="chev"')}</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const panel = overlay.querySelector(".dp-sheet-panel");
    const state = overlay._state = { lastFocus: null, prevOverflow: "", closeTimer: null };

    const finishClose = () => {
      overlay.classList.remove("open", "closing");
      panel.classList.remove("dragging", "settling");
      panel.style.removeProperty("--ps-drag");
      document.documentElement.style.overflow = state.prevOverflow;
      document.removeEventListener("keydown", onKey, true);
      if (state.lastFocus && typeof state.lastFocus.focus === "function") {
        try { state.lastFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      state.lastFocus = null;
    };

    const close = () => {
      if (!overlay.classList.contains("open") || overlay.classList.contains("closing")) return;
      overlay.classList.add("closing");
      clearTimeout(state.closeTimer);
      state.closeTimer = setTimeout(finishClose, 210);
    };

    function onKey(e) {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
    }

    overlay._close = close;
    overlay._onKey = onKey;

    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    overlay.querySelector("[data-close]").addEventListener("click", close);

    // Drag the banner / grab handle down to dismiss
    const zone = overlay.querySelector("[data-dragzone]");
    const scroller = overlay.querySelector("[data-scroll]");
    let drag = null;
    zone.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-close]") || e.button > 0 || scroller.scrollTop > 0) return;
      drag = { y: e.clientY, t: performance.now(), dy: 0, id: e.pointerId };
      zone.setPointerCapture(e.pointerId);
      panel.classList.remove("settling");
      panel.classList.add("dragging");
    });
    zone.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, e.clientY - drag.y);
      panel.style.setProperty("--ps-drag", drag.dy + "px");
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const velocity = drag.dy / Math.max(1, performance.now() - drag.t); // px per ms
      const far = drag.dy > 110 || (drag.dy > 40 && velocity > 0.6);
      panel.classList.remove("dragging");
      if (far) {
        close();
      } else {
        panel.classList.add("settling");
        panel.style.setProperty("--ps-drag", "0px");
      }
      drag = null;
    };
    zone.addEventListener("pointerup", endDrag);
    zone.addEventListener("pointercancel", endDrag);

    return overlay;
  }

  /* ------------------------------------------------------------------- api */
  window.ProfileBottomSheet = {
    open({ email, username, bio = "", banner = DEFAULT_BANNER, pfp = DEFAULT_PFP, frame = "", verified = false } = {}) {
      const overlay = createOverlay();
      const t = STRINGS[detectLocale()] || STRINGS.en;
      const q = (sel) => overlay.querySelector(sel);
      const state = overlay._state;

      clearTimeout(state.closeTimer);
      overlay.classList.remove("closing");

      q("[data-name]").textContent = username || t.noName;
      q("[data-email]").textContent = email || "";
      q("[data-close]").setAttribute("aria-label", t.close);
      q("[data-l-chat]").textContent = t.chat;
      q("[data-l-post]").textContent = t.post;
      q("[data-l-gift]").textContent = t.gift;

      const verifiedEl = q("[data-verified]");
      verifiedEl.hidden = !verified;
      verifiedEl.alt = verified ? t.verified : "";
      if (verified) verifiedEl.src = "/assets/verified.png";

      // images: preload, then fade in (never show the previous profile's pictures)
      paintImage(q("[data-banner]"), banner, DEFAULT_BANNER);
      paintImage(q("[data-avatar]"), pfp, DEFAULT_PFP);
      const frameEl = q("[data-frame]");
      q("[data-avatar-wrap]").classList.toggle("has-frame", Boolean(frame));
      if (frame) paintImage(frameEl, frame, null);
      else paintImage(frameEl, "", null);

      // bio -> <rich-markdown> from dp-rich-components.js (text content kept as a fallback if the module is missing)
      const bioText = String(bio || "").trim();
      const bioWrap = q("[data-bio-wrap]");
      const bioEl = q("[data-bio]");
      bioWrap.hidden = !bioText;
      bioEl.setAttribute("text", bioText);
      if (!customElements.get("rich-markdown")) bioEl.textContent = bioText;
      bioWrap.style.whiteSpace = "pre-wrap";

      // Hide actions (chat/post/gift) when viewing your own profile
      try {
        const actionsEl = q("[data-actions]");
        let currentEmail = null;
        if (window.firebase && firebase.auth && firebase.auth().currentUser) {
          currentEmail = firebase.auth().currentUser.email || null;
        }
        const own = currentEmail && email && String(currentEmail).toLowerCase() === String(email).toLowerCase();
        actionsEl.style.display = own ? "none" : "";
      } catch (e) {
        // ignore; if firebase not present, leave actions visible
      }

      // absolute, locale-aware routes (the old relative "chat?..." broke from any nested page)
      q("[data-post]").onclick = () => {
        if (email) location.href = route(`/createpost?wall=${encodeURIComponent(email)}`);
      };
      q("[data-chat]").onclick = () => {
        if (email) location.href = route(`/chat?email=${encodeURIComponent(email)}`);
      };
      q("[data-gift]").onclick = () => {
        if (window.SendGiftSheet?.open && email) {
          window.SendGiftSheet.open({ email, username: username || "" });
        }
      };

      if (!overlay.classList.contains("open")) {
        state.lastFocus = document.activeElement;
        state.prevOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = "hidden";
        document.addEventListener("keydown", overlay._onKey, true);
      }
      const panel = q(".dp-sheet-panel");
      panel.classList.remove("dragging", "settling");
      panel.style.removeProperty("--ps-drag");
      q("[data-scroll]").scrollTop = 0;

      overlay.classList.add("open");
      requestAnimationFrame(() => q("[data-close]").focus({ preventScroll: true }));
    },
    close() {
      const overlay = document.getElementById("dp-profile-sheet");
      overlay?._close?.();
    }
  };
})();