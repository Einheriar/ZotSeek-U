# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = Lokaler Server ({ $model })
zotseek-pref-localServerState = Lokaler Server ({ $state })
zotseek-pref-cloudSlotReady = Cloud ({ $model })
zotseek-pref-cloudSlotSetup = Cloud (Einrichtung erforderlich)
zotseek-pref-cloudTitle = Cloud-Modell
zotseek-pref-cloudDesc = Konfigurieren Sie einen BYOK-Cloud-Embedding-Dienst. Indexinhalte und semantische Suchanfragen werden an den Cloud-Anbieter gesendet; ZotSeek-U erhebt keine Gebühren und erhält keinen Anteil daran. Indizierung und Suche benötigen eine Internetverbindung und verbrauchen das API-Kontingent des Anbieters, wodurch Kosten entstehen können; Einzelheiten finden Sie in der Preisdokumentation des Cloud-Anbieters.
zotseek-pref-cloudProvider = Anbieter
zotseek-pref-cloudProviderChoiceTitle = Cloud-Anbieter auswählen
zotseek-pref-cloudProviderChoiceMessage = Wählen Sie einen Anbieter für Cloud-Embeddings. ZotSeek erklärt anschließend, welche Daten an diesen Anbieter gesendet werden.
zotseek-pref-cloudProviderCustomOption = Benutzerdefiniert (OpenAI-kompatibel)
zotseek-pref-cloudSetupCustom = Geben Sie Server-URL, Modell, Vektordimensionen und die maximale Anzahl an Eingabe-Tokens ein. Wählen Sie anschließend erneut Cloud.
zotseek-pref-cloudBaseUrl = Basis-URL
zotseek-pref-cloudModel = Modell
zotseek-pref-cloudDimensions = Dimensionen
zotseek-pref-cloudAdvanced = Erweiterte Modellparameter
zotseek-pref-cloudMaxInputTokens = Maximale Eingabe-Token
zotseek-pref-cloudRecommendedChunkTokens = Empfohlene Anzahl von Token pro Abschnitt
zotseek-pref-cloudQueryParameter = Erweiterter Suchparameter (optional)
zotseek-pref-cloudIndexParameter = Erweiterter Indizierungsparameter (optional)
zotseek-pref-cloudBatchSize = Maximale Eingaben pro Stapel
zotseek-pref-cloudResetSettings = Standardeinstellungen wiederherstellen
zotseek-pref-cloudApiKey = API-Schlüssel
zotseek-pref-cloudApiKeyMissing = Nicht eingerichtet
zotseek-pref-cloudSetApiKey =
    .label = Festlegen oder ersetzen
zotseek-pref-cloudRemoveApiKey =
    .label = Entfernen
zotseek-pref-cloudTest =
    .label = Verbindung testen
zotseek-pref-cloudAutoIndex =
    .label = Index beim Start mit einem Cloud-Modell automatisch verwalten
zotseek-pref-cloudAutoIndexDesc = Standardmäßig deaktiviert. Die globale automatische Wartung muss ebenfalls aktiviert sein.
zotseek-pref-cloudConnectionVerified = Verbindung erfolgreich geprüft.
zotseek-pref-cloudConnectionNotVerified = Verbindung noch nicht geprüft. Legen Sie einen API-Schlüssel fest und testen Sie die Verbindung, bevor Sie Cloud auswählen.
zotseek-pref-cloudTesting = Die Verbindung wird mit einem festen Testtext geprüft … Beim Anbieter können geringe Kosten entstehen.
zotseek-pref-cloudTestFailed = Verbindungstest fehlgeschlagen: { $error }
zotseek-pref-cloudInvalidConfig = Ungültige Cloud-Konfiguration: { $error }
zotseek-pref-cloudSecureStorageError = Zugangsdaten konnten nicht sicher gespeichert werden: { $error }
zotseek-pref-cloudApiKeyPromptTitle = Cloud-API-Schlüssel festlegen
zotseek-pref-cloudApiKeyPromptMessage = Fügen Sie Ihren API-Schlüssel für { $provider } ein. Zotero speichert ihn verschlüsselt in seinem sicheren Zugangsdaten-Speicher. Er wird nicht in Einstellungen, Konfigurationsdateien oder Protokolle geschrieben.
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · Cloud-API-Schlüssel löschen
zotseek-pref-cloudRemoveApiKeyMessage =
    Der auf diesem Computer gespeicherte Cloud-API-Schlüssel wird gelöscht.

    Ist gerade ein Cloud-Modell aktiv, wechselt ZotSeek zum integrierten E5-Modell. Vorhandene Cloud-Indizes bleiben erhalten.

    Laufende Literaturkurzberichte werden abgebrochen.
zotseek-pref-cloudConsentTitle = ZotSeek · Cloud-Modell aktivieren
zotseek-pref-cloudConsentMessage =
    ZotSeek sendet Indextext und semantische oder hybride Suchanfragen an { $provider }.

    Nutze deinen eigenen API-Schlüssel. { $provider } kann Gebühren berechnen. ZotSeek erhebt keine Gebühren. Verbindungstests verwenden einen festen Testtext und können geringe Kosten verursachen.
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek sendet deinen API-Schlüssel, Indextext und semantische oder hybride Suchanfragen an diese Adresse:

    { $endpoint }

    ZotSeek kann die Datenverarbeitung des Dienstes nicht prüfen. Verbindungstests verwenden nur festen Testtext. Der Anbieter kann Gebühren berechnen.
zotseek-pref-cloudRegion = Bailian-Region
zotseek-pref-cloudRegionCn = Festlandchina
zotseek-pref-cloudRegionIntl = International
zotseek-pref-cloudCustomWarning = Sie sind für den hier eingestellten Endpunkt, das Modell und die Dimensionen verantwortlich. ZotSeek sendet Ihren API-Schlüssel und die zu indizierenden Inhalte an diese Adresse.
zotseek-pref-cloudUnconfigured = Das Cloud-Modell ist noch nicht eingerichtet. Wählen Sie ein Modell aus der Liste aus.
zotseek-pref-cloudRebuildTitle = Übrige Publikationen mit dem Cloud-Modell indizieren?
zotseek-pref-cloudRebuildMessage = Die Inhalte von { $count } für die Indizierung vorgesehenen Publikationen werden an den eingestellten Cloud-Anbieter gesendet. Dabei können Kosten entstehen. Fortfahren?
zotseek-pref-modelBackfillTitle = Verbleibende Einträge mit dem aktuellen Modell indexieren?
zotseek-pref-modelBackfillMessage = Dieses Modell deckt { $covered } von { $total } Einträgen ab. Sollen die verbleibenden { $missing } jetzt im Hintergrund indexiert werden? Zotero kann währenddessen weiter verwendet werden.
## Context menu items

zotseek-menu-findSimilar = Ähnliche Dokumente finden
zotseek-menu-openZotSeek = ZotSeek öffnen…
zotseek-menu-indexSelected = Ausgewählte Einträge prüfen und aktualisieren
zotseek-menu-indexCollection = Aktuelle Sammlung prüfen und aktualisieren
zotseek-menu-updateLibrary = Index prüfen und aktualisieren
zotseek-menu-removeFromIndex = Aus ZotSeek-Index entfernen
zotseek-menu-findRelated = Verwandte Dokumente finden

## Toolbar

zotseek-toolbar-openZotSeek = ZotSeek-U öffnen
zotseek-toolbar-findSimilar = Ähnliche Dokumente finden

## Preference pane

zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = Indexstatistik
zotseek-pref-papersIndexed = Indizierte Dokumente
zotseek-pref-totalChunks = Chunks insgesamt
zotseek-pref-storageUsed = Belegter Speicher
zotseek-pref-model = Modell:
zotseek-pref-avg = Ø:
zotseek-pref-chunksPerPaper = Chunks/Dokument
zotseek-pref-lastIndexed = Zuletzt indiziert:
zotseek-pref-refreshStats =
    .label = Statistik aktualisieren
zotseek-pref-compactDatabase =
    .label = Datenbank komprimieren
zotseek-pref-autoCompact =
    .label = Automatisch komprimieren, wenn Zotero nicht verwendet wird
zotseek-pref-autoCompactDesc = Erfordert Zotero 10 oder neuer. Wird nur ausgeführt, wenn sinnvoll Speicherplatz freigegeben werden kann und keine Indizierung läuft.
zotseek-pref-indexModeMismatch = Indexmodus stimmt nicht überein
zotseek-pref-indexModeMismatchDesc = Die vorhandenen Indizes wurden im Modus „{ $indexedMode }“ erstellt. Jetzt ist „{ $currentMode }“ eingestellt.
zotseek-pref-indexModeMismatchAction = Klicke auf „Index prüfen und aktualisieren“, um vorhandene Indizes im Modus { $currentMode } zu aktualisieren.
zotseek-pref-indexingMode = Indizierungsmodus
zotseek-pref-abstractOnly = Nur Abstract
zotseek-pref-abstractOnlyMenu =
    .label = Nur Abstract (schneller)
zotseek-pref-abstractSpeed = Schnell · ca. 1 Chunk pro Dokument
zotseek-pref-abstractDesc = Indiziert Titel, Abstract und Schlagwörter, die nicht mit # beginnen.
zotseek-pref-notes = Metadaten + Notizen
zotseek-pref-notesMenu =
    .label = Metadaten + Notizen (keine PDF-Verarbeitung)
zotseek-pref-notesSpeed = Fokussiert · keine PDF-Verarbeitung
zotseek-pref-notesDesc = Indiziert dieselben Metadaten sowie untergeordnete Notizen.
zotseek-pref-fullPaper = Vollständiges Dokument
zotseek-pref-fullPaperMenu =
    .label = Vollständiges Dokument (gründlicher)
