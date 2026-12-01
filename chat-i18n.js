/* chats-i18n.js — load after the page's inline scripts (end of <body>, or <head> with defer)
   Translates every hardcoded English string (toasts, menus, dialogs, intro card, file cards,
   color picker, link warnings, chat list states, tooltips/aria-labels) into es/ru/de/ja.
   Follows the same language the page already resolves (currentUiLang) and re-translates live
   when it changes. User content (messages, names, previews, file names) is never touched. */
function chatsI18nInit() {
  'use strict';

  /* [en, es, ru, de, ja] — "{1}", "{2}" are placeholders filled by PATS */
  const ROWS = [
    ['Back to chats','Volver a los chats','Назад к чатам','Zurück zu den Chats','チャットに戻る'],
    ['More','Más','Ещё','Mehr','その他'],
    ["You're offline. Messages will send when you reconnect.",'Estás sin conexión. Los mensajes se enviarán cuando te reconectes.','Вы не в сети. Сообщения отправятся, когда соединение восстановится.','Du bist offline. Nachrichten werden gesendet, sobald du wieder verbunden bist.','オフラインです。再接続するとメッセージが送信されます。'],
    ['Jump to latest','Ir al último mensaje','К последнему сообщению','Zur neuesten Nachricht','最新へ移動'],
    ['Add attachment','Añadir adjunto','Добавить вложение','Anhang hinzufügen','添付ファイルを追加'],
    ['Formatting','Formato','Форматирование','Formatierung','書式'],
    ['Send','Enviar','Отправить','Senden','送信'],
    ['Add URL','Añadir URL','Добавить URL','URL hinzufügen','URLを追加'],
    ['Paste a direct link.','Pega un enlace directo.','Вставьте прямую ссылку.','Füge einen direkten Link ein.','直接リンクを貼り付けてください。'],
    ['Cancel','Cancelar','Отмена','Abbrechen','キャンセル'],
    ['Add','Añadir','Добавить','Hinzufügen','追加'],
    ['Close','Cerrar','Закрыть','Schließen','閉じる'],
    ['All','Todos','Все','Alle','すべて'],
    ['Unread','No leídos','Непрочитанные','Ungelesen','未読'],
    ['Favorites','Favoritos','Избранное','Favoriten','お気に入り'],

    /* toasts */
    ['Chat deleted','Chat eliminado','Чат удалён','Chat gelöscht','チャットを削除しました'],
    ['Could not delete chat','No se pudo eliminar el chat','Не удалось удалить чат','Chat konnte nicht gelöscht werden','チャットを削除できませんでした'],
    ['Remove the pending or failed attachments first.','Quita primero los adjuntos pendientes o fallidos.','Сначала удалите ожидающие или неудавшиеся вложения.','Entferne zuerst die ausstehenden oder fehlgeschlagenen Anhänge.','先に保留中または失敗した添付ファイルを削除してください。'],
    ['Stickers soon','Stickers próximamente','Стикеры скоро появятся','Sticker bald verfügbar','ステッカーは近日対応'],
    ['Type something first','Escribe algo primero','Сначала введите текст','Schreibe zuerst etwas','まず何か入力してください'],
    ['Message not found','Mensaje no encontrado','Сообщение не найдено','Nachricht nicht gefunden','メッセージが見つかりません'],
    ['Copied','Copiado','Скопировано','Kopiert','コピーしました'],
    ['Could not copy','No se pudo copiar','Не удалось скопировать','Kopieren fehlgeschlagen','コピーできませんでした'],
    ['Action failed','La acción falló','Не удалось выполнить действие','Aktion fehlgeschlagen','操作に失敗しました'],
    ['You can pin up to 10 messages','Puedes fijar hasta 10 mensajes','Можно закрепить до 10 сообщений','Du kannst bis zu 10 Nachrichten anheften','固定できるメッセージは最大10件です'],
    ['Could not delete','No se pudo eliminar','Не удалось удалить','Löschen fehlgeschlagen','削除できませんでした'],
    ['Format copied to the text box','Formato copiado al cuadro de texto','Форматирование скопировано в поле ввода','Formatierung ins Textfeld kopiert','書式を入力欄にコピーしました'],
    ['Report sent','Reporte enviado','Жалоба отправлена','Meldung gesendet','報告を送信しました'],
    ['Could not send report','No se pudo enviar el reporte','Не удалось отправить жалобу','Meldung konnte nicht gesendet werden','報告を送信できませんでした'],
    ["Messages can't be longer than 300 characters.",'Los mensajes no pueden superar los 300 caracteres.','Сообщения не могут быть длиннее 300 символов.','Nachrichten dürfen nicht länger als 300 Zeichen sein.','メッセージは300文字までです。'],
    ["You're not connected to the internet",'No tienes conexión a internet','Нет подключения к интернету','Du bist nicht mit dem Internet verbunden','インターネットに接続されていません'],
    ['Back online','De nuevo en línea','Соединение восстановлено','Wieder online','オンラインに戻りました'],
    ['No changes','Sin cambios','Без изменений','Keine Änderungen','変更はありません'],
    ['Could not edit message','No se pudo editar el mensaje','Не удалось изменить сообщение','Nachricht konnte nicht bearbeitet werden','メッセージを編集できませんでした'],
    ['User blocked','Usuario bloqueado','Пользователь заблокирован','Nutzer blockiert','ユーザーをブロックしました'],
    ['Could not block user','No se pudo bloquear al usuario','Не удалось заблокировать пользователя','Nutzer konnte nicht blockiert werden','ユーザーをブロックできませんでした'],
    ['User unblocked','Usuario desbloqueado','Пользователь разблокирован','Blockierung aufgehoben','ブロックを解除しました'],
    ['Could not unblock','No se pudo desbloquear','Не удалось разблокировать','Entblocken fehlgeschlagen','ブロックを解除できませんでした'],
    ['You can favorite up to 3 chats','Puedes marcar hasta 3 chats como favoritos','Можно добавить в избранное до 3 чатов','Du kannst bis zu 3 Chats als Favoriten markieren','お気に入りにできるチャットは最大3件です'],
    ['Blocked an unsafe link','Se bloqueó un enlace inseguro','Небезопасная ссылка заблокирована','Unsicherer Link blockiert','安全でないリンクをブロックしました'],
    ['Sounds off','Sonidos desactivados','Звуки выключены','Töne aus','サウンドオフ'],
    ['Sounds on','Sonidos activados','Звуки включены','Töne an','サウンドオン'],
    ['Mute sounds','Silenciar sonidos','Выключить звуки','Töne stummschalten','サウンドをオフ'],
    ['Unmute sounds','Activar sonidos','Включить звуки','Töne aktivieren','サウンドをオン'],
    ['Upload timed out','La subida agotó el tiempo','Время загрузки истекло','Zeitüberschreitung beim Upload','アップロードがタイムアウトしました'],
    ['Upload failed','Error al subir','Не удалось загрузить','Upload fehlgeschlagen','アップロードに失敗しました'],
    ['Upload timed out','La subida agotó el tiempo','Время загрузки истекло','Zeitüberschreitung beim Upload','アップロードがタイムアウトしました'],

    /* pins / messages */
    ['Pinned message','Mensaje fijado','Закреплённое сообщение','Angeheftete Nachricht','固定メッセージ'],
    ['Pinned message {1} of {2}','Mensaje fijado {1} de {2}','Закреплённое сообщение {1} из {2}','Angeheftete Nachricht {1} von {2}','固定メッセージ {1}/{2}'],
    ['You removed this message','Eliminaste este mensaje','Вы скрыли это сообщение','Du hast diese Nachricht entfernt','このメッセージを削除しました'],
    ['Restore','Restaurar','Восстановить','Wiederherstellen','元に戻す'],
    ['This message was deleted','Este mensaje fue eliminado','Это сообщение удалено','Diese Nachricht wurde gelöscht','このメッセージは削除されました'],
    ['View original','Ver original','Показать оригинал','Original ansehen','元のメッセージを表示'],
    ['edited','editado','изменено','bearbeitet','編集済み'],
    ['No messages yet. Say hi!','Aún no hay mensajes. ¡Saluda!','Сообщений пока нет. Скажите привет!','Noch keine Nachrichten. Sag Hallo!','まだメッセージはありません。挨拶してみましょう！'],
    ['Reply','Responder','Ответить','Antworten','返信'],
    ['Message actions','Acciones del mensaje','Действия с сообщением','Nachrichtenaktionen','メッセージの操作'],
    ['You','Tú','Вы','Du','あなた'],
    ['Play','Reproducir','Воспроизвести','Abspielen','再生'],
    ['Pick a reaction','Elige una reacción','Выберите реакцию','Reaktion wählen','リアクションを選択'],
    ['More reactions','Más reacciones','Другие реакции','Weitere Reaktionen','その他のリアクション'],
    ['Editing message','Editando mensaje','Редактирование сообщения','Nachricht wird bearbeitet','メッセージを編集中'],
    ['Replying to {1}','Respondiendo a {1}','Ответ для {1}','Antwort an {1}','{1} に返信中'],
    ['Delete message?','¿Eliminar mensaje?','Удалить сообщение?','Nachricht löschen?','メッセージを削除しますか？'],
    ['Deleting for everyone removes it for both people.','Eliminar para todos lo quita para ambas personas.','Удаление для всех уберёт сообщение у обоих собеседников.','Beim Löschen für alle wird die Nachricht bei beiden entfernt.','全員に対して削除すると、双方から消えます。'],
    ['This hides it on this device only.','Esto solo lo oculta en este dispositivo.','Сообщение будет скрыто только на этом устройстве.','Dies blendet die Nachricht nur auf diesem Gerät aus.','このデバイスでのみ非表示になります。'],
    ['Delete for everyone','Eliminar para todos','Удалить для всех','Für alle löschen','全員に対して削除'],
    ['Delete for me','Eliminar para mí','Удалить для меня','Für mich löschen','自分のみ削除'],
    ['Original message','Mensaje original','Исходное сообщение','Ursprüngliche Nachricht','元のメッセージ'],
    ['Saved on this device only.','Guardado solo en este dispositivo.','Сохранено только на этом устройстве.','Nur auf diesem Gerät gespeichert.','このデバイスにのみ保存されています。'],
    ['Edit history','Historial de ediciones','История изменений','Bearbeitungsverlauf','編集履歴'],
    ['Current','Actual','Текущее','Aktuell','現在'],
    ['Today','Hoy','Сегодня','Heute','今日'],
    ['Yesterday','Ayer','Вчера','Gestern','昨日'],
    ['Photo','Foto','Фото','Foto','写真'],

    /* menus */
    ['Retry','Reintentar','Повторить','Erneut versuchen','再試行'],
    ['Copy','Copiar','Копировать','Kopieren','コピー'],
    ['Copy with formatting','Copiar con formato','Копировать с форматированием','Mit Formatierung kopieren','書式付きでコピー'],
    ['Share','Compartir','Поделиться','Teilen','共有'],
    ['Edit','Editar','Изменить','Bearbeiten','編集'],
    ['Pin','Fijar','Закрепить','Anheften','固定'],
    ['Unpin','Desfijar','Открепить','Lösen','固定を解除'],
    ['Report message','Reportar mensaje','Пожаловаться на сообщение','Nachricht melden','メッセージを報告'],
    ['Discard','Descartar','Отбросить','Verwerfen','破棄'],
    ['Delete','Eliminar','Удалить','Löschen','削除'],
    ['Soon','Pronto','Скоро','Bald','近日'],
    ['Delete chat','Eliminar chat','Удалить чат','Chat löschen','チャットを削除'],
    ['Upload image','Subir imagen','Загрузить изображение','Bild hochladen','画像をアップロード'],
    ['Upload file','Subir archivo','Загрузить файл','Datei hochladen','ファイルをアップロード'],
    ['Sticker','Sticker','Стикер','Sticker','ステッカー'],
    ['Voice note','Nota de voz','Голосовое сообщение','Sprachnachricht','ボイスメッセージ'],
    ['Remove file','Quitar archivo','Удалить файл','Datei entfernen','ファイルを削除'],
    ['Uploading…','Subiendo…','Загрузка…','Wird hochgeladen…','アップロード中…'],
    ['Remove from favorites','Quitar de favoritos','Убрать из избранного','Aus Favoriten entfernen','お気に入りから削除'],
    ['Add to favorites','Añadir a favoritos','Добавить в избранное','Zu Favoriten hinzufügen','お気に入りに追加'],
    ['Mark as read','Marcar como leído','Отметить прочитанным','Als gelesen markieren','既読にする'],
    ['View profile','Ver perfil','Открыть профиль','Profil ansehen','プロフィールを見る'],

    /* report / block */
    ['Report user','Reportar usuario','Пожаловаться на пользователя','Nutzer melden','ユーザーを報告'],
    ['Report','Reportar','Пожаловаться','Melden','報告'],
    ['Choose a reason.','Elige un motivo.','Выберите причину.','Wähle einen Grund.','理由を選択してください。'],
    ['Spam or scam','Spam o estafa','Спам или мошенничество','Spam oder Betrug','スパムまたは詐欺'],
    ['Harassment or bullying','Acoso o intimidación','Преследование или травля','Belästigung oder Mobbing','嫌がらせまたはいじめ'],
    ['Hate speech','Discurso de odio','Разжигание ненависти','Hassrede','ヘイトスピーチ'],
    ['Sexually explicit content','Contenido sexualmente explícito','Материалы сексуального характера','Sexuell explizite Inhalte','性的に露骨な内容'],
    ['Offensive language','Lenguaje ofensivo','Оскорбительные выражения','Beleidigende Sprache','攻撃的な言葉'],
    ['Impersonation','Suplantación de identidad','Выдача себя за другого','Identitätsbetrug','なりすまし'],
    ['Other','Otro','Другое','Sonstiges','その他'],
    ['Details (optional)','Detalles (opcional)','Подробности (необязательно)','Details (optional)','詳細（任意）'],
    ['Send report','Enviar reporte','Отправить жалобу','Meldung senden','報告を送信'],
    ['You blocked this user.','Has bloqueado a este usuario.','Вы заблокировали этого пользователя.','Du hast diesen Nutzer blockiert.','このユーザーをブロックしています。'],
    ['You blocked this user','Has bloqueado a este usuario','Вы заблокировали этого пользователя','Du hast diesen Nutzer blockiert','このユーザーをブロックしています'],
    ['Unblock','Desbloquear','Разблокировать','Blockierung aufheben','ブロック解除'],
    ['Block this user?','¿Bloquear a este usuario?','Заблокировать этого пользователя?','Diesen Nutzer blockieren?','このユーザーをブロックしますか？'],
    ["They won't be able to message you.",'No podrá enviarte mensajes.','Он не сможет писать вам.','Die Person kann dir keine Nachrichten mehr senden.','相手はあなたにメッセージを送れなくなります。'],
    ['Block','Bloquear','Заблокировать','Blockieren','ブロック'],
    ['Unblock user','Desbloquear usuario','Разблокировать пользователя','Nutzer entblocken','ユーザーのブロックを解除'],
    ['Block user','Bloquear usuario','Заблокировать пользователя','Nutzer blockieren','ユーザーをブロック'],
    ['blocked','bloqueado','заблокирован','blockiert','ブロック中'],
    ['No display name','Sin nombre visible','Нет имени','Kein Anzeigename','表示名なし'],

    /* chat list */
    ['Start chatting with {1}','Empieza a chatear con {1}','Начните общение с {1}','Chatte mit {1}','{1}とのチャットを始めましょう'],
    ['Loading…','Cargando…','Загрузка…','Wird geladen…','読み込み中…'],
    ['Draft:','Borrador:','Черновик:','Entwurf:','下書き:'],
    ['Not sent:','No enviado:','Не отправлено:','Nicht gesendet:','未送信:'],
    ['You:','Tú:','Вы:','Du:','あなた:'],
    ['Message deleted','Mensaje eliminado','Сообщение удалено','Nachricht gelöscht','メッセージは削除されました'],
    ['Not sent','No enviado','Не отправлено','Nicht gesendet','未送信'],
    ['No unread chats','No hay chats sin leer','Нет непрочитанных чатов','Keine ungelesenen Chats','未読のチャットはありません'],
    ['No favorites yet. Long-press or right-click a chat to add one.','Aún no hay favoritos. Mantén pulsado o haz clic derecho en un chat para añadirlo.','Избранного пока нет. Нажмите и удерживайте чат или щёлкните правой кнопкой, чтобы добавить.','Noch keine Favoriten. Halte einen Chat gedrückt oder klicke mit rechts, um ihn hinzuzufügen.','お気に入りはまだありません。チャットを長押しまたは右クリックして追加できます。'],
    ['No chats match your search','Ningún chat coincide con tu búsqueda','Нет чатов, подходящих под запрос','Keine Chats entsprechen deiner Suche','検索に一致するチャットがありません'],
    ['No chats yet','Aún no hay chats','Чатов пока нет','Noch keine Chats','チャットはまだありません'],

    /* link / file safety */
    ['This link is not encrypted (http), so anyone on the network could read or change what you open.','Este enlace no está cifrado (http), por lo que cualquiera en la red podría leer o modificar lo que abres.','Эта ссылка не зашифрована (http), поэтому любой в сети может прочитать или изменить то, что вы открываете.','Dieser Link ist nicht verschlüsselt (http), daher könnte jeder im Netzwerk mitlesen oder ändern, was du öffnest.','このリンクは暗号化されていない（http）ため、同じネットワーク上の誰でも開いた内容を読んだり改ざんしたりできます。'],
    ['The link points to a raw IP address instead of a normal website name.','El enlace apunta a una dirección IP directa en lugar de un nombre de sitio web normal.','Ссылка ведёт на IP-адрес вместо обычного имени сайта.','Der Link zeigt auf eine rohe IP-Adresse statt auf einen normalen Website-Namen.','このリンクは通常のウェブサイト名ではなく、IPアドレスを直接指しています。'],
    ['The address uses unusual characters that can imitate a trusted website.','La dirección usa caracteres inusuales que pueden imitar un sitio web de confianza.','В адресе используются необычные символы, которые могут имитировать надёжный сайт.','Die Adresse enthält ungewöhnliche Zeichen, die eine vertrauenswürdige Website nachahmen können.','このアドレスには、信頼できるサイトになりすませる珍しい文字が使われています。'],
    ['This is not a normal web address.','Esta no es una dirección web normal.','Это необычный веб-адрес.','Das ist keine normale Webadresse.','これは通常のウェブアドレスではありません。'],
    ['The link hides a username before the site name, a common trick to disguise where it really goes.','El enlace oculta un nombre de usuario antes del nombre del sitio, un truco común para disfrazar su destino real.','В ссылке перед именем сайта скрыто имя пользователя — распространённый приём, чтобы замаскировать реальный адрес.','Der Link versteckt vor dem Websitenamen einen Benutzernamen – ein üblicher Trick, um das wahre Ziel zu verschleiern.','このリンクはサイト名の前にユーザー名を含めており、本当の行き先を偽装する一般的な手口です。'],
    ['This is a shortened link, so the real destination is hidden.','Este es un enlace acortado, por lo que el destino real está oculto.','Это сокращённая ссылка, поэтому реальный адрес скрыт.','Das ist ein verkürzter Link, daher ist das echte Ziel verborgen.','これは短縮リンクのため、実際の行き先が隠されています。'],
    ['This domain ending is often used for scams and malware.','Esta terminación de dominio se usa a menudo para estafas y malware.','Это доменное окончание часто используется для мошенничества и вредоносного ПО.','Diese Domain-Endung wird oft für Betrug und Malware genutzt.','このドメインの末尾は詐欺やマルウェアによく使われます。'],
    ['This file type can run code or install software on your device.','Este tipo de archivo puede ejecutar código o instalar software en tu dispositivo.','Файлы этого типа могут выполнять код или устанавливать программы на вашем устройстве.','Dieser Dateityp kann Code ausführen oder Software auf deinem Gerät installieren.','この種類のファイルは、デバイス上でコードを実行したりソフトウェアをインストールしたりする可能性があります。'],
    ['This document type can contain macros that run code when opened.','Este tipo de documento puede contener macros que ejecutan código al abrirse.','Документы этого типа могут содержать макросы, выполняющие код при открытии.','Dieser Dokumenttyp kann Makros enthalten, die beim Öffnen Code ausführen.','この種類のドキュメントには、開くとコードを実行するマクロが含まれることがあります。'],
    ['The file name looks disguised: it pretends to be a different type of file.','El nombre del archivo parece disfrazado: finge ser otro tipo de archivo.','Имя файла выглядит замаскированным: он притворяется файлом другого типа.','Der Dateiname wirkt getarnt: Er gibt sich als anderer Dateityp aus.','ファイル名が偽装されているようです。別の種類のファイルを装っています。'],
    ['Download this file?','¿Descargar este archivo?','Скачать этот файл?','Diese Datei herunterladen?','このファイルをダウンロードしますか？'],
    ['Open this link?','¿Abrir este enlace?','Открыть эту ссылку?','Diesen Link öffnen?','このリンクを開きますか？'],
    ['This file looks risky. Check it before you continue.','Este archivo parece arriesgado. Revísalo antes de continuar.','Этот файл выглядит опасным. Проверьте его, прежде чем продолжить.','Diese Datei wirkt riskant. Prüfe sie, bevor du fortfährst.','このファイルは危険な可能性があります。続行する前に確認してください。'],
    ['This link looks suspicious. Check it before you continue.','Este enlace parece sospechoso. Revísalo antes de continuar.','Эта ссылка выглядит подозрительной. Проверьте её, прежде чем продолжить.','Dieser Link wirkt verdächtig. Prüfe ihn, bevor du fortfährst.','このリンクは不審です。続行する前に確認してください。'],
    ['Only continue if you know and trust the person who sent this.','Continúa solo si conoces y confías en la persona que lo envió.','Продолжайте, только если знаете отправителя и доверяете ему.','Fahre nur fort, wenn du die absendende Person kennst und ihr vertraust.','送信者を知っていて信頼できる場合のみ続行してください。'],
    ['Download anyway','Descargar de todos modos','Всё равно скачать','Trotzdem herunterladen','それでもダウンロード'],
    ['Open anyway','Abrir de todos modos','Всё равно открыть','Trotzdem öffnen','それでも開く'],
    ['This link looks unsafe. You will be asked to confirm.','Este enlace parece inseguro. Se te pedirá confirmación.','Эта ссылка выглядит небезопасной. Потребуется подтверждение.','Dieser Link wirkt unsicher. Du wirst um Bestätigung gebeten.','このリンクは安全でない可能性があります。確認が求められます。'],
    ['Risky file','Archivo riesgoso','Опасный файл','Riskante Datei','危険なファイル'],
    ['tap to review','toca para revisar','нажмите, чтобы проверить','zum Prüfen tippen','タップして確認'],
    ['risky type','tipo riesgoso','опасный тип','riskanter Typ','危険な種類'],
    ['PDF document','Documento PDF','PDF-документ','PDF-Dokument','PDFドキュメント'],
    ['Document','Documento','Документ','Dokument','ドキュメント'],
    ['Spreadsheet','Hoja de cálculo','Таблица','Tabelle','スプレッドシート'],
    ['Presentation','Presentación','Презентация','Präsentation','プレゼンテーション'],
    ['Text file','Archivo de texto','Текстовый файл','Textdatei','テキストファイル'],
    ['Source code','Código fuente','Исходный код','Quellcode','ソースコード'],
    ['Archive','Archivo comprimido','Архив','Archiv','アーカイブ'],
    ['Audio','Audio','Аудио','Audio','音声'],
    ['Video','Vídeo','Видео','Video','動画'],
    ['Image','Imagen','Изображение','Bild','画像'],
    ['Application','Aplicación','Приложение','Anwendung','アプリケーション'],
    ['Font','Fuente','Шрифт','Schriftart','フォント'],
    ['Disk image','Imagen de disco','Образ диска','Datenträgerabbild','ディスクイメージ'],
    ['File','Archivo','Файл','Datei','ファイル'],
    ['{1} file','Archivo {1}','Файл {1}','{1}-Datei','{1}ファイル'],

    /* formatting + color picker */
    ['Text color','Color del texto','Цвет текста','Textfarbe','文字色'],
    ['Bubble color','Color de burbuja','Цвет пузыря','Blasenfarbe','吹き出しの色'],
    ['Default','Predeterminado','По умолчанию','Standard','デフォルト'],
    ['Apply','Aplicar','Применить','Anwenden','適用'],
    ['Hue','Tono','Оттенок','Farbton','色相'],
    ['Saturation','Saturación','Насыщенность','Sättigung','彩度'],
    ['Brightness','Brillo','Яркость','Helligkeit','明るさ'],
    ['Hex color','Color hexadecimal','HEX-цвет','Hex-Farbe','16進カラー'],
    ['Reset colors','Restablecer colores','Сбросить цвета','Farben zurücksetzen','色をリセット'],
    ['Bold','Negrita','Жирный','Fett','太字'],
    ['Italic','Cursiva','Курсив','Kursiv','斜体'],
    ['Underline','Subrayado','Подчёркнутый','Unterstrichen','下線'],
    ['Strikethrough','Tachado','Зачёркнутый','Durchgestrichen','取り消し線'],
    ['Code','Código','Код','Code','コード'],
    ['Preview of your message','Vista previa de tu mensaje','Предпросмотр сообщения','Vorschau deiner Nachricht','メッセージのプレビュー'],

    /* intro card */
    ['Official account','Cuenta oficial','Официальный аккаунт','Offizielles Konto','公式アカウント'],
    ['Verified account','Cuenta verificada','Подтверждённый аккаунт','Verifiziertes Konto','認証済みアカウント'],
    ['Copy email','Copiar correo','Копировать почту','E-Mail kopieren','メールをコピー'],
    ['Official Dark Purple messages','Mensajes oficiales de Dark Purple','Официальные сообщения Dark Purple','Offizielle Dark-Purple-Nachrichten','Dark Purple公式メッセージ'],
    ['Say hi to {1}','Saluda a {1}','Поздоровайтесь с {1}','Sag Hallo zu {1}','{1}に挨拶しましょう'],
    ['This is the start of your chat with {1}','Este es el comienzo de tu chat con {1}','Это начало вашего чата с {1}','Dies ist der Anfang deines Chats mit {1}','{1}とのチャットの始まりです'],
    ['Updates and notices from the Dark Purple team will appear here.','Las novedades y avisos del equipo de Dark Purple aparecerán aquí.','Здесь будут появляться новости и уведомления от команды Dark Purple.','Hier erscheinen Neuigkeiten und Hinweise vom Dark-Purple-Team.','Dark Purpleチームからの最新情報やお知らせがここに表示されます。'],
    ['Be kind and respectful. You can report or block anyone at any time.','Sé amable y respetuoso. Puedes reportar o bloquear a cualquiera en cualquier momento.','Будьте добры и уважительны. Вы можете в любой момент пожаловаться на пользователя или заблокировать его.','Sei freundlich und respektvoll. Du kannst jederzeit jemanden melden oder blockieren.','思いやりと敬意を持ってください。いつでも誰でも報告またはブロックできます。'],
    ['This is the official Dark Purple account. Staff will never ask for your password.','Esta es la cuenta oficial de Dark Purple. El personal nunca te pedirá tu contraseña.','Это официальный аккаунт Dark Purple. Сотрудники никогда не попросят ваш пароль.','Dies ist das offizielle Dark-Purple-Konto. Mitarbeitende werden dich nie nach deinem Passwort fragen.','これはDark Purpleの公式アカウントです。スタッフがパスワードを尋ねることはありません。'],
    ['Never share your password or login codes, even with people who say they are staff.','Nunca compartas tu contraseña ni códigos de inicio de sesión, ni siquiera con quienes digan ser del personal.','Никогда не сообщайте пароль или коды входа, даже тем, кто называет себя сотрудниками.','Teile niemals dein Passwort oder Anmeldecodes, auch nicht mit Personen, die behaupten, Mitarbeitende zu sein.','パスワードやログインコードは、スタッフを名乗る相手にも絶対に教えないでください。'],
    ['Safety tips','Consejos de seguridad','Советы по безопасности','Sicherheitstipps','安全のヒント'],
    ['Be careful with links and files from people you don\u2019t know. Risky ones are flagged.','Ten cuidado con los enlaces y archivos de personas que no conoces. Los riesgosos se marcan.','Будьте осторожны со ссылками и файлами от незнакомых людей. Опасные помечаются.','Sei vorsichtig mit Links und Dateien von Unbekannten. Riskante werden markiert.','知らない人からのリンクやファイルには注意してください。危険なものには警告が表示されます。'],
    ['Keep personal details private until you trust someone.','Mantén en privado tus datos personales hasta que confíes en alguien.','Не раскрывайте личные данные, пока не доверяете человеку.','Halte persönliche Angaben privat, bis du jemandem vertraust.','信頼できるまで個人情報は公開しないでください。'],
    ['Report anything suspicious and staff will review it.','Reporta cualquier cosa sospechosa y el personal la revisará.','Сообщайте обо всём подозрительном — сотрудники проверят.','Melde Verdächtiges, das Team prüft es.','不審なものを報告すると、スタッフが確認します。']
  ];

  const IDX = { es: 1, ru: 2, de: 3, ja: 4 };
  const D = new Map();
  ROWS.forEach(r => D.set(r[0], r));

  const PATS = [
    [/^Pinned message (\d+) of (\d+)$/, 'Pinned message {1} of {2}'],
    [/^Replying to ([\s\S]+)$/, 'Replying to {1}'],
    [/^Start chatting with ([\s\S]+)$/, 'Start chatting with {1}'],
    [/^Say hi to ([\s\S]+)$/, 'Say hi to {1}'],
    [/^This is the start of your chat with ([\s\S]+)$/, 'This is the start of your chat with {1}'],
    [/^([A-Z0-9]{1,6}) file$/, '{1} file']
  ];

  function core(k, L) {
    const row = D.get(k);
    if (row) return row[L];
    for (const [re, key] of PATS) {
      const m = k.match(re);
      if (m) return D.get(key)[L].replace(/\{(\d)\}/g, (_, i) => m[i]);
    }
    if (k.indexOf(' \u00b7 ') > -1) {               // "Label · Label" composites
      let hit = false;
      const out = k.split(' \u00b7 ').map(p => { const q = core(p, L); if (q !== p) hit = true; return q; });
      if (hit) return out.join(' \u00b7 ');
    }
    return k;
  }

  function tr(s) {
    if (typeof s !== 'string') return s;
    const L = IDX[currentUiLang];
    if (!L) return s;
    const k = s.trim();
    if (!k) return s;
    const r = core(k, L);
    if (r === k) return s;
    const i = s.indexOf(k);
    return s.slice(0, i) + r + s.slice(i + k.length);
  }
  window.tr = tr;

  /* ---- DOM translation (originals remembered so language can switch live) ---- */
  const SKIP = '.msg-text,.composer-input,.chat-preview,.reply-quote span,.quote span,.special-card,.lp,.fc-name,.file-name,.chat-name,.pin-text span,.emoji-grid,.ver div,script,style,textarea';
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const ATTR_SEL = ATTRS.map(a => '[' + a + ']').join(',');
  const TW = new WeakMap(), AW = new WeakMap();

  function tText(n) {
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    const cur = n.nodeValue, rec = TW.get(n);
    const src = rec && cur === rec.out ? rec.src : cur;
    const out = tr(src);
    if (out !== cur) n.nodeValue = out;
    if (out !== src || rec) TW.set(n, { src, out });
  }

  function tAttr(el, a) {
    const v = el.getAttribute(a);
    if (v == null) return;
    let m = AW.get(el);
    if (!m) { m = {}; AW.set(el, m); }
    const rec = m[a];
    const src = rec && v === rec.out ? rec.src : v;
    const out = tr(src);
    if (out !== v) el.setAttribute(a, out);
    if (out !== src || rec) m[a] = { src, out };
  }

  function walk(root) {
    if (root.nodeType === 3) { tText(root); return; }
    if (root.nodeType !== 1) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) tText(n);
    const els2 = [root, ...root.querySelectorAll(ATTR_SEL)];
    els2.forEach(el => ATTRS.forEach(a => { if (el.hasAttribute(a)) tAttr(el, a); }));
  }

  /* ---- dynamic strings built in JS ---- */
  window.describe = function (raw, images) {
    const p = parseMsg({ text: raw, images });
    const x = plain(p.body);
    if (x) return x.slice(0, 90);
    if (p.images.length) return '\uD83D\uDCF7 ' + tr('Photo');
    if (p.vid) return '\uD83C\uDFAC ' + tr('Video');
    if (p.stk) return tr('Sticker');
    if (p.voice) return '\uD83C\uDFA4 ' + tr('Voice note');
    if (p.files.length) return '\uD83D\uDCCE ' + tr('File');
    return '';
  };

  const _previewOf = window.previewOf;
  window.previewOf = function (r) { return r.deleted ? tr('Message deleted') : _previewOf(r); };

  const _previewLine = window.previewLine;
  window.previewLine = function (item) {
    const r = _previewLine(item);
    if (r.k === 'muted') r.t = tr(r.t);
    if (r.lbl) r.lbl = tr(r.lbl);
    return r;
  };

  window.dayLabel = function (ms) {
    const d = new Date(ms), n = new Date();
    const s = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((s(n) - s(d)) / 864e5);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString(currentUiLang, { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' });
  };

  /* ---- live language switching ---- */
  function onLang() {
    walk(document.body);
    if (!state.currentUser) return;
    try {
      Array.from(els.messages.children).forEach(c => { if (c.dataset && c.dataset.key) c.dataset.sig = ''; });
      renderChatList();
      if (state.currentChatId) { renderMessages(); renderPinBar(); }
    } catch (e) { console.warn(e); }
  }

  const _apply = window.applyUiLanguage;
  window.applyUiLanguage = function () {
    const prev = currentUiLang;
    _apply();
    document.title = t('title');
    if (prev !== currentUiLang) onLang();
  };

  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') tText(m.target);
      else if (m.type === 'attributes') tAttr(m.target, m.attributeName);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  document.title = t('title');
  walk(document.body);
}

/* run only after <body> exists and the page's inline scripts have defined their globals */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chatsI18nInit);
else chatsI18nInit();