/* =============================================================================
   purchasemodal.js  -  HTML port of PurchaseActivity / PurchaseOverlay (Kotlin)

   Include after the Firebase compat SDKs (app + auth + firestore):
     <script src="/purchasemodal.js"></script>

   Usage:
     // single item (store-items = type 0, development-items = type 1)
     const r = await PurchaseModal.open({ id: 'abc123', author: 'a@b.com', type: 0 });
     // multi-time product
     const r = await PurchaseModal.open({ productId: '123456' });
     // optional: purchasingFrom: 'plugin-x', mainArg: 'a@b.com', lang: 'es', accent: '#ff0066'

     r -> { ok: true }                      bought
          { ok: true,  alreadyOwned: true } user already owned it (Kotlin: RESULT_OK)
          { ok: false, cancelled: true }    closed / failed to load (r.error has the message)

   The purchase itself is done by the server (/economy/purchaseugc, /economy/purchasemulti).
   This script only reads the item + balance to DISPLAY them and sends the Firebase ID token.

   While open the page is "paused": everything else is inert, scrolling is locked, playing
   media and running CSS animations/transitions are paused, and window events
   'dp:pause' / 'dp:resume' fire so your own timers can hook in.

   Theme: reads the page's CSS variables (--accent, --accent-h, --surface, --text, --muted,
   --line, --danger), so light/dark and your accent color just work. It re-reads them
   if <html>/<body> class/style/data-* change while the dialog is open.
   ============================================================================= */