zotseek-pref-fullSpeed = Gründlich · Abstract + Notizen + PDF
zotseek-pref-fullDesc = Indiziert dieselben Metadaten, untergeordnete Notizen und den vollständigen PDF-Inhalt mit Seitenzahlen.
zotseek-pref-mcpServer = Zugriff für KI-Agenten
zotseek-pref-mcpServerLabel =
    .label = KI-Agenten erlauben, Ihre Bibliothek zu lesen und Eintragsindizes zu pflegen (lokaler MCP-Server)
zotseek-pref-mcpServerDesc = Erlaubt lokalen Clients, Metadaten, Notizen und PDFs zu lesen, den ZotSeek-Index für angegebene Einträge zu aktualisieren und OCR-Sicherungen per REST als Anhänge zu speichern. Bei Cloud-Embeddings wird Text an den konfigurierten Anbieter gesendet.
zotseek-pref-mcpServerUrl = Verbinden mit:
zotseek-pref-mcpServerWarning = Der lokale HTTP-Server von Zotero ist deaktiviert. Aktivieren Sie unter Einstellungen → Erweitert die Option „Anderen Anwendungen auf diesem Computer die Kommunikation mit Zotero erlauben“.
zotseek-pref-autoIndexing = Automatische Wartung
zotseek-pref-autoIndexLabel =
    .label = Index beim Start von Zotero prüfen und aktualisieren
zotseek-pref-autoIndexDesc = Prüft beim Start den ausgewählten Bibliotheksbereich, aktualisiert hinzugefügte oder geänderte Einträge, entfernt Einträge für aus Zotero gelöschte oder inzwischen ausgeschlossene Dokumente und zeigt den Fortschritt unten rechts an.
zotseek-pref-checkNowResult = { $checked } Einträge geprüft; { $changed } aktualisiert; { $removed } Indexeinträge entfernt.
zotseek-indexing-noteUpdate = Notizen für { $count } Einträge werden aktualisiert…
zotseek-indexing-noteUpdateComplete = Notizen für { $count } Einträge aktualisiert
zotseek-pref-indexScope = Indexbereich
zotseek-pref-indexScopeUser =
    .label = Meine Bibliothek
zotseek-pref-indexScopeAll =
    .label = Alle Bibliotheken
zotseek-pref-indexScopeDesc = Dieser Bereich gilt für die manuelle Aktion „Index prüfen und aktualisieren“ und die automatische Wartung beim Start.
zotseek-pref-searchSettings = Sucheinstellungen
zotseek-pref-resultsToShow = Anzuzeigende Ergebnisse
zotseek-pref-resultsToShowDesc = Anzahl der anzuzeigenden Treffer (5–100)
zotseek-pref-minSimilarity = Minimale Ähnlichkeit
zotseek-pref-minSimilarityDesc = % — Treffer mit geringer Qualität ausblenden (0–100)
zotseek-pref-defaultSearchMode = Standardsuchmodus
zotseek-pref-defaultSearchModeDesc = Ändert den Standardsuchmodus.
zotseek-pref-advancedSettings = Erweiterte Einstellungen
zotseek-pref-modelInputSettings = Aufteilung und Modelleingabe
zotseek-pref-modelOptionalHint = (bei Auswahl konfigurieren)
zotseek-pref-maxTokens = Maximale Tokens pro Chunk
zotseek-pref-maxTokensDesc = Optionale Überschreibung; die Richtlinie des aktiven Modells legt das endgültige Limit fest
zotseek-pref-modelInputPolicy = Limit: { $limit } · Empfohlen: { $recommended }
zotseek-pref-modelInputUnknown = vom Server verwaltet
zotseek-pref-modelInputPrefixRequired = erforderlich
zotseek-pref-modelInputPrefixNone = keines
zotseek-pref-modelStatusBundled = Integriert
zotseek-pref-modelStatusInstalled = Installiert
zotseek-pref-modelStatusDownload = Download erforderlich · etwa { $size } MB
zotseek-pref-modelMultilingual = mehrsprachig
zotseek-modelDownloadChoiceTitle = ZotSeek · Lokales Modell installieren
zotseek-modelDownloadChoiceMessage =
    { $model } ist nicht installiert. Der automatische Download speichert etwa { $size } MB Modelldateien von Hugging Face auf diesem Computer.

    Beim Download werden keine Inhalte der Zotero-Bibliothek gesendet.
zotseek-modelDownloadAutomatic = Automatischer Download (empfohlen)
zotseek-modelDownloadManual = Manueller Download
zotseek-modelDownloadCancel = Abbrechen
zotseek-modelDownloadManualTitle = Manueller Modell-Download
zotseek-modelDownloadManualMessage = Laden Sie die erforderlichen Dateien von der offiziellen Modellseite herunter und speichern Sie sie am Installationsort. Die aufgeführten Unterverzeichnisse müssen erhalten bleiben.

    Modell: { $model }
    Offizielle Seite: { $page }

    Erforderliche Dateien:
    { $files }

    Installationsort:
    { $path }
zotseek-modelDownloadOpenPage = Modellseite öffnen
zotseek-modelDownloadOpenLocation = Installationsort öffnen
zotseek-modelDownloadClose = Schließen
zotseek-modelDownloadStarting = { $model } wird heruntergeladen…
zotseek-modelDownloadProgress = { $model } wird heruntergeladen: Datei { $done } von { $total }
zotseek-modelDownloadFailed = Modellvorgang fehlgeschlagen: { $error }
zotseek-modelDownloadRevealFailedTitle = Installationsort konnte nicht geöffnet werden
zotseek-modelDownloadRevealFailedMessage = ZotSeek konnte den Installationsort des Modells nicht öffnen. Sie können diesen Pfad kopieren und manuell öffnen:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = Empfohlene Einstellung verwenden
zotseek-pref-serverConfigTitle = Local-Server-Modell
zotseek-pref-serverConfigDesc = Konfigurieren Sie den festen Local-Server-Modellplatz in der JSON-Profilvorlage. ZotSeek prüft ihn beim Start; bearbeiten Sie die Datei und starten Sie Zotero neu, um Änderungen anzuwenden.
zotseek-pref-serverConfigPath = Vorlage:
zotseek-pref-serverConfigNotLoaded = Die Vorlage wurde noch nicht geladen. Starten Sie Zotero neu.
zotseek-pref-serverConfigLoaded = Local Server ({ $model }) ist konfiguriert. Bearbeiten Sie die Datei und starten Sie Zotero neu, um Änderungen anzuwenden.
zotseek-pref-serverConfigNone = Local Server (NONE): Kein Local-Server-Modell konfiguriert. Wählen Sie „Local Server“ im Modellmenü, um Einrichtungshinweise anzuzeigen.
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN): { $errors } Konfigurationsfehler. Prüfen Sie Modell-ID, Loopback-Service-URL, Vektordimensionen, Tokenbudgets sowie Query-/Dokumentpräfixe in der Vorlage.
zotseek-pref-serverModelIncomplete = Die Informationen zum Local-Server-Modell sind unvollständig. Konfigurieren Sie die JSON-Vorlage und starten Sie Zotero neu.
zotseek-serverConfigRequiredTitle = Local Server konfigurieren
zotseek-serverConfigRequiredMessage =
    Local Server ist ausgewählt. Indexierung und semantische Suche stehen nach der Einrichtung zur Verfügung. Die Stichwortsuche bleibt verfügbar.

    { $guidance }

    Konfigurationsdatei: { $path }
zotseek-serverConfigMissingEntry = Fülle das Feld „model“ in der Konfigurationsdatei aus, speichere sie und starte Zotero neu.
zotseek-serverConfigInvalidEntry = Die Vorlage enthält { $errors } Konfigurationsfehler. Verwenden Sie das Beispiel in der Vorlage, um Modell-ID, Loopback-Service-URL, Vektordimensionen, Tokenbudgets sowie Query-/Dokumentpräfixe zu vervollständigen.
zotseek-serverConfigOpenLocation = Dateispeicherort öffnen
    .label = Dateispeicherort öffnen
zotseek-serverConfigClose = Schließen
zotseek-serverConfigRevealFailedTitle = Dateispeicherort konnte nicht geöffnet werden
zotseek-serverConfigRevealFailedMessage = ZotSeek konnte den Speicherort der Konfigurationsdatei nicht öffnen. Sie können diesen Pfad kopieren und manuell öffnen:

    { $path }
zotseek-pref-maxChunks = Maximale Chunks pro Dokument
zotseek-pref-maxChunksDesc = Limit für lange Dokumente (1–200)
zotseek-pref-excludeBooks =
    .label = Bücher von der Indizierung ausschließen
zotseek-pref-excludeBooksDesc = Bücher werden nicht indiziert. Vorhandene ZotSeek-U-Indizes für Bücher werden bei der nächsten Indexprüfung entfernt.
zotseek-pref-excludeTag = Schlagwort ausschließen
zotseek-pref-excludeTagDesc = Einträge mit diesem Schlagwort werden nicht indiziert. Vorhandene ZotSeek-U-Indizes für passende Einträge werden bei der nächsten Indexprüfung entfernt. Leer lassen, um die Funktion zu deaktivieren.
zotseek-pref-actions = Aktionen
zotseek-pref-maintenanceRepair = Wartung und Reparatur
zotseek-pref-updateIndex =
    .label = Index prüfen und aktualisieren
