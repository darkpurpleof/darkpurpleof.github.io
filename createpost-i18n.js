/* createpost-i18n.js — load AFTER the page's inline <script> (end of <body>).
   Static text, titles, placeholders, aria-labels, status messages, the live Post/Posting label and the
   preview card are translated by a DOM layer keyed on the English text (originals remembered).
   The user's own post text (textarea, <rich-markdown>) is never touched.
   Language: first path segment (/es/createpost, /de/createpost, ...), else localStorage "chat-ui-lang", else navigator.language.
   API: CP.setLang(code), CP.lang(), CP.tr(text) */
(function () {
  'use strict';

  /* [en, es, ru, de, ja] — keys are whitespace-normalised, trimmed text fragments */
  var ROWS = [
    ["Create Post", "Crear publicación", "Создать публикацию", "Beitrag erstellen", "投稿を作成"],
    ["New post", "Nueva publicación", "Новая публикация", "Neuer Beitrag", "新しい投稿"],
    ["Write", "Escribir", "Написать", "Schreiben", "作成"],
    ["Preview", "Vista previa", "Предпросмотр", "Vorschau", "プレビュー"],
    ["Formatting", "Formato", "Форматирование", "Formatierung", "書式"],
    ["Bold", "Negrita", "Жирный", "Fett", "太字"],
    ["Italic", "Cursiva", "Курсив", "Kursiv", "斜体"],
    ["Heading", "Encabezado", "Заголовок", "Überschrift", "見出し"],
    ["Add image", "Añadir imagen", "Добавить изображение", "Bild hinzufügen", "画像を追加"],
    ["Up to 9 images", "Hasta 9 imágenes", "До 9 изображений", "Bis zu 9 Bilder", "画像は最大9枚"],
    ["Your profile picture", "Tu foto de perfil", "Ваше фото профиля", "Dein Profilbild", "あなたのプロフィール画像"],
    ["What's happening?", "¿Qué está pasando?", "Что нового?", "Was passiert gerade?", "いまどうしてる？"],
    ["Post text", "Texto de la publicación", "Текст публикации", "Beitragstext", "投稿テキスト"],
    ["Nothing to preview yet. Write something on the Write tab.", "Aún no hay nada que previsualizar. Escribe algo en la pestaña Escribir.", "Пока нечего просматривать. Напишите что-нибудь на вкладке «Написать».", "Noch nichts zur Vorschau. Schreibe etwas im Tab „Schreiben“.", "プレビューする内容がありません。「作成」タブで何か入力してください。"],
    ["You", "Tú", "Вы", "Du", "あなた"],
    ["now", "ahora", "сейчас", "jetzt", "今"],
    ["Who can reply", "Quién puede responder", "Кто может отвечать", "Wer antworten darf", "返信できる人"],
    ["Who can comment", "Quién puede comentar", "Кто может комментировать", "Wer kommentieren darf", "コメントできる人"],
    ["Everyone", "Todos", "Все", "Alle", "全員"],
    ["Admins", "Administradores", "Администраторы", "Admins", "管理者"],
    ["Verified", "Verificados", "Подтверждённые", "Verifizierte", "認証済みユーザー"],
    ["No one", "Nadie", "Никто", "Niemand", "なし"],
    ["Characters remaining", "Caracteres restantes", "Осталось символов", "Verbleibende Zeichen", "残り文字数"],
    ["Cancel", "Cancelar", "Отмена", "Abbrechen", "キャンセル"],
    ["Post", "Publicar", "Опубликовать", "Posten", "投稿"],
    ["Posting", "Publicando", "Публикация", "Wird gepostet", "投稿中"],
    ["Add image URL", "Añadir URL de imagen", "Добавить URL изображения", "Bild-URL hinzufügen", "画像URLを追加"],
    ["Add", "Añadir", "Добавить", "Hinzufügen", "追加"],

    /* status line / errors */
    ["Maximum 9 images", "Máximo 9 imágenes", "Максимум 9 изображений", "Maximal 9 Bilder", "画像は最大9枚までです"],
    ["Image upload is unavailable right now.", "La subida de imágenes no está disponible ahora.", "Загрузка изображений сейчас недоступна.", "Der Bild-Upload ist derzeit nicht verfügbar.", "現在、画像のアップロードは利用できません。"],
    ["Uploading image…", "Subiendo imagen…", "Загрузка изображения…", "Bild wird hochgeladen…", "画像をアップロード中…"],
    ["Image added", "Imagen añadida", "Изображение добавлено", "Bild hinzugefügt", "画像を追加しました"],
    ["Upload did not return an image URL", "La subida no devolvió una URL de imagen", "Загрузка не вернула URL изображения", "Der Upload hat keine Bild-URL zurückgegeben", "アップロードで画像URLが返されませんでした"],
    ["Image upload failed", "Error al subir la imagen", "Не удалось загрузить изображение", "Bild-Upload fehlgeschlagen", "画像のアップロードに失敗しました"],
    ["Only image files can be dropped here.", "Aquí solo se pueden soltar archivos de imagen.", "Сюда можно перетаскивать только изображения.", "Hier können nur Bilddateien abgelegt werden.", "ここにドロップできるのは画像ファイルのみです。"],
    ["Image removed", "Imagen eliminada", "Изображение удалено", "Bild entfernt", "画像を削除しました"],
    ["You must be signed in", "Debes iniciar sesión", "Необходимо войти в аккаунт", "Du musst angemeldet sein", "ログインが必要です"],
    ["Post cannot be empty", "La publicación no puede estar vacía", "Публикация не может быть пустой", "Der Beitrag darf nicht leer sein", "投稿を空にすることはできません"],
    ["Publishing…", "Publicando…", "Публикация…", "Wird veröffentlicht…", "公開中…"],

    /* patterns */
    ["You're posting to {1}'s wall", "Estás publicando en el muro de {1}", "Вы публикуете на стене пользователя {1}", "Du postest auf {1}s Pinnwand", "{1}さんのウォールに投稿します"],
    ["Posting to {1}'s wall", "Publicando en el muro de {1}", "Публикация на стене пользователя {1}", "Post auf {1}s Pinnwand", "{1}さんのウォールに投稿"],
    ["Remove image {1}", "Quitar imagen {1}", "Удалить изображение {1}", "Bild {1} entfernen", "画像{1}を削除"],
    ["Failed to publish: {1}", "No se pudo publicar: {1}", "Не удалось опубликовать: {1}", "Veröffentlichen fehlgeschlagen: {1}", "公開に失敗しました：{1}"]
  ];

  /* attribute-only overrides (same English, different meaning than the visible text above) */
  var ATTR_ROWS = [
    ["Verified", "Verificado", "Подтверждён", "Verifiziert", "認証済み"]
  ];
  var ATTR = {};
  ATTR_ROWS.forEach(function (r) { ATTR[r[0]] = r; });

  var IDX = { es: 1, ru: 2, de: 3, ja: 4 };
  var SUPPORTED = ['en', 'es', 'ru', 'de', 'ja'];
  var D = new Map();
  ROWS.forEach(function (r) { D.set(r[0], r); });
  var PATS = [
    [/^You're posting to ([\s\S]+)'s wall$/, "You're posting to {1}'s wall"],
    [/^Posting to ([\s\S]+)'s wall$/, "Posting to {1}'s wall"],
    [/^Remove image (\d+)$/, "Remove image {1}"],
    [/^Failed to publish: ([\s\S]+)$/, "Failed to publish: {1}"]
  ];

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
  var SKIP = 'script,style,textarea,input,rich-markdown,#previewTextWrap';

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
    var ov = a === 'title' || a === 'aria-label' ? ATTR[src] : null;
    var out = ov && IDX[lang] ? ov[IDX[lang]] : tr(src);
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
    document.title = tr('Create Post');
    if (changed && document.body) walk(document.body);
  }

  window.CP = { setLang: setLang, tr: tr, lang: function () { return lang; } };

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
    document.title = tr('Create Post');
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