(function () {
  'use strict';
  if (window.PurchaseModal) return;

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCAPZF2zwU6z5rhikrIVZ4TVxf1tS5aTbA',
    authDomain: 'darkpurpleof-s-website.firebaseapp.com',
    projectId: 'darkpurpleof-s-website',
    storageBucket: 'darkpurpleof-s-website.firebasestorage.app',
    messagingSenderId: '520651082420',
    appId: '1:520651082420:web:bb05c0c3fd64517952e5e1'
  };

  var FILL_MS = 3000;          // the button fills for 3s before it can be pressed
  var MAX_FROM_LENGTH = 100;   // same limit as the server
  var MAX_PRODUCT_ID_LENGTH = 15;
  var API = { baseUrl: 'https://darkpurpleofswebsite.netlify.app' };

  /* ------------------------------------------------------------------ i18n */
  var I18N = {
    en: { title: 'Purchase', confirm: 'Buy', insufficient: 'Not enough coins', finish: 'Purchased', errTitle: 'Purchase error',
      loadError: "We couldn't load this purchase. Please try again later.", invalidParam: 'Invalid parameters',
      invalidShop: 'This purchase link is missing information or has invalid parameters.', owned: 'You already own this item.',
      notOnSale: 'This item is not on sale.', unprov: "Your account isn't ready for purchases. Sign in and try again.",
      noThirdParty: "This item can't be sold through third parties.", needCoins: 'You need {need} more coins to buy {name} (price: {price}).',
      wrong: 'Something went wrong while buying {name}.', banned: 'This account is banned',
      multi: 'This item can be purchased multiple times', close: 'Close', cancel: 'Cancel' },
    es: { title: 'Compra', confirm: 'Comprar', insufficient: 'Monedas insuficientes', finish: 'Comprado', errTitle: 'Error de compra',
      loadError: 'No se pudo cargar esta compra. Inténtalo de nuevo más tarde.', invalidParam: 'Parámetros no válidos',
      invalidShop: 'Al enlace de compra le falta información o tiene parámetros no válidos.', owned: 'Ya tienes este artículo.',
      notOnSale: 'Este artículo no está a la venta.', unprov: 'Tu cuenta no está lista para comprar. Inicia sesión e inténtalo de nuevo.',
      noThirdParty: 'Este artículo no se puede vender a través de terceros.', needCoins: 'Necesitas {need} monedas más para comprar {name} (precio: {price}).',
      wrong: 'Algo salió mal al comprar {name}.', banned: 'Esta cuenta está baneada',
      multi: 'Este artículo se puede comprar varias veces', close: 'Cerrar', cancel: 'Cancelar' },
    de: { title: 'Kauf', confirm: 'Kaufen', insufficient: 'Nicht genug Münzen', finish: 'Gekauft', errTitle: 'Kauffehler',
      loadError: 'Dieser Kauf konnte nicht geladen werden. Bitte später erneut versuchen.', invalidParam: 'Ungültige Parameter',
      invalidShop: 'Dem Kauflink fehlen Angaben oder er enthält ungültige Parameter.', owned: 'Du besitzt diesen Artikel bereits.',
      notOnSale: 'Dieser Artikel steht nicht zum Verkauf.', unprov: 'Dein Konto ist noch nicht für Käufe bereit. Melde dich an und versuche es erneut.',
      noThirdParty: 'Dieser Artikel kann nicht über Dritte verkauft werden.', needCoins: 'Dir fehlen {need} Münzen, um {name} zu kaufen (Preis: {price}).',
      wrong: 'Beim Kauf von {name} ist etwas schiefgelaufen.', banned: 'Dieses Konto ist gesperrt',
      multi: 'Dieser Artikel kann mehrfach gekauft werden', close: 'Schließen', cancel: 'Abbrechen' },
    ja: { title: '購入', confirm: '購入する', insufficient: 'コインが足りません', finish: '購入しました', errTitle: '購入エラー',
      loadError: 'この購入を読み込めませんでした。あとでもう一度お試しください。', invalidParam: '無効なパラメータ',
      invalidShop: '購入リンクに情報が不足しているか、無効なパラメータが含まれています。', owned: 'このアイテムはすでに所有しています。',
      notOnSale: 'このアイテムは販売されていません。', unprov: 'アカウントがまだ購入できる状態ではありません。サインインしてもう一度お試しください。',
      noThirdParty: 'このアイテムは第三者経由で販売できません。', needCoins: '{name} を購入するには、あと {need} コイン必要です（価格: {price}）。',
      wrong: '{name} の購入中に問題が発生しました。', banned: 'このアカウントはBANされています',
      multi: 'このアイテムは複数回購入できます', close: '閉じる', cancel: 'キャンセル' },
    ru: { title: 'Покупка', confirm: 'Купить', insufficient: 'Недостаточно монет', finish: 'Куплено', errTitle: 'Ошибка покупки',
      loadError: 'Не удалось загрузить покупку. Попробуйте позже.', invalidParam: 'Неверные параметры',
      invalidShop: 'В ссылке на покупку не хватает данных или указаны неверные параметры.', owned: 'Этот предмет у вас уже есть.',
      notOnSale: 'Этот предмет не продаётся.', unprov: 'Ваш аккаунт не готов к покупкам. Войдите и попробуйте снова.',
      noThirdParty: 'Этот предмет нельзя продавать через третьих лиц.', needCoins: 'Вам не хватает {need} монет, чтобы купить {name} (цена: {price}).',
      wrong: 'При покупке {name} что-то пошло не так.', banned: 'Этот аккаунт заблокирован',
      multi: 'Этот предмет можно покупать несколько раз', close: 'Закрыть', cancel: 'Отмена' }
  };

  function pickLang(forced) {
    var cands = [forced, document.documentElement.lang, navigator.language];
    for (var i = 0; i < cands.length; i++) {
      var c = String(cands[i] || '').toLowerCase().slice(0, 2);
      if (I18N[c]) return c;
    }
    return 'en';
  }

  /* --------------------------------------------------------------- helpers */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function toBig(v, allowString) {
    if (typeof v === 'number' && isFinite(v)) return BigInt(Math.trunc(v));
    if ((allowString || allowString === undefined) && typeof v === 'string' && /^-?\d+$/.test(v.trim())) return BigInt(v.trim());
    return null;
  }
  var SVG_CLOSE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
  var SVG_WARN = '<svg viewBox="0 0 24 24" width="32" height="32" fill="#ffd600" aria-hidden="true"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>';
  var SVG_CHECK = '<svg class="pm-check" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5 9.5 17 19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var colorCanvas = null;
  function toRGB(color) {
    try {
      if (!colorCanvas) { colorCanvas = document.createElement('canvas'); colorCanvas.width = colorCanvas.height = 1; }
      var x = colorCanvas.getContext('2d', { willReadFrequently: true });
      x.clearRect(0, 0, 1, 1);
      x.fillStyle = '#000'; x.fillStyle = color; x.fillRect(0, 0, 1, 1);
      var d = x.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    } catch (e) { return null; }
  }
  function lum(rgb) {
    var c = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  /* ----------------------------------------------------------------- style */
  function ensureStyle() {
    if (document.getElementById('dp-purchase-style')) return;
    var s = document.createElement('style');
    s.id = 'dp-purchase-style';
    s.textContent = [
      '#dp-purchase-root{--pm-accent:var(--accent,#6b21a8);--pm-accent-h:var(--accent-h,var(--pm-accent));--pm-surface:var(--surface,#1f1f1f);--pm-text:var(--text,#eaeaea);--pm-muted:var(--muted,#a8a8a8);--pm-line:var(--line,rgba(255,255,255,.12));--pm-danger:var(--danger,#c0392b);--pm-on-accent:#fff;',
      '--pm-track:color-mix(in srgb,var(--pm-text) 12%,transparent);--pm-track-off:color-mix(in srgb,var(--pm-text) 6%,transparent);',
      'position:fixed;inset:0;z-index:200000;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:14.5px;line-height:1.55;color:var(--pm-text);-webkit-font-smoothing:antialiased}',
      '#dp-purchase-root *,#dp-purchase-root *::before,#dp-purchase-root *::after{box-sizing:border-box}',
      '#dp-purchase-root .pm-scrim{position:absolute;inset:0;background:rgba(0,0,0,.5);opacity:0;transition:opacity .22s ease}',
      '#dp-purchase-root .pm-scrim.in{opacity:1;transition-duration:.45s}',
      '#dp-purchase-root .pm-wrap{position:absolute;inset:0;display:flex;padding:calc(env(safe-area-inset-top,0px) + 24px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);overflow-y:auto;pointer-events:none}',
      '#dp-purchase-root .pm-wrap>*{pointer-events:auto}',
      '#dp-purchase-root .pm-loading{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none}',
      '#dp-purchase-root .pm-loading .pm-spin{width:40px;height:40px;border-width:4px;color:var(--pm-accent)}',
      '#dp-purchase-root .pm-spin{display:inline-block;width:22px;height:22px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:pmSpin .8s linear infinite}',
      '@keyframes pmSpin{to{transform:rotate(360deg)}}',
      /* card: drops in from above the screen (Kotlin ENTER_EASING) and rises out (EXIT_EASING) */
      '#dp-purchase-root .pm-card{width:100%;max-width:460px;background:var(--pm-surface);border:1px solid var(--pm-line);border-radius:8px;box-shadow:0 18px 40px rgba(0,0,0,.45);padding:20px 24px;outline:none;margin:auto;',
      'transform:translateY(-72px);opacity:0;transition:transform .28s cubic-bezier(.4,0,.8,.6),opacity .28s ease}',
      '#dp-purchase-root .pm-card.in{transform:none;opacity:1;transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .4s ease-out}',
      '#dp-purchase-root .pm-head{display:flex;align-items:center;gap:18px}',
      '#dp-purchase-root .pm-title{flex:1;margin:0;font-size:24px;line-height:1.25;font-weight:700;color:var(--pm-text)}',
      '#dp-purchase-root .pm-coin{font-weight:900;font-style:italic;font-family:sans-serif;letter-spacing:-.04em;color:var(--pm-text);white-space:nowrap}',
      '#dp-purchase-root .pm-coin b{font-weight:inherit;color:var(--pm-accent)}',
      '#dp-purchase-root .pm-close{width:32px;height:32px;border:0;border-radius:3px;background:transparent;color:var(--pm-text);display:grid;place-items:center;cursor:pointer;padding:0}',
      '#dp-purchase-root .pm-close:hover:not(:disabled){background:var(--pm-track)}',
      '#dp-purchase-root .pm-close:disabled{opacity:.4;cursor:not-allowed}',
      '#dp-purchase-root button:focus-visible{outline:2px solid var(--pm-accent);outline-offset:2px}',
      '#dp-purchase-root .pm-item{display:flex;align-items:center;gap:16px;margin-top:18px;padding:0 8px}',
      '#dp-purchase-root .pm-img{flex:0 0 72px;width:72px;height:72px;border-radius:2px;background:var(--pm-track);border:1px solid var(--pm-line);overflow:hidden}',
      '#dp-purchase-root .pm-img img{width:100%;height:100%;object-fit:contain;display:block}',
      '#dp-purchase-root .pm-meta{flex:1;min-width:0}',
      '#dp-purchase-root .pm-name{font-size:16px;font-weight:600;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}',
      '#dp-purchase-root .pm-star{color:var(--pm-accent);vertical-align:super;font-size:.75em}',
      '#dp-purchase-root .pm-price{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:16px;font-weight:600}',
      '#dp-purchase-root .pm-note{margin:14px 8px 0;font-size:13px;line-height:1.4;color:var(--pm-muted);overflow-wrap:anywhere}',
      /* buy button */
      '#dp-purchase-root .pm-buy{position:relative;display:grid;place-items:center;width:100%;height:52px;margin-top:24px;border:0;border-radius:8px;background:var(--pm-track);color:var(--pm-text);font:inherit;font-size:16px;font-weight:600;overflow:hidden;cursor:default;padding:0;transition:transform .12s ease}',
      '#dp-purchase-root .pm-buy.ready{cursor:pointer}',
      '#dp-purchase-root .pm-buy.ready:active{transform:scale(.99)}',
      '#dp-purchase-root .pm-buy.ready:hover .pm-fill{background:var(--pm-accent-h)}',
      '#dp-purchase-root .pm-buy.pulse{animation:pmPulse .32s ease}',
      '@keyframes pmPulse{50%{transform:scale(1.035)}}',
      '#dp-purchase-root .pm-fill{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--pm-accent)}',
      '#dp-purchase-root .pm-label{position:relative;z-index:1;display:inline-flex;align-items:center;gap:8px}',
      '#dp-purchase-root .pm-buy.ready,#dp-purchase-root .pm-buy.busy,#dp-purchase-root .pm-buy.success{color:var(--pm-on-accent)}',
      '#dp-purchase-root .pm-buy.disabled{background:var(--pm-track-off);color:var(--pm-muted)}',
      '#dp-purchase-root .pm-buy.error{background:var(--pm-danger);color:#fff}',
      '#dp-purchase-root .pm-buy.disabled .pm-fill,#dp-purchase-root .pm-buy.error .pm-fill{display:none}',
      '#dp-purchase-root .pm-check{width:22px;height:22px}',
      '#dp-purchase-root .pm-check path{stroke-dasharray:1;stroke-dashoffset:1;animation:pmDraw .35s cubic-bezier(0,0,.2,1) .05s forwards}',
      '@keyframes pmDraw{to{stroke-dashoffset:0}}',
      /* error dialog */
      '#dp-purchase-root .pm-err-title{margin:0 0 14px;font-size:20px;line-height:1.3;font-weight:700}',
      '#dp-purchase-root .pm-err-body{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-size:14px;overflow-wrap:anywhere}',
      '#dp-purchase-root .pm-err-actions{display:flex;justify-content:flex-end;margin-top:18px}',
      '#dp-purchase-root .pm-text-btn{border:0;background:transparent;color:var(--pm-accent);font:inherit;font-weight:600;padding:8px 12px;border-radius:6px;cursor:pointer}',
      '#dp-purchase-root .pm-text-btn:hover{background:var(--pm-track)}',
      '@media(prefers-reduced-motion:reduce){#dp-purchase-root .pm-card,#dp-purchase-root .pm-card.in{transform:none}}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ------------------------------------------------- pause the whole page */
  function freeze(root) {
    var f = { inert: [], media: [], anims: [] };
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n === root || n.nodeType !== 1 || n.hasAttribute('inert')) return;
      n.setAttribute('inert', ''); f.inert.push(n);
    });
    var de = document.documentElement, b = document.body;
    var sbw = window.innerWidth - de.clientWidth;
    f.overflow = de.style.overflow; f.padRight = b.style.paddingRight;
    if (sbw > 0) b.style.paddingRight = (parseFloat(getComputedStyle(b).paddingRight) || 0) + sbw + 'px';
    de.style.overflow = 'hidden';
    document.querySelectorAll('video,audio').forEach(function (m) {
      if (!m.paused && !m.ended) { try { m.pause(); f.media.push(m); } catch (e) {} }
    });
    try {
      document.getAnimations().forEach(function (a) {
        if (a.playState !== 'running') return;
        var tg = a.effect && a.effect.target;
        if (tg && root.contains(tg)) return;
        a.pause(); f.anims.push(a);
      });
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('dp:pause')); } catch (e) {}
    return f;
  }
  function unfreeze(f) {
    if (!f) return;
    f.inert.forEach(function (n) { n.removeAttribute('inert'); });
    document.documentElement.style.overflow = f.overflow;
    document.body.style.paddingRight = f.padRight;
    f.media.forEach(function (m) { try { var p = m.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
    f.anims.forEach(function (a) { try { if (a.playState === 'paused') a.play(); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('dp:resume')); } catch (e) {}
  }

  /* ---------------------------------------------------------- server call */
  function postPurchase(url, token, body) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 20000);
    return fetch(url, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.text().then(function (text) {
        var json = null; try { json = JSON.parse(text); } catch (e) {}
        return { status: res.status, json: json };
      });
    }).finally(function () { clearTimeout(timer); });
  }
  /** POST with the user's ID token; one retry with a fresh token if the server says 401. */
  async function purchaseRequest(user, body, url) {
    var token = await user.getIdToken(false);
    var res = await postPurchase(url, token, body);
    if (res.status === 401) { token = await user.getIdToken(true); res = await postPurchase(url, token, body); }
    return res;
  }
  function getUser() {
    var auth = firebase.auth();
    if (auth.currentUser) return Promise.resolve(auth.currentUser);
    return new Promise(function (resolve) {
      var un = auth.onAuthStateChanged(function (u) { un(); resolve(u); });
    });
  }

  /* ------------------------------------------------------------------ open */
  var current = null;

  function open(o) {
    if (current) return current.promise;
    o = o || {};
    ensureStyle();

    var ctx = { closing: false, locked: false };
    ctx.promise = new Promise(function (resolve) { ctx.resolve = resolve; });
    current = ctx;
    run(o, ctx);
    return ctx.promise;
  }

  function run(o, ctx) {
    var L = I18N[pickLang(o.lang)];
    var t = function (k, v) {
      return String(L[k] || I18N.en[k] || k).replace(/\{(\w+)\}/g, function (_, n) { return v && v[n] != null ? v[n] : ''; });
    };

    /* ---- shell ---- */
    var root = el('div'); root.id = 'dp-purchase-root';
    var scrim = el('div', 'pm-scrim');
    var wrap = el('div', 'pm-wrap');
    root.appendChild(scrim); root.appendChild(wrap);
    if (o.accent) root.style.setProperty('--pm-accent', o.accent);
    var prevFocus = document.activeElement;
    document.body.appendChild(root);

    function applyTheme() {
      var acc = getComputedStyle(root).getPropertyValue('--pm-accent').trim();
      var rgb = acc && toRGB(acc);
      if (!rgb) return;
      var L1 = lum(rgb);
      var white = 1.05 / (L1 + 0.05), black = (L1 + 0.05) / 0.05;
      root.style.setProperty('--pm-on-accent', (white >= 3 || white >= black) ? '#fff' : '#111');   // white unless the accent is too light for it
    }
    applyTheme();
    var themeObs = new MutationObserver(applyTheme);
    var attrs = { attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-accent', 'data-color'] };
    themeObs.observe(document.documentElement, attrs);
    themeObs.observe(document.body, attrs);

    var frozen = freeze(root);
    var loadingEl = el('div', 'pm-loading'); loadingEl.appendChild(el('span', 'pm-spin'));
    root.appendChild(loadingEl);
    requestAnimationFrame(function () { scrim.classList.add('in'); });

    var card = null, fillTimer = 0, cardClose = null;

    /* ---- dismiss / cancel ---- */
    function dismiss(result) {
      if (ctx.closing) return;
      ctx.closing = true;
      clearTimeout(fillTimer);
      if (card) card.classList.remove('in');
      scrim.classList.remove('in');
      loadingEl.remove();
      setTimeout(function () {
        document.removeEventListener('keydown', onKey, true);
        themeObs.disconnect();
        root.remove();
        unfreeze(frozen);
        if (prevFocus && document.contains(prevFocus) && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
        current = null;
        ctx.resolve(result);
      }, 300);
    }
    var onCancel = null;   // the error dialog can override what Esc / scrim / X do (e.g. already-owned -> success)
    function cancel() { if (ctx.locked) return; if (onCancel) return onCancel(); dismiss({ ok: false, cancelled: true }); }
    ctx.cancel = cancel;

    scrim.addEventListener('click', cancel);
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); return; }
      if (e.key === 'Tab' && card) {
        var f = card.querySelectorAll('button:not(:disabled)');
        if (!f.length) { e.preventDefault(); card.focus(); return; }
        var first = f[0], last = f[f.length - 1], a = document.activeElement;
        if (e.shiftKey && (a === first || a === card)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey, true);

    function showCard(c) {
      loadingEl.remove();
      wrap.textContent = '';
      card = c; wrap.appendChild(c);
      void c.offsetWidth;                       // commit the off-screen state, then drop in
      c.classList.add('in');
      try { c.focus({ preventScroll: true }); } catch (e) {}
    }

    /* ---- error dialog (PurchaseErrorModal) ---- */
    function showError(title, message, onClose) {
      var c = el('div', 'pm-card');
      c.tabIndex = -1; c.setAttribute('role', 'alertdialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-labelledby', 'pm-title');
      var h = el('h2', 'pm-err-title', title); h.id = 'pm-title';
      var body = el('div', 'pm-err-body'); var ic = el('span'); ic.innerHTML = SVG_WARN; body.appendChild(ic); body.appendChild(el('div', null, message));
      var actions = el('div', 'pm-err-actions');
      var btn = el('button', 'pm-text-btn', t('close')); btn.type = 'button';
      var done = onClose || function () { dismiss({ ok: false, cancelled: true, error: message }); };
      btn.addEventListener('click', done);
      actions.appendChild(btn);
      c.appendChild(h); c.appendChild(body); c.appendChild(actions);
      showCard(c);
      onCancel = done;
    }

    /* ---- coin mark: "DF$" ---- */
    function coin(px) {
      var s = el('span', 'pm-coin'); s.style.fontSize = px + 'px';
      s.appendChild(document.createTextNode('DF')); s.appendChild(el('b', null, '$'));
      return s;
    }

    /* ---- purchase card ---- */
    function showPurchase(d) {
      var c = el('div', 'pm-card');
      c.tabIndex = -1; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-labelledby', 'pm-title');

      var head = el('div', 'pm-head');
      var title = el('h2', 'pm-title', t('title')); title.id = 'pm-title';
      head.appendChild(title);
      if (d.price > 0n) head.appendChild(coin(20));
      var closeBtn = el('button', 'pm-close'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', t('cancel')); closeBtn.innerHTML = SVG_CLOSE;
      closeBtn.addEventListener('click', cancel);
      head.appendChild(closeBtn);
      c.appendChild(head);

      var item = el('div', 'pm-item');
      var imgBox = el('div', 'pm-img');
      if (d.image) { var im = el('img'); im.alt = d.name || ''; im.src = d.image; imgBox.appendChild(im); }
      var meta = el('div', 'pm-meta');
      var nm = el('div', 'pm-name', d.name || d.itemId);
      if (d.isMulti) nm.appendChild(el('span', 'pm-star', ' *'));
      meta.appendChild(nm);
      if (d.price > 0n) { var pr = el('div', 'pm-price'); pr.appendChild(coin(17)); pr.appendChild(el('span', null, d.price.toString())); meta.appendChild(pr); }
      item.appendChild(imgBox); item.appendChild(meta);
      c.appendChild(item);

      if (d.isMulti) c.appendChild(el('div', 'pm-note', '* ' + t('multi')));
      var noteEl = el('div', 'pm-note'); noteEl.hidden = true; c.appendChild(noteEl);
      function setNote(msg) { noteEl.textContent = msg || ''; noteEl.hidden = !msg; }

      var btn = el('button', 'pm-buy filling'); btn.type = 'button';
      var fill = el('span', 'pm-fill'); var label = el('span', 'pm-label');
      btn.appendChild(fill); btn.appendChild(label);
      c.appendChild(btn);

      var state = 'filling';
      function setBuy(s) {
        state = s; btn.className = 'pm-buy ' + s; btn.disabled = s !== 'ready';
        label.textContent = '';
        if (s === 'ready' || s === 'busy' || s === 'success') { fill.style.transition = 'none'; fill.style.width = '100%'; }
        if (s === 'busy') { label.appendChild(el('span', 'pm-spin')); }
        else if (s === 'success') { var ck = el('span'); ck.innerHTML = SVG_CHECK; label.appendChild(ck.firstChild); label.appendChild(document.createTextNode(t('finish'))); }
        else if (s === 'error') label.textContent = t('errTitle');
        else if (s === 'disabled') label.textContent = t('insufficient');
        else label.textContent = t('confirm');
      }
      function lock(v) { ctx.locked = v; closeBtn.disabled = v; }

      async function startPurchase() {
        if (state !== 'ready' || ctx.closing) return;
        var name = d.name || d.itemId;
        var from = o.purchasingFrom != null ? String(o.purchasingFrom).trim().slice(0, MAX_FROM_LENGTH) : '';
        setBuy('busy'); lock(true);

        function body(claimLegacy) {
          var b = {};
          if (d.isMulti) b.id = d.itemId;
          else { b.ugcId = d.itemId; b.author = d.author; b.typeId = d.type; }
          if (claimLegacy) b.claimLegacy = true;
          if (from) b.purchasingFrom = from;
          return b;
        }

        var failure = null;
        try {
          var url = API.baseUrl + (d.isMulti ? '/economy/purchasemulti' : '/economy/purchaseugc');
          var res = await purchaseRequest(d.user, body(false), url);
          // owned through the old purchasedIds list: the server asks for a free legacy claim
          if (!d.isMulti && res.status === 409 && res.json && res.json.code === 'legacy_owned') {
            res = await purchaseRequest(d.user, body(true), url);
          }
          // multi: any 2xx means bought; single: 200 + ok
          var bought = d.isMulti ? (res.status >= 200 && res.status <= 299) : (res.status === 200 && res.json && res.json.ok === true);
          if (!bought) {
            if (d.isMulti && res.status === 404) failure = t('notOnSale');
            else if (d.isMulti && res.status === 401) failure = t('unprov');
            else failure = errorMessage(res.json, name);
          }
        } catch (e) {
          failure = t('wrong', { name: name });
        }

        if (ctx.closing) return;
        if (failure === null) {
          setBuy('success');
          btn.classList.add('pulse');
          setTimeout(function () { ctx.locked = false; dismiss({ ok: true }); }, 900);
        } else {
          setBuy('error'); setNote(failure); lock(false);
        }
      }
      btn.addEventListener('click', startPurchase);

      function errorMessage(json, name) {
        switch (json && json.code) {
          case 'banned': return t('banned');
          case 'already_owned': return t('owned');
          case 'item_not_for_sale': case 'item_not_found': case 'not_found': return t('notOnSale');
          case 'account_not_found': case 'unauthorized': return t('unprov');
          case 'not_enough_coins': case 'insufficient_coins':
            var p = toBig(json.price), co = toBig(json.coins);
            if (p !== null && co !== null) return t('needCoins', { need: (p - co).toString(), name: name, price: p.toString() });
            return t('wrong', { name: name });
          default: return t('wrong', { name: name });
        }
      }

      // drop the card in and start the fill right away
      setBuy('filling');
      showCard(c);
      if (d.canAfford) {
        fill.style.width = '0'; fill.style.transition = 'none'; void fill.offsetWidth;
        fill.style.transition = 'width ' + FILL_MS + 'ms linear'; fill.style.width = '100%';
        fillTimer = setTimeout(function () { if (!ctx.closing && state === 'filling') setBuy('ready'); }, FILL_MS);
      } else {
        setBuy('disabled');
        setNote(t('needCoins', { need: (d.price - d.userCoins).toString(), name: d.name || '', price: d.price.toString() }));
      }
    }

    /* ---- load the item + balance just to display them (the server re-checks everything) ---- */
    (async function load() {
      try {
        var pid = o.productId != null ? String(o.productId) : null;
        var isMulti = false, path, itemId, author = '', type = -1;

        if (pid !== null) {
          if (pid.length >= 1 && pid.length <= MAX_PRODUCT_ID_LENGTH && /^\d+$/.test(pid)) {
            isMulti = true; itemId = pid; path = 'multipurchase/' + pid;
          } else return showError(t('invalidParam'), t('invalidShop'));
        } else {
          itemId = o.id != null ? String(o.id).trim() : '';
          author = o.author != null ? String(o.author).trim() : '';
          type = Number(o.type);
          if (!itemId || !author || (type !== 0 && type !== 1) || itemId.indexOf('/') >= 0 || author.indexOf('/') >= 0) {
            return showError(t('invalidParam'), t('invalidShop'));
          }
          path = 'ugc/' + author + '/' + (type === 0 ? 'store-items' : 'development-items') + '/' + itemId;
        }

        if (!window.firebase) throw new Error('Firebase SDK not loaded');
        if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);

        var user = await getUser();
        if (ctx.closing) return;
        if (!user) return showError(t('errTitle'), t('unprov'));

        var db = firebase.firestore();
        var itemSnap = await db.doc(path).get();
        if (ctx.closing) return;
        // multi-time products have no on_sale flag, they only need to exist
        if (!itemSnap.exists || (!isMulti && itemSnap.get('on_sale') !== true)) return showError(t('errTitle'), t('notOnSale'));

        var name = itemSnap.get('name');
        var image = isMulti
          ? (typeof itemSnap.get('icon') === 'string' && itemSnap.get('icon').trim() ? itemSnap.get('icon') : null)
          : (itemSnap.get('imageUrl') || itemSnap.get('image') || null);
        var price = toBig(itemSnap.get('price'), isMulti);
        if (price === null) price = 0n;

        var mainArg = o.mainArg != null ? String(o.mainArg).trim() : '';
        if (!isMulti && mainArg && mainArg !== author) return showError(t('errTitle'), t('noThirdParty'));

        var email = user.email || '';
        var userSnap = await db.doc('user_data/' + email).get();
        if (ctx.closing) return;
        if (!userSnap.exists) return showError(t('errTitle'), t('unprov'));
        var coinsRaw = userSnap.get('coins');
        var coins = typeof coinsRaw === 'string' ? toBig(coinsRaw) : null;
        var userCoins = coins !== null ? coins : 0n;

        // the server has the last word (it also decides how buying your own product is handled)
        var canAfford = isMulti
          ? (email.toLowerCase() === String(itemSnap.get('author') || '').toLowerCase() || (coins !== null && coins >= price))
          : userCoins >= price;

        // ownership only matters for single purchases
        if (!isMulti) {
          var rec = await db.collection('transactions/' + email + '/records').doc(itemId).get();
          if (ctx.closing) return;
          if (rec.exists) {
            return showError(t('errTitle'), t('owned'), function () { dismiss({ ok: true, alreadyOwned: true }); });
          }
        }

        showPurchase({ user: user, isMulti: isMulti, itemId: itemId, author: author, type: type,
          name: typeof name === 'string' ? name : null, image: image, price: price, userCoins: userCoins, canAfford: canAfford });
      } catch (e) {
        console.error('PurchaseModal load failed', e);
        if (!ctx.closing) showError(t('errTitle'), t('loadError'));
      }
    })();
  }

  window.PurchaseModal = {
    open: open,
    close: function () { if (current && current.cancel) current.cancel(); },
    isOpen: function () { return !!current; },
    config: API
  };
})();
