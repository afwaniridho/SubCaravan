# Chrome Web Store, Edge, Firefox & GitHub Launch Kit — SubCaravan

> Last Updated: 2026-12-16 · Release `v1.1.2`

This guide includes store listing copy for all 19 extension locales. English is the default. Review the localized descriptions and release version before submitting a new package.

---

## 1. Chrome Web Store — Store Listing Tab (Default: English `en`)

### Extension Name *(auto-loaded via `default_locale: "en"` / `public/_locales/en/messages.json`, 65 / 75 chars)*
```text
SubCaravan - Transfer, Export & Manage Subscriptions for YouTube™
```

### Short Summary *(auto-loaded via `public/_locales/en/messages.json`, 128 / 132 chars)*
```text
Transfer, export, back up & bulk unsubscribe YouTube subscriptions across accounts. Smart diff, Takeout/OPML import, 100% local.
```

### Detailed Description — English (`en`) *(plain text, zero markdown, zero implementation details)*
```text
Transfer, back up, export, and manage your YouTube™ channel subscriptions across accounts in minutes — free, open-source, 100% local, and with zero API keys or OAuth setup.

WHY SUBCARAVAN
Move subscriptions between personal, work, and Brand Accounts in your browser. SubCaravan works with any YouTube interface language, skips channels you already follow, and lets you import Google Takeout archives. Choose from 19 languages in Settings or follow your browser’s display language, with English as the fallback.

KEY FEATURES
• Full subscription capture — collect every subscribed channel from your active YouTube session, including Brand Accounts, regardless of your YouTube interface language.
• Smart Diff & selective curation — search, filter, and compare any saved list against your destination account so channels you already follow are skipped automatically.
• Universal Google Takeout import & portable export — drop any Google Takeout .zip archive (regardless of your Google account language), subscriptions.csv, .json, or .opml file, or paste channel links. Export clean CSV, JSON, or RSS-ready OPML feeds anytime for feed readers, NewPipe, or Grayjay.
• Adaptive pacing & multi-day resume — paces requests safely with customizable delays, pauses automatically if YouTube applies a daily subscribe cap, saves your remaining queue, and notifies you when it is safe to resume.
• Notification bell sync — mirror each channel's source bell setting or set transferred channels to All, Personalized, or None.
• Safe bulk unsubscribe — requires explicit confirmation and automatically saves a local Pre-Unsubscribe Backup snapshot before removing any channel.
• Persistent run reports & 1-click retry — review succeeded, skipped, and failed channels after every run, export a CSV audit report, and retry failed items in one click.

GREAT FOR
• Switching between personal, school, work, or Brand YouTube accounts without re-subscribing one by one
• Importing a Google Takeout subscriptions.csv or .zip archive into a new account
• Exporting YouTube subscriptions to RSS OPML, CSV, or JSON backups
• Safely mass-unsubscribing from hundreds of inactive channels while keeping an automatic backup

HOW TO USE
1. Sign in to your source YouTube account and click the SubCaravan icon to open the Side Panel (or expand into the Full Workspace).
2. Click “Capture active account” or drop a Google Takeout .zip / .csv / .opml file.
3. Switch to your target YouTube account, click “Compare with active account” to highlight only new channels, and review your selection.
4. Choose a pace and click “Start subscribing.” Keep a YouTube tab open while the transfer runs in the background.

PRIVACY & PERMISSIONS
SubCaravan does not collect any personal data, uses zero analytics, and never transmits your subscriptions to any external server. Everything stays strictly on your device.
• "Read and change your data on youtube.com" — used solely to capture your subscription list and perform the subscribe, unsubscribe, or bell updates you start.
• "Display notifications" — alerts you when a background transfer finishes or pauses for a YouTube cooldown.
• "Storage" & "Alarms" — saves your snapshots, transfer queue, and preferences locally so multi-day transfers resume cleanly.
• "Tabs" — locates your open YouTube tab or opens YouTube, the Full Workspace, or the one-time Quick-Start guide.

SUPPORT
Found a bug or have a feature request? Email zikrurridhoafwani@outlook.com or open an issue at https://github.com/afwaniridho/subcaravan/issues. If SubCaravan saved you time, a quick rating helps other people discover it!

DISCLAIMER
SubCaravan is an independent, open-source project and is not affiliated with, endorsed by, or sponsored by Google LLC or YouTube. YouTube™ is a trademark of Google LLC.
```

### Category & Links
- **Category:** `Productivity`
- **Default Language:** `English` *(with 19 bundled `_locales/` — see Section 2)*
- **Official URL / Homepage URL:** `https://afwaniridho.github.io/SubCaravan/` *(verify in Google Search Console)*
- **Support URL:** `https://github.com/afwaniridho/subcaravan/issues`
- **Contact Email:** `zikrurridhoafwani@outlook.com`

---

## 2. Multi-Language Store Localization — Ready to Copy & Paste (19 Locales)

The extension bundles its localized title, summary, toolbar label, and interface messages in `public/_locales/<locale>/messages.json`. The manifest references the English catalog as the default.

The detailed descriptions below are separate from the extension package. In the **Chrome Web Store Developer Dashboard**, open **Store Listing**, select the language, and paste its description. The English description is in Section 1.

### Locale Summary Table

| Locale | Localized Title (`appName` ≤ 75) | Localized Summary (`appDesc` ≤ 132) |
| :--- | :--- | :--- |
| `en` | SubCaravan - Transfer, Export & Manage Subscriptions for YouTube™ | Transfer, export, back up & bulk unsubscribe YouTube subscriptions across accounts. Smart diff, Takeout/OPML import, 100% local. |
| `es` | SubCaravan - Transferir y Exportar Suscripciones para YouTube™ | Transfiere, exporta, respalda y cancela suscripciones de YouTube en lote entre cuentas. Smart Diff, Takeout/OPML y 100% local. |
| `pt_BR` | SubCaravan - Transferir e Exportar Inscrições para YouTube™ | Transfira, exporte, salve backup e cancele inscrições do YouTube em massa entre contas. Smart Diff, Takeout/OPML e 100% local. |
| `de` | SubCaravan - Abos übertragen, exportieren & verwalten für YouTube™ | YouTube-Abos zwischen Konten übertragen, sichern, exportieren & gesammelt deabonnieren. Smart Diff, Takeout/OPML, 100% lokal. |
| `fr` | SubCaravan - Transférer, Exporter & Gérer vos Abonnements YouTube™ | Transférez, exportez, sauvegardez et désabonnez en masse vos chaînes YouTube entre comptes. Smart Diff, Takeout/OPML, 100% local. |
| `ja` | SubCaravan - YouTube™ 登録チャンネル移行・バックアップ・一括解除 | YouTubeの登録チャンネルを別アカウントへ移行・バックアップ・CSV/OPML出力・一括登録解除。スマート差分比較やGoogle Takeout取込対応、完全ローカル動作。 |
| `ko` | SubCaravan - YouTube™ 구독 채널 이전·백업·일괄 구독 취소 | YouTube 구독 목록을 다른 계정으로 이전, 백업, CSV/OPML 내보내기 및 일괄 구독 취소하세요. 스마트 비교, Google Takeout 가져오기 지원, 100% 로컬. |
| `zh_CN` | SubCaravan - 转移、导出备份与批量管理 YouTube™ 订阅频道 | 跨账号一键转移、备份、导出与批量取消订阅 YouTube 频道。支持智能对比、Google Takeout 导入、RSS OPML 导出与限流续传，100% 本地隐私运行。 |
| `id` | SubCaravan - Pindah, Ekspor & Kelola Subscription untuk YouTube™ | Pindahkan, cadangkan, ekspor & unsubscribe massal channel YouTube antar akun. Smart Diff, impor Takeout/OPML, 100% lokal. |
| `tr` | SubCaravan - YouTube™ için Abonelik Aktarma, Yedekleme ve Yönetim | YouTube aboneliklerini hesaplar arası aktarın, yedekleyin, dışa aktarın ve toplu abonelikten çıkın. Takeout/OPML, %100 yerel. |
| `it` | SubCaravan - Trasferisci, esporta e gestisci le iscrizioni a YouTube™ | Trasferisci e salva le iscrizioni a YouTube o annullale in blocco. Confronta elenchi e importa da Takeout o OPML, tutto in locale. |
| `nl` | SubCaravan - Abonnementen voor YouTube™ overzetten en beheren | Zet YouTube-abonnementen over, maak back-ups of zeg er meerdere tegelijk op. Vergelijk lijsten en importeer Takeout of OPML lokaal. |
| `pl` | SubCaravan - Przenoś, eksportuj i porządkuj subskrypcje YouTube™ | Przenoś subskrypcje YouTube między kontami, twórz kopie i anuluj je zbiorczo. Porównuj listy i importuj pliki Takeout lub OPML. |
| `ru` | SubCaravan - Перенос, экспорт и управление подписками YouTube™ | Переносите подписки YouTube между аккаунтами, сохраняйте копии и отписывайтесь сразу от многих каналов. Импорт Takeout и OPML. |
| `ar` | SubCaravan - نقل اشتراكات YouTube™ وتصديرها وإدارتها | انقل اشتراكات YouTube بين الحسابات واحفظ نسخة احتياطية أو ألغِ عدة اشتراكات دفعة واحدة. استورد ملفات Takeout وOPML محليًا. |
| `hi` | SubCaravan - YouTube™ की सदस्यताएँ ट्रांसफ़र, एक्सपोर्ट और मैनेज करें | YouTube की सदस्यताएँ दूसरे खाते में ले जाएँ, बैकअप लें या कई चैनल एक साथ छोड़ें। Takeout और OPML से स्थानीय तौर पर इंपोर्ट करें। |
| `zh_TW` | SubCaravan - 轉移、匯出及管理 YouTube™ 頻道訂閱 | 跨帳戶轉移 YouTube 訂閱、備份清單或批次取消訂閱。支援智慧比對、Google Takeout 和 OPML 匯入，所有作業都在瀏覽器中完成。 |
| `vi` | SubCaravan - Chuyển, xuất và quản lý kênh đăng ký trên YouTube™ | Chuyển, sao lưu hoặc hủy đăng ký hàng loạt kênh YouTube. So sánh danh sách, nhập Takeout và OPML ngay trong trình duyệt. |
| `th` | SubCaravan - ย้าย ส่งออก และจัดการช่องที่ติดตามใน YouTube™ | ย้ายช่องที่ติดตามใน YouTube ข้ามบัญชี สำรองข้อมูล หรือเลิกติดตามหลายช่องพร้อมกัน เปรียบเทียบรายการและนำเข้า Takeout หรือ OPML |