zotseek-pref-recommended = ✓ Empfohlen
zotseek-pref-updateIndexDesc = Fügt fehlende Einträge hinzu, aktualisiert Einträge mit geänderten Metadaten, Notizen oder Indizierungseinstellungen, überspringt unveränderte Einträge und entfernt Einträge für aus Zotero gelöschte oder inzwischen ausgeschlossene Dokumente. Änderungen an den Indizierungseinstellungen können vorhandene Einträge neu berechnen.
zotseek-pref-rebuildIndex =
    .label = Index neu erstellen
zotseek-pref-rebuildIndexDesc = Den Index des aktuellen Modells neu erstellen. Die Bestätigung erläutert den Umfang der Löschung und Neuindizierung sowie die Auswirkungen auf manuell bereitgestellten OCR-Text.
zotseek-pref-clearIndex =
    .label = Index löschen
zotseek-pref-dangerZone = Gefahrenzone
zotseek-pref-destructive = ⚠ Nicht rückgängig zu machen
zotseek-pref-clearIndexDesc = Entfernt alle Embeddings aus der Datenbank. Anschließend müssen Sie die Bibliothek neu indizieren.
zotseek-pref-about = Über
zotseek-pref-version = Version:
zotseek-pref-githubRepo =
    .value = GitHub-Repository
zotseek-pref-modelLine = Modell: { $model }
zotseek-pref-avgLine = Ø { $avg } Chunks/Dokument
zotseek-pref-lastIndexedLine = Zuletzt indiziert: { $date }
zotseek-pref-compacted = Datenbank komprimiert
zotseek-pref-compactionFailed = Komprimierung fehlgeschlagen
zotseek-pref-healthHeader = Datenbankstatus
zotseek-pref-healthOrphans = Nicht zugeordnete Embeddings: { $count }
zotseek-pref-healthOrphansDesc = Embeddings, deren Quelldokumente nicht Ihrer aktuellen Bibliothek zugeordnet werden konnten. Das Löschen gibt Speicherplatz frei, kann aber nicht rückgängig gemacht werden.
zotseek-pref-healthPurgeOrphans =
    .label = Nicht zugeordnete löschen
zotseek-pref-healthPurgeConfirmTitle = Nicht zugeordnete Embeddings löschen
zotseek-pref-healthPurgeConfirmMsg = Dadurch werden Embeddings für Dokumente, die in Ihrer aktuellen Zotero-Bibliothek nicht gefunden wurden, dauerhaft gelöscht. Fortfahren?
zotseek-pref-healthPurgeDoneTitle = Nicht zugeordnete gelöscht
zotseek-pref-healthPurgeDoneMsg = { $count } nicht zugeordnete Einträge entfernt.
zotseek-pref-healthPurgeFailedTitle = Löschen fehlgeschlagen
zotseek-pref-modelCoverageNoItems = Es wurden noch keine Einträge indiziert.
zotseek-pref-modelCoverage = Mit dem aktiven Modell durchsuchbar: { $covered } von { $total } Einträgen.
zotseek-pref-modelServerEntry = Lokaler Server ({ $model }) · { $dimensions }d · { $url }
zotseek-pref-modelIndexStats = Einträge: { $items } · Abschnitte: { $chunks } · { $size }
zotseek-pref-modelNotIndexed = Nicht indiziert
zotseek-pref-modelConfiguredInJson = In JSON konfiguriert
zotseek-pref-modelServerEditHint = Bearbeiten Sie die Vorlage des Servermodells und starten Sie Zotero neu, um diesen Eintrag zu ändern.
zotseek-pref-modelBundledRemovalHint = Das mit ZotSeek gelieferte Modell kann nicht entfernt werden.
zotseek-pref-modelActiveRemovalHint = Wechseln Sie zu einem anderen Modell, bevor Sie das aktive Modell entfernen.
zotseek-pref-modelTemplate = Vorlage
zotseek-pref-modelActive = Aktiv
zotseek-pref-manageModelsNote = „Entfernen“ löscht ein installiertes lokales Modell und seine Einbettungen. Lokale Servermodelle werden in der JSON-Vorlage verwaltet. Das Cloud-Modell wird weiter unten eingerichtet.
zotseek-pref-modelSwitchIndexing = Schließen Sie die laufende Indizierung ab oder brechen Sie sie ab, bevor Sie das Modell wechseln.
zotseek-pref-compactDatabaseReclaim =
    .label = Datenbank komprimieren ({ $size } freigeben)
zotseek-pref-excludeTagPlaceholder =
    .placeholder = Schlagwort eingeben

## Search dialog

zotseek-search-search =
    .value = Suche:
zotseek-search-placeholder =
    .placeholder = Suchanfrage eingeben (Suche startet während der Eingabe automatisch)… | Z. B.: Literatur zum Zusammenhang zwischen höherem Erziehungsstress und geringerer Eltern-Kind-Hirnsynchronität
zotseek-search-addQuery =
    .label = +
    .tooltiptext = Eine weitere Suchanfrage für eine UND-/ODER-Kombination hinzufügen
zotseek-search-searchBtn =
    .label = Suchen
zotseek-search-and =
    .label = UND
zotseek-search-or =
    .label = ODER
zotseek-search-using =
    .value = mit
zotseek-search-minimum =
    .label = Minimum
zotseek-search-product =
    .label = Produkt
zotseek-search-average =
    .label = Durchschnitt
zotseek-search-andDesc =
    .value = — Treffer müssen beide Suchanfragen erfüllen
zotseek-search-query2 =
    .value = Suchanfrage 2:
zotseek-search-query3 =
    .value = Suchanfrage 3:
zotseek-search-query4 =
    .value = Suchanfrage 4:
zotseek-search-enterQuery = Suchanfrage { $n } eingeben…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = Diese Suchanfrage entfernen
zotseek-search-mode =
    .value = Modus:
zotseek-search-modeHybrid =
    .label = 🔗 Hybrid (empfohlen)
zotseek-search-modeSemantic =
    .label = 🧠 Nur semantisch
zotseek-search-modeKeyword =
    .label = 🔤 Nur Schlüsselwörter
zotseek-search-modeDesc =
    .value = Treffertyp: 🔗 beide Suchen · 🧠 KI-Treffer · 🔤 Schlüsselworttreffer
zotseek-search-results =
    .value = Ergebnisse:
zotseek-search-bySection = Nach Abschnitt
zotseek-search-byLocation = Nach Position (genaue Seite und Absatz)
zotseek-search-settings =
    .label = ⚙ Einstellungen
    .tooltiptext = ZotSeek-Einstellungen öffnen
zotseek-search-openSelected =
    .label = Auswahl öffnen
zotseek-search-close =
    .label = Schließen
zotseek-search-initializing = Suche wird initialisiert…
zotseek-search-hybrid = Hybrid
zotseek-search-semantic = Semantisch
zotseek-search-keyword = Schlüsselwort
zotseek-search-loadingModel = KI-Modell wird geladen (beim ersten Mal kann dies einen Moment dauern)…
zotseek-search-finding = { $mode }-Suche: Einträge werden gesucht…
zotseek-search-findingMulti = { $mode }-Suche ({ $op }): Einträge werden gesucht…
zotseek-search-noItemsFound = Keine Einträge gefunden
zotseek-search-showInLibrary = In Bibliothek anzeigen
zotseek-search-showItemsInLibrary = { $count } Einträge in Bibliothek anzeigen
zotseek-search-addToCollection = Zur Sammlung hinzufügen
zotseek-search-noCollections = Keine Sammlungen
zotseek-search-moreCollections = … und { $count } weitere
zotseek-search-foundItems = { $count } Einträge gefunden
zotseek-search-foundItemsFromMatches = { $count } Einträge gefunden (aus { $matches } Treffern)
zotseek-search-foundItemsQuery = { $count } Einträge gefunden ({ $query })
zotseek-search-searching = Suche läuft…
zotseek-search-searchLabel = Suchen
zotseek-search-searchingMoment = Suche startet gleich…
zotseek-search-queryTooShort = Geben Sie mindestens 2 CJK-Zeichen oder 3 andere Zeichen ein
zotseek-search-failed = Suche fehlgeschlagen: { $error }
zotseek-search-noItemsMatchingAll = Keine Einträge gefunden, die alle Suchanfragen erfüllen
zotseek-search-matchBoth = — Treffer müssen beide Suchanfragen erfüllen
zotseek-search-matchAll = — Treffer müssen alle Suchanfragen erfüllen
zotseek-search-matchAny = — Treffer können eine beliebige Suchanfrage erfüllen

## Results table columns

zotseek-column-match = Treffer
zotseek-column-title = Titel
zotseek-column-authors = Autoren
zotseek-column-year = Jahr
zotseek-column-location = Position
zotseek-column-section = Abschnitt

## Source labels

zotseek-source-abstract = Abstract
zotseek-source-fulltext = Volltext
zotseek-source-title = Titel
zotseek-source-methods = Methoden
zotseek-source-results = Ergebnisse
zotseek-source-content = Inhalt
zotseek-source-note = Notiz
zotseek-search-hybrid-menuitem =
    .label = 🔗 Hybrid (empfohlen)
zotseek-search-semantic-menuitem =
    .label = 🧠 Nur semantisch
zotseek-search-keyword-menuitem =
    .label = 🔤 Nur Schlüsselwörter

## Similar documents dialog

zotseek-similar-title =
    .title = Ähnliche Dokumente finden
zotseek-similar-similarTo = Ähnlich zu:{ " " }
zotseek-similar-loading = Wird geladen…
zotseek-similar-openSelected =
    .label = Auswahl öffnen
zotseek-similar-close =
    .label = Schließen
