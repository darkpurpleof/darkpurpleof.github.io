/* migration-i18n.js — load AFTER the page's inline <script> (end of <body>).
   Static text, placeholders, toasts and error lines are translated by a DOM layer keyed on the
   English text (originals are remembered, so the language can change live).
   Strings that contain HTML (<strong>, <br>) go through MIG.mt(key, vars).
   API: MIG.setLang(code)  MIG.mt(key, vars)  MIG.tr(text) */
(function () {
  'use strict';

  /* [en, es, ru, de, ja] — keys are whitespace-normalised, trimmed text fragments */
  var ROWS = [
    /* step indicator */
    ["Ready", "Listo", "Старт", "Bereit", "準備"],
    ["Username", "Nombre de usuario", "Имя пользователя", "Benutzername", "ユーザー名"],
    ["Password", "Contraseña", "Пароль", "Passwort", "パスワード"],
    ["Preview", "Vista previa", "Просмотр", "Vorschau", "プレビュー"],
    ["Terms", "Términos", "Условия", "Bedingungen", "規約"],
    ["Confirm", "Confirmar", "Подтверждение", "Bestätigen", "確認"],
    ["Migrating", "Migrando", "Перенос", "Migration läuft", "移行中"],
    ["Done", "Listo", "Готово", "Fertig", "完了"],

    /* screen 1 */
    ["Account migration", "Migración de cuenta", "Миграция аккаунта", "Kontomigration", "アカウント移行"],
    ["Account Migration", "Migración de cuenta", "Миграция аккаунта", "Kontomigration", "アカウント移行"],
    ["Accounts are moving to a new system that identifies you by username instead of email address. Migration transfers your coins, transactions, gifts, UGC, friends and chats to the new account. Review the information below before you proceed.",
      "Las cuentas se están moviendo a un nuevo sistema que te identifica por nombre de usuario en lugar de dirección de correo. La migración transfiere tus monedas, transacciones, regalos, UGC, amigos y chats a la nueva cuenta. Revisa la información siguiente antes de continuar.",
      "Аккаунты переходят на новую систему, которая идентифицирует вас по имени пользователя, а не по адресу электронной почты. При миграции ваши монеты, транзакции, подарки, UGC, друзья и чаты переносятся на новый аккаунт. Перед продолжением ознакомьтесь с информацией ниже.",
      "Konten werden auf ein neues System umgestellt, das dich über einen Benutzernamen statt einer E-Mail-Adresse identifiziert. Die Migration überträgt deine Münzen, Transaktionen, Geschenke, UGC, Freunde und Chats auf das neue Konto. Lies die Informationen unten durch, bevor du fortfährst.",
      "アカウントは、メールアドレスではなくユーザー名で識別される新しいシステムへ移行しています。移行により、コイン、取引、ギフト、UGC、フレンド、チャットが新しいアカウントに引き継がれます。続行する前に以下の内容をご確認ください。"],
    ["Email address no longer exposed", "Tu correo ya no queda expuesto", "Адрес почты больше не раскрывается", "E-Mail-Adresse nicht mehr sichtbar", "メールアドレスが公開されなくなります"],
    ["Your profile and public activity will no longer be linked to the email address you registered with.",
      "Tu perfil y tu actividad pública ya no estarán vinculados al correo con el que te registraste.",
      "Ваш профиль и публичная активность больше не будут связаны с адресом почты, с которым вы регистрировались.",
      "Dein Profil und deine öffentlichen Aktivitäten sind nicht mehr mit der E-Mail-Adresse verknüpft, mit der du dich registriert hast.",
      "登録時のメールアドレスは、プロフィールや公開アクティビティと関連付けられなくなります。"],
    ["Improved account security", "Mayor seguridad de la cuenta", "Повышенная безопасность аккаунта", "Verbesserte Kontosicherheit", "アカウントのセキュリティ向上"],
    ["Separating your sign-in identity from your personal email reduces exposure to phishing and credential-stuffing attacks.",
      "Separar tu identidad de inicio de sesión de tu correo personal reduce la exposición al phishing y a los ataques de relleno de credenciales.",
      "Отделение логина от личной почты снижает риск фишинга и атак подбором учётных данных (credential stuffing).",
      "Die Trennung deiner Anmeldeidentität von deiner privaten E-Mail verringert das Risiko von Phishing und Credential-Stuffing-Angriffen.",
      "ログイン用の識別情報を個人のメールアドレスから切り離すことで、フィッシングやクレデンシャルスタッフィング攻撃のリスクを減らせます。"],
    ["Data is transferred", "Se transfieren tus datos", "Данные переносятся", "Daten werden übertragen", "データが引き継がれます"],
    ["Coins, purchases, notes, friends, followers, chats and posts are transferred to your new account automatically.",
      "Tus monedas, compras, notas, amigos, seguidores, chats y publicaciones se transfieren automáticamente a tu nueva cuenta.",
      "Монеты, покупки, заметки, друзья, подписчики, чаты и публикации автоматически переносятся на новый аккаунт.",
      "Münzen, Käufe, Notizen, Freunde, Follower, Chats und Beiträge werden automatisch auf dein neues Konto übertragen.",
      "コイン、購入履歴、メモ、フレンド、フォロワー、チャット、投稿は新しいアカウントに自動的に引き継がれます。"],
    ["Future feature support", "Compatibilidad con funciones futuras", "Поддержка будущих функций", "Unterstützung für künftige Funktionen", "今後の機能への対応"],
    ["Newer features are being built around the username-based system.",
      "Las funciones nuevas se están desarrollando en torno al sistema basado en nombre de usuario.",
      "Новые функции создаются с расчётом на систему с именами пользователей.",
      "Neuere Funktionen werden auf Basis des Benutzernamen-Systems entwickelt.",
      "新機能はユーザー名ベースのシステムを前提に開発されています。"],
    ["This change is permanent.", "Este cambio es permanente.", "Это изменение необратимо.", "Diese Änderung ist dauerhaft.", "この変更は永続的です。"],
    ["Your sign-in email will change, your current email will stop working for sign-in, and the migration cannot be undone once it starts.",
      "Tu correo de inicio de sesión cambiará, tu correo actual dejará de funcionar para iniciar sesión y la migración no se puede deshacer una vez que comience.",
      "Адрес для входа изменится, текущая почта перестанет работать для входа, а после начала миграцию нельзя будет отменить.",
      "Deine Anmelde-E-Mail ändert sich, deine aktuelle E-Mail funktioniert nicht mehr zur Anmeldung, und die Migration kann nach dem Start nicht rückgängig gemacht werden.",
      "ログイン用のメールアドレスが変わり、現在のメールアドレスではログインできなくなります。移行は開始後に取り消せません。"],
    ["Begin migration", "Comenzar migración", "Начать миграцию", "Migration beginnen", "移行を開始"],
    ["Not now", "Ahora no", "Не сейчас", "Nicht jetzt", "今はしない"],

    /* screen 2 */
    ["Choose a username", "Elige un nombre de usuario", "Выберите имя пользователя", "Wähle einen Benutzernamen", "ユーザー名を選択"],
    ["Your username becomes your new sign-in identity and is visible to other users. It cannot be changed after migration.",
      "Tu nombre de usuario será tu nueva identidad de inicio de sesión y es visible para otros usuarios. No se puede cambiar después de la migración.",
      "Имя пользователя станет вашим новым логином и будет видно другим пользователям. После миграции его нельзя изменить.",
      "Dein Benutzername wird deine neue Anmeldeidentität und ist für andere Nutzer sichtbar. Er kann nach der Migration nicht geändert werden.",
      "ユーザー名は新しいログインIDとなり、他のユーザーにも表示されます。移行後は変更できません。"],
    ["username", "nombre de usuario", "имя пользователя", "benutzername", "ユーザー名"],
    ["3–32 characters: lowercase letters, numbers,", "3–32 caracteres: letras minúsculas, números,", "3–32 символа: строчные латинские буквы, цифры,", "3–32 Zeichen: Kleinbuchstaben, Zahlen,", "3〜32文字：小文字の英字、数字、"],
    ["Next", "Siguiente", "Далее", "Weiter", "次へ"],
    ["Back", "Atrás", "Назад", "Zurück", "戻る"],

    /* screen 3 */
    ["Verify your identity", "Verifica tu identidad", "Подтвердите личность", "Identität bestätigen", "本人確認"],
    ["Enter your current password to confirm that you are the owner of this account.",
      "Introduce tu contraseña actual para confirmar que eres el propietario de esta cuenta.",
      "Введите текущий пароль, чтобы подтвердить, что вы владелец этого аккаунта.",
      "Gib dein aktuelles Passwort ein, um zu bestätigen, dass du der Inhaber dieses Kontos bist.",
      "現在のパスワードを入力して、このアカウントの所有者であることを確認してください。"],
    ["Your current password", "Tu contraseña actual", "Ваш текущий пароль", "Dein aktuelles Passwort", "現在のパスワード"],
    ["Continue", "Continuar", "Продолжить", "Fortfahren", "続ける"],

    /* screen 4 */
    ["Review your new account", "Revisa tu nueva cuenta", "Проверьте новый аккаунт", "Neues Konto überprüfen", "新しいアカウントを確認"],
    ["Verify that the details below are correct before continuing.",
      "Comprueba que los datos siguientes son correctos antes de continuar.",
      "Прежде чем продолжить, убедитесь, что данные ниже верны.",
      "Prüfe vor dem Fortfahren, ob die folgenden Angaben stimmen.",
      "続行する前に、以下の内容が正しいことを確認してください。"],
    ["All data on your current account will be transferred to this account.",
      "Todos los datos de tu cuenta actual se transferirán a esta cuenta.",
      "Все данные текущего аккаунта будут перенесены на этот аккаунт.",
      "Alle Daten deines aktuellen Kontos werden auf dieses Konto übertragen.",
      "現在のアカウントのすべてのデータがこのアカウントに引き継がれます。"],

    /* screen 5 */
    ["Terms of migration", "Términos de la migración", "Условия миграции", "Migrationsbedingungen", "移行の条件"],
    ["Read the following carefully. By continuing, you acknowledge each point.",
      "Lee con atención lo siguiente. Al continuar, aceptas cada punto.",
      "Внимательно прочитайте. Продолжая, вы подтверждаете каждый пункт.",
      "Lies Folgendes sorgfältig. Mit dem Fortfahren bestätigst du jeden Punkt.",
      "以下をよくお読みください。続行すると、各項目に同意したものとみなされます。"],
    ["Your new sign-in email will be your username", "Tu nuevo correo de inicio de sesión será tu nombre de usuario", "Ваш новый адрес для входа — ваше имя пользователя", "Deine neue Anmelde-E-Mail ist dein Benutzername", "新しいログイン用メールアドレスは、ユーザー名"],
    ["— your old email will no longer work to sign in.", "— tu correo anterior ya no servirá para iniciar sesión.", "— старый адрес больше не будет работать для входа.", "— deine alte E-Mail funktioniert nicht mehr zur Anmeldung.", "になります。以前のメールアドレスではログインできなくなります。"],
    ["All of your data (coins, transactions, gifts, UGC, friends, followers, chats and posts) is transferred to the new account.",
      "Todos tus datos (monedas, transacciones, regalos, UGC, amigos, seguidores, chats y publicaciones) se transfieren a la nueva cuenta.",
      "Все ваши данные (монеты, транзакции, подарки, UGC, друзья, подписчики, чаты и публикации) переносятся на новый аккаунт.",
      "Alle deine Daten (Münzen, Transaktionen, Geschenke, UGC, Freunde, Follower, Chats und Beiträge) werden auf das neue Konto übertragen.",
      "すべてのデータ（コイン、取引、ギフト、UGC、フレンド、フォロワー、チャット、投稿）が新しいアカウントに引き継がれます。"],
    ["This process cannot be paused, cancelled or undone once it starts.",
      "Este proceso no se puede pausar, cancelar ni deshacer una vez iniciado.",
      "После запуска процесс нельзя приостановить, отменить или откатить.",
      "Dieser Vorgang kann nach dem Start nicht pausiert, abgebrochen oder rückgängig gemacht werden.",
      "この処理は開始後、一時停止・キャンセル・取り消しができません。"],
    ["You will be signed out when it finishes and must sign in again with your new username.",
      "Se cerrará tu sesión al terminar y deberás iniciar sesión de nuevo con tu nuevo nombre de usuario.",
      "После завершения вы будете выведены из аккаунта и должны будете снова войти с новым именем пользователя.",
      "Nach Abschluss wirst du abgemeldet und musst dich mit deinem neuen Benutzernamen erneut anmelden.",
      "完了するとログアウトされるため、新しいユーザー名で再度ログインする必要があります。"],
    ["I have read and agree to the", "He leído y acepto los", "Я прочитал(а) и принимаю", "Ich habe die", ""],
    ["Terms and Conditions", "Términos y condiciones", "Условия использования", "Nutzungsbedingungen", "利用規約"],
    [", and I understand that this migration is permanent and cannot be reversed.",
      ", y entiendo que esta migración es permanente y no se puede revertir.",
      ", и понимаю, что эта миграция необратима.",
      " gelesen, stimme ihnen zu und verstehe, dass diese Migration dauerhaft ist und nicht rückgängig gemacht werden kann.",
      "を読み、同意します。この移行は永続的で元に戻せないことを理解しています。"],

    /* screen 6 */
    ["Final confirmation", "Confirmación final", "Окончательное подтверждение", "Letzte Bestätigung", "最終確認"],
    ["This is the last step before the migration begins. Confirm that the details below are correct.",
      "Este es el último paso antes de que comience la migración. Confirma que los datos siguientes son correctos.",
      "Это последний шаг перед началом миграции. Убедитесь, что данные ниже верны.",
      "Dies ist der letzte Schritt, bevor die Migration beginnt. Bestätige, dass die folgenden Angaben stimmen.",
      "移行を開始する前の最後のステップです。以下の内容が正しいことを確認してください。"],
    ["Your data, coins, gifts, UGC, chats and friends will be transferred to the new account.",
      "Tus datos, monedas, regalos, UGC, chats y amigos se transferirán a la nueva cuenta.",
      "Ваши данные, монеты, подарки, UGC, чаты и друзья будут перенесены на новый аккаунт.",
      "Deine Daten, Münzen, Geschenke, UGC, Chats und Freunde werden auf das neue Konto übertragen.",
      "データ、コイン、ギフト、UGC、チャット、フレンドが新しいアカウントに引き継がれます。"],
    ["Your current email address will no longer work for sign-in once the migration completes.",
      "Tu correo actual dejará de funcionar para iniciar sesión cuando termine la migración.",
      "После завершения миграции текущий адрес почты перестанет работать для входа.",
      "Deine aktuelle E-Mail-Adresse funktioniert nach Abschluss der Migration nicht mehr zur Anmeldung.",
      "移行が完了すると、現在のメールアドレスではログインできなくなります。"],
    ["You will be signed out and must sign in again with your new username.",
      "Se cerrará tu sesión y deberás iniciar sesión de nuevo con tu nuevo nombre de usuario.",
      "Вы будете выведены из аккаунта и должны будете снова войти с новым именем пользователя.",
      "Du wirst abgemeldet und musst dich mit deinem neuen Benutzernamen erneut anmelden.",
      "ログアウトされるため、新しいユーザー名で再度ログインする必要があります。"],
    ["Warning:", "Advertencia:", "Внимание:", "Warnung:", "警告："],
    ["once you select", "una vez que selecciones", "после выбора", "sobald du", ""],
    ["Start migration", "Iniciar migración", "Начать миграцию", "Migration starten", "移行を開始"],
    [", the process cannot be paused, cancelled or reversed. Do not close this tab until it finishes.",
      ", el proceso no se puede pausar, cancelar ni revertir. No cierres esta pestaña hasta que termine.",
      ", процесс нельзя приостановить, отменить или откатить. Не закрывайте эту вкладку до завершения.",
      " auswählst, kann der Vorgang nicht pausiert, abgebrochen oder rückgängig gemacht werden. Schließe diesen Tab nicht, bevor er abgeschlossen ist.",
      "を選択すると、処理の一時停止・キャンセル・取り消しはできません。完了するまでこのタブを閉じないでください。"],

    /* screen 7 */
    ["Migration in progress", "Migración en curso", "Миграция выполняется", "Migration läuft", "移行中"],
    ["Do not close or refresh this tab. This usually takes less than a minute.",
      "No cierres ni actualices esta pestaña. Normalmente tarda menos de un minuto.",
      "Не закрывайте и не обновляйте эту вкладку. Обычно это занимает меньше минуты.",
      "Schließe diesen Tab nicht und lade ihn nicht neu. Das dauert normalerweise weniger als eine Minute.",
      "このタブを閉じたり更新したりしないでください。通常1分もかかりません。"],
    ["Queued...", "En cola...", "В очереди...", "In der Warteschlange...", "待機中..."],
    ["Try again", "Intentar de nuevo", "Повторить", "Erneut versuchen", "もう一度試す"],
    ["Something went wrong during migration.", "Algo salió mal durante la migración.", "Во время миграции произошла ошибка.", "Bei der Migration ist etwas schiefgelaufen.", "移行中に問題が発生しました。"],

    /* screen 8 */
    ["Migration complete", "Migración completada", "Миграция завершена", "Migration abgeschlossen", "移行が完了しました"],
    ["Your account has been migrated to your new username.", "Tu cuenta se ha migrado a tu nuevo nombre de usuario.", "Ваш аккаунт перенесён на новое имя пользователя.", "Dein Konto wurde auf deinen neuen Benutzernamen migriert.", "アカウントが新しいユーザー名に移行されました。"],
    ["You're all set!", "¡Todo listo!", "Всё готово!", "Alles erledigt!", "準備完了です！"],
    ["Log in again", "Iniciar sesión de nuevo", "Войти снова", "Erneut anmelden", "再度ログイン"],

    /* status card / dynamic lines */
    ["Benefits of the username-based account system:", "Ventajas del sistema de cuentas basado en nombre de usuario:", "Преимущества системы аккаунтов с именами пользователей:", "Vorteile des Kontosystems auf Basis von Benutzernamen:", "ユーザー名ベースのアカウントシステムの利点："],
    ["This account does not require migration", "Esta cuenta no requiere migración", "Этот аккаунт не требует миграции", "Dieses Konto muss nicht migriert werden", "このアカウントは移行不要です"],
    ["{1} does not require migration", "{1} no requiere migración", "{1}: миграция не требуется", "{1} muss nicht migriert werden", "{1}は移行不要です"],
    ["This account already uses the username-based system. No further action is required.",
      "Esta cuenta ya usa el sistema basado en nombre de usuario. No se requiere ninguna otra acción.",
      "Этот аккаунт уже использует систему с именами пользователей. Никаких действий не требуется.",
      "Dieses Konto verwendet bereits das Benutzernamen-System. Es sind keine weiteren Schritte nötig.",
      "このアカウントはすでにユーザー名ベースのシステムを使用しています。これ以上の操作は不要です。"],
    ["Username must be 3–32 characters (letters, numbers, . _ -)", "El nombre de usuario debe tener 3–32 caracteres (letras, números, . _ -)", "Имя пользователя должно содержать 3–32 символа (буквы, цифры, . _ -)", "Der Benutzername muss 3–32 Zeichen lang sein (Buchstaben, Zahlen, . _ -)", "ユーザー名は3〜32文字にしてください（英字、数字、. _ -）"],
    ["Checking availability...", "Comprobando disponibilidad...", "Проверка доступности...", "Verfügbarkeit wird geprüft...", "利用可否を確認中..."],
    ["Username is available", "El nombre de usuario está disponible", "Имя пользователя свободно", "Benutzername ist verfügbar", "このユーザー名は利用できます"],
    ["That username is already taken", "Ese nombre de usuario ya está en uso", "Это имя пользователя уже занято", "Dieser Benutzername ist bereits vergeben", "このユーザー名はすでに使われています"],
    ["Could not check availability, try again", "No se pudo comprobar la disponibilidad, inténtalo de nuevo", "Не удалось проверить доступность, повторите попытку", "Verfügbarkeit konnte nicht geprüft werden, versuche es erneut", "利用可否を確認できませんでした。もう一度お試しください"],
    ["Please enter your password.", "Introduce tu contraseña.", "Введите пароль.", "Bitte gib dein Passwort ein.", "パスワードを入力してください。"],
    ["That password is incorrect.", "Esa contraseña es incorrecta.", "Неверный пароль.", "Dieses Passwort ist falsch.", "パスワードが正しくありません。"],
    ["Too many attempts. Try again later.", "Demasiados intentos. Inténtalo más tarde.", "Слишком много попыток. Повторите позже.", "Zu viele Versuche. Bitte versuche es später erneut.", "試行回数が多すぎます。しばらくしてからお試しください。"],
    ["Could not verify your password. Try again.", "No se pudo verificar tu contraseña. Inténtalo de nuevo.", "Не удалось проверить пароль. Повторите попытку.", "Dein Passwort konnte nicht überprüft werden. Versuche es erneut.", "パスワードを確認できませんでした。もう一度お試しください。"],
    ["Current account", "Cuenta actual", "Текущий аккаунт", "Aktuelles Konto", "現在のアカウント"],
    ["New username account", "Nueva cuenta con nombre de usuario", "Новый аккаунт с именем пользователя", "Neues Benutzernamen-Konto", "新しいユーザー名アカウント"],
    ["Could not start migration.", "No se pudo iniciar la migración.", "Не удалось начать миграцию.", "Die Migration konnte nicht gestartet werden.", "移行を開始できませんでした。"],
    ["Could not start migration. Check your connection and try again.", "No se pudo iniciar la migración. Revisa tu conexión e inténtalo de nuevo.", "Не удалось начать миграцию. Проверьте подключение и повторите попытку.", "Die Migration konnte nicht gestartet werden. Prüfe deine Verbindung und versuche es erneut.", "移行を開始できませんでした。接続を確認して、もう一度お試しください。"]
  ];

  /* strings that contain HTML — use MIG.mt(key, {vars}) with already-escaped values */
  var TPL = {
    migratedOk: {
      en: "Your account was successfully migrated from <strong>{from}</strong> to <strong>{to}</strong>. All features are available again. A special reward can be claimed on December 31, 2026.",
      es: "Tu cuenta se migró correctamente de <strong>{from}</strong> a <strong>{to}</strong>. Todas las funciones vuelven a estar disponibles. Puedes reclamar una recompensa especial el 31 de diciembre de 2026.",
      ru: "Ваш аккаунт успешно перенесён с <strong>{from}</strong> на <strong>{to}</strong>. Все функции снова доступны. Особую награду можно получить 31 декабря 2026 г.",
      de: "Dein Konto wurde erfolgreich von <strong>{from}</strong> zu <strong>{to}</strong> migriert. Alle Funktionen sind wieder verfügbar. Am 31. Dezember 2026 kann eine besondere Belohnung abgeholt werden.",
      ja: "アカウントは <strong>{from}</strong> から <strong>{to}</strong> へ正常に移行されました。すべての機能が再び利用できます。2026年12月31日に特別な報酬を受け取れます。"
    },
    adminAcct: {
      en: "This is an administrator account. It will remain a <strong>{email}</strong> account and does not require migration.",
      es: "Esta es una cuenta de administrador. Seguirá siendo una cuenta <strong>{email}</strong> y no requiere migración.",
      ru: "Это аккаунт администратора. Он останется аккаунтом <strong>{email}</strong> и не требует миграции.",
      de: "Dies ist ein Administratorkonto. Es bleibt ein <strong>{email}</strong>-Konto und muss nicht migriert werden.",
      ja: "これは管理者アカウントです。<strong>{email}</strong> アカウントのまま維持され、移行は不要です。"
    },
    doneDetail: {
      en: "Your new sign-in email is <strong>{email}</strong>.<br>You'll need to sign back in to continue.",
      es: "Tu nuevo correo de inicio de sesión es <strong>{email}</strong>.<br>Tendrás que volver a iniciar sesión para continuar.",
      ru: "Ваш новый адрес для входа — <strong>{email}</strong>.<br>Чтобы продолжить, нужно снова войти в аккаунт.",
      de: "Deine neue Anmelde-E-Mail lautet <strong>{email}</strong>.<br>Du musst dich erneut anmelden, um fortzufahren.",
      ja: "新しいログイン用メールアドレスは <strong>{email}</strong> です。<br>続行するには再度ログインしてください。"
    }
  };

  var IDX = { es: 1, ru: 2, de: 3, ja: 4 };
  var SUPPORTED = ['en', 'es', 'ru', 'de', 'ja'];
  var D = new Map();
  ROWS.forEach(function (r) { D.set(r[0], r); });
  var PATS = [[/^(.+) does not require migration$/, '{1} does not require migration']];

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
  function mt(key, vars) {
    var t = TPL[key];
    var s = (t && (t[lang] || t.en)) || '';
    return s.replace(/\{(\w+)\}/g, function (_, n) { return vars && vars[n] != null ? vars[n] : ''; });
  }

  /* ---- DOM layer (originals remembered so language can switch live) ---- */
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
    document.title = tr('Account Migration');
    if (changed && document.body) walk(document.body);
  }

  window.MIG = { setLang: setLang, mt: mt, tr: tr };

  function init() {
    var initial = 'en';
    try { initial = localStorage.getItem('chat-ui-lang') || navigator.language || 'en'; } catch (e) { initial = navigator.language || 'en'; }
    var pm = location.pathname.match(/^\/([a-zA-Z]{2})(?:[-_][a-zA-Z]+)?(?:\/|$)/);
    if (pm && SUPPORTED.indexOf(pm[1].toLowerCase()) > -1) initial = pm[1];
    lang = norm(initial);
    document.documentElement.lang = lang;
    document.title = tr('Account Migration');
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