---

### Spanish (`es`) — Detailed Description
```text
Transfiere, respalda, exporta y gestiona tus suscripciones de YouTube™ entre cuentas en minutos: gratis, de código abierto, 100% local y sin configurar claves API ni OAuth.

POR QUÉ SUBCARAVAN
YouTube no ofrece una opción nativa para mover tus suscripciones entre cuentas personales, de trabajo o Cuentas de Marca, y Google Takeout solo exporta un archivo CSV sin botón de importación. SubCaravan resuelve esto directamente en tu navegador, en cualquier idioma de YouTube, omitiendo duplicados y respetando los límites diarios automáticamente.

FUNCIONES PRINCIPALES
• Captura completa de suscripciones: recopila todos los canales de tu cuenta activa de YouTube, incluidas las Cuentas de Marca, sin importar el idioma de la interfaz.
• Smart Diff y selección inteligente: busca, filtra y compara cualquier lista guardada con tu cuenta de destino para omitir automáticamente los canales a los que ya estás suscrito.
• Importación universal de Google Takeout y exportación portátil: arrastra cualquier archivo .zip de Google Takeout (en cualquier idioma), subscriptions.csv, .json o .opml, o pega enlaces de canales. Exporta copias de seguridad en CSV, JSON o fuentes RSS en OPML para lectores RSS, NewPipe o Grayjay.
• Ritmo adaptativo y reanudación en varios días: espacia las acciones de forma segura, se pausa automáticamente si YouTube aplica un límite diario, guarda los canales restantes y te avisa cuando puedes reanudar.
• Sincronización de campana de notificaciones: conserva la configuración original de cada canal o aplica Todas, Personalizadas o Ninguna durante la transferencia.
• Cancelación masiva segura: solicita confirmación explícita y guarda automáticamente una copia de seguridad local antes de eliminar cualquier suscripción.
• Informes detallados y reintento en un clic: consulta los canales completados, omitidos o fallidos, descarga el informe CSV y reintenta errores con un solo clic.

IDEAL PARA
• Cambiar de cuenta personal, escolar, laboral o Cuenta de Marca sin suscribirte canal por canal
• Importar un archivo subscriptions.csv o .zip de Google Takeout a una cuenta nueva
• Exportar tus suscripciones de YouTube a OPML (RSS), CSV o JSON
• Limpiar cientos de canales inactivos en lote con copia de seguridad automática

CÓMO USARLO
1. Inicia sesión en tu cuenta de YouTube de origen y haz clic en el icono de SubCaravan para abrir el panel lateral.
2. Haz clic en «Capturar cuenta activa» o arrastra un archivo .zip, .csv u .opml de Google Takeout.
3. Cambia a tu cuenta de YouTube de destino, pulsa «Comparar con la cuenta activa» para seleccionar solo canales nuevos y revisa tu lista.
4. Elige una velocidad segura y pulsa «Iniciar suscripciones». Puedes cambiar de pestaña mientras SubCaravan trabaja en segundo plano.

PRIVACIDAD Y SOPORTE
SubCaravan no recopila datos personales ni envía información a servidores externos; todo se procesa localmente en tu navegador.
¿Encontraste un error o tienes una sugerencia? Escribe a zikrurridhoafwani@outlook.com o abre un issue en https://github.com/afwaniridho/subcaravan/issues. Si te ahorró tiempo, una valoración ayuda a que más personas lo descubran.

AVISO LEGAL
SubCaravan es un proyecto independiente de código abierto y no está afiliado, respaldado ni patrocinado por Google LLC ni por YouTube. YouTube™ es una marca comercial de Google LLC.
```

---

### Portuguese — Brazil (`pt_BR`) — Detailed Description
```text
Transfira, faça backup, exporte e gerencie suas inscrições do YouTube™ entre contas em poucos minutos — grátis, código aberto, 100% local e sem configurar chaves de API ou OAuth.

POR QUE USAR O SUBCARAVAN
O YouTube não possui um botão nativo para mover inscrições entre contas pessoais, profissionais ou Contas de Marca, e o Google Takeout gera apenas um arquivo CSV estático sem opção de importação. O SubCaravan resolve tudo dentro do seu navegador, em qualquer idioma do YouTube, pulando canais duplicados e respeitando os limites diários com segurança.

PRINCIPAIS RECURSOS
• Captura completa de inscrições: coleta todos os canais da sua conta ativa do YouTube, incluindo Contas de Marca, em qualquer idioma da interface.
• Smart Diff e curadoria seletiva: pesquise, filtre e compare qualquer lista salva com a conta de destino para ignorar automaticamente canais em que você já é inscrito.
• Importação universal do Google Takeout e exportação portátil: arraste qualquer arquivo .zip do Google Takeout (em qualquer idioma), subscriptions.csv, .json ou .opml, ou cole links de canais. Exporte backups em CSV, JSON ou feeds RSS em OPML para leitores RSS, NewPipe ou Grayjay.
• Ritmo adaptativo com retomada automática: aplica pausas seguras, interrompe automaticamente se o YouTube atingir o limite diário de inscrições, salva a fila restante e envia uma notificação quando puder continuar.
• Sincronização do sininho de notificações: mantenha a configuração original de cada canal ou defina Todas, Personalizadas ou Nenhuma durante a migração.
• Cancelamento em massa com proteção: exige confirmação explícita e salva automaticamente um backup local antes de remover qualquer inscrição.
• Relatórios completos e nova tentativa em 1 clique: veja canais concluídos, ignorados ou com erro, exporte o relatório CSV e tente novamente os itens com falha com um clique.

IDEAL PARA
• Trocar de conta pessoal, de trabalho ou Conta de Marca sem se reinscrever manualmente
• Importar o arquivo subscriptions.csv ou .zip do Google Takeout para uma nova conta
• Exportar suas inscrições do YouTube para RSS OPML, CSV ou JSON
• Fazer limpeza em massa de canais inativos com backup automático garantido

COMO USAR
1. Faça login na sua conta de origem no YouTube e clique no ícone do SubCaravan para abrir o painel lateral.
2. Clique em “Capturar conta ativa” ou solte um arquivo .zip, .csv ou .opml do Google Takeout.
3. Troque para a conta de destino no YouTube, clique em “Comparar com a conta ativa” para marcar apenas os canais novos e ajuste sua seleção.
4. Escolha a velocidade desejada e clique em “Iniciar inscrições”. Você pode navegar normalmente em outras abas enquanto o SubCaravan executa em segundo plano.

PRIVACIDADE E SUPORTE
O SubCaravan não coleta dados pessoais, não usa telemetria e nunca envia informações para servidores externos. Tudo fica exclusivamente no seu dispositivo.
Encontrou um problema ou tem sugestões? Envie um e-mail para zikrurridhoafwani@outlook.com ou abra uma issue em https://github.com/afwaniridho/subcaravan/issues. Se o SubCaravan economizou seu tempo, uma avaliação rápida ajuda outras pessoas a encontrá-lo!

AVISO DE MARCA REGISTRADA
O SubCaravan é um projeto independente de código aberto e não é afiliado, endossado ou patrocinado pela Google LLC ou pelo YouTube. YouTube™ é uma marca registrada da Google LLC.
```