zotseek-similar-initFailed = Initialisierung fehlgeschlagen: { $error }
zotseek-similar-noSource = Kein Quelldokument ausgewählt
zotseek-similar-itemNotInLocalLibrary = Dieser Eintrag befindet sich nicht in Ihrer lokalen Zotero-Bibliothek.
zotseek-similar-finding = Ähnliche Dokumente werden gesucht…
zotseek-similar-loadingModel = KI-Modell wird geladen…
zotseek-similar-searching = Suche läuft…
zotseek-similar-noResults = Keine ähnlichen Dokumente gefunden
zotseek-similar-found = { $count } ähnliche Dokumente gefunden
zotseek-similar-searchFailed = Suche fehlgeschlagen: { $error }

## Indexing progress

zotseek-indexing-title = ZotSeek-Indizierung
zotseek-indexing-clearTitle = ZotSeek-Index wird gelöscht
zotseek-indexing-clearConfirmTitle = ZotSeek-Index löschen
zotseek-indexing-clearConfirmMsg =
    · Alle ZotSeek-Indizes aller Bibliotheken und Modelle werden geleert.
    Um ZotSeek wieder zur Suche zu nutzen, muss die Bibliothek neu indexiert werden.

    Zotero-Referenzen, PDFs, Notizen und OCR-Zwischenspeicher bleiben erhalten.
zotseek-indexing-clearConfirmButton = Index löschen
zotseek-indexing-initStorage = Speicher wird initialisiert…
zotseek-indexing-deletingAll = Alle Embeddings werden gelöscht…
zotseek-indexing-clearedSuccess = Index erfolgreich gelöscht!
zotseek-indexing-clearedMsg = Index erfolgreich gelöscht.

    Sie können Ihre Bibliothek jetzt neu indizieren.
zotseek-indexing-rebuildTitle = ZotSeek-Index neu erstellen
zotseek-indexing-rebuildConfirmTitle = ZotSeek-Index neu erstellen
zotseek-indexing-rebuildConfirmMsg = Der Index des aktuellen Modells wird zuerst für alle persönlichen und Gruppenbibliotheken gelöscht. Anschließend wird der Index für etwa { $count } Einträge in { $scope } neu erstellt. Die Indizes anderer Modelle bleiben erhalten.
zotseek-indexing-rebuildOcrNotice = Bei der Neuindizierung im Volltextmodus wird standardmäßig die PDF-Datei gelesen. Text aus einem manuell bereitgestellten OCR-Cache kann aus den ZotSeek-Suchergebnissen verschwinden, selbst wenn Cache und Sicherungen noch vorhanden sind.
zotseek-indexing-rebuildConfirmButton = Index neu erstellen
zotseek-indexing-strategyUpdateTitle = ZotSeek · Segmentierungsstrategie aktualisiert
zotseek-indexing-strategyUpdateMessage = In { $scope } verwenden { $count } Einträge die frühere Segmentierung und können aktualisiert werden.
zotseek-indexing-strategyUpdateButton = Index aktualisieren
zotseek-indexing-strategyUpdateCloud = ZotSeek sendet den betreffenden Indextext an { $provider }. Der Anbieter kann Gebühren berechnen.
zotseek-indexing-strategyUpdateResult = { $processed } Einträge verarbeitet, { $updated } Indizes aktualisiert und { $kept } alte Indizes beibehalten.
zotseek-indexing-strategyUpdateUnavailable = Im aktuellen Bereich können keine alten Indizes aktualisiert werden.
zotseek-indexing-strategyUpdateBlocked =
    · Alte Indizes müssen verarbeitet werden
    Es läuft bereits eine Indexierung. Versuche es später erneut.
zotseek-indexing-rebuildingTitle = ZotSeek-Index wird neu erstellt
zotseek-indexing-clearingExisting = Vorhandener Index wird gelöscht…
zotseek-indexing-existingCleared = ✓ Index des aktuellen Modells gelöscht
zotseek-indexing-loading = Wird geladen…
zotseek-indexing-alreadyInProgress = Es läuft bereits eine Indexierung. Warte auf ihren Abschluss und versuche es erneut.
zotseek-indexing-selectItems = Bitte wählen Sie Einträge zum Indizieren aus.
zotseek-indexing-selectCollection = Bitte wählen Sie zuerst eine Sammlung aus.

    (Klicken Sie in der linken Seitenleiste auf eine Sammlung.)
zotseek-indexing-emptyCollection = Die Sammlung „{ $name }“ enthält keine Literaturangaben.
zotseek-indexing-emptyCollections = Die { $count } gewählten Sammlungen enthalten keine Literaturangaben.
zotseek-indexing-updateTitle = ZotSeek – Index prüfen und aktualisieren
zotseek-indexing-updateConfirmMsg = Index für { $scope } prüfen und aktualisieren? ZotSeek fügt fehlende Einträge hinzu, aktualisiert Einträge mit geänderten Metadaten, Notizen oder Indizierungseinstellungen, überspringt unveränderte Einträge und entfernt Einträge für aus Zotero gelöschte oder inzwischen ausgeschlossene Dokumente. Änderungen an den Indizierungseinstellungen können vorhandene Einträge mit den aktuellen Einstellungen neu berechnen.
zotseek-indexing-updateConfirmButton = Index prüfen und aktualisieren
zotseek-indexing-confirmCancel = Abbrechen
zotseek-indexing-scopeUser = Ihre persönliche Bibliothek
zotseek-indexing-scopeAll = alle Ihre Bibliotheken (persönlich + Gruppen)

zotseek-indexing-configChangeTitle = ZotSeek · Indexeinstellungen geändert
zotseek-indexing-configChangeMessage =
    Bereich „{ $scope }“
    { $affected ->
        [one] Die Einstellungen für einen bereits indizierten Eintrag müssen aktualisiert werden.
       *[other] Die Einstellungen für { $affected } bereits indizierte Einträge müssen aktualisiert werden.
    }
    { $rebuildRequired ->
        [0] Diese Einstellungsänderung erfordert keine Neuberechnung von Embeddings.
        [one] Ein Eintrag muss erneut verarbeitet werden. Dabei können Embeddings neu berechnet werden.
       *[other] Diese Einstellungsänderung erfordert die erneute Verarbeitung von { $rebuildRequired } Einträgen. Dabei können Embeddings neu berechnet werden.
    }
    Die Prüfung berücksichtigt auch neue und geänderte Einträge sowie zu entfernende Indexeinträge.
zotseek-indexing-configChangeLater = Später

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · Indexierung fortsetzen
zotseek-resume-message =
    · Die letzte Indexierung wurde unterbrochen.

    „Indexierung fortsetzen“ prüft { $count } Einträge in { $scope } und bearbeitet nur offene oder veraltete Einträge.

    Nach „Später“ oder Schließen fragt ZotSeek beim nächsten Start erneut.
