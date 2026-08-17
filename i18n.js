(function () {
  'use strict';

  // 8 supported UI languages. `label` is shown in its own language (endonym)
  // in the Settings > Languages picker.
  const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'it', label: 'Italiano' },
    { code: 'es', label: 'Español' },
    { code: 'nl', label: 'Nederlands' },
    { code: 'fi', label: 'Suomi' },
    { code: 'ja', label: '日本語' },
  ];

  // Every translatable UI string. Card game vocabulary that comes straight
  // from the frozen card database (Type/Alignment/Rarity values, set/tab
  // names, card rules text) is intentionally NOT translated here: the source
  // data only provides card *names* in all 8 languages, not that vocabulary,
  // so inventing translations for it would risk inconsistent/incorrect fan
  // terminology. Only the app's own interface chrome is translated.
  const STRINGS = {
    home_subtitle: {
      en: 'Card Collection Tracker', fr: 'Suivi de collection de cartes', de: 'Kartensammlung-Tracker',
      it: 'Gestione della collezione di carte', es: 'Seguimiento de la colección de cartas',
      nl: 'Kaartcollectie-tracker', fi: 'Korttikokoelman seuranta', ja: 'カードコレクション管理',
    },
    nav_collection: {
      en: 'Collection', fr: 'Collection', de: 'Sammlung', it: 'Collezione', es: 'Colección',
      nl: 'Collectie', fi: 'Kokoelma', ja: 'コレクション',
    },
    nav_summary: {
      en: 'Summary Global', fr: 'Résumé Global', de: 'Gesamtübersicht', it: 'Riepilogo Globale',
      es: 'Resumen Global', nl: 'Globaal Overzicht', fi: 'Yleisyhteenveto', ja: '全体サマリー',
    },
    nav_settings: {
      en: 'Settings', fr: 'Paramètres', de: 'Einstellungen', it: 'Impostazioni', es: 'Ajustes',
      nl: 'Instellingen', fi: 'Asetukset', ja: '設定',
    },
    back_home: {
      en: 'Home', fr: 'Accueil', de: 'Startseite', it: 'Home', es: 'Inicio', nl: 'Start', fi: 'Koti', ja: 'ホーム',
    },
    total_cards_label: {
      en: 'Total Cards:', fr: 'Total de cartes :', de: 'Karten insgesamt:', it: 'Totale carte:',
      es: 'Total de cartas:', nl: 'Totaal kaarten:', fi: 'Kortteja yhteensä:', ja: '合計カード数:',
    },
    search_placeholder: {
      en: 'Search cards...', fr: 'Rechercher une carte...', de: 'Karte suchen...', it: 'Cerca carte...',
      es: 'Buscar cartas...', nl: 'Kaarten zoeken...', fi: 'Hae kortteja...', ja: 'カードを検索...',
    },
    filter_all_types: {
      en: 'All Types', fr: 'Tous les types', de: 'Alle Typen', it: 'Tutti i tipi', es: 'Todos los tipos',
      nl: 'Alle types', fi: 'Kaikki tyypit', ja: 'すべてのタイプ',
    },
    filter_all_alignments: {
      en: 'All Alignments', fr: 'Tous les alignements', de: 'Alle Ausrichtungen', it: 'Tutti gli allineamenti',
      es: 'Todas las alineaciones', nl: 'Alle gezindheden', fi: 'Kaikki suuntaukset', ja: 'すべての陣営',
    },
    filter_all_rarities: {
      en: 'All Rarities', fr: 'Toutes les raretés', de: 'Alle Seltenheiten', it: 'Tutte le rarità',
      es: 'Todas las rarezas', nl: 'Alle zeldzaamheden', fi: 'Kaikki harvinaisuudet', ja: 'すべてのレア度',
    },
    col_name: { en: 'Name', fr: 'Nom', de: 'Name', it: 'Nome', es: 'Nombre', nl: 'Naam', fi: 'Nimi', ja: '名前' },
    col_type: { en: 'Type', fr: 'Type', de: 'Typ', it: 'Tipo', es: 'Tipo', nl: 'Type', fi: 'Tyyppi', ja: 'タイプ' },
    col_alignment: {
      en: 'Alignment', fr: 'Alignement', de: 'Ausrichtung', it: 'Allineamento', es: 'Alineación',
      nl: 'Gezindheid', fi: 'Suuntaus', ja: '陣営',
    },
    col_rarity: {
      en: 'Rarity', fr: 'Rareté', de: 'Seltenheit', it: 'Rarità', es: 'Rareza', nl: 'Zeldzaamheid',
      fi: 'Harvinaisuus', ja: 'レア度',
    },
    col_count: {
      en: 'Count', fr: 'Quantité', de: 'Anzahl', it: 'Quantità', es: 'Cantidad', nl: 'Aantal',
      fi: 'Määrä', ja: '所持数',
    },
    empty_state: {
      en: 'No card matches your search.', fr: 'Aucune carte ne correspond à ta recherche.',
      de: 'Keine Karte entspricht deiner Suche.', it: 'Nessuna carta corrisponde alla tua ricerca.',
      es: 'Ninguna carta coincide con tu búsqueda.', nl: 'Geen kaart komt overeen met je zoekopdracht.',
      fi: 'Yksikään kortti ei vastaa hakuasi.', ja: '検索に一致するカードがありません。',
    },
    summary_title: {
      en: 'Summary', fr: 'Résumé', de: 'Übersicht', it: 'Riepilogo', es: 'Resumen', nl: 'Overzicht',
      fi: 'Yhteenveto', ja: 'サマリー',
    },
    summary_subtitle: {
      en: 'Global', fr: 'Global', de: 'Gesamt', it: 'Globale', es: 'Global', nl: 'Globaal', fi: 'Yleinen', ja: '全体',
    },
    stat_total_dup: {
      en: 'Total Cards (incl. duplicates)', fr: 'Total de cartes (doublons inclus)',
      de: 'Karten insgesamt (inkl. Duplikate)', it: 'Totale carte (duplicati inclusi)',
      es: 'Total de cartas (incl. duplicados)', nl: 'Totaal kaarten (incl. duplicaten)',
      fi: 'Kortteja yhteensä (kaksoiskappaleet mukana)', ja: '合計カード数(重複含む)',
    },
    stat_unique: {
      en: 'Unique Cards Owned', fr: 'Cartes uniques possédées', de: 'Besessene einzigartige Karten',
      it: 'Carte uniche possedute', es: 'Cartas únicas poseídas', nl: 'Unieke kaarten in bezit',
      fi: 'Omistetut yksilölliset kortit', ja: '所持ユニークカード数',
    },
    stat_bb: {
      en: 'Black Border', fr: 'Bordure noire', de: 'Schwarzer Rand', it: 'Bordo nero', es: 'Borde negro',
      nl: 'Zwarte rand', fi: 'Musta reunus', ja: 'ブラックボーダー',
    },
    stat_bl: {
      en: 'Blue Border', fr: 'Bordure bleue', de: 'Blauer Rand', it: 'Bordo blu', es: 'Borde azul',
      nl: 'Blauwe rand', fi: 'Sininen reunus', ja: 'ブルーボーダー',
    },
    completion_title: {
      en: 'Overall Completion', fr: 'Progression globale', de: 'Gesamtfortschritt', it: 'Completamento totale',
      es: 'Progreso total', nl: 'Totale voortgang', fi: 'Kokonaisedistyminen', ja: '全体の収集率',
    },
    detail_title: {
      en: 'Detail by Collection and Rarity', fr: 'Détail par extension et rareté',
      de: 'Detail nach Erweiterung und Seltenheit', it: 'Dettaglio per espansione e rarità',
      es: 'Detalle por expansión y rareza', nl: 'Detail per uitbreiding en zeldzaamheid',
      fi: 'Erittely laajennuksen ja harvinaisuuden mukaan', ja: '拡張とレア度別の詳細',
    },
    sumcol_collection: {
      en: 'Collection', fr: 'Extension', de: 'Erweiterung', it: 'Espansione', es: 'Expansión',
      nl: 'Uitbreiding', fi: 'Laajennus', ja: '拡張',
    },
    sumcol_total: {
      en: 'Total', fr: 'Total', de: 'Gesamt', it: 'Totale', es: 'Total', nl: 'Totaal', fi: 'Yhteensä', ja: '合計',
    },
    settings_subtitle: {
      en: 'Data & app info', fr: "Données et infos de l'appli", de: 'Daten & App-Infos',
      it: "Dati e info dell'app", es: 'Datos e info de la app', nl: 'Gegevens & app-info',
      fi: 'Tiedot ja sovellustiedot', ja: 'データとアプリ情報',
    },
    settings_backup_title: {
      en: 'Backup & export', fr: 'Sauvegarde & export', de: 'Sicherung & Export',
      it: 'Backup ed esportazione', es: 'Copia de seguridad y exportación', nl: 'Back-up & export',
      fi: 'Varmuuskopiointi ja vienti', ja: 'バックアップとエクスポート',
    },
    settings_collection_file_label: {
      en: 'Collection file:', fr: 'Fichier de collection :', de: 'Sammlungsdatei:', it: 'File della collezione:',
      es: 'Archivo de la colección:', nl: 'Collectiebestand:', fi: 'Kokoelmatiedosto:', ja: 'コレクションファイル:',
    },
    btn_open_folder: {
      en: 'Open backup folder', fr: 'Ouvrir le dossier de sauvegarde', de: 'Sicherungsordner öffnen',
      it: 'Apri cartella di backup', es: 'Abrir carpeta de copia de seguridad', nl: 'Back-upmap openen',
      fi: 'Avaa varmuuskopiokansio', ja: 'バックアップフォルダを開く',
    },
    btn_export_xls: {
      en: 'Export Xls', fr: 'Exporter en Xls', de: 'Als Xls exportieren', it: 'Esporta in Xls',
      es: 'Exportar a Xls', nl: 'Exporteren naar Xls', fi: 'Vie Xls-muotoon', ja: 'Xls形式でエクスポート',
    },
    btn_export_json: {
      en: 'Export JSON', fr: 'Exporter en JSON', de: 'Als JSON exportieren', it: 'Esporta in JSON',
      es: 'Exportar a JSON', nl: 'Exporteren naar JSON', fi: 'Vie JSON-muotoon', ja: 'JSON形式でエクスポート',
    },
    btn_import_json: {
      en: 'Import JSON', fr: 'Importer un JSON', de: 'JSON importieren', it: 'Importa JSON',
      es: 'Importar JSON', nl: 'JSON importeren', fi: 'Tuo JSON', ja: 'JSONをインポート',
    },
    settings_reset_title: {
      en: 'Reset', fr: 'Réinitialisation', de: 'Zurücksetzen', it: 'Reimposta', es: 'Restablecer',
      nl: 'Reset', fi: 'Nollaus', ja: 'リセット',
    },
    settings_reset_desc: {
      en: 'Reset the cards owned in your collection, series by series or all at once. This action is irreversible.',
      fr: 'Remet à zéro les cartes possédées de ta collection, série par série ou en une seule fois. Cette action est irréversible.',
      de: 'Setzt die besessenen Karten deiner Sammlung zurück, serienweise oder alle auf einmal. Diese Aktion ist unwiderruflich.',
      it: 'Azzera le carte possedute della tua collezione, espansione per espansione o tutte insieme. Questa azione è irreversibile.',
      es: 'Restablece las cartas que posees en tu colección, expansión por expansión o todas a la vez. Esta acción es irreversible.',
      nl: 'Zet de kaarten die je bezit in je collectie terug naar nul, per serie of allemaal tegelijk. Deze actie is onomkeerbaar.',
      fi: 'Nollaa kokoelmasi omistetut kortit sarja kerrallaan tai kaikki kerralla. Tätä toimintoa ei voi perua.',
      ja: '所持カードをシリーズごと、またはまとめてリセットします。この操作は元に戻せません。',
    },
    btn_reset_collection: {
      en: 'Reset Collection', fr: 'Réinitialiser la collection', de: 'Sammlung zurücksetzen',
      it: 'Reimposta collezione', es: 'Restablecer colección', nl: 'Collectie resetten',
      fi: 'Nollaa kokoelma', ja: 'コレクションをリセット',
    },
    settings_about_title: {
      en: 'About', fr: 'À propos', de: 'Über', it: 'Informazioni', es: 'Acerca de', nl: 'Over',
      fi: 'Tietoja', ja: 'アプリについて',
    },
    about_p1_html: {
      en: 'Desktop application to manage your <em>Middle-earth Collectible Card Game</em> card collection.',
      fr: 'Application de bureau pour gérer ta collection de cartes <em>Middle-earth Collectible Card Game</em>.',
      de: 'Desktop-Anwendung zur Verwaltung deiner <em>Middle-earth Collectible Card Game</em>-Kartensammlung.',
      it: 'Applicazione desktop per gestire la tua collezione di carte <em>Middle-earth Collectible Card Game</em>.',
      es: 'Aplicación de escritorio para gestionar tu colección de cartas de <em>Middle-earth Collectible Card Game</em>.',
      nl: 'Desktoptoepassing om je <em>Middle-earth Collectible Card Game</em>-kaartcollectie te beheren.',
      fi: 'Työpöytäsovellus <em>Middle-earth Collectible Card Game</em> -korttikokoelmasi hallintaan.',
      ja: '<em>Middle-earth Collectible Card Game</em>のカードコレクションを管理するデスクトップアプリです。',
    },
    about_p2: {
      en: 'Fixed database: 8 expansions, 1679 cards.', fr: 'Base de données figée : 8 extensions, 1679 cartes.',
      de: 'Feste Datenbank: 8 Erweiterungen, 1679 Karten.', it: 'Database fisso: 8 espansioni, 1679 carte.',
      es: 'Base de datos fija: 8 expansiones, 1679 cartas.', nl: 'Vaste database: 8 uitbreidingen, 1679 kaarten.',
      fi: 'Kiinteä tietokanta: 8 laajennusta, 1679 korttia.', ja: '固定データベース:拡張8種、カード1679枚。',
    },
    about_p3_html: {
      en: 'Card images from the <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a> database. Thanks.',
      fr: 'Images des cartes issues de la base du site <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>. Merci.',
      de: 'Kartenbilder aus der Datenbank von <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>. Danke.',
      it: 'Immagini delle carte dal database di <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>. Grazie.',
      es: 'Imágenes de cartas de la base de datos de <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>. Gracias.',
      nl: 'Kaartafbeeldingen uit de database van <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>. Dank je.',
      fi: 'Korttikuvat <a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>-tietokannasta. Kiitos.',
      ja: 'カード画像は<a id="councilLink" class="external-link" href="https://councilofelrond.org/">councilofelrond.org</a>のデータベースより。ありがとう。',
    },
    about_p4_html: {
      en: 'Card info database from <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>\' work. Thanks.',
      fr: 'Base de données des infos de cartes issue du travail de <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>. Merci.',
      de: 'Kartendaten-Datenbank aus der Arbeit von <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>. Danke.',
      it: 'Database delle informazioni delle carte dal lavoro di <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>. Grazie.',
      es: 'Base de datos de información de cartas del trabajo de <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>. Gracias.',
      nl: 'Kaartinformatiedatabase uit het werk van <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>. Dank je.',
      fi: 'Korttitietokanta <a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>en työstä. Kiitos.',
      ja: 'カード情報データベースは<a id="jimmontanusLink" class="external-link" href="https://boardgamegeek.com/filepage/53654/meccg-card-list">jimmontanus</a>の成果によるものです。ありがとう。',
    },
    about_p5_html: {
      en: 'Write to the Author : <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      fr: 'Écrire à l\'auteur : <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      de: 'An den Autor schreiben: <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      it: 'Scrivi all\'autore: <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      es: 'Escribe al autor: <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      nl: 'Schrijf naar de auteur: <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      fi: 'Kirjoita tekijälle: <a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
      ja: '作者に連絡する：<a id="authorEmailLink" class="external-link" href="mailto:fredfruish@gmx.com">Fred Fruish</a>',
    },
    settings_language_title: {
      en: 'Languages', fr: 'Langues', de: 'Sprachen', it: 'Lingue', es: 'Idiomas', nl: 'Talen',
      fi: 'Kielet', ja: '言語',
    },
    settings_language_desc: {
      en: 'Choose the application language.', fr: "Choisis la langue de l'application.",
      de: 'Wähle die Sprache der Anwendung.', it: "Scegli la lingua dell'applicazione.",
      es: 'Elige el idioma de la aplicación.', nl: 'Kies de taal van de applicatie.',
      fi: 'Valitse sovelluksen kieli.', ja: 'アプリの言語を選んでください。',
    },
    settings_tip_f11: {
      en: 'Tip: press F11 to leave fullscreen mode.', fr: 'Astuce : appuie sur F11 pour quitter le plein écran.',
      de: 'Tipp: Drücke F11, um den Vollbildmodus zu verlassen.',
      it: 'Suggerimento: premi F11 per uscire dalla modalità schermo intero.',
      es: 'Consejo: pulsa F11 para salir de pantalla completa.',
      nl: 'Tip: druk op F11 om het volledige scherm te verlaten.',
      fi: 'Vihje: paina F11 poistuaksesi koko näytön tilasta.',
      ja: 'ヒント:F11キーでフルスクリーンを解除できます。',
    },
    reset_modal_desc: {
      en: 'Choose a series to reset, or reset them all at once.',
      fr: 'Choisis une série à remettre à zéro, ou réinitialise-les toutes d\'un coup.',
      de: 'Wähle eine Serie zum Zurücksetzen oder setze alle auf einmal zurück.',
      it: "Scegli un'espansione da azzerare, oppure azzerale tutte insieme.",
      es: 'Elige una expansión para restablecer, o restablécelas todas a la vez.',
      nl: 'Kies een serie om te resetten, of reset ze allemaal tegelijk.',
      fi: 'Valitse nollattava sarja tai nollaa kaikki kerralla.',
      ja: 'リセットするシリーズを選ぶか、まとめてリセットしてください。',
    },
    btn_reset_all_series: {
      en: 'Reset all series', fr: 'Réinitialiser toutes les séries', de: 'Alle Serien zurücksetzen',
      it: 'Reimposta tutte le espansioni', es: 'Restablecer todas las expansiones', nl: 'Alle series resetten',
      fi: 'Nollaa kaikki sarjat', ja: 'すべてのシリーズをリセット',
    },
    label_reset: {
      en: 'Reset', fr: 'Réinitialiser', de: 'Zurücksetzen', it: 'Reimposta', es: 'Restablecer',
      nl: 'Reset', fi: 'Nollaa', ja: 'リセット',
    },
    confirm_cancel: {
      en: 'Cancel', fr: 'Annuler', de: 'Abbrechen', it: 'Annulla', es: 'Cancelar', nl: 'Annuleren',
      fi: 'Peruuta', ja: 'キャンセル',
    },
    confirm_confirm: {
      en: 'Confirm', fr: 'Confirmer', de: 'Bestätigen', it: 'Conferma', es: 'Confirmar', nl: 'Bevestigen',
      fi: 'Vahvista', ja: '確認',
    },
    confirm_reset_series_tpl: {
      en: 'Do you really want to reset {name} ?', fr: 'Veux-tu vraiment réinitialiser {name} ?',
      de: 'Möchtest du {name} wirklich zurücksetzen?', it: 'Vuoi davvero reimpostare {name}?',
      es: '¿Realmente quieres restablecer {name}?', nl: 'Wil je {name} echt resetten?',
      fi: 'Haluatko varmasti nollata sarjan {name}?', ja: '本当に{name}をリセットしますか?',
    },
    confirm_reset_all_tpl: {
      en: 'Do you really want to reset Collection ?', fr: 'Veux-tu vraiment réinitialiser la collection ?',
      de: 'Möchtest du die gesamte Sammlung wirklich zurücksetzen?',
      it: "Vuoi davvero reimpostare l'intera collezione?", es: '¿Realmente quieres restablecer toda la colección?',
      nl: 'Wil je de hele collectie echt resetten?', fi: 'Haluatko varmasti nollata koko kokoelman?',
      ja: '本当にコレクション全体をリセットしますか?',
    },
    toast_export_xlsx_tpl: {
      en: 'Excel export saved: {path}', fr: 'Export Excel enregistré : {path}',
      de: 'Excel-Export gespeichert: {path}', it: 'Esportazione Excel salvata: {path}',
      es: 'Exportación Excel guardada: {path}', nl: 'Excel-export opgeslagen: {path}',
      fi: 'Excel-vienti tallennettu: {path}', ja: 'Excelエクスポートを保存しました:{path}',
    },
    toast_export_json_tpl: {
      en: 'Collection exported: {path}', fr: 'Collection exportée : {path}', de: 'Sammlung exportiert: {path}',
      it: 'Collezione esportata: {path}', es: 'Colección exportada: {path}', nl: 'Collectie geëxporteerd: {path}',
      fi: 'Kokoelma viety: {path}', ja: 'コレクションをエクスポートしました:{path}',
    },
    toast_import_json_ok: {
      en: 'Collection imported successfully.', fr: 'Collection importée avec succès.',
      de: 'Sammlung erfolgreich importiert.', it: 'Collezione importata con successo.',
      es: 'Colección importada correctamente.', nl: 'Collectie succesvol geïmporteerd.',
      fi: 'Kokoelma tuotu onnistuneesti.', ja: 'コレクションのインポートに成功しました。',
    },
    toast_import_json_err_tpl: {
      en: 'Error: {msg}', fr: 'Erreur : {msg}', de: 'Fehler: {msg}', it: 'Errore: {msg}', es: 'Error: {msg}',
      nl: 'Fout: {msg}', fi: 'Virhe: {msg}', ja: 'エラー:{msg}',
    },
    toast_reset_series_tpl: {
      en: '{name} has been reset.', fr: '{name} a été réinitialisée.', de: '{name} wurde zurückgesetzt.',
      it: '{name} è stata reimpostata.', es: '{name} ha sido restablecida.', nl: '{name} is gereset.',
      fi: '{name} on nollattu.', ja: '{name}をリセットしました。',
    },
    toast_reset_all: {
      en: 'The entire collection has been reset.', fr: 'Toute la collection a été réinitialisée.',
      de: 'Die gesamte Sammlung wurde zurückgesetzt.', it: "L'intera collezione è stata reimpostata.",
      es: 'Toda la colección ha sido restablecida.', nl: 'De hele collectie is gereset.',
      fi: 'Koko kokoelma on nollattu.', ja: 'コレクション全体をリセットしました。',
    },
    toast_email_copied: {
      en: 'Address copied to clipboard.', fr: 'Adresse copiée dans le presse-papiers.',
      de: 'Adresse in die Zwischenablage kopiert.', it: 'Indirizzo copiato negli appunti.',
      es: 'Dirección copiada al portapapeles.', nl: 'Adres gekopieerd naar het klembord.',
      fi: 'Osoite kopioitu leikepöydälle.', ja: 'アドレスをクリップボードにコピーしました。',
    },
    modal_set_label: {
      en: 'Set', fr: 'Extension', de: 'Serie', it: 'Espansione', es: 'Expansión', nl: 'Serie',
      fi: 'Sarja', ja: 'セット',
    },
    modal_artist_label: {
      en: 'Artist', fr: 'Artiste', de: 'Künstler', it: 'Artista', es: 'Artista', nl: 'Kunstenaar',
      fi: 'Taiteilija', ja: 'アーティスト',
    },
    modal_card_text_label: {
      en: 'Card Text', fr: 'Texte de la carte', de: 'Kartentext', it: 'Testo della carta',
      es: 'Texto de la carta', nl: 'Kaarttekst', fi: 'Kortin teksti', ja: 'カードテキスト',
    },
    modal_card_text_english_note: {
      en: '', fr: '(texte en anglais)', de: '(englischer Text)', it: '(testo in inglese)',
      es: '(texto en inglés)', nl: '(Engelse tekst)', fi: '(englanninkielinen teksti)', ja: '(英語テキスト)',
    },
    modal_in_collection_label: {
      en: 'In Collection', fr: 'Dans la collection', de: 'In der Sammlung', it: 'Nella collezione',
      es: 'En la colección', nl: 'In collectie', fi: 'Kokoelmassa', ja: '所持数',
    },
    modal_no_image: {
      en: 'Image not available', fr: 'Image non disponible', de: 'Bild nicht verfügbar',
      it: 'Immagine non disponibile', es: 'Imagen no disponible', nl: 'Afbeelding niet beschikbaar',
      fi: 'Kuva ei saatavilla', ja: '画像がありません',
    },
    modal_close_aria: {
      en: 'Close', fr: 'Fermer', de: 'Schließen', it: 'Chiudi', es: 'Cerrar', nl: 'Sluiten',
      fi: 'Sulje', ja: '閉じる',
    },
  };

  let currentLanguage = 'en';

  function getLanguage() {
    return currentLanguage;
  }

  function setLanguageInternal(lang) {
    currentLanguage = LANGUAGES.some((l) => l.code === lang) ? lang : 'en';
  }

  function t(key, vars) {
    const entry = STRINGS[key];
    if (!entry) return key;
    let str = entry[currentLanguage];
    if (str === undefined || str === null) str = entry.en || key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return str;
  }

  window.i18n = { LANGUAGES, t, getLanguage, setLanguageInternal };
})();