---

### German (`de`) — Detailed Description
```text
Übertrage, sichere, exportiere und verwalte deine YouTube™-Kanalabos in wenigen Minuten zwischen Konten — kostenlos, Open Source, 100 % lokal und ganz ohne API-Schlüssel oder OAuth-Einrichtung.

WARUM SUBCARAVAN
YouTube bietet keine native Funktion, um Abonnements zwischen privaten Konten, Arbeitskonten oder Brand-Konten zu übertragen — und Google Takeout liefert lediglich eine statische CSV-Datei ohne Importmöglichkeit. SubCaravan erledigt den Umzug direkt in deinem Browser, unabhängig von der YouTube-Sprache, mit intelligenter Duplikaterkennung und automatischem Schutz vor Tageslimits.

WICHTIGSTE FUNKTIONEN
• Vollständige Abo-Erfassung: liest alle abonnierten Kanäle deines aktiven YouTube-Kontos (einschließlich Brand-Konten) unabhängig von der gewählten Sprache ein.
• Smart Diff & gezielte Auswahl: durchsuche, filtere und vergleiche jede gespeicherte Liste mit dem Zielkonto, sodass bereits abonnierte Kanäle automatisch übersprungen werden.
• Universeller Google-Takeout-Import & Export: ziehe beliebige Google-Takeout-.zip-Archive (in jeder Kontosprache), subscriptions.csv-, .json- oder .opml-Dateien hinein oder füge Kanal-Links ein. Exportiere jederzeit saubere CSV-, JSON- oder RSS-fähige OPML-Listen für Feed-Reader, NewPipe oder Grayjay.
• Adaptives Tempo & Fortsetzen über mehrere Tage: sendet Anfragen sicher verzögert, pausiert automatisch bei YouTube-Tageslimits, speichert die verbleibende Warteschlange und benachrichtigt dich, sobald es weitergehen kann.
• Benachrichtigungsglocke synchronisieren: übernimm die ursprüngliche Glockeneinstellung pro Kanal oder setze Alle, Personalisiert oder Keine.
• Sicheres Massen-Deabonnieren: erfordert eine ausdrückliche Bestätigung und erstellt vor dem Entfernen automatisch ein lokales Backup.
• Dauerhafte Berichte & 1-Klick-Wiederholung: prüfe erfolgreiche, übersprungene und fehlgeschlagene Kanäle, exportiere einen CSV-Bericht und wiederhole fehlgeschlagene Einträge mit einem Klick.

IDEAL FÜR
• Umzug zwischen privatem Konto, Arbeitskonto oder Brand-Konto ohne mühsames Einzel-Abonnieren
• Import einer Google-Takeout-subscriptions.csv oder .zip-Datei in ein neues Konto
• Backup und Export von YouTube-Abos als RSS-OPML, CSV oder JSON
• Sicheres Aufräumen hunderter inaktiver Kanäle mit automatischer Sicherung

SO FUNKTIONIERT'S
1. Melde dich in deinem Quell-YouTube-Konto an und klicke auf das SubCaravan-Symbol, um die Seitenleiste zu öffnen.
2. Klicke auf „Aktives Konto erfassen“ oder ziehe eine Google-Takeout-.zip-, .csv- oder .opml-Datei hinein.
3. Wechsle zum Zielkonto, klicke auf „Mit aktivem Konto vergleichen“, um nur neue Kanäle auszuwählen, und prüfe deine Auswahl.
4. Wähle ein sicheres Tempo und starte die Übertragung. Du kannst normal weitersurfen, während SubCaravan im Hintergrund läuft.

DATENSCHUTZ & SUPPORT
SubCaravan sammelt keine personenbezogenen Daten, nutzt kein Tracking und überträgt nichts an externe Server. Alle Snapshots und Warteschlangen bleiben lokal auf deinem Gerät.
Fehler gefunden oder Feedback? Schreib an zikrurridhoafwani@outlook.com oder erstelle ein Issue unter https://github.com/afwaniridho/subcaravan/issues. Wenn dir SubCaravan geholfen hat, freuen wir uns über eine kurze Bewertung!

RECHTLICHER HINWEIS
SubCaravan ist ein unabhängiges Open-Source-Projekt und steht in keiner Verbindung zu Google LLC oder YouTube und wird von diesen weder unterstützt noch gesponsert. YouTube™ ist eine Marke von Google LLC.
```

---

### French (`fr`) — Detailed Description
```text
Transférez, sauvegardez, exportez et gérez vos abonnements YouTube™ entre comptes en quelques minutes — gratuit, open source, 100 % local et sans clé API ni configuration OAuth.

POURQUOI SUBCARAVAN
YouTube ne propose aucune option native pour transférer ses abonnements entre comptes personnels, professionnels ou Comptes de marque, et Google Takeout génère uniquement un fichier CSV sans bouton d'importation. SubCaravan comble ce manque directement dans votre navigateur, quelle que soit la langue de votre interface YouTube, avec détection intelligente des doublons et gestion automatique des limites quotidiennes.

FONCTIONNALITÉS CLÉS
• Capture complète des abonnements : récupère toutes les chaînes de votre session YouTube active, y compris les Comptes de marque, dans n'importe quelle langue.
• Smart Diff et sélection précise : recherchez, filtrez et comparez n'importe quelle liste avec votre compte de destination afin d'ignorer automatiquement les chaînes déjà suivies.
• Import Google Takeout universel et export portable : glissez-déposez n'importe quelle archive .zip Google Takeout (quelle que soit la langue du compte), subscriptions.csv, .json ou .opml, ou collez des liens de chaînes. Exportez vos listes en CSV, JSON ou flux RSS OPML pour vos lecteurs RSS, NewPipe ou Grayjay.
• Cadence adaptative et reprise sur plusieurs jours : espace les requêtes en douceur, met automatiquement en pause en cas de limite quotidienne YouTube, conserve la file restante et vous avertit dès la reprise possible.
• Synchronisation de la cloche de notification : conservez le réglage d'origine de chaque chaîne ou appliquez Toutes, Personnalisées ou Aucune.
• Désabonnement en masse sécurisé : demande une confirmation explicite et enregistre automatiquement une sauvegarde locale avant toute suppression.
• Rapports détaillés et relance en un clic : consultez les chaînes réussies, ignorées ou échouées, exportez un rapport CSV et relancez les erreurs en un clic.

IDÉAL POUR
• Migrer vos chaînes entre compte personnel, compte professionnel ou Compte de marque sans tout refaire à la main
• Importer un fichier subscriptions.csv ou .zip issu de Google Takeout vers un nouveau compte
• Exporter vos abonnements YouTube en OPML (RSS), CSV ou JSON
• Nettoyer des centaines de chaînes inactives en masse avec sauvegarde automatique

MODE D'EMPLOI
1. Connectez-vous à votre compte YouTube source et cliquez sur l'icône SubCaravan pour ouvrir le panneau latéral.
2. Cliquez sur « Récupérer les abonnements du compte actif » ou déposez un fichier .zip, .csv ou .opml Google Takeout.
3. Passez sur votre compte YouTube de destination, cliquez sur « Comparer avec le compte actif » pour ne garder que les nouvelles chaînes, puis vérifiez votre sélection.
4. Choisissez une cadence sécurisée et lancez le transfert. Vous pouvez changer d'onglet pendant que SubCaravan travaille en arrière-plan.

CONFIDENTIALITÉ & ASSISTANCE
SubCaravan ne collecte aucune donnée personnelle, n'inclut aucun outil de suivi et n'envoie rien vers des serveurs externes. Tout reste stocké localement sur votre appareil.
Un bug ou une suggestion ? Écrivez à zikrurridhoafwani@outlook.com ou ouvrez un ticket sur https://github.com/afwaniridho/subcaravan/issues. Si SubCaravan vous a fait gagner du temps, une note rapide aide d'autres utilisateurs à le découvrir !

MENTION LÉGALE
SubCaravan est un projet open source indépendant, non affilié à, non approuvé par et non sponsorisé par Google LLC ou YouTube. YouTube™ est une marque déposée de Google LLC.
```