zotseek-resume-confirm = Indexierung fortsetzen
zotseek-resume-scopeLibrary = Ihre Bibliotheken
zotseek-resume-scopeUserLibrary = Ihre persönliche Bibliothek
zotseek-resume-scopeCollection = die Sammlung „{ $name }“
zotseek-resume-scopeCollections = { $count } ausgewählte Sammlungen
zotseek-resume-scopeItems = der Bereich der ausgewählten Einträge
zotseek-indexing-noItemsSelected = Keine Einträge ausgewählt
zotseek-indexing-removedItems = { $count } Einträge aus dem Index entfernt
zotseek-indexing-notInIndex = Die ausgewählten Einträge waren nicht im Index
zotseek-indexing-removeFailed = Entfernen aus dem Index fehlgeschlagen
zotseek-indexing-mode = Indizierungsmodus: { $mode }
zotseek-indexing-checking = Bereits indizierte Einträge werden geprüft…
zotseek-indexing-skippedExcluded = ✓ { $count } ausgeschlossene Einträge übersprungen
zotseek-indexing-skippedIndexed = ✓ { $count } bereits indizierte Einträge übersprungen
zotseek-indexing-allIndexed = Alle Einträge sind bereits indiziert!
zotseek-indexing-allInIndex = ✓ { $count } Einträge bereits im Index
zotseek-indexing-nothingToIndex = Nichts zu indizieren — alle Einträge sind aktuell!
zotseek-indexing-loadingModel = KI-Modell wird geladen (Transformers.js)…
zotseek-indexing-modelLoaded = ✓ KI-Modell geladen
zotseek-indexing-batchExtracting = Stapel { $current }/{ $total }: Text wird extrahiert…
zotseek-indexing-batchEmbedding = Stapel { $current }/{ $total }: Embeddings werden erzeugt…
zotseek-indexing-batchEmbeddingChunks = Stapel { $current }/{ $total }: Chunks werden eingebettet
zotseek-indexing-chunksFailed = ⚠ { $count } Chunks übersprungen in: { $items }
zotseek-indexing-batchSaving = Stapel { $current }/{ $total }: Prüfpunkt wird gespeichert…
zotseek-indexing-checkpoint = ✓ Prüfpunkt { $current }/{ $total }: { $items } Einträge, { $chunks } Chunks gespeichert
zotseek-indexing-complete = Indizierung abgeschlossen!
zotseek-indexing-completeMode = ✓ Modus: { $mode }
zotseek-indexing-completePrevious = ✓ Bereits indiziert: { $count } Einträge
zotseek-indexing-completeNew = ✓ Neu indiziert: { $count } Einträge
zotseek-indexing-completeChunks = ✓ Chunks insgesamt: { $count }
zotseek-indexing-completeAvg = ✓ Ø Chunks/Eintrag: { $avg }
zotseek-indexing-completeDuration = ✓ Dauer: { $duration }
zotseek-indexing-completeNoContent = ⚠ Kein Inhalt: { $count } Einträge
zotseek-indexing-truncationTitle = Einige Inhalte wurden nicht indiziert
zotseek-indexing-truncationDetail = Bei { $count } Einträgen wurde das Limit für Textabschnitte überschritten. Bereits indizierte Inhalte bleiben durchsuchbar.
zotseek-indexing-completeSuccess = Indizierung erfolgreich abgeschlossen!
zotseek-indexing-cancelled = Indizierung abgebrochen
zotseek-indexing-pauseAction = Indizierung pausieren
zotseek-indexing-pausingAction = Wird pausiert…
zotseek-indexing-pauseTooltip = Nach dem aktuellen sicheren Prüfpunkt anhalten und beim nächsten Start von Zotero fortsetzen
zotseek-indexing-paused = Indizierung pausiert. ZotSeek bietet beim nächsten Start von Zotero an, genau diesen Bereich fortzusetzen.
zotseek-indexing-failed = Indizierung fehlgeschlagen: { $error }
zotseek-indexing-clearFailed = Der Index konnte nicht geleert werden: { $error }
zotseek-indexing-rebuildFailed = Der Index konnte nicht neu aufgebaut werden: { $error }
zotseek-indexing-batchExtractingItem = Stapel { $current }/{ $total }: { $title }
zotseek-indexing-progressItems = Einträge werden indiziert: { $count }
zotseek-indexing-progressCount = Verarbeitete Einträge: { $current }/{ $total }
zotseek-indexing-progressEta =
    { $minutes ->
        [0] Geschätzte Restzeit: { $seconds } s
       *[other] Geschätzte Restzeit: { $minutes } min { $seconds } s
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = Indizierung: { $title }
zotseek-indexing-progressLoadingModel = Modell wird geladen…
zotseek-indexing-allExcluded = Alle Einträge sind von der Indizierung ausgeschlossen
zotseek-indexing-extracting = Wird extrahiert…
zotseek-indexing-noContent = ✗ Kein Inhalt gefunden
zotseek-indexing-embedding = Embeddings werden erzeugt { $current }/{ $total }…
zotseek-indexing-saving = Wird gespeichert…
zotseek-indexing-chunksIndexed = ✓ { $count } Chunks indiziert
zotseek-indexing-chunksIndexedWithFailed = ✓ { $count } Chunks indiziert ({ $failed } fehlgeschlagen)

## Export to Collection (issue #28)

# Keys referenced via data-l10n-id on XUL elements use the .attr = value form
# so Fluent sets the named attribute instead of wiping the element's children.
# Keys consumed via formatValueSync / getString() from JS stay as plain key = text.

zotseek-export-saveAsCollection =
    .label = Ergebnisse als Sammlung speichern
zotseek-export-addToCollectionNew =
    .label = Neue Sammlung…
zotseek-export-dialogTitle =
    .title = Ergebnisse als Sammlung speichern
zotseek-export-nameLabel =
    .value = Sammlungsname:
zotseek-export-libraryLabel =
    .value = Bibliothek:
zotseek-export-ok =
    .label = Speichern
zotseek-export-cancel =
    .label = Abbrechen
zotseek-export-itemcountSimple = { $count } Einträge → { $destination }
zotseek-export-itemcountFiltered = { $kept } von { $total } Einträgen in „{ $destination }“ speichern. Übersprungen: { $reasons }.
zotseek-export-reasonOtherLibrary = { $count } in anderen Bibliotheken
zotseek-export-reasonDeleted = { $count } gelöscht
zotseek-export-itemcountEmpty = Keine Einträge hinzuzufügen.
zotseek-export-statusExported = { $count } Einträge zu „{ $name }“ hinzugefügt.
zotseek-export-statusExportedSkipped = { $count } Einträge zu „{ $name }“ hinzugefügt, { $skipped } übersprungen.
zotseek-export-statusFailed = Speichern der Ergebnisse als Sammlung fehlgeschlagen.

## Preference group headers

zotseek-prefs-group-status = Status
zotseek-prefs-group-models = Modelle
zotseek-prefs-group-indexing = Indizierung
zotseek-prefs-group-search = Suche
zotseek-prefs-group-maintenance = Integrationen und Wartung
zotseek-prefs-exclusions = Ausschlüsse

## Model section headers (fallbacks existed in XHTML only; adds the missing ftl entries)

zotseek-pref-embeddingModelTitle = Embedding-Modell
zotseek-pref-manageModelsTitle = Installierte Modelle verwalten
zotseek-indexing-cloudRebuildConfirmTitle = Cloud-Index neu erstellen?
zotseek-indexing-cloudRebuildConfirmMsg = Der Index für etwa { $count } Einträge in { $scope } wird neu erstellt. Ein bestehender Indexeintrag wird erst nach erfolgreicher Verarbeitung ersetzt. Der Text wird an den konfigurierten Cloud-Anbieter gesendet. Dabei können Kosten entstehen.
zotseek-indexing-cloudStrategyRebuildConfirmMsg = Der Cloud-Index verwendet eine ältere Segmentierungsstrategie. Der Index des aktuellen Modells wird für alle persönlichen und Gruppenbibliotheken gelöscht und anschließend für etwa { $count } Einträge in { $scope } neu erstellt. Der Text wird an den konfigurierten Cloud-Anbieter gesendet. Dabei können Kosten entstehen. Die Indizes anderer Modelle bleiben erhalten.

## Einstellungen für Literaturzusammenfassungen

zotseek-prefs-group-brief = Literaturzusammenfassungen (Experimentell)
zotseek-pref-brief-title = Literaturzusammenfassungen
zotseek-pref-brief-enabled =
    .label = Literaturzusammenfassungen aktivieren
zotseek-pref-brief-enabled-desc = Auf Wunsch eine experimentelle Literaturzusammenfassung aus dem PDF einer Arbeit erstellen.
zotseek-pref-brief-provider = Gemeinsamer Anbieter
zotseek-pref-brief-open-cloud-settings = Zugangsdaten konfigurieren
zotseek-pref-brief-model = Generierungsmodell
zotseek-pref-brief-test = Verbindung testen
zotseek-pref-brief-create-prompts = Meine Zusammenfassungs-Prompts erstellen…
zotseek-pref-brief-create-prompts-desc = Zusammengehörige Prompts für Standard-, Review- und Theoriearbeiten erstellen.
zotseek-pref-brief-standard-prompt = Prompt für Standardarbeiten
zotseek-pref-brief-review-prompt = Prompt für Reviews/Theoriearbeiten
zotseek-pref-brief-advanced = Erweitert
zotseek-pref-brief-import-standard = Standard-Prompt importieren…
zotseek-pref-brief-import-review = Review-Prompt importieren…
zotseek-pref-brief-reset-prompts = Integrierte Prompts wiederherstellen
zotseek-pref-brief-max-input = Maximale Eingabetoken
zotseek-pref-brief-max-input-desc = Eingabebudget des Generierungsmodells.
zotseek-pref-brief-max-output = Maximale Ausgabetoken
zotseek-pref-brief-max-output-desc = Reserviertes Ausgabebudget für die Generierung.
zotseek-pref-brief-thinking-enabled =
    .label = Erweitertes Schlussfolgern aktivieren

## Assistent für Literaturzusammenfassungs-Prompts

zotseek-brief-prompt-wizard-title = Prompts für Literaturzusammenfassungen anpassen
zotseek-brief-prompt-wizard-domain-label = Thema oder Forschungsgebiet
zotseek-brief-prompt-wizard-language-label = Ausgabesprache
zotseek-brief-prompt-wizard-habits-label = Lese- und Analysepräferenzen
zotseek-brief-prompt-wizard-location-label = Speicherort der Prompts
zotseek-brief-prompt-wizard-open-location = Prompt-Ordner öffnen
zotseek-brief-prompt-wizard-cancel = Abbrechen

## Status und Einwilligung für Literaturzusammenfassungen

zotseek-pref-brief-prompt-bundled = Integriert ({ $file })
zotseek-pref-brief-prompt-time-unknown = Aktualisierungszeit unbekannt
zotseek-pref-brief-prompt-custom = Benutzerdefiniert ({ $file }), aktualisiert am { $updated }
zotseek-pref-brief-provider-summary = Anbieter: { $provider } · Zugangsdaten: { $credential }
zotseek-pref-brief-key-configured = API-Schlüssel konfiguriert
zotseek-pref-brief-key-missing = API-Schlüssel nicht konfiguriert
zotseek-pref-brief-unsupported-provider = Literaturzusammenfassungen unterstützen derzeit nur Alibaba Bailian.
zotseek-pref-brief-key-required = Konfigurieren Sie vor der Nutzung einen Alibaba-Bailian-API-Schlüssel.
zotseek-pref-brief-connection-verified = Verbindung bestätigt
zotseek-pref-brief-connection-not-verified = Verbindung nicht bestätigt
zotseek-pref-brief-invalid-settings = Ungültige Einstellungen für die Zusammenfassung: { $error }
zotseek-pref-brief-status-failed = Erstellung der Zusammenfassung fehlgeschlagen: { $error }
zotseek-pref-brief-settings-saved = Einstellungen für Zusammenfassungen gespeichert.
zotseek-pref-brief-cancelling = Erstellung der Zusammenfassung wird abgebrochen…
zotseek-pref-brief-consent-title = Erstellung einer Literaturzusammenfassung erlauben?
zotseek-pref-brief-test-consent-title = ZotSeek · Verbindung für Kurzberichte testen
zotseek-pref-brief-test-consent-message = ZotSeek sendet nur festen Testtext an { $provider }. Es können geringe API-Gebühren anfallen.
zotseek-pref-brief-consent-message = Für eine Zusammenfassung sendet ZotSeek den Titel, das Abstract und den Text der PDF-Seiten an { $provider }. Beim Erstellen von Prompt-Vorlagen werden die beiden Vorlagen und Ihre Formulareingaben gesendet. Für Ihr BYOK-Konto können Kosten anfallen; auch ein Verbindungstest kann geringe Kosten verursachen. Fortfahren?
zotseek-pref-brief-testing = Verbindung wird getestet…
zotseek-pref-brief-test-failed = Verbindungstest fehlgeschlagen: { $error }
zotseek-pref-brief-connection-required = Bestätigen Sie die Verbindung, bevor Sie eine Zusammenfassung erstellen.
zotseek-pref-brief-import-failed = Prompt konnte nicht importiert werden: { $error }
zotseek-pref-brief-reset-title = ZotSeek · Integrierte Prompts wiederherstellen
zotseek-pref-brief-reset-message =
    Die Prompts für Standardartikel und für Übersichten oder Theorieartikel wechseln zu den integrierten Fassungen.

    Importierte Originaldateien und heruntergeladene Dateien bleiben erhalten.
zotseek-pref-brief-reset-done = Integrierte Prompts wiederhergestellt.

## Literature brief menu and runtime status

zotseek-menu-generateBrief = Literaturzusammenfassung erstellen
zotseek-brief-disabled = Literaturzusammenfassungen sind deaktiviert.
zotseek-brief-busy = Ein Kurzberichtauftrag läuft bereits. Warte auf seinen Abschluss und versuche es erneut.
zotseek-brief-connection-required = Bestätigen Sie die Verbindung zur Literaturzusammenfassung vor der Erstellung.
zotseek-brief-start-failed = Erstellung der Literaturzusammenfassung konnte nicht gestartet werden: { $error }
zotseek-brief-cancelling = Erstellung der Literaturzusammenfassung wird abgebrochen…
zotseek-brief-cancel-task = Aufgabe abbrechen
zotseek-brief-cancel-tooltip = Diese Aufgabe für eine Literaturzusammenfassung abbrechen
zotseek-brief-progress-title = Erstellung der Literaturzusammenfassung
zotseek-brief-progress-summary = { $completed } von { $total } abgeschlossen · Erfolgreich: { $success } · Fehlgeschlagen: { $failed } · Übersprungen: { $skipped } · Abgebrochen: { $cancelled }
zotseek-brief-progress-active = Wird verarbeitet: { $title }
zotseek-brief-progress-latest = { $title }: { $status }
zotseek-brief-progress-latest-with-reason = { $title }: { $status } ({ $reason })
zotseek-brief-progress-complete = Aufgabe für Literaturzusammenfassung abgeschlossen.
zotseek-brief-summary-title = ZotSeek · Ergebnisse der Literaturkurzberichte
zotseek-brief-summary-message = Erstellt: { $success }, fehlgeschlagen: { $failed }, übersprungen: { $skipped }.
zotseek-brief-usage-heading = Vom Anbieter gemeldete Token-Nutzung:
zotseek-brief-usage-input = Eingabe { $tokens }
zotseek-brief-usage-output = Ausgabe { $tokens }
zotseek-brief-usage-reasoning = Schlussfolgerung { $tokens } (separat)
zotseek-brief-usage-total = Vom Anbieter gemeldet: insgesamt { $tokens } Token.
zotseek-brief-usage-total-unavailable = Gesamt: Anbieter hat keinen verwendbaren Wert zurückgegeben
zotseek-brief-usage-requests = Verwendbare Nutzung zurückgegeben: { $reported } von { $total } Anfragen
zotseek-brief-usage-incomplete = Die Verbrauchsangaben erfassen { $reported } von { $total } Anfragen, für die der Anbieter Werte meldete.
zotseek-brief-status-success = Erfolgreich
zotseek-brief-status-failed = Fehlgeschlagen
zotseek-brief-status-skipped = Übersprungen
zotseek-brief-status-cancelled = Abgebrochen
zotseek-brief-skip-reason-insufficient-text = kein extrahierbarer PDF-Text
zotseek-brief-skip-reason-existing-note = ZotSeek-Kurzbericht vorhanden
zotseek-brief-skip-reason-no-main-pdf = kein Haupt-PDF
zotseek-brief-select-one = Wählen Sie eine reguläre Arbeit oder einen PDF-Anhang aus.
zotseek-brief-invalid-selection = Das ausgewählte Element ist keine zulässige Arbeit oder kein zulässiger PDF-Anhang.
zotseek-brief-existing-note-title = Vorhandene untergeordnete Notizen
zotseek-brief-existing-note-message = Zu dieser Referenz gibt es bereits Notizen. Soll eine separate Kurzberichtnotiz erstellt werden?
zotseek-brief-select-collection = Wählen Sie zuerst eine Sammlung aus.
zotseek-brief-no-eligible = Die ausgewählte Sammlung enthält keine Referenzen für Kurzberichte. Füge Referenzen hinzu oder wähle eine andere Sammlung.
zotseek-brief-preparation-changed = Anbieter, Modell oder Ausgabelimit haben sich während der Vorbereitung geändert. Starten Sie die Erstellung erneut und bestätigen Sie noch einmal.
zotseek-brief-generation-confirm-title = Senden und Erstellen der Literaturzusammenfassungen bestätigen?
zotseek-brief-generation-confirm-message = Zusammenfassungen für { $count } Arbeit(en) erstellen und Titel, Abstracts sowie PDF-Seitentext an { $provider } senden (Modell: { $model }). Geschätzte Eingabe: etwa { $inputTokens } Tokens; Ausgabelimit je Anfrage: { $outputTokens } Tokens; mindestens erwartet: { $requests } Anfrage(n). Die Schätzung dient nur zur Orientierung. Für das BYOK-Konto können Kosten entstehen; maßgeblich sind Anbieterangaben und Abrechnung. Fortfahren?

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = Start nicht möglich: Der Dienst für Literaturzusammenfassungen ist nicht verfügbar.
zotseek-brief-wizard-generating = Zusammengehörige Prompt-Dateien werden erstellt…
zotseek-brief-wizard-required = Geben Sie sowohl ein Forschungsgebiet als auch eine Ausgabesprache an.
zotseek-brief-wizard-invalid-result = Der Dienst für Literaturzusammenfassungen lieferte kein verwendbares Ergebnis.
zotseek-brief-wizard-success = Prompt-Dateien erfolgreich erstellt.
zotseek-brief-wizard-success-no-path = Prompt-Dateien erfolgreich erstellt; kein Speicherort wurde zurückgegeben.
zotseek-brief-wizard-downloaded-not-enabled = Die Prompt-Dateien wurden heruntergeladen, das verwaltete Paar konnte jedoch nicht aktiviert werden. Sie können es erneut versuchen oder die Dateien manuell importieren.
zotseek-brief-wizard-canceled = Erstellung abgebrochen.
zotseek-brief-wizard-canceling = Erstellung wird abgebrochen…
zotseek-brief-wizard-failed = Erstellung fehlgeschlagen. Keine Prompt-Dateien wurden aktiviert.
zotseek-brief-wizard-open-failed = Speicherort der Prompt-Dateien konnte nicht geöffnet werden.
zotseek-brief-wizard-init-failed = Assistent für Prompt-Anpassung konnte nicht gestartet werden.
zotseek-search-itemNotFound = Eintrag nicht gefunden
zotseek-search-extraQueryPlaceholder =
    .placeholder = Suchanfrage { $number } eingeben …
zotseek-search-initFailed = Das Suchfenster konnte nicht initialisiert werden: { $error }
zotseek-search-openItemFailed = Der Eintrag konnte in Zotero nicht geöffnet werden.
zotseek-search-addedToCollection = Zu „{ $name }“ hinzugefügte Einträge: { $count }
zotseek-search-addToCollectionFailed = Die Einträge konnten der Sammlung nicht hinzugefügt werden.
zotseek-search-untitled = Ohne Titel
zotseek-search-itemNotSynced = [Nicht synchronisiert] { $title }
zotseek-pref-brief-refresh-models = Modellliste aktualisieren
zotseek-pref-brief-models-loading = Verfügbare Modelle des aktuellen Anbieters werden geladen …
zotseek-pref-brief-models-loaded = { $count } mögliche Modelle geladen. Ein Verbindungstest ist noch erforderlich.
zotseek-pref-brief-models-empty = Es wurden keine passenden Modelle gefunden. Sie können eine Modell-ID von Hand eingeben.
zotseek-pref-brief-models-failed = Modelle konnten nicht geladen werden: { $error }. Sie können ein Modell von Hand eingeben und testen.
zotseek-brief-wizard-service-title = Modell für Literaturzusammenfassungen verbinden
zotseek-brief-wizard-service-desc = Literaturzusammenfassungen verwenden den Anbieter und API-Schlüssel aus den Cloud-Einstellungen. Wählen und testen Sie hier das Modell für die Zusammenfassungen.
zotseek-brief-wizard-consent =
    .label = Ich stimme zu, dass Anfragen zum Verbindungstest und zur Anpassung der Prompts an den aktuellen Cloud-Anbieter gesendet werden.
zotseek-brief-wizard-consent-desc = Beim Test wird nur ein fester Text gesendet. Bei der Anpassung werden die beiden integrierten Vorlagen und Ihre Antworten gesendet. Publikationen, Notizen und Dateipfade bleiben lokal.
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = Geben Sie ein Modell für Literaturzusammenfassungen an.
zotseek-brief-wizard-consent-required = Stimmen Sie der beschriebenen Datenübermittlung zu, bevor Sie die Verbindung testen oder die Prompts anpassen.
zotseek-brief-wizard-test-required = Führen Sie zuerst den separaten Verbindungstest für dieses Modell durch.
zotseek-brief-wizard-template-title = Vorlage für die Prompts auswählen
zotseek-brief-wizard-template-desc = Passen Sie die beiden integrierten Vorlagen an oder übernehmen Sie sie unverändert.
zotseek-brief-wizard-template-personalized-title = Eigene Prompts erstellen
zotseek-brief-wizard-template-personalized-desc = Beantworten Sie drei kurze Fragen, damit das Modell beide integrierten Vorlagen gezielt anpassen kann.
zotseek-brief-wizard-template-bundled-title = Assistenten überspringen und integrierte Vorlagen verwenden
zotseek-brief-wizard-template-bundled-desc = Die integrierten Vorlagen sind auf Psychologie, Entwicklungspsychologie und kognitive Neurowissenschaften ausgelegt. Die Ausgabesprache ist standardmäßig Chinesisch. Beide Dateien werden bei der Auswahl im Standardordner für Downloads gespeichert.
zotseek-brief-wizard-bundled-failed = Die integrierten Prompts konnten nicht heruntergeladen oder aktiviert werden. Ihre bisherigen Prompt-Einstellungen bleiben erhalten.
zotseek-brief-wizard-questions-title = Wie lesen Sie Fachliteratur?
zotseek-brief-wizard-questions-desc = Ihre Antworten dienen dazu, die beiden integrierten Vorlagen anzupassen. Das Modell erstellt keine neuen Prompts von Grund auf.
zotseek-brief-wizard-domain-example = Beispiele: computergestützte Sozialwissenschaften, Krebsimmunologie oder Bildungstechnologie.
zotseek-brief-wizard-focus-example = Optional. Beispiel: Methoden und Kennzahlen hervorheben. Definitionen und Hinweise auf die Originalquellen beibehalten.
zotseek-brief-wizard-confirm-title = Einstellungen für die Generierung bestätigen
zotseek-brief-wizard-confirm-desc = Prüfen Sie die Zusammenfassung Ihrer Vorgaben. Bei der Erstellung der Prompts werden keine Publikationen oder Notizen gelesen.
zotseek-brief-wizard-confirm-disclosure = Das Modell überarbeitet beide integrierten Vorlagen und muss genau zwei Prompts zurückgeben, einen für Standardartikel und einen für Übersichtsartikel.
zotseek-brief-wizard-summary = Anbieter: { $provider } | Modell: { $model } | Fachgebiet: { $domain } | Sprache: { $language } | Schwerpunkt: { $focus }
zotseek-brief-wizard-summary-none = Keine Angabe
zotseek-brief-wizard-result-title = Literaturzusammenfassungen sind eingerichtet
zotseek-brief-wizard-bundled-success = Die beiden integrierten Prompts sind aktiv. Beide Dateien wurden im Standardordner für Downloads gespeichert. Sie können den Assistenten erneut öffnen oder später eigene Prompts importieren.
zotseek-brief-wizard-progress = Schritt { $current } von { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = Einführung
zotseek-brief-wizard-step-service = Dienst
zotseek-brief-wizard-step-template = Vorlagen
zotseek-brief-wizard-step-questions = Anforderungen
zotseek-brief-wizard-step-confirm = Bestätigung
zotseek-brief-wizard-intro-title = Was ist eine Literaturzusammenfassung?
zotseek-brief-wizard-intro-lead = Ein großes Sprachmodell liest das PDF der Publikation und erstellt daraus eine kurze, präzise und nachvollziehbare Literaturzusammenfassung. Sie geht über das Abstract hinaus und macht Artikel mit vielen Fachbegriffen und Daten verständlich. ZotSeek speichert sie als untergeordnete Notiz beim Eintrag.
zotseek-brief-wizard-intro-readable-title = Kompakt und gut lesbar
zotseek-brief-wizard-intro-readable-desc = Eine feste Gliederung nach Fragestellung, Methode, Ergebnissen und Diskussion bewahrt die Argumentation, zentrale Zahlen und die Verweise auf Originalquellen. So lässt sich die Publikation in kurzer Zeit erfassen.
zotseek-brief-wizard-intro-search-title = Gut lesbar und besser auffindbar
zotseek-brief-wizard-intro-search-desc = ZotSeek nimmt die Zusammenfassungen in den Notizindex auf. Dank der klaren Gliederung und zweisprachiger Fachbegriffe finden die semantische und die hybride Suche auch die Methoden und Befunde der Publikation.
zotseek-brief-wizard-intro-privacy-title = Sie behalten die Kontrolle über Ihre Daten
zotseek-brief-wizard-intro-privacy-desc = Die Funktion ist standardmäßig deaktiviert. Vor jeder Anfrage müssen Sie die Generierung bestätigen und sehen eine Schätzung des Token-Verbrauchs. Ihre eigenen Notizen und Anmerkungen werden weder gelesen noch hochgeladen.
zotseek-brief-wizard-back = Zurück
zotseek-brief-wizard-next = Weiter
zotseek-brief-wizard-generate = Erstellen und aktivieren
zotseek-brief-wizard-finish = Fertig
zotseek-brief-skip-reason-garbled-text = Der PDF-Text ist zu stark beschädigt, um ihn zuverlässig auszuwerten
zotseek-pref-brief-model-needs-test = Verbindungstest erforderlich
zotseek-brief-wizard-service-restored = Der aktuelle Anbieter und das Modell haben den Test bestanden. Ihre bisherigen Prompts sind weiterhin aktiv. Literaturzusammenfassungen sind einsatzbereit.
zotseek-brief-wizard-setup-damaged = Die vorhandenen Prompt-Einstellungen müssen korrigiert werden. Wählen Sie die integrierten Prompts oder erstellen Sie zwei neue, um fortzufahren.

zotseek-pref-cloudRemoveApiKeyButton = API-Schlüssel löschen

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · Cloud-API-Schlüssel ersetzen

zotseek-pref-cloudReplaceApiKeyMessage = Füge den neuen API-Schlüssel für { $provider } ein. Zotero speichert ihn verschlüsselt in seiner Zugangsdatenverwaltung.

zotseek-pref-cloudReplaceApiKeyStopsBrief = Nach dem erfolgreichen Ersetzen wird der laufende Kurzberichtauftrag beendet.

zotseek-pref-cloudConsentCustomTitle = ZotSeek · Benutzerdefiniertes Cloud-Modell aktivieren

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · Neue Cloud-Adresse bestätigen

zotseek-pref-cloudConsentNewEndpointMessage =
    Die Dienstadresse hat sich geändert. Wenn du fortfährst, sendet ZotSeek deinen API-Schlüssel, Indextext und semantische oder hybride Suchanfragen an die neue Adresse:

    { $endpoint }

    ZotSeek kann die Datenverarbeitung des Dienstes nicht prüfen. Verbindungstests verwenden nur festen Testtext. Der Anbieter kann Gebühren berechnen.

zotseek-pref-cloudConsentContinue = Zustimmen und fortfahren

zotseek-indexing-cloudCostTitle = ZotSeek · Kosten der Cloud-Indexierung

zotseek-indexing-cloudCostMessage = Wenn neue Vektoren nötig sind, sendet ZotSeek den betreffenden Indextext an { $provider }. Der Anbieter kann Gebühren berechnen.

zotseek-indexing-cloudCostContinue = Aktualisierung fortsetzen

zotseek-search-serverNeedsConfiguration = Local Server ist nicht konfiguriert. Öffne „Einstellungen → Modelle“ oder wechsle zur reinen Stichwortsuche.

zotseek-search-cloudUnavailable = Die Suche ist fehlgeschlagen. Der Cloud-Dienst ist vorübergehend nicht verfügbar. Versuche es später erneut.

zotseek-search-cloudCredentialError = Die Suche ist fehlgeschlagen. Prüfe den Cloud-API-Schlüssel und seine Berechtigungen in den ZotSeek-Einstellungen.

zotseek-search-failedTryAgain = Die Suche ist fehlgeschlagen. Versuche es erneut.

zotseek-search-located = { $found } Einträge in der Bibliothek gefunden.

zotseek-search-locatedWithMissing = { $found } Einträge in der Bibliothek gefunden. { $missing } waren nicht auffindbar.

zotseek-export-statusReasons = Übersprungen: { $reasons }.

zotseek-indexing-collectionReadFailed = Die Sammlung „{ $name }“ konnte nicht gelesen werden. Versuche es später erneut.

zotseek-indexing-collectionsReadFailed = Die { $count } gewählten Sammlungen konnten nicht gelesen werden. Versuche es später erneut.

zotseek-indexing-scopeCollection = der Sammlung „{ $name }“

zotseek-indexing-configChangeChunkReason = · Das Segmentlimit wurde erhöht

zotseek-indexing-configChangeReason = · Die Indexeinstellungen wurden geändert

zotseek-indexing-configChangeMixed = In { $scope } müssen { $rebuild } Einträge neu verarbeitet werden. { $reuse } können ihren vorhandenen Index behalten.

zotseek-indexing-configChangeReprocess = In { $scope } müssen { $rebuild } Einträge neu verarbeitet werden.

zotseek-indexing-configChangeReuse = In { $scope } können { $reuse } Einträge ihren Index ohne erneute Verarbeitung behalten.

zotseek-indexing-configChangeFollowup = „Index prüfen und aktualisieren“ indexiert auch neue Einträge und entfernt Indexeinträge für gelöschte oder ausgeschlossene Literatur.

zotseek-indexing-strategyUpdateSelected = Von den ausgewählten Einträgen verwenden { $count } die frühere Segmentierung und können aktualisiert werden.

zotseek-indexing-strategyUpdatePreserve = ZotSeek verarbeitet jeden Eintrag einzeln und ersetzt den alten Index erst nach Erfolg. Bis dahin bleibt er durchsuchbar. Fehlt der PDF-Text, bleibt der alte Index erhalten.

zotseek-indexing-resultChecked = Geprüfte Einträge: { $count }

zotseek-indexing-resultNew = Neu indexiert: { $count } Einträge

zotseek-indexing-resultUpdated = Vorhandene Indizes aktualisiert: { $count } Einträge

zotseek-indexing-resultRemoved = Indexeinträge entfernt: { $count }

zotseek-indexing-resultFailed = Verarbeitung fehlgeschlagen: { $count } Einträge

zotseek-indexing-resultExcludedBooks = Durch die Einstellungen ausgeschlossene Bücher: { $count }.

zotseek-indexing-truncationAdvice = Um mehr Inhalt zu erfassen, erhöhe das Segmentlimit und aktualisiere den Index erneut.

zotseek-indexing-incompleteTitle = Indexierung für { $count } Einträge unvollständig

zotseek-indexing-reasonSeparator = { ", " }

zotseek-indexing-failureCount = { $reason }: { $count }

zotseek-indexing-failure-no-text = Kein nutzbarer Text

zotseek-indexing-failure-embedding = Vektorberechnung fehlgeschlagen

zotseek-indexing-failure-storage = Index konnte nicht gespeichert werden

zotseek-indexing-failure-preserved = Alter Index beibehalten

zotseek-indexing-failure-other = Indexierung nicht abgeschlossen

zotseek-pref-indexActivity =
    .label = Aktivitätsprotokoll

zotseek-indexing-activityTitle = ZotSeek · Aktivitätsprotokoll

zotseek-indexing-activityOpenTask = Protokoll ansehen

zotseek-indexing-activityEmpty = Keine kürzlichen Indexierungsaufträge.

zotseek-indexing-activityReadError = Das Aktivitätsprotokoll konnte nicht geöffnet werden.

zotseek-indexing-activitySaved = Index gespeichert oder aktualisiert

zotseek-indexing-activityPartialHistory = Einige Verlaufsdaten konnten nicht gelesen werden.
zotseek-indexing-activityStatusCompleted = Abgeschlossen
zotseek-indexing-activityStatusIssues = Beendet · { $count } unvollständig
zotseek-indexing-activityStatusPaused = Pausiert
zotseek-indexing-activityStatusInterrupted = Unterbrochen
zotseek-indexing-activityStatusUnchanged = Keine Änderungen
zotseek-indexing-activityCountChecked = Geprüft
zotseek-indexing-activityCountNew = Neu
zotseek-indexing-activityCountUpdated = Aktualisiert
zotseek-indexing-activityCountUnchanged = Unverändert
zotseek-indexing-activityCountFailed = Unvollständig
zotseek-indexing-activityCountRemoved = Indizes entfernt
zotseek-indexing-activityItemNew = Index erstellt
zotseek-indexing-activityItemUpdated = Index aktualisiert

zotseek-indexing-activityInterrupted = Die Indexierung wurde unterbrochen.

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = Geprüft: { $checked }, gespeichert oder aktualisiert: { $saved }, fehlgeschlagen: { $failed }, entfernt: { $removed }.

zotseek-indexing-activityKind-update = Indexaktualisierung

zotseek-indexing-activityKind-rebuild = Index neu aufbauen

zotseek-indexing-activityKind-startup = Indexprüfung beim Start

zotseek-indexing-activityKind-strategy = Segmentierungsstrategie aktualisieren
zotseek-indexing-activityScopeUser = Meine Bibliothek
zotseek-indexing-activityScopeAll = Alle Bibliotheken (persönliche und Gruppenbibliotheken)
zotseek-indexing-activityScopeLibrary = Bibliothek
zotseek-indexing-activityScopeItems = Ausgewählte Einträge
zotseek-indexing-activityScopeCollection = Sammlung
zotseek-indexing-activityScopeNamedCollection = Sammlung „{ $name }“
zotseek-indexing-activityScopeCollections = Ausgewählte Sammlungen: { $count }

zotseek-indexing-removeConfirmTitle = ZotSeek-Indizes entfernen

zotseek-indexing-removeConfirmButton = Indizes entfernen

zotseek-indexing-removeConfirmMessage = Von { $selected } gewählten Einträgen sind { $indexed } indexiert. Die ZotSeek-Indizes dieser { $indexed } Einträge werden für alle Modelle entfernt.

zotseek-indexing-removeResult = Indizes entfernt: { $count } Einträge

zotseek-indexing-removeNotIndexed = Bereits ohne Index: { $count } Einträge

zotseek-pref-purgeOrphansTitle = Verwaiste Indizes bereinigen

zotseek-pref-purgeOrphansConfirm = Bereinigen

zotseek-pref-purgeOrphansMessage = { $count } ZotSeek-Indexeinträge ohne zugehörige Referenz werden dauerhaft gelöscht.

zotseek-pref-purgeOrphansResult = { $count } verwaiste Indexeinträge bereinigt.

zotseek-pref-purgeOrphansError = Verwaiste Indizes konnten nicht bereinigt werden.

zotseek-pref-compactionError = Die Datenbank konnte nicht komprimiert werden. Versuche es später erneut.

zotseek-pref-compactionResult = Von { $before } MB auf { $after } MB komprimiert. { $saved } MB freigegeben.

zotseek-pref-modelBuildCloudTitle = ZotSeek · Index für das Cloud-Modell aufbauen

zotseek-pref-modelBuildLocalTitle = ZotSeek · Index für das lokale Modell aufbauen

zotseek-pref-modelFillCloudTitle = ZotSeek · Index des Cloud-Modells vervollständigen

zotseek-pref-modelFillLocalTitle = ZotSeek · Index des lokalen Modells vervollständigen

zotseek-pref-modelBuildCloud = Mit Cloud-Modell aufbauen

zotseek-pref-modelBuildLocal = Index aufbauen

zotseek-pref-modelFillCloud = Mit Cloud-Modell vervollständigen

zotseek-pref-modelFillLocal = Index vervollständigen

zotseek-pref-modelBuildLater = Noch nicht aufbauen

zotseek-pref-modelFillLater = Noch nicht vervollständigen

zotseek-pref-modelCoveragePreserve = Das neue Modell ist aktiv. Die Indizes des bisherigen Modells bleiben erhalten.

zotseek-pref-modelCoverageEmpty = Für keine der { $total } indexierten Referenzen existiert ein Index für das neue Modell.

zotseek-pref-modelCoveragePartial = Von { $total } indexierten Referenzen fehlt bei { $missing } noch ein Index für das neue Modell.

zotseek-pref-modelCoverageBuild = ZotSeek indexiert geeignete Referenzen im Hintergrund.

zotseek-pref-modelCoverageFill = ZotSeek vervollständigt den Index geeigneter Referenzen im Hintergrund.

zotseek-pref-modelCoverageCloud = ZotSeek sendet den benötigten Indextext im Hintergrund an { $provider }. Der Anbieter kann Gebühren berechnen.

zotseek-pref-modelCoverageStartError = Die Indexierung konnte nicht gestartet werden. Öffne die ZotSeek-Einstellungen erneut und versuche es noch einmal.

zotseek-pref-removeModel = Modell entfernen

zotseek-pref-removeModelMessage =
    Beim Entfernen von { $model } werden gelöscht:

    · Heruntergeladene Modelldateien
    · Die mit diesem Modell erstellten ZotSeek-Indizes aller Bibliotheken

zotseek-indexing-similarUnindexedTitle = ZotSeek · Eintrag nicht indexiert

zotseek-indexing-similarUnindexedMessage =
    „{ $title }“ ist im aktuellen Modell nicht indexiert.

    Nach der Indexierung sucht ZotSeek nach ähnlichen Referenzen.

zotseek-indexing-similarIndexNow = Jetzt indexieren

zotseek-indexing-similarCloud = ZotSeek sendet den Text zur Vektorberechnung an { $provider }. Der Anbieter kann Gebühren berechnen.

zotseek-brief-existing-note-continue = Fortfahren

zotseek-brief-generation-confirm-count = ZotSeek erstellt Kurzberichte für { $count } Referenzen.

zotseek-brief-generation-confirm-with-notes = ZotSeek erstellt Kurzberichte für { $count } Referenzen. Zu { $notes } gibt es bereits Lesenotizen.

zotseek-brief-generation-confirm-details =
    ZotSeek sendet Titel, Abstracts und PDF-Seitentext an { $provider } (Modell: { $model }). Geschätzt: { $inputTokens } Eingabe-Token, höchstens { $outputTokens } Ausgabe-Token je Anfrage und mindestens { $requests } Anfragen.

    Für dein Konto können Gebühren anfallen. Maßgeblich ist die Abrechnung des Anbieters.

zotseek-pref-brief-test-confirm = Test starten

zotseek-pref-brief-reset-confirm = Integrierte Prompts wiederherstellen

zotseek-brief-summary-with-cancelled = Erstellt: { $success }, fehlgeschlagen: { $failed }, übersprungen: { $skipped }, abgebrochen: { $cancelled }.

zotseek-brief-usage-detail-line = { $details }.

zotseek-brief-usage-none = Der Anbieter hat keinen Tokenverbrauch gemeldet. Maßgeblich ist seine Abrechnung.

zotseek-brief-cannot-start-title = ZotSeek · Literaturkurzberichte erstellen

zotseek-pref-cloudApiKeyAccept = OK

zotseek-pref-cloudEndpointApprovalRequired = Bestätigen Sie zuerst die aktuelle Adresse des Cloud-Dienstes in den ZotSeek-Einstellungen.
