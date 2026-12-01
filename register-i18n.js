/* register-i18n.js — load AFTER the page's inline <script> (end of <body>).
   Static text, placeholders, aria-labels, live button/label text, error banners and toasts are
   translated by a DOM layer keyed on the English text (originals are remembered).
   Language: first path segment (/es/registration, /de/registration, ...), else localStorage "chat-ui-lang", else navigator.language.
   API: REG.setLang(code), REG.lang(), REG.tr(text) */
(function () {
  'use strict';

  /* [en, es, ru, de, ja] — keys are whitespace-normalised, trimmed text fragments */
  var ROWS = [
    ["Register", "Registro", "Регистрация", "Registrieren", "登録"],
    ["Register area", "Área de registro", "Область регистрации", "Registrierungsbereich", "登録エリア"],
    ["Register form", "Formulario de registro", "Форма регистрации", "Registrierungsformular", "登録フォーム"],
    ["Progress", "Progreso", "Ход выполнения", "Fortschritt", "進行状況"],
    ["Create an account", "Crear una cuenta", "Создать аккаунт", "Konto erstellen", "アカウントを作成"],
    ["Already registered?", "¿Ya tienes cuenta?", "Уже зарегистрированы?", "Bereits registriert?", "すでに登録済みですか？"],
    ["Sign in", "Iniciar sesión", "Войти", "Anmelden", "ログイン"],
    ["About you", "Sobre ti", "О вас", "Über dich", "あなたについて"],
    ["Account", "Cuenta", "Аккаунт", "Konto", "アカウント"],
    ["Your name", "Tu nombre", "Ваше имя", "Dein Name", "お名前"],
    ["Profile preview", "Vista previa del perfil", "Предпросмотр профиля", "Profilvorschau", "プロフィールのプレビュー"],
    ["Display name", "Nombre visible", "Отображаемое имя", "Anzeigename", "表示名"],
    ["Shown on your profile. You can change it later.", "Se muestra en tu perfil. Puedes cambiarlo más tarde.", "Отображается в вашем профиле. Позже его можно изменить.", "Wird in deinem Profil angezeigt. Du kannst ihn später ändern.", "プロフィールに表示されます。後から変更できます。"],
    ["Birthday", "Fecha de nacimiento", "Дата рождения", "Geburtstag", "誕生日"],
    ["Recovery email", "Correo de recuperación", "Почта для восстановления", "Wiederherstellungs-E-Mail", "復旧用メールアドレス"],
    ["Used only to recover your account. Never shown publicly.", "Solo se usa para recuperar tu cuenta. Nunca se muestra públicamente.", "Используется только для восстановления аккаунта. Никогда не показывается публично.", "Wird nur zur Wiederherstellung deines Kontos verwendet. Nie öffentlich sichtbar.", "アカウントの復旧にのみ使用されます。公開されることはありません。"],
    ["Continue", "Continuar", "Продолжить", "Weiter", "続ける"],
    ["Username", "Nombre de usuario", "Имя пользователя", "Benutzername", "ユーザー名"],
    ["yourname", "tunombre", "yourname", "deinname", "yourname"],
    ["3–30 characters: letters, numbers, dots and underscores.", "De 3 a 30 caracteres: letras, números, puntos y guiones bajos.", "3–30 символов: латинские буквы, цифры, точки и подчёркивания.", "3–30 Zeichen: Buchstaben, Zahlen, Punkte und Unterstriche.", "3〜30文字：英字、数字、ドット、アンダースコア。"],
    ["Password", "Contraseña", "Пароль", "Passwort", "パスワード"],
    ["At least 6 characters", "Mínimo 6 caracteres", "Не менее 6 символов", "Mindestens 6 Zeichen", "6文字以上"],
    ["Show", "Mostrar", "Показать", "Zeigen", "表示"],
    ["Hide", "Ocultar", "Скрыть", "Verbergen", "非表示"],
    ["Protected by hCaptcha. A challenge appears only if something looks off.", "Protegido por hCaptcha. Solo aparece una verificación si algo parece sospechoso.", "Защищено hCaptcha. Проверка появляется только при подозрительной активности.", "Geschützt durch hCaptcha. Eine Aufgabe erscheint nur, wenn etwas verdächtig wirkt.", "hCaptchaで保護されています。不審な点がある場合のみ確認が表示されます。"],
    ["Back", "Atrás", "Назад", "Zurück", "戻る"],
    ["Create account", "Crear cuenta", "Создать аккаунт", "Konto erstellen", "アカウントを作成"],
    ["Creating account…", "Creando cuenta…", "Создание аккаунта…", "Konto wird erstellt…", "アカウントを作成中…"],
    ["By registering you agree to our", "Al registrarte aceptas nuestros", "Регистрируясь, вы принимаете наши", "Mit der Registrierung akzeptierst du unsere", "登録することで、"],
    ["Terms of Service", "Términos de servicio", "Условия использования", "Nutzungsbedingungen", "利用規約"],
    [".", ".", ".", ".", "に同意したものとみなされます。"],

    /* errors + toasts */
    ["Enter a display name (up to 50 characters).", "Introduce un nombre visible (máximo 50 caracteres).", "Введите отображаемое имя (до 50 символов).", "Gib einen Anzeigenamen ein (höchstens 50 Zeichen).", "表示名を入力してください（50文字まで）。"],
    ["Enter a display name.", "Introduce un nombre visible.", "Введите отображаемое имя.", "Gib einen Anzeigenamen ein.", "表示名を入力してください。"],
    ["Enter a valid birthday.", "Introduce una fecha de nacimiento válida.", "Введите корректную дату рождения.", "Gib einen gültigen Geburtstag ein.", "有効な誕生日を入力してください。"],
    ["Enter your birthday.", "Introduce tu fecha de nacimiento.", "Введите дату рождения.", "Gib deinen Geburtstag ein.", "誕生日を入力してください。"],
    ["Your birthday can't be in the future.", "Tu fecha de nacimiento no puede estar en el futuro.", "Дата рождения не может быть в будущем.", "Dein Geburtstag darf nicht in der Zukunft liegen.", "誕生日に未来の日付は指定できません。"],
    ["Enter a valid recovery email.", "Introduce un correo de recuperación válido.", "Введите корректную почту для восстановления.", "Gib eine gültige Wiederherstellungs-E-Mail ein.", "有効な復旧用メールアドレスを入力してください。"],
    ["Username must be 3–30 characters and contain only letters, numbers, dots, or underscores.", "El nombre de usuario debe tener de 3 a 30 caracteres y contener solo letras, números, puntos o guiones bajos.", "Имя пользователя должно содержать 3–30 символов: только латинские буквы, цифры, точки или подчёркивания.", "Der Benutzername muss 3–30 Zeichen lang sein und darf nur Buchstaben, Zahlen, Punkte oder Unterstriche enthalten.", "ユーザー名は3〜30文字で、英字、数字、ドット、アンダースコアのみ使用できます。"],
    ["Username and password are required.", "El nombre de usuario y la contraseña son obligatorios.", "Требуются имя пользователя и пароль.", "Benutzername und Passwort sind erforderlich.", "ユーザー名とパスワードは必須です。"],
    ["Your password is too short. Use at least 6 characters.", "Tu contraseña es demasiado corta. Usa al menos 6 caracteres.", "Пароль слишком короткий. Используйте не менее 6 символов.", "Dein Passwort ist zu kurz. Verwende mindestens 6 Zeichen.", "パスワードが短すぎます。6文字以上にしてください。"],
    ["That username is already taken. Try a different one.", "Ese nombre de usuario ya está en uso. Prueba con otro.", "Это имя пользователя уже занято. Попробуйте другое.", "Dieser Benutzername ist bereits vergeben. Versuche einen anderen.", "このユーザー名はすでに使われています。別のものをお試しください。"],
    ["Registration from your region is not currently available.", "El registro desde tu región no está disponible por el momento.", "Регистрация из вашего региона сейчас недоступна.", "Die Registrierung aus deiner Region ist derzeit nicht verfügbar.", "お住まいの地域からの登録は現在ご利用いただけません。"],
    ["VPN detected. Please disable your VPN and try again.", "Se detectó una VPN. Desactívala e inténtalo de nuevo.", "Обнаружен VPN. Отключите VPN и повторите попытку.", "VPN erkannt. Bitte deaktiviere dein VPN und versuche es erneut.", "VPNが検出されました。VPNを無効にして、もう一度お試しください。"],
    ["Your account or network has been restricted.", "Tu cuenta o tu red ha sido restringida.", "Ваш аккаунт или сеть ограничены.", "Dein Konto oder Netzwerk wurde eingeschränkt.", "お使いのアカウントまたはネットワークは制限されています。"],
    ["Could not verify your network. Please try again.", "No se pudo verificar tu red. Inténtalo de nuevo.", "Не удалось проверить вашу сеть. Повторите попытку.", "Dein Netzwerk konnte nicht überprüft werden. Bitte versuche es erneut.", "ネットワークを確認できませんでした。もう一度お試しください。"],
    ["Something went wrong on our side. Please try again.", "Algo salió mal por nuestra parte. Inténtalo de nuevo.", "На нашей стороне произошла ошибка. Повторите попытку.", "Auf unserer Seite ist etwas schiefgelaufen. Bitte versuche es erneut.", "サーバー側で問題が発生しました。もう一度お試しください。"],
    ["Registration failed. Please try again or contact support if this persists.", "El registro falló. Inténtalo de nuevo o contacta con soporte si el problema continúa.", "Не удалось зарегистрироваться. Повторите попытку или обратитесь в поддержку, если ошибка повторяется.", "Die Registrierung ist fehlgeschlagen. Versuche es erneut oder kontaktiere den Support, falls das Problem weiterhin besteht.", "登録に失敗しました。もう一度お試しいただくか、問題が続く場合はサポートにお問い合わせください。"],
    ["Registration failed. Please try again.", "El registro falló. Inténtalo de nuevo.", "Не удалось зарегистрироваться. Повторите попытку.", "Die Registrierung ist fehlgeschlagen. Bitte versuche es erneut.", "登録に失敗しました。もう一度お試しください。"],
    ["hCaptcha failed. Please try again.", "hCaptcha falló. Inténtalo de nuevo.", "Ошибка hCaptcha. Повторите попытку.", "hCaptcha ist fehlgeschlagen. Bitte versuche es erneut.", "hCaptchaに失敗しました。もう一度お試しください。"],
    ["Verification expired. Please try again.", "La verificación expiró. Inténtalo de nuevo.", "Срок проверки истёк. Повторите попытку.", "Die Verifizierung ist abgelaufen. Bitte versuche es erneut.", "確認の有効期限が切れました。もう一度お試しください。"],
    ["hCaptcha is unavailable. Please refresh and try again.", "hCaptcha no está disponible. Actualiza la página e inténtalo de nuevo.", "hCaptcha недоступна. Обновите страницу и повторите попытку.", "hCaptcha ist nicht verfügbar. Bitte lade die Seite neu und versuche es erneut.", "hCaptchaを利用できません。ページを更新して、もう一度お試しください。"],
    ["Registration successful. Redirecting…", "Registro completado. Redirigiendo…", "Регистрация выполнена. Перенаправление…", "Registrierung erfolgreich. Weiterleitung…", "登録が完了しました。リダイレクトしています…"],
    ["Couldn't connect to the server. Check your connection and try again.", "No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.", "Не удалось подключиться к серверу. Проверьте подключение и повторите попытку.", "Verbindung zum Server fehlgeschlagen. Prüfe deine Internetverbindung und versuche es erneut.", "サーバーに接続できませんでした。接続を確認して、もう一度お試しください。"]
  ];

  var IDX = { es: 1, ru: 2, de: 3, ja: 4 };
  var SUPPORTED = ['en', 'es', 'ru', 'de', 'ja'];
  var D = new Map();
  ROWS.forEach(function (r) { D.set(r[0], r); });
  var PATS = [];

  var lang = 'en';
  function norm(raw) {
    var b = String(raw || '').trim().toLowerCase().split(/[-_]/)[0];
    return SUPPORTED.indexOf(b) > -1 ? b : 'en';
  }
  function fill(s, m) { return s.replace(/\{(\d)\}/g, function (_, i) { return m[i]; }); }

  function core(k, L) {
    var row = D.get(k);
    if (row) return row[L];
    for (var i = 0; i < PATS.length; i++) {
      var m = k.match(PATS[i][0]);
      if (m) return fill(D.get(PATS[i][1])[L], m);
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
  /* ---- DOM layer (originals remembered so language can switch live) ---- */
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  var ATTR_SEL = ATTRS.map(function (a) { return '[' + a + ']'; }).join(',');
  var TW = new WeakMap(), AW = new WeakMap();
  var SKIP = 'script,style,textarea,input';

  function tText(n) {
    var p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    if (p.id === 'previewName') { var dn = document.getElementById('displayName'); if (dn && dn.value.trim()) return; }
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
    document.title = tr('Register');
    if (changed && document.body) walk(document.body);
  }

  window.REG = { setLang: setLang, tr: tr, lang: function () { return lang; } };

  function init() {
    var initial = 'en';
    var m = location.pathname.match(/^\/(en|es|ru|de|ja)(?:\/|$)/i);   // /es/registration, /de/registration, ...
    if (m) initial = m[1];
    else {
      try { initial = localStorage.getItem('chat-ui-lang') || navigator.language || 'en'; }
      catch (e) { initial = navigator.language || 'en'; }
    }
    lang = norm(initial);
    document.documentElement.lang = lang;
    document.title = tr('Register');
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') tText(m.target);
        else if (m.type === 'attributes') tAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();