---

### Japanese (`ja`) — Detailed Description
```text
YouTube™ の登録チャンネルを別アカウントへ数分で移行・バックアップ・出力・一括解除できる、無料・オープンソース・完全ローカル動作のブラウザ拡張機能です。APIキーや複雑なOAuth設定は一切不要です。

SUBCARAVAN が選ばれる理由
YouTube には個人アカウント・仕事用アカウント・ブランドアカウント間で登録チャンネルを移行する公式機能がなく、Google Takeout で書き出した CSV ファイルを直接インポートする仕組みもありません。SubCaravan はブラウザ内で完結し、日本語を含むあらゆる言語の YouTube UI・Google Takeout ファイルに対応します。

主な機能
• 登録チャンネルの一括取得 — 現在ログイン中の YouTube アカウント（ブランドアカウント対応）の登録チャンネルを、言語を問わず高速に全件取得します。
• スマート差分比較（Smart Diff）— 移行先アカウントと自動比較し、すでに登録済みのチャンネルをスキップ。検索や絞り込みで必要なチャンネルだけ選べます。
• Google Takeout 対応の汎用インポート＆エクスポート — 日本語を含む全言語の Google Takeout の .zip アーカイブ、subscriptions.csv、.json、.opml のドラッグ＆ドロップに対応。いつでも CSV・JSON・RSS対応 OPML 形式（NewPipe・Grayjay・各種RSSリーダー対応）で書き出せます。
• 安全な自動ペース調整＆複数日レジューム — YouTube の1日あたりの登録上限を検知すると自動で一時停止し、残りのキューをローカル保存。再開可能になると通知でお知らせします。
• 通知ベル設定の引き継ぎ — 移行元チャンネルの通知設定を引き継ぐか、「すべて」「カスタマイズ」「なし」を一括適用できます。
• 安全な一括登録解除 — 実行前に確認ダイアログを表示し、解除前のバックアップスナップショットを自動でローカル保存します。
• 実行レポート＆ワンクリック再試行 — 成功・スキップ・失敗の内訳を確認し、CSV出力や失敗チャンネルのみの再実行がワンクリックで行えます。

こんな方におすすめ
• 個人アカウント・仕事用アカウント・ブランドアカウント間で登録チャンネルをまとめて引っ越したい方
• Google Takeout の subscriptions.csv や .zip を新しいアカウントにインポートしたい方
• 登録チャンネルを RSS リーダー用の OPML や CSV/JSON でバックアップしたい方
• 増えすぎた登録チャンネルをバックアップを残したまま安全に一括解除したい方

使い方
1. 移行元の YouTube アカウントにログインし、ツールバーの SubCaravan アイコンをクリックしてサイドパネルを開きます。
2. 「使用中のアカウントから取得」をクリックするか、Google Takeout の .zip / .csv / .opml ファイルをドロップします。
3. 移行先の YouTube アカウントに切り替え、「使用中のアカウントと比較」をクリックして未登録チャンネルのみを選択します。
4. ペースを選んで「登録を開始」をクリックします。別タブで作業していてもバックグラウンドで安全に処理が進みます。

プライバシーとサポート
SubCaravan は個人データを一切収集せず、アクセス解析や外部サーバーへの送信も行いません。すべてのデータは端末内のローカルストレージのみに保存されます。
不具合の報告やご要望は zikrurridhoafwani@outlook.com または https://github.com/afwaniridho/subcaravan/issues までお寄せください。お役に立ちましたら、ぜひ評価をお願いいたします。

免責事項
SubCaravan は独立したオープンソースプロジェクトであり、Google LLC または YouTube との提携・承認・後援関係はありません。YouTube™ は Google LLC の商標です。
```

---

### Korean (`ko`) — Detailed Description
```text
YouTube™ 구독 채널을 다른 계정으로 몇 분 만에 안전하게 이전, 백업, 내보내기 및 일괄 구독 취소하세요. 무료 오픈소스이며 API 키 설정이나 외부 서버 전송 없이 100% 로컬에서 동작합니다.

SUBCARAVAN을 선택하는 이유
YouTube는 개인 계정, 업무용 계정, 브랜드 계정 간에 구독 목록을 옮기는 기본 기능을 제공하지 않으며, Google Takeout으로 받은 CSV 파일도 다시 불러올 수 없습니다. SubCaravan은 한국어를 포함한 모든 YouTube 언어 환경과 다국어 Google Takeout 파일을 지원하며, 중복 건너뛰기와 일일 제한 자동 일시정지 기능까지 브라우저 안에서 깔끔하게 해결합니다.

주요 기능
• 전체 구독 채널 자동 수집 — 브랜드 계정을 포함해 현재 로그인된 YouTube 계정의 모든 구독 채널을 인터페이스 언어와 상관없이 빠르게 불러옵니다.
• 스마트 비교(Smart Diff) 및 선택 정리 — 대상 계정과 자동으로 비교해 이미 구독 중인 채널을 건너뛰고, 검색과 필터로 원하는 채널만 골라 이전할 수 있습니다.
• Google Takeout 통합 가져오기 및 내보내기 — 계정 언어와 무관하게 Google Takeout .zip 압축 파일, subscriptions.csv, .json, .opml 파일을 끌어다 놓거나 채널 링크를 붙여넣을 수 있습니다. RSS 리더, NewPipe, Grayjay용 OPML 및 CSV/JSON 백업 내보내기도 지원합니다.
• 안전한 속도 조절 및 이어하기 — 안정적인 간격으로 요청을 처리하며 YouTube 일일 구독 제한에 도달하면 자동 일시정지 후 남은 목록을 저장하고, 재개 가능 시 알림을 보냅니다.
• 알림 종 설정 동기화 — 기존 계정의 알림 설정을 그대로 유지하거나 전체, 맞춤설정, 없음으로 일괄 지정할 수 있습니다.
• 안전한 일괄 구독 취소 — 실행 전 확인 창을 띄우고 제거 직전 로컬 백업 스냅샷을 자동 저장해 언제든 복구할 수 있습니다.
• 실행 결과 리포트 및 원클릭 재시도 — 성공·건너뜀·실패 내역을 CSV로 저장하고 실패한 채널만 한 번에 다시 시도할 수 있습니다.

이런 분께 추천합니다
• 개인 계정, 업무 계정, 브랜드 계정으로 구독 채널을 한 번에 옮기고 싶은 분
• Google Takeout의 subscriptions.csv 또는 .zip 백업을 새 계정에 가져오고 싶은 분
• YouTube 구독 목록을 RSS OPML, CSV, JSON 파일로 안전하게 보관하고 싶은 분
• 안 보는 수백 개의 채널을 백업과 함께 안전하게 일괄 구독 취소하고 싶은 분

사용 방법
1. 원본 YouTube 계정에 로그인한 뒤 SubCaravan 아이콘을 눌러 사이드 패널을 엽니다.
2. ‘현재 계정에서 불러오기’를 클릭하거나 Google Takeout .zip / .csv / .opml 파일을 드롭합니다.
3. 대상 YouTube 계정으로 전환한 후 ‘현재 계정과 비교’를 눌러 새 채널만 자동으로 선택합니다.
4. 속도 프리셋을 고르고 ‘구독 시작’을 누르세요. 다른 탭에서 웹 서핑을 해도 백그라운드에서 안전하게 진행됩니다.

개인정보 보호 및 지원
SubCaravan은 어떠한 개인정보도 수집하지 않으며 분석 도구나 외부 서버를 사용하지 않습니다. 모든 스냅샷과 작업 기록은 기기 내부에만 저장됩니다.
버그 제보나 기능 제안은 zikrurridhoafwani@outlook.com 또는 https://github.com/afwaniridho/subcaravan/issues로 남겨주세요. 도움이 되셨다면 짧은 리뷰가 큰 힘이 됩니다!

면책 조항
SubCaravan은 독립적인 오픈소스 프로젝트이며 Google LLC 또는 YouTube와 제휴, 보증 또는 후원 관계가 없습니다. YouTube™는 Google LLC의 상표입니다.
```

---

### Simplified Chinese (`zh_CN`) — Detailed Description
```text
几分钟内跨账号转移、备份、导出和批量管理你的 YouTube™ 订阅频道——免费、开源、100% 本地运行，无需配置 Google Cloud API 密钥或 OAuth。

为什么选择 SUBCARAVAN
YouTube 官方没有提供在不同个人账号、工作账号或品牌账号之间转移订阅的功能，Google Takeout 也只能导出静态 CSV 文件而无法重新导入。SubCaravan 直接在你的浏览器内完成全部流程，支持任意语言的 YouTube 界面与本地化 Takeout 压缩包，内置智能去重与限流保护。

核心功能
• 一键抓取全部订阅：快速获取当前登录 YouTube 账号（含品牌账号 Brand Account）的全部订阅频道，不受界面语言限制。
• 智能对比（Smart Diff）与筛选：将备份或导入列表与目标账号对比，自动跳过已订阅频道，支持搜索与精细勾选。
• 通用 Google Takeout 导入与多格式导出：直接拖入任意语言账号导出的 Google Takeout .zip 压缩包、subscriptions.csv、.json 或 .opml 文件，也支持粘贴频道链接；随时导出 CSV、JSON 或标准 RSS OPML 订阅源（兼容 RSS 阅读器、NewPipe 与 Grayjay）。
• 自适应限速与跨天断点续传：安全控制请求节奏，触发 YouTube 每日订阅上限时自动暂停并保存剩余队列，冷却结束后发送通知提醒继续。
• 通知铃铛同步：转移时可同步原账号的频道通知设置，或统一设为全部、个性化或无通知。
• 安全批量取消订阅：执行前需明确确认，并自动保存取消前的本地备份快照，误操作也可随时恢复。
• 完整运行报告与一键重试：每次任务结束后可查看成功、跳过与失败明细，导出 CSV 报告并一键重试失败项。

适用场景
• 在个人号、工作号或品牌账号之间迁移上百个 YouTube 订阅频道
• 将 Google Takeout 导出的 subscriptions.csv 或 .zip 文件导入新账号
• 将 YouTube 订阅导出为 RSS OPML、CSV 或 JSON 本地备份
• 安全清理大量不再观看的频道，同时保留完整恢复快照

使用步骤
1. 登录源 YouTube 账号，点击工具栏中的 SubCaravan 图标打开侧边栏（或展开完整工作区）。
2. 点击“获取当前账号的订阅”，或拖入 Google Takeout .zip / .csv / .opml 文件。
3. 切换到目标 YouTube 账号，点击“与当前账号对比”以自动筛选未订阅频道。
4. 选择安全节奏并点击“开始订阅”，切换标签页也不会中断后台进度。

隐私与支持
SubCaravan 不收集任何个人数据，无统计追踪，也不会将数据上传至任何外部服务器，所有快照与队列均仅保存在你的本地浏览器中。
反馈问题或建议请发邮件至 zikrurridhoafwani@outlook.com 或前往 https://github.com/afwaniridho/subcaravan/issues。如果 SubCaravan 帮到了你，欢迎留下好评支持！

免责声明
SubCaravan 是一个独立的开源项目，与 Google LLC 或 YouTube 无任何关联、认可或赞助关系。YouTube™ 是 Google LLC 的商标。
```

---

### Indonesian (`id`) — Detailed Description
```text
Pindahkan, cadangkan, ekspor, dan kelola daftar subscription YouTube™ antar akun dalam hitungan menit — gratis, open-source, 100% lokal di browser, tanpa setup API key atau OAuth.

KENAPA SUBCARAVAN
YouTube tidak menyediakan fitur bawaan untuk memindahkan subscription antar akun pribadi, akun kerja, atau Brand Account — sementara Google Takeout hanya mengekspor file CSV tanpa tombol impor. SubCaravan menyelesaikan masalah ini langsung di browser Anda, mendukung semua bahasa YouTube, melewati channel duplikat otomatis, dan aman dari batas harian YouTube.

FITUR UTAMA
• Ambil semua subscription otomatis — membaca seluruh channel dari akun YouTube aktif Anda, termasuk Brand Account, dalam bahasa antarmuka apa pun.
• Smart Diff & pilih selektif — cari, filter, dan bandingkan daftar tersimpan dengan akun tujuan agar channel yang sudah di-subscribe otomatis dilewati.
• Impor Google Takeout universal & ekspor fleksibel — tarik dan lepas file .zip Google Takeout (bahasa akun apa pun), subscriptions.csv, .json, atau .opml, atau tempel tautan channel. Ekspor cadangan ke CSV, JSON, atau feed RSS OPML kapan saja untuk pembaca RSS, NewPipe, atau Grayjay.
• Pengatur kecepatan adaptif & lanjutkan lintas hari — memberi jeda aman antar permintaan, otomatis berhenti sementara jika terkena batas harian YouTube, menyimpan antrean tersisa, dan memberi notifikasi saat siap dilanjutkan.
• Sinkronisasi lonceng notifikasi — ikuti pengaturan lonceng dari akun asal atau atur semua channel ke Semua, Dipersonalisasi, atau Tidak Ada.
• Unsubscribe massal yang aman — meminta konfirmasi terlebih dahulu dan otomatis menyimpan cadangan lokal (Pre-Unsubscribe Backup) sebelum menghapus channel apa pun.
• Laporan lengkap & coba ulang 1 klik — lihat ringkasan berhasil, dilewati, atau gagal, ekspor laporan CSV, dan ulangi item gagal dalam satu klik.

COCOK UNTUK
• Pindah akun YouTube pribadi, kantor, atau Brand Account tanpa subscribe ulang satu per satu
• Mengimpor file subscriptions.csv atau .zip dari Google Takeout ke akun baru
• Mengekspor daftar subscription YouTube ke format RSS OPML, CSV, atau JSON
• Membersihkan ratusan channel tidak aktif secara massal dengan cadangan otomatis

CARA PAKAI
1. Masuk ke akun YouTube asal lalu klik ikon SubCaravan untuk membuka Side Panel.
2. Klik “Ambil dari akun aktif” atau seret file .zip / .csv / .opml dari Google Takeout.
3. Ganti ke akun YouTube tujuan, klik “Bandingkan dengan akun aktif” agar hanya channel baru yang dipilih, lalu periksa daftarnya.
4. Pilih kecepatan aman lalu klik “Mulai berlangganan”. Anda bisa berpindah tab seperti biasa saat proses berjalan di latar belakang.

PRIVASI & DUKUNGAN
SubCaravan tidak mengumpulkan data pribadi, tanpa pelacakan, dan tidak pernah mengirim data ke server eksternal. Semua snapshot dan antrean tersimpan lokal di perangkat Anda.
Menemukan bug atau punya saran? Hubungi zikrurridhoafwani@outlook.com atau buat issue di https://github.com/afwaniridho/subcaravan/issues. Jika SubCaravan membantu Anda, ulasan singkat Anda sangat membantu orang lain menemukannya!

PENAFIAN
SubCaravan adalah proyek open-source independen dan tidak berafiliasi, didukung, atau disponsori oleh Google LLC maupun YouTube. YouTube™ adalah merek dagang milik Google LLC.
```

---

