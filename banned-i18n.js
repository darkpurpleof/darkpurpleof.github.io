/* banned-i18n.js — account-status / ban page. Load in <head> as <script type="module" src="/banned-i18n.js">.
   Same approach as migration-i18n.js: a DOM layer keyed on the English text (originals remembered,
   so the language can change live). Language order: URL prefix (/es/…) > localStorage 'chat-ui-lang' > navigator.
   API: I18N.setLang(code)  I18N.tr(text) */
(function () {
  'use strict';

  /* [en, es, ru, de, ja] */
  var ROWS = [
    ["Account status", "Estado de la cuenta", "Статус аккаунта", "Kontostatus", "アカウントの状態"],

    /* guest */
    ["You’re not logged in", "No has iniciado sesión", "Вы не вошли в аккаунт", "Du bist nicht angemeldet", "ログインしていません"],
    ["Please log in first to see your account status.", "Inicia sesión primero para ver el estado de tu cuenta.", "Сначала войдите, чтобы увидеть статус аккаунта.", "Bitte melde dich zuerst an, um deinen Kontostatus zu sehen.", "アカウントの状態を確認するには、先にログインしてください。"],
    ["Log in", "Iniciar sesión", "Войти", "Anmelden", "ログイン"],
    ["Log out", "Cerrar sesión", "Выйти", "Abmelden", "ログアウト"],

    /* step 1 */
    ["Warning", "Advertencia", "Предупреждение", "Warnung", "警告"],
    ["Account terminated", "Cuenta cancelada", "Аккаунт закрыт", "Konto dauerhaft gesperrt", "アカウントが永久停止されました"],
    ["You received a warning for breaking the rules of our community.", "Recibiste una advertencia por incumplir las normas de nuestra comunidad.", "Вы получили предупреждение за нарушение правил нашего сообщества.", "Du hast eine Verwarnung erhalten, weil du gegen die Regeln unserer Community verstoßen hast.", "コミュニティのルールに違反したため、警告を受けました。"],
    ["Your behavior broke the rules of our community.", "Tu comportamiento incumplió las normas de nuestra comunidad.", "Ваше поведение нарушило правила нашего сообщества.", "Dein Verhalten hat gegen die Regeln unserer Community verstoßen.", "あなたの行為はコミュニティのルールに違反しました。"],
    ["Latest activity we reviewed", "Última actividad que revisamos", "Последняя проверенная активность", "Zuletzt geprüfte Aktivität", "最近確認したアクティビティ"],
    ["Reason", "Motivo", "Причина", "Grund", "理由"],
    ["Offensive item content", "Contenido ofensivo del elemento", "Содержимое нарушающего элемента", "Anstößiger Inhalt des Elements", "不適切な内容"],
    ["Review date", "Fecha de revisión", "Дата проверки", "Prüfdatum", "確認日"],
    ["Moderator note", "Nota del moderador", "Заметка модератора", "Notiz des Moderators", "モデレーターのメモ"],
    ["Asset ID", "ID del recurso", "ID объекта", "Asset-ID", "アセットID"],
    ["View more", "Ver más", "Показать больше", "Mehr anzeigen", "もっと見る"],
    ["View less", "Ver menos", "Показать меньше", "Weniger anzeigen", "閉じる"],
    ["None provided", "No se proporcionó", "Не указана", "Keine Angabe", "なし"],
    ["Unspecified", "Sin especificar", "Не указано", "Nicht angegeben", "未指定"],
    ["Continue", "Continuar", "Продолжить", "Weiter", "続ける"],

    /* step 2 */
    ["Back", "Atrás", "Назад", "Zurück", "戻る"],
    ["Rule violations add up", "Las infracciones se acumulan", "Нарушения накапливаются", "Regelverstöße summieren sich", "違反は積み重なります"],
    ["We may give you a longer suspension — or even ban your account — if you keep breaking the rules.", "Podemos aplicarte una suspensión más larga — o incluso bloquear tu cuenta — si sigues incumpliendo las normas.", "Мы можем назначить более длительную блокировку — или даже забанить ваш аккаунт — если вы продолжите нарушать правила.", "Wir können dich länger sperren — oder dein Konto sogar bannen — wenn du weiterhin gegen die Regeln verstößt.", "ルール違反を繰り返すと、より長い利用停止、またはアカウントの永久停止となる場合があります。"],
    ["Your account can’t be used while it is terminated.", "Tu cuenta no se puede usar mientras esté cancelada.", "Пока аккаунт закрыт, им нельзя пользоваться.", "Dein Konto kann nicht verwendet werden, solange es gesperrt ist.", "アカウントが永久停止されている間は使用できません。"],
    ["Make sure you know the rules and follow them.", "Asegúrate de conocer las normas y de cumplirlas.", "Убедитесь, что вы знаете правила, и соблюдайте их.", "Stelle sicher, dass du die Regeln kennst und befolgst.", "ルールをよく確認し、守ってください。"],
    ["View rules", "Ver normas", "Посмотреть правила", "Regeln ansehen", "ルールを見る"],
    ["Did we make a mistake?", "¿Cometimos un error?", "Мы ошиблись?", "Haben wir einen Fehler gemacht?", "誤りがありましたか？"],
    ["You can appeal or ask us to review this decision here.", "Puedes apelar o pedirnos que revisemos esta decisión aquí.", "Вы можете подать апелляцию или попросить нас пересмотреть это решение здесь.", "Hier kannst du Einspruch einlegen oder uns bitten, diese Entscheidung zu überprüfen.", "ここから異議申し立てや、この決定の再審査を依頼できます。"],
    ["Report a mistake", "Reportar un error", "Сообщить об ошибке", "Fehler melden", "誤りを報告"],

    /* terms checkbox: "I agree to the" <a>Terms of Service</a> "." */
    ["I agree to the", "Acepto los", "Я принимаю", "Ich stimme den", ""],
    ["Terms of Service", "Términos del servicio", "Условия использования", "Nutzungsbedingungen", "利用規約"],
    [".", ".", ".", " zu.", "に同意します。"],

    ["You may re-activate your account by agreeing to our Terms of Service.", "Puedes reactivar tu cuenta aceptando nuestros Términos del servicio.", "Вы можете восстановить аккаунт, приняв наши Условия использования.", "Du kannst dein Konto reaktivieren, indem du unseren Nutzungsbedingungen zustimmst.", "利用規約に同意すると、アカウントを再有効化できます。"],
    ["Your account has been terminated.", "Tu cuenta ha sido cancelada.", "Ваш аккаунт закрыт.", "Dein Konto wurde dauerhaft gesperrt.", "アカウントは永久停止されました。"],
    ["Reactivate account", "Reactivar cuenta", "Восстановить аккаунт", "Konto reaktivieren", "アカウントを再有効化"],

    /* status pill */
    ["Time left", "Tiempo restante", "Осталось", "Verbleibende Zeit", "残り時間"],
    ["Agree to continue", "Acepta para continuar", "Примите условия, чтобы продолжить", "Zustimmen, um fortzufahren", "同意して続行"],
    ["Ban ended", "Suspensión terminada", "Блокировка окончена", "Sperre beendet", "停止期間が終了"],
    ["You can reactivate", "Puedes reactivarla", "Можно восстановить", "Du kannst reaktivieren", "再有効化できます"],
    ["Terminated", "Cancelada", "Закрыт", "Gesperrt", "永久停止"],
    ["Permanent", "Permanente", "Навсегда", "Dauerhaft", "永久"],

    /* toasts */
    ["Account reactivated!", "¡Cuenta reactivada!", "Аккаунт восстановлен!", "Konto reaktiviert!", "アカウントを再有効化しました！"],
    ["Failed to reactivate!", "¡No se pudo reactivar!", "Не удалось восстановить!", "Reaktivierung fehlgeschlagen!", "再有効化に失敗しました！"],
    ["Couldn’t load your account status", "No se pudo cargar el estado de tu cuenta", "Не удалось загрузить статус аккаунта", "Dein Kontostatus konnte nicht geladen werden", "アカウントの状態を読み込めませんでした"]
  ];

  function pluRu(n, a, b, c) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return a;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return b;
    return c;
  }
  /* index 1..4 = es, ru, de, ja */
  var BAN = [null,
    function (n) { return 'Suspendido por ' + n + (n === 1 ? ' día' : ' días'); },
    function (n) { return 'Заблокирован на ' + n + ' ' + pluRu(n, 'день', 'дня', 'дней'); },
    function (n) { return 'Gesperrt für ' + n + (n === 1 ? ' Tag' : ' Tage'); },
    function (n) { return n + '日間の利用停止'; }
  ];
  var DAY = [null, 'd', 'д', 'T', '日'];
  var DEACT = [null,
    'Tu cuenta ha sido desactivada. Podrás reactivarla después del {1}.',
    'Ваш аккаунт деактивирован. Вы сможете восстановить его после {1}.',
    'Dein Konto wurde deaktiviert. Du kannst es nach dem {1} reaktivieren.',
    'アカウントは無効化されています。{1}以降に再有効化できます。'
  ];

  var PATS = [
    [/^Banned for (\d+) days?$/, function (m, L) { return BAN[L](+m[1]); }],
    [/^(\d+)d (\d{2}:\d{2}:\d{2})$/, function (m, L) { return m[1] + DAY[L] + ' ' + m[2]; }],
    [/^Your account has been de-activated\. You may re-activate it after (.+)\.$/, function (m, L) { return DEACT[L].replace('{1}', m[1]); }]
  ];

  var IDX = { es: 1, ru: 2, de: 3, ja: 4 };
  var SUPPORTED = ['en', 'es', 'ru', 'de', 'ja'];
  var D = new Map();
  ROWS.forEach(function (r) { D.set(r[0], r); });

  var lang = 'en';
  function norm(raw) {
    var b = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
    return SUPPORTED.indexOf(b) > -1 ? b : 'en';
  }

  function core(k, L) {
    var row = D.get(k);
    if (row) return row[L];
    for (var i = 0; i < PATS.length; i++) {
      var m = k.match(PATS[i][0]);
      if (m) return PATS[i][1](m, L);
    }
    return k;
  }
  function tr(s) {
    if (typeof s !== 'string') return s;
    var L = IDX[lang];
    if (!L) return s;
    var k = s.replace(/\s+/g, ' ').trim();
    if (!k) return s;
    var r = core(k, L);
    if (r === k) return s;
    return s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  }

  /* ---- DOM layer ---- */
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  var ATTR_SEL = ATTRS.map(function (a) { return '[' + a + ']'; }).join(',');
  var TW = new WeakMap(), AW = new WeakMap();
  var SKIP = 'script,style,textarea,input';

  function tText(n) {
    var p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    var cur = n.nodeValue, rec = TW.get(n);
    var src = rec && cur === rec.out ? rec.src : cur;
    var out = tr(src);
    if (out !== cur) n.nodeValue = out;
    if (out !== src || rec) TW.set(n, { src: src, out: out });
  }
  function tAttr(el, a) {
    var v = el.getAttribute(a);
    if (v == null) return;
    var m = AW.get(el);
    if (!m) { m = {}; AW.set(el, m); }
    var rec = m[a];
    var src = rec && v === rec.out ? rec.src : v;
    var out = tr(src);
    if (out !== v) el.setAttribute(a, out);
    if (out !== src || rec) m[a] = { src: src, out: out };
  }
  function walk(root) {
    if (root.nodeType === 3) { tText(root); return; }
    if (root.nodeType !== 1) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) tText(n);
    [root].concat(Array.prototype.slice.call(root.querySelectorAll(ATTR_SEL))).forEach(function (el) {
      ATTRS.forEach(function (a) { if (el.hasAttribute(a)) tAttr(el, a); });
    });
  }

  function setLang(code) {
    var next = norm(code);
    if (code == null || code === '') next = lang;
    var changed = next !== lang;
    lang = next;
    document.documentElement.lang = lang;
    if (changed && document.body) walk(document.body);
  }

  window.I18N = { setLang: setLang, tr: tr };

  function init() {
    var initial = 'en';
    try { initial = localStorage.getItem('chat-ui-lang') || navigator.language || 'en'; } catch (e) { initial = navigator.language || 'en'; }
    var pm = location.pathname.match(/^\/([a-zA-Z]{2})(?:[-_][a-zA-Z]+)?(?:\/|$)/);
    if (pm && SUPPORTED.indexOf(pm[1].toLowerCase()) > -1) initial = pm[1];
    lang = norm(initial);
    document.documentElement.lang = lang;
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') tText(m.target);
        else if (m.type === 'attributes') tAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.addEventListener('storage', function (e) { if (e.key === 'chat-ui-lang') setLang(e.newValue); });
  window.addEventListener('dp-lang', function (e) { setLang(e.detail); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