### Turkish (`tr`) — Detailed Description
```text
YouTube™ kanal aboneliklerinizi hesaplar arasında dakikalar içinde aktarın, yedekleyin, dışa aktarın ve toplu olarak yönetin — ücretsiz, açık kaynaklı, %100 yerel ve API anahtarı veya OAuth kurulumu gerektirmez.

NEDEN SUBCARAVAN
YouTube, kişisel hesaplar, iş hesapları veya Marka Hesapları arasında abonelik taşımak için yerleşik bir araç sunmaz; Google Takeout ise yalnızca içe aktarma düğmesi olmayan statik bir CSV dosyası verir. SubCaravan bu süreci tamamen tarayıcınız içinde, tüm YouTube dilleriyle uyumlu, yinelenen kanalları otomatik atlayan ve günlük limitleri gözeten akıllı yapısıyla çözer.

ÖNE ÇIKAN ÖZELLİKLER
• Eksiksiz abonelik yakalama — Marka Hesapları dahil aktif YouTube oturumunuzdaki tüm kanalları arayüz dilinden bağımsız olarak saniyeler içinde toplar.
• Akıllı Karşılaştırma (Smart Diff) ve seçici aktarım — kayıtlı listenizi hedef hesabınızla karşılaştırarak zaten abone olduğunuz kanalları otomatik olarak atlar.
• Evrensel Google Takeout içe ve dışa aktarımı — hesap dili ne olursa olsun herhangi bir Google Takeout .zip arşivini, subscriptions.csv, .json veya .opml dosyasını sürükleyip bırakın ya da kanal bağlantıları yapıştırın. Dilediğiniz zaman RSS okuyucular, NewPipe veya Grayjay için CSV, JSON ya da RSS uyumlu OPML dışa aktarın.
• Uyarlanabilir hız kontrolü ve kaldığı yerden devam — istekleri güvenli aralıklarla gönderir, YouTube günlük abonelik sınırına ulaşılırsa otomatik duraklatır, kalan kuyruğu kaydeder ve devam etmeye hazır olduğunda bildirim gönderir.
• Bildirim zili eşitleme — kaynak hesaptaki zil tercihlerini koruyun veya aktarılan kanalları Tümü, Kişiselleştirilmiş ya da Hiçbiri olarak ayarlayın.
• Güvenli toplu abonelikten çıkma — açık onay ister ve herhangi bir kanalı kaldırmadan önce yerel bir yedekleme anlık görüntüsü (Pre-Unsubscribe Backup) oluşturur.
• Kalıcı raporlar ve tek tıkla yeniden deneme — başarılı, atlanan ve başarısız kanalları inceleyin, CSV raporu indirin ve hatalı öğeleri tek tıkla yeniden deneyin.

KİMLER İÇİN İDEAL
• Kişisel, iş veya Marka Hesabı arasında kanalları tek tek aramadan taşımak isteyenler
• Google Takeout subscriptions.csv veya .zip yedeğini yeni bir YouTube hesabına aktarmak isteyenler
• YouTube aboneliklerini RSS OPML, CSV veya JSON olarak yedeklemek isteyenler
• Yüzlerce pasif kanaldan otomatik yedek güvencesiyle toplu olarak çıkmak isteyenler

NASIL KULLANILIR
1. Kaynak YouTube hesabınızda oturum açın ve yan paneli açmak için SubCaravan simgesine tıklayın.
2. “Etkin hesaptan al” düğmesine tıklayın veya bir Google Takeout .zip / .csv / .opml dosyası bırakın.
3. Hedef YouTube hesabınıza geçin, yalnızca yeni kanalları seçmek için “Etkin hesapla karşılaştır” düğmesine tıklayın ve seçiminizi gözden geçirin.
4. Güvenli bir hız ön ayarı seçip “Abonelikleri başlat” düğmesine tıklayın. SubCaravan arka planda çalışırken diğer sekmelerde gezinmeye devam edebilirsiniz.

GİZLİLİK VE DESTEK
SubCaravan hiçbir kişisel veri toplamaz, analitik içermez ve verilerinizi harici sunuculara göndermez. Tüm yedekler ve kuyruk bilgileri yalnızca cihazınızda saklanır.
Hata bildirimi veya önerileriniz için zikrurridhoafwani@outlook.com adresine yazabilir ya da https://github.com/afwaniridho/subcaravan/issues üzerinden kayıt açabilirsiniz. SubCaravan size zaman kazandırdıysa kısa bir değerlendirme başkalarının da onu keşfetmesine yardımcı olur!

YASAL UYARI
SubCaravan bağımsız, açık kaynaklı bir projedir; Google LLC veya YouTube ile bağlantılı değildir, onlar tarafından onaylanmamış veya desteklenmemiştir. YouTube™, Google LLC'nin ticari markasıdır.
```

---

### Italian (`it`) — Detailed Description
```text
Trasferisci le iscrizioni a YouTube™ da un account all’altro con SubCaravan.

Salva le iscrizioni di un account personale o del brand in qualsiasi lingua oppure importa un archivio Google Takeout. Confronta gli elenchi, esporta copie in CSV, JSON o OPML oppure annulla più iscrizioni insieme, direttamente nel browser.

Guida rapida
1. Accedi a YouTube con l’account di origine e fai clic su “Acquisisci account attivo” oppure trascina un file .zip, .csv o .opml di Google Takeout.
2. Passa all’account YouTube di destinazione e fai clic su “Confronta con l’account attivo” per saltare i duplicati. Poi avvia il trasferimento in background.

Puoi scegliere quali canali trasferire, mantenere le impostazioni delle notifiche e riprovare in caso di errore. Prima di annullare più iscrizioni, SubCaravan ti chiede conferma e salva automaticamente una copia di sicurezza.

SubCaravan funziona in locale nel browser. Non raccoglie elenchi di canali, credenziali o dati di utilizzo.

Gratuito e open source · Indipendente da Google LLC e YouTube.
YouTube™ è un marchio di Google LLC.
```

---

### Dutch (`nl`) — Detailed Description
```text
Met SubCaravan zet je je YouTube™-abonnementen over naar een ander account.

Sla abonnementen van een persoonlijk account of merkaccount op in elke taal of importeer een Google Takeout-archief. Vergelijk lijsten, exporteer back-ups als CSV, JSON of OPML of zeg meerdere abonnementen tegelijk op, allemaal in je browser.

Snel aan de slag
1. Log op YouTube in met je bronaccount en klik op ‘Abonnementen van actief account ophalen’ of sleep een .zip-, .csv- of .opml-bestand uit Google Takeout naar het importvak.
2. Schakel over naar je YouTube-doelaccount en klik op ‘Vergelijken met actief account’ om dubbele abonnementen over te slaan. Start daarna de overdracht op de achtergrond.

Kies zelf welke kanalen je wilt meenemen en of je de meldingsinstellingen per kanaal wilt behouden. In het overzicht zie je wat er is gelukt en kun je mislukte acties opnieuw proberen. Als je meerdere abonnementen opzegt, vraagt SubCaravan eerst om bevestiging en maakt het automatisch een back-up.

SubCaravan werkt lokaal in je browser en verzamelt geen kanaallijsten, inloggegevens of gebruiksstatistieken.

Gratis en opensource · Onafhankelijk van Google LLC en YouTube.
YouTube™ is een handelsmerk van Google LLC.
```

---

### Polish (`pl`) — Detailed Description
```text
Przenieś subskrypcje YouTube™ na inne konto za pomocą SubCaravan.

Zapisz subskrypcje z konta osobistego lub konta marki w dowolnym języku albo zaimportuj archiwum Google Takeout. Porównuj listy, eksportuj kopie w formacie CSV, JSON lub OPML albo anuluj wiele subskrypcji naraz. Wszystko w przeglądarce.

Szybki start
1. Zaloguj się w YouTube na konto źródłowe i kliknij „Pobierz z aktywnego konta” albo przeciągnij plik .zip, .csv lub .opml z Google Takeout.
2. Przełącz się na docelowe konto YouTube i kliknij „Porównaj z aktywnym kontem”, aby pominąć duplikaty. Następnie rozpocznij przenoszenie w tle.

Wybierz kanały do przeniesienia i zdecyduj, czy zachować ich ustawienia powiadomień. W raporcie sprawdzisz wyniki i ponowisz nieudane próby. Zanim zbiorczo anulujesz subskrypcje, SubCaravan poprosi o potwierdzenie i automatycznie utworzy kopię zapasową.

SubCaravan działa lokalnie w przeglądarce. Nie zbiera list kanałów, danych logowania ani statystyk użytkowania.

Bezpłatne narzędzie z otwartym kodem źródłowym · Niezależne od Google LLC i YouTube.
YouTube™ jest znakiem towarowym firmy Google LLC.
```

---

### Russian (`ru`) — Detailed Description
```text
Перенесите подписки YouTube™ из одного аккаунта в другой с помощью SubCaravan.

Сохраните подписки личного аккаунта или аккаунта бренда на любом языке либо импортируйте архив Google Takeout. Сравнивайте списки, экспортируйте копии в CSV, JSON или OPML и отписывайтесь сразу от нескольких каналов прямо в браузере.

Быстрый старт
1. Войдите в исходный аккаунт YouTube и нажмите «Загрузить из активного аккаунта» или перетащите файл .zip, .csv или .opml из Google Takeout.
2. Переключитесь на целевой аккаунт YouTube и нажмите «Сравнить с активным аккаунтом», чтобы пропустить дубликаты. Затем запустите перенос в фоновом режиме.

Выберите каналы для переноса и решите, сохранять ли настройки уведомлений для каждого из них. В отчёте можно посмотреть результаты и повторить неудачные попытки. Перед массовой отпиской SubCaravan запросит подтверждение и автоматически создаст резервную копию.

SubCaravan работает локально в браузере. Он не собирает списки каналов, данные для входа и статистику использования.

Бесплатный проект с открытым исходным кодом · Не связан с Google LLC или YouTube.
YouTube™ — товарный знак компании Google LLC.
```

---

### Arabic (`ar`) — Detailed Description
```text
انقل اشتراكاتك في YouTube™ من حساب إلى آخر باستخدام SubCaravan.

احفظ اشتراكات حساب شخصي أو حساب علامة تجارية بأي لغة، أو استورد أرشيف Google Takeout. يمكنك مقارنة القوائم وتصدير نسخ بصيغ CSV وJSON وOPML أو إلغاء عدة اشتراكات دفعة واحدة، وكل ذلك داخل المتصفح.

دليل البدء السريع
1. سجّل الدخول إلى YouTube بالحساب المصدر وانقر على «جلب اشتراكات الحساب النشط»، أو أفلت ملفًا من Google Takeout بصيغة ‎.zip أو ‎.csv أو ‎.opml.
2. انتقل إلى حساب YouTube الوجهة وانقر على «مقارنة مع الحساب النشط» لتخطّي الاشتراكات المكررة. ثم ابدأ النقل في الخلفية.

اختر القنوات التي تريد نقلها وحدد ما إذا كنت تريد الاحتفاظ بإعدادات الإشعارات لكل قناة. يمكنك مراجعة النتائج في التقرير وإعادة محاولة العمليات التي تعذّر إكمالها. قبل إلغاء عدة اشتراكات معًا، يطلب منك SubCaravan التأكيد ويحفظ نسخة احتياطية تلقائيًا.

يعمل SubCaravan محليًا في متصفحك. ولا يجمع قوائم قنواتك أو بيانات تسجيل الدخول أو إحصاءات الاستخدام.

مجاني ومفتوح المصدر · مستقل عن Google LLC وYouTube.
YouTube™ علامة تجارية مملوكة لشركة Google LLC.
```

---

### Hindi (`hi`) — Detailed Description
```text
SubCaravan की मदद से YouTube™ की सदस्यताएँ एक खाते से दूसरे खाते में ले जाएँ।

किसी भी भाषा में निजी या ब्रैंड खाते की सदस्यताएँ सेव करें या Google Takeout का आर्काइव इंपोर्ट करें। सूचियों की तुलना करें, CSV, JSON या OPML में बैकअप एक्सपोर्ट करें या एक साथ कई चैनल की सदस्यता छोड़ें। सब कुछ अपने ब्राउज़र में करें।

शुरू करने का आसान तरीका
1. जिस खाते से सदस्यताएँ लेनी हैं उससे YouTube में साइन इन करें और “चालू खाते से सदस्यताएँ पाएँ” पर क्लिक करें। आप Google Takeout की .zip, .csv या .opml फ़ाइल भी यहाँ छोड़ सकते हैं।
2. जिस खाते में सदस्यताएँ जोड़नी हैं उस पर जाएँ और डुप्लिकेट छोड़ने के लिए “चालू खाते से तुलना करें” पर क्लिक करें। फिर बैकग्राउंड में ट्रांसफ़र शुरू करें।

चुनें कि किन चैनलों की सदस्यता लेनी है और क्या हर चैनल की सूचनाओं की सेटिंग बनाए रखनी है। रिपोर्ट में नतीजे देखें और जिन चैनलों की सदस्यता नहीं ली जा सकी उनके लिए फिर से कोशिश करें। कई चैनलों की सदस्यता एक साथ छोड़ने से पहले SubCaravan आपसे पुष्टि माँगता है और अपने आप बैकअप बना लेता है।

SubCaravan आपके ब्राउज़र में ही चलता है। यह चैनल की सूचियाँ, साइन इन की जानकारी या इस्तेमाल के आँकड़े इकट्ठा नहीं करता।

मुफ़्त और ओपन सोर्स · Google LLC या YouTube से संबद्ध नहीं है।
YouTube™, Google LLC का ट्रेडमार्क है।
```

---

### Traditional Chinese (`zh_TW`) — Detailed Description
```text
使用 SubCaravan，將 YouTube™ 訂閱清單轉移到另一個帳戶。

不論介面語言為何，都能儲存個人帳戶或品牌帳戶的訂閱清單，或匯入 Google Takeout 封存檔。直接在瀏覽器中比對清單、匯出 CSV、JSON 或 OPML 備份，或一次取消訂閱多個頻道。

快速入門
1. 使用來源帳戶登入 YouTube，按一下「擷取目前帳戶的訂閱清單」，或拖曳 Google Takeout 的 .zip、.csv 或 .opml 檔案到匯入區。
2. 切換到目標 YouTube 帳戶，按一下「與目前帳戶比對」略過重複項目，然後開始在背景轉移。

你可以挑選要轉移的頻道，並決定是否保留各頻道的通知設定。透過報告查看結果，針對失敗的項目重試。批次取消訂閱前，SubCaravan 會先請你確認，並自動備份清單。

SubCaravan 在瀏覽器本機執行，不會收集你的頻道清單、登入憑證或使用統計資料。

免費開放原始碼工具 · 與 Google LLC 或 YouTube 無從屬關係。
YouTube™ 是 Google LLC 的商標。
```

---

### Vietnamese (`vi`) — Detailed Description
```text
Dùng SubCaravan để chuyển danh sách kênh đã đăng ký trên YouTube™ sang tài khoản khác.

Lưu danh sách kênh đăng ký từ tài khoản cá nhân hoặc Tài khoản thương hiệu ở bất kỳ ngôn ngữ nào, hoặc nhập tệp lưu trữ Google Takeout. So sánh danh sách, xuất bản sao lưu CSV, JSON hoặc OPML hay hủy đăng ký hàng loạt ngay trong trình duyệt.

Hướng dẫn nhanh
1. Đăng nhập YouTube bằng tài khoản nguồn và nhấp vào “Lấy kênh từ tài khoản đang dùng” hoặc thả tệp .zip, .csv hay .opml từ Google Takeout vào đây.
2. Chuyển sang tài khoản YouTube đích rồi nhấp vào “So sánh với tài khoản đang dùng” để bỏ qua các kênh trùng lặp. Sau đó, bắt đầu chuyển trong nền.

Bạn có thể chọn kênh cần chuyển và quyết định có giữ chế độ thông báo của từng kênh hay không. Hãy xem kết quả trong báo cáo và thử lại những mục chưa thành công. Trước khi hủy đăng ký hàng loạt, SubCaravan sẽ yêu cầu bạn xác nhận và tự động tạo bản sao lưu.

SubCaravan chạy cục bộ trong trình duyệt và không thu thập danh sách kênh, thông tin đăng nhập hay dữ liệu sử dụng.

Miễn phí và mã nguồn mở · Độc lập với Google LLC và YouTube.
YouTube™ là nhãn hiệu của Google LLC.
```

---

### Thai (`th`) — Detailed Description
```text
ใช้ SubCaravan ย้ายช่องที่ติดตามใน YouTube™ ไปยังอีกบัญชีหนึ่ง

บันทึกรายชื่อช่องที่ติดตามจากบัญชีส่วนตัวหรือบัญชีแบรนด์ได้ทุกภาษา หรือนำเข้าไฟล์จาก Google Takeout เปรียบเทียบรายการ ส่งออกข้อมูลสำรองเป็น CSV, JSON หรือ OPML หรือเลิกติดตามหลายช่องพร้อมกันได้ในเบราว์เซอร์

เริ่มต้นใช้งาน
1. ลงชื่อเข้าใช้ YouTube ด้วยบัญชีต้นทางแล้วคลิก “ดึงข้อมูลจากบัญชีที่ใช้อยู่” หรือลากไฟล์ .zip, .csv หรือ .opml จาก Google Takeout มาวาง
2. สลับไปยังบัญชี YouTube ปลายทางแล้วคลิก “เปรียบเทียบกับบัญชีที่ใช้อยู่” เพื่อข้ามช่องที่ซ้ำ จากนั้นเริ่มย้ายในเบื้องหลัง

เลือกช่องที่ต้องการย้ายและกำหนดว่าจะเก็บการตั้งค่าการแจ้งเตือนของแต่ละช่องไว้หรือไม่ คุณตรวจสอบผลในรายงานและลองอีกครั้งเฉพาะรายการที่ไม่สำเร็จได้ ก่อนเลิกติดตามหลายช่องพร้อมกัน SubCaravan จะขอให้คุณยืนยันและสำรองข้อมูลให้โดยอัตโนมัติ

SubCaravan ทำงานในเบราว์เซอร์บนอุปกรณ์ของคุณ โดยไม่เก็บรายชื่อช่อง ข้อมูลเข้าสู่ระบบ หรือสถิติการใช้งาน

ใช้ฟรีและเป็นโอเพนซอร์ส · ไม่เกี่ยวข้องกับ Google LLC หรือ YouTube
YouTube™ เป็นเครื่องหมายการค้าของ Google LLC
```

---

## 3. Chrome Web Store — Graphic Assets Tab

All store graphics are generated via `pnpm run store-assets` in exact CWS pixel dimensions and **24-bit opaque RGB PNG** (zero alpha channel) on all screenshots and promotional tiles. Upload screenshots in the numbered order below:

| CWS Field | Dimensions & Format | Ready File |
| :--- | :--- | :--- |
| **Store Icon** *(Required)* | `128×128` PNG | `store-assets/store-icon-128x128.png` |
| **Screenshot 1** *(Required)* | `1280×800` 24-bit RGB PNG | `store-assets/screenshot-1-transfer-smart-diff.png` |
| **Screenshot 2** *(Recommended)* | `1280×800` 24-bit RGB PNG | `store-assets/screenshot-2-takeout-opml.png` |
| **Screenshot 3** *(Recommended)* | `1280×800` 24-bit RGB PNG | `store-assets/screenshot-3-background-queue.png` |
| **Screenshot 4** *(Optional)* | `1280×800` 24-bit RGB PNG | `store-assets/screenshot-4-bulk-unsubscribe-bells.png` |
| **Screenshot 5** *(Optional)* | `1280×800` 24-bit RGB PNG | `store-assets/screenshot-5-privacy-local.png` |
| **Small Promo Tile** *(Recommended)* | `440×280` 24-bit RGB PNG | `store-assets/promo-small-440x280.png` |
| **Marquee Promo Tile** *(Optional)* | `1400×560` 24-bit RGB PNG | `store-assets/promo-marquee-1400x560.png` |
| **YouTube Promo Video** *(High Impact)* | 20–30s 1080p YouTube URL | Open the side panel → Capture active account → Switch accounts → Compare with active account → Continue → Start subscribing |

---

## 4. Chrome Web Store — Privacy Practices Tab

### Single Purpose Description
```text
Transfer, back up, export, and bulk manage YouTube channel subscriptions locally across accounts inside the browser.
```

### Permissions Justification

| Permission | Type | Copy-Paste Justification |
| :--- | :--- | :--- |
| `storage` | `permissions` | Stores user-saved subscription snapshots, transfer queue progress, run history reports, appearance/pacing preferences, and the local rating-banner dismissal state strictly on the user's device. |
| `tabs` | `permissions` | Locates an open YouTube tab to detect the currently active channel and dispatch user-initiated subscription collection or transfer actions, or opens YouTube, the Full Workspace tab, or the one-time Welcome guide on first install. |
| `alarms` | `permissions` | Schedules periodic watchdog checks to resume multi-batch transfers reliably and triggers cooldown-complete reminders after YouTube daily rate limits lift. |
| `notifications` | `permissions` | Displays desktop notifications when a background subscription transfer finishes or pauses for a YouTube rate-limit cooldown. |
| `sidePanel` | `permissions` | Displays SubCaravan in Chrome's persistent Side Panel alongside YouTube so long-running transfers and Takeout file imports are never interrupted by popup focus loss. |
| `https://www.youtube.com/*` | `host_permissions` | Allows SubCaravan to read the signed-in user's subscription list and perform user-initiated subscribe, unsubscribe, and notification bell updates directly on YouTube. |

### Remote Code
- **Are you using remote code?** `No`
- **Justification:** All JavaScript, CSS, and static assets are bundled inside the extension package at build time. No external scripts are loaded or evaluated at runtime.

### Data Usage Disclosure

**Does this extension collect or transmit user data?** `No`

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
| :--- | :--- | :--- | :--- | :--- |
| Personally identifiable info | No | No | Not collected | No |
| Health info | No | No | Not collected | No |
| Financial &amp; payment info | No | No | Not collected | No |
| Authentication info | No | No | Uses existing browser session on youtube.com locally | No |
| Personal communications | No | No | Not collected | No |
| Location | No | No | Not collected | No |
| Web history | No | No | Not collected | No |
| User activity | No | No | Not collected | No |
| Website content | No | No | Reads user's subscription list locally for transfer, diff, and export only | No |

### Data Use Certifications
- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

### Privacy Policy URL
1. **GitHub Pages (Recommended):**
   ```text
   https://afwaniridho.github.io/SubCaravan/privacy.html
   ```
2. **Direct GitHub Markdown fallback:**
   ```text
   https://github.com/afwaniridho/subcaravan/blob/main/PRIVACY.md
   ```

---

## 5. Distribution & Multi-Store Packages

- **Chrome Web Store & Microsoft Edge Add-ons ZIP:** `dist/subcaravan-1.1.2-chrome.zip` (built via `pnpm run zip`)
- **Firefox Add-ons (AMO) ZIP:** `dist/subcaravan-1.1.2-firefox.zip` (built via `pnpm run zip:firefox`)
- **Visibility:** `Public`
- **Regions:** `All regions`

---

## 6. GitHub Repository, Landing Page & Post-Publish Growth Kit

### GitHub Repository → About → Description
```text
Free, privacy-first Chrome & Firefox extension to transfer, export, back up, and bulk unsubscribe YouTube subscriptions across accounts (Personal & Brand Accounts). Supports Google Takeout .zip/.csv, Smart Diff, RSS OPML & rate-limit resume.
```

### GitHub Repository → About → Website
```text
https://afwaniridho.github.io/SubCaravan/
```

### GitHub Repository → About → Topics (20)
```text
youtube youtube-subscriptions youtube-subscriptions-transfer youtube-subscription-manager migrate-youtube-subscriptions bulk-unsubscribe-youtube google-takeout opml rss chrome-extension edge-extension firefox-addon manifest-v3 side-panel privacy-first open-source wxt react typescript tailwindcss
```

### GitHub Repository → Social Preview Image
- Upload `docs/assets/social-preview.png` (`1280×640` 24-bit RGB PNG) in **Settings → General → Social preview**.

### Post-Publish Growth Steps
1. **Verify Official URL in Google Search Console:** Verify `https://afwaniridho.github.io/SubCaravan/`, submit `https://afwaniridho.github.io/SubCaravan/sitemap.xml`, and attach the verified domain as the **Official URL** in Chrome Web Store Developer Dashboard.
2. **Nominate for the CWS Featured Badge:** Once `v1.1.2` is live with all 5 screenshots, promo tiles, Official URL, and clean privacy practices, submit a self-nomination via Chrome Web Store One Stop Support.
3. **Cross-Publish to Microsoft Edge Add-ons & Firefox AMO:** Upload `dist/subcaravan-1.1.2-chrome.zip` to Microsoft Partner Center and `dist/subcaravan-1.1.2-firefox.zip` to addons.mozilla.org.
4. **Organic Community Launch:** Share on Hacker News (`Show HN`), AlternativeTo (as an open-source alternative to SubShift & YouTube Subscriptions Transfer), and helpful posts in `r/chrome_extensions`, `r/firefox`, `r/youtube`, `r/degoogle`, `r/NewPipe`, and `r/rss`.

---

## 7. Version History & Pre-Submit Verification

| Version | Date | Changes | Status |
| :--- | :--- | :--- | :--- |
| `1.1.2` | 2026-12-16 | Choose among 19 languages independently of the browser. The toolbar and transfer progress update immediately. Fixed lost settings during rapid edits and invalid delay entry. | Ready for Submission |
| `1.1.1` | 2026-12-16 | Localized the extension UI and store metadata for 19 locales, including Spanish and right-to-left Arabic. English remains the default. | Previous version |
| `1.1.0` | 2026-12-03 | Added 10-language store localization (`_locales/`), first-install quick-start guide, dismissible post-success rating banner, 5 framed `1280×800` store screenshots, GitHub Pages SEO landing site, and upgraded store copy. | Previous version |
| `1.0.0` | 2026-11-28 | Initial Chromium & Firefox MV3 release with full subscription capture, Brand Account detection, localized Takeout/OPML import & export, Smart Diff, adaptive pacing, bell sync, and safe bulk unsubscribe. | Published |

- [x] `manifest_version` is `3`
- [x] `default_locale: "en"` with 19 validated `_locales/*/messages.json` bundles (`appName <= 75`, `appShortName <= 12`, `appDesc <= 132`)
- [x] All 19 descriptions identify SubCaravan as independent of Google and YouTube
- [x] `host_permissions` strictly scoped to `https://www.youtube.com/*` (zero `<all_urls>`)
- [x] Zero remotely hosted code, zero analytics, zero external network requests
- [x] First-install onboarding guide (`entrypoints/welcome/`) and dismissible rating banner (`src/components/RatingBanner.tsx`)
- [x] All 5 `store-assets/screenshot-*.png` and promo tiles verified as 24-bit opaque RGB PNGs
- [x] `dist/subcaravan-1.1.2-chrome.zip` and `dist/subcaravan-1.1.2-firefox.zip` built and verified clean
