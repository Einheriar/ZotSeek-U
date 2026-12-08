# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = Serveur local ({ $model })
zotseek-pref-localServerState = Serveur local ({ $state })
zotseek-pref-cloudSlotReady = Cloud ({ $model })
zotseek-pref-cloudSlotSetup = Cloud (configuration requise)
zotseek-pref-cloudTitle = Modèle cloud
zotseek-pref-cloudDesc = Configurez un service d'embeddings Cloud avec BYOK. Le contenu indexé et les requêtes sémantiques sont envoyés au fournisseur ; ZotSeek-U ne facture rien et ne perçoit aucune part de ces frais. L'indexation et la recherche nécessitent une connexion Internet et consomment le quota API du fournisseur, ce qui peut entraîner des frais ; consultez sa documentation tarifaire pour plus de détails.
zotseek-pref-cloudProvider = Fournisseur
zotseek-pref-cloudProviderChoiceTitle = Choisir un fournisseur cloud
zotseek-pref-cloudProviderChoiceMessage = Choisissez un fournisseur pour les plongements vectoriels dans le cloud. ZotSeek vous indiquera ensuite quelles données lui sont transmises.
zotseek-pref-cloudProviderCustomOption = Personnalisé (compatible OpenAI)
zotseek-pref-cloudSetupCustom = Renseignez l’URL du serveur, le modèle, les dimensions du vecteur et le nombre maximal de jetons d’entrée, puis sélectionnez de nouveau Cloud.
zotseek-pref-cloudBaseUrl = URL de base
zotseek-pref-cloudModel = Modèle
zotseek-pref-cloudDimensions = Dimensions
zotseek-pref-cloudAdvanced = Paramètres avancés du modèle
zotseek-pref-cloudMaxInputTokens = Nombre maximal de jetons en entrée
zotseek-pref-cloudRecommendedChunkTokens = Nombre recommandé de jetons par segment
zotseek-pref-cloudQueryParameter = Paramètre avancé de recherche (facultatif)
zotseek-pref-cloudIndexParameter = Paramètre avancé d’indexation (facultatif)
zotseek-pref-cloudBatchSize = Nombre maximal d’entrées par lot
zotseek-pref-cloudResetSettings = Rétablir les paramètres par défaut
zotseek-pref-cloudApiKey = Clé API
zotseek-pref-cloudApiKeyMissing = Non configurée
zotseek-pref-cloudSetApiKey =
    .label = Configurer ou remplacer
zotseek-pref-cloudRemoveApiKey =
    .label = Supprimer
zotseek-pref-cloudTest =
    .label = Tester la connexion
zotseek-pref-cloudAutoIndex =
    .label = Autoriser Zotero à maintenir l’index au démarrage avec un modèle Cloud
zotseek-pref-cloudAutoIndexDesc = Désactivée par défaut. La maintenance automatique globale doit aussi être activée.
zotseek-pref-cloudConnectionVerified = Connexion vérifiée.
zotseek-pref-cloudConnectionNotVerified = La connexion n’a pas encore été vérifiée. Configurez une clé API et testez la connexion avant de sélectionner le cloud.
zotseek-pref-cloudTesting = Test avec un texte prédéfini… Le fournisseur peut appliquer des frais minimes à cette requête.
zotseek-pref-cloudTestFailed = Échec du test de connexion : { $error }
zotseek-pref-cloudInvalidConfig = Configuration cloud non valide : { $error }
zotseek-pref-cloudSecureStorageError = Impossible d’enregistrer les identifiants de manière sécurisée : { $error }
zotseek-pref-cloudApiKeyPromptTitle = Configurer la clé API du fournisseur cloud
zotseek-pref-cloudApiKeyPromptMessage = Collez votre clé API pour { $provider }. Zotero la chiffrera dans son espace de stockage sécurisé. La clé ne sera enregistrée ni dans les préférences, ni dans les fichiers de configuration, ni dans les journaux.
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · Supprimer la clé API cloud
zotseek-pref-cloudRemoveApiKeyMessage =
    La clé API cloud enregistrée sur cet ordinateur sera supprimée.

    Si un modèle cloud est actif, ZotSeek repassera au modèle E5 intégré. Les index cloud existants seront conservés.

    Les tâches de synthèse en cours seront annulées.
zotseek-pref-cloudConsentTitle = ZotSeek · Activer un modèle cloud
zotseek-pref-cloudConsentMessage =
    ZotSeek enverra le texte à indexer et les requêtes de recherche sémantique ou hybride à { $provider }.

    Utilisez votre propre clé API. { $provider } peut vous facturer ces demandes. ZotSeek ne facture rien. Le test de connexion envoie un texte fixe et peut entraîner de faibles frais.
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek enverra votre clé API, le texte à indexer et les requêtes de recherche sémantique ou hybride à cette adresse :

    { $endpoint }

    ZotSeek ne peut pas vérifier comment le service traite les données. Le test de connexion envoie uniquement un texte fixe. Le fournisseur peut vous facturer des frais.
zotseek-pref-cloudRegion = Région de Bailian
zotseek-pref-cloudRegionCn = Chine continentale
zotseek-pref-cloudRegionIntl = International
zotseek-pref-cloudCustomWarning = Vous êtes responsable de l’adresse de service, du modèle et des dimensions que vous configurez ici. ZotSeek envoie votre clé API et le contenu à indexer à cette adresse.
zotseek-pref-cloudUnconfigured = Le modèle cloud n’est pas configuré. Sélectionnez un modèle dans la liste.
zotseek-pref-cloudRebuildTitle = Indexer les publications restantes avec le modèle cloud ?
zotseek-pref-cloudRebuildMessage = Le contenu de { $count } publications admissibles sera envoyé au fournisseur cloud configuré. Des frais peuvent s’appliquer. Continuer ?
zotseek-pref-modelBackfillTitle = Indexer les documents restants avec le modèle actuel ?
zotseek-pref-modelBackfillMessage = Ce modèle couvre { $covered } documents sur { $total }. Indexer maintenant les { $missing } documents restants en arrière-plan ? Vous pouvez continuer à utiliser Zotero pendant l’indexation.
## Context menu items

zotseek-menu-findSimilar = Trouver des documents similaires
zotseek-menu-openZotSeek = Ouvrir ZotSeek…
zotseek-menu-indexSelected = Vérifier et mettre à jour les éléments sélectionnés
zotseek-menu-indexCollection = Vérifier et mettre à jour la collection actuelle
zotseek-menu-updateLibrary = Vérifier et mettre à jour l’index
zotseek-menu-removeFromIndex = Retirer de l’index ZotSeek
zotseek-menu-findRelated = Trouver des documents associés

## Toolbar

zotseek-toolbar-openZotSeek = Ouvrir ZotSeek-U
zotseek-toolbar-findSimilar = Trouver des documents similaires

## Preference pane

zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = Statistiques de l’index
zotseek-pref-papersIndexed = Documents indexés
zotseek-pref-totalChunks = Segments totaux
zotseek-pref-storageUsed = Espace utilisé
zotseek-pref-model = Modèle :
zotseek-pref-avg = Moy. :
zotseek-pref-chunksPerPaper = segments/document
zotseek-pref-lastIndexed = Dernière indexation :
zotseek-pref-refreshStats =
    .label = Actualiser les statistiques
zotseek-pref-compactDatabase =
    .label = Compacter la base de données
zotseek-pref-autoCompact =
    .label = Compacter automatiquement lorsque Zotero est inactif
zotseek-pref-autoCompactDesc = Nécessite Zotero 10 ou une version ultérieure. S’exécute uniquement lorsqu’un espace significatif peut être récupéré et qu’aucune indexation n’est en cours.
zotseek-pref-indexModeMismatch = Incompatibilité du mode d’indexation
zotseek-pref-indexModeMismatchDesc = Les index existants ont été créés en mode « { $indexedMode } ». Le réglage actuel est « { $currentMode } ».
zotseek-pref-indexModeMismatchAction = Cliquez sur « Vérifier et mettre à jour l’index » pour mettre les index existants à jour en mode { $currentMode }.
zotseek-pref-indexingMode = Mode d’indexation
zotseek-pref-abstractOnly = Résumés uniquement
zotseek-pref-abstractOnlyMenu =
    .label = Résumés uniquement (plus rapide)
zotseek-pref-abstractSpeed = Rapide · environ 1 segment par document
zotseek-pref-abstractDesc = Indexe le titre, le résumé et les étiquettes ne commençant pas par #.
zotseek-pref-notes = Métadonnées + notes
zotseek-pref-notesMenu =
    .label = Métadonnées + notes (sans traitement des PDF)
zotseek-pref-notesSpeed = Ciblé · aucun traitement des PDF
zotseek-pref-notesDesc = Indexe les mêmes métadonnées et les notes enfants.
zotseek-pref-fullPaper = Document complet
zotseek-pref-fullPaperMenu =
    .label = Document complet (plus approfondi)
zotseek-pref-fullSpeed = Approfondi · Résumé + notes + PDF
zotseek-pref-fullDesc = Indexe les mêmes métadonnées, les notes enfants et le PDF complet avec numéros de page.
zotseek-pref-mcpServer = Accès des agents IA
zotseek-pref-mcpServerLabel =
    .label = Autoriser les agents IA à lire votre bibliothèque et à gérer les index des éléments (serveur MCP local)
zotseek-pref-mcpServerDesc = Permet aux clients locaux de lire les métadonnées, les notes et les PDF, de mettre à jour l’index ZotSeek des éléments indiqués et d’enregistrer des sauvegardes OCR en pièces jointes via REST. Le calcul d’embeddings dans le cloud envoie le texte au fournisseur configuré.
zotseek-pref-mcpServerUrl = Se connecter avec :
zotseek-pref-mcpServerWarning = Le serveur HTTP local de Zotero est désactivé. Activez « Autoriser les autres applications de cet ordinateur à communiquer avec Zotero » dans Paramètres → Avancé.
zotseek-pref-autoIndexing = Maintenance automatique
zotseek-pref-autoIndexLabel =
    .label = Vérifier et mettre à jour l’index au démarrage de Zotero
zotseek-pref-autoIndexDesc = Vérifie la portée de bibliothèque sélectionnée au démarrage, met à jour les éléments ajoutés ou modifiés, retire les enregistrements des éléments supprimés de Zotero ou désormais exclus par les règles d’indexation et affiche la progression dans le coin inférieur droit.
zotseek-pref-checkNowResult = { $checked } éléments vérifiés ; { $changed } mis à jour ; { $removed } enregistrements d’index retirés.
zotseek-indexing-noteUpdate = Mise à jour des notes — éléments concernés : { $count }…
zotseek-indexing-noteUpdateComplete = Notes mises à jour — éléments concernés : { $count }
zotseek-pref-indexScope = Portée de l’index
zotseek-pref-indexScopeUser =
    .label = Ma bibliothèque
zotseek-pref-indexScopeAll =
    .label = Toutes les bibliothèques
zotseek-pref-indexScopeDesc = Cette portée s’applique à l’action manuelle « Vérifier et mettre à jour l’index » et à la maintenance automatique au démarrage.
zotseek-pref-searchSettings = Paramètres de recherche
zotseek-pref-resultsToShow = Résultats à afficher
zotseek-pref-resultsToShowDesc = Nombre de résultats à afficher (5–100)
zotseek-pref-minSimilarity = Similarité minimale
zotseek-pref-minSimilarityDesc = % — Filtrer les résultats de faible qualité (0–100)
zotseek-pref-defaultSearchMode = Mode de recherche par défaut
zotseek-pref-defaultSearchModeDesc = Modifie le mode de recherche par défaut.
zotseek-pref-advancedSettings = Paramètres avancés
zotseek-pref-modelInputSettings = Découpage et entrée du modèle
zotseek-pref-modelOptionalHint = (à configurer si sélectionné)
zotseek-pref-maxTokens = Nombre maximal de tokens par segment
zotseek-pref-maxTokensDesc = Remplacement facultatif ; la politique du modèle actif applique la limite finale
zotseek-pref-modelInputPolicy = Limite : { $limit } · Recommandé : { $recommended }
zotseek-pref-modelInputUnknown = géré par le serveur
zotseek-pref-modelInputPrefixRequired = requis
zotseek-pref-modelInputPrefixNone = aucun
zotseek-pref-modelStatusBundled = Intégré
zotseek-pref-modelStatusInstalled = Installé
zotseek-pref-modelStatusDownload = Téléchargement requis · environ { $size } Mo
zotseek-pref-modelMultilingual = multilingue
zotseek-modelDownloadChoiceTitle = ZotSeek · Installer un modèle local
zotseek-modelDownloadChoiceMessage =
    { $model } n’est pas installé. Le téléchargement automatique enregistre environ { $size } Mo de fichiers depuis Hugging Face sur cet ordinateur.

    Aucun contenu de la bibliothèque Zotero n’est envoyé pendant le téléchargement.
zotseek-modelDownloadAutomatic = Téléchargement automatique (recommandé)
zotseek-modelDownloadManual = Téléchargement manuel
zotseek-modelDownloadCancel = Annuler
zotseek-modelDownloadManualTitle = Téléchargement manuel du modèle
zotseek-modelDownloadManualMessage = Téléchargez les fichiers requis depuis la page officielle du modèle et enregistrez-les dans le dossier d’installation en conservant les sous-dossiers indiqués.

    Modèle : { $model }
    Page officielle : { $page }

    Fichiers requis :
    { $files }

    Dossier d’installation :
    { $path }
zotseek-modelDownloadOpenPage = Ouvrir la page du modèle
zotseek-modelDownloadOpenLocation = Ouvrir le dossier d’installation
zotseek-modelDownloadClose = Fermer
zotseek-modelDownloadStarting = Téléchargement de { $model }…
zotseek-modelDownloadProgress = Téléchargement de { $model } : fichier { $done } sur { $total }
zotseek-modelDownloadFailed = Opération sur le modèle échouée : { $error }
zotseek-modelDownloadRevealFailedTitle = Impossible d’ouvrir le dossier d’installation
zotseek-modelDownloadRevealFailedMessage = ZotSeek n’a pas pu ouvrir le dossier d’installation du modèle. Vous pouvez copier ce chemin et l’ouvrir manuellement :

    { $path }
zotseek-pref-resetMaxTokens =
    .label = Utiliser la valeur recommandée
zotseek-pref-serverConfigTitle = Modèle Local Server
zotseek-pref-serverConfigDesc = Configurez l’emplacement fixe du modèle Local Server dans le modèle JSON du profil. ZotSeek le valide au démarrage ; modifiez le fichier et redémarrez Zotero pour appliquer les changements.
zotseek-pref-serverConfigPath = Modèle :
zotseek-pref-serverConfigNotLoaded = Le modèle n’a pas encore été chargé. Redémarrez Zotero.
zotseek-pref-serverConfigLoaded = Local Server ({ $model }) est configuré. Modifiez le fichier et redémarrez Zotero pour appliquer les changements.
zotseek-pref-serverConfigNone = Local Server (NONE) : aucun modèle Local Server n’est configuré. Sélectionnez Local Server dans le menu des modèles pour afficher les instructions de configuration.
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN) — nombre d’erreurs de configuration : { $errors }. Vérifiez l’identifiant du modèle, l’URL du service loopback, les dimensions des vecteurs, les budgets de tokens et les préfixes de requête/document dans le modèle.
zotseek-pref-serverModelIncomplete = Les informations du modèle Local Server sont incomplètes. Configurez le modèle JSON et redémarrez Zotero.
zotseek-serverConfigRequiredTitle = Configurer Local Server
zotseek-serverConfigRequiredMessage =
    Local Server est sélectionné. L’indexation et la recherche sémantique seront disponibles après sa configuration. La recherche par mots-clés reste disponible.

    { $guidance }

    Fichier de configuration : { $path }
zotseek-serverConfigMissingEntry = Renseignez le champ « model » du fichier de configuration, enregistrez le fichier puis redémarrez Zotero.
zotseek-serverConfigInvalidEntry = Le modèle comporte des erreurs de configuration (total : { $errors }). Utilisez l’exemple du modèle pour compléter l’identifiant du modèle, l’URL du service loopback, les dimensions des vecteurs, les budgets de tokens et les préfixes de requête/document.
zotseek-serverConfigOpenLocation = Ouvrir l’emplacement du fichier
    .label = Ouvrir l’emplacement du fichier
zotseek-serverConfigClose = Fermer
zotseek-serverConfigRevealFailedTitle = Impossible d’ouvrir l’emplacement du fichier
zotseek-serverConfigRevealFailedMessage = ZotSeek n’a pas pu ouvrir l’emplacement du fichier de configuration. Vous pouvez copier ce chemin et l’ouvrir manuellement :

    { $path }
zotseek-pref-maxChunks = Nombre maximal de segments par document
zotseek-pref-maxChunksDesc = Limite pour les documents longs (1–200)
zotseek-pref-excludeBooks =
    .label = Exclure les livres de l’indexation
zotseek-pref-excludeBooksDesc = Les livres ne seront pas indexés. Les index ZotSeek-U existants des livres seront supprimés lors de la prochaine vérification de l’index.
zotseek-pref-excludeTag = Étiquette à exclure
zotseek-pref-excludeTagDesc = Les éléments portant cette étiquette ne seront pas indexés. Les index ZotSeek-U existants des éléments correspondants seront supprimés lors de la prochaine vérification de l’index. Laissez vide pour désactiver.
zotseek-pref-actions = Actions
zotseek-pref-maintenanceRepair = Maintenance et réparation
zotseek-pref-updateIndex =
    .label = Vérifier et mettre à jour l’index
zotseek-pref-recommended = ✓ Recommandé
zotseek-pref-updateIndexDesc = Ajoute les éléments manquants, met à jour ceux dont les métadonnées, notes ou paramètres d’indexation ont changé, ignore ceux qui n’ont pas changé et retire les enregistrements des éléments supprimés de Zotero ou désormais exclus par les règles d’indexation. Les changements de paramètres d’indexation peuvent recalculer les éléments existants.
zotseek-pref-rebuildIndex =
    .label = Reconstruire l’index
zotseek-pref-rebuildIndexDesc = Reconstruit l’index du modèle actuel. La confirmation indique ce qui sera effacé et reconstruit ainsi que les conséquences pour le texte OCR ajouté manuellement.
zotseek-pref-clearIndex =
    .label = Effacer l’index
zotseek-pref-dangerZone = Zone dangereuse
zotseek-pref-destructive = ⚠ Irréversible
zotseek-pref-clearIndexDesc = Supprime tous les embeddings de la base de données. Vous devrez ensuite réindexer votre bibliothèque.
zotseek-pref-about = À propos
zotseek-pref-version = Version :
zotseek-pref-githubRepo =
    .value = Dépôt GitHub
zotseek-pref-modelLine = Modèle : { $model }
zotseek-pref-avgLine = Moy. { $avg } segments/document
zotseek-pref-lastIndexedLine = Dernière indexation : { $date }
zotseek-pref-compacted = Base de données compactée
zotseek-pref-compactionFailed = Échec du compactage
zotseek-pref-healthHeader = État de la base de données
zotseek-pref-healthOrphans = Embeddings non résolus : { $count }
zotseek-pref-healthOrphansDesc = Embeddings dont les éléments sources n’ont pas pu être associés à votre bibliothèque actuelle. Les purger libère de l’espace, mais cette action est irréversible.
zotseek-pref-healthPurgeOrphans =
    .label = Purger les éléments orphelins
zotseek-pref-healthPurgeConfirmTitle = Purger les embeddings non résolus
zotseek-pref-healthPurgeConfirmMsg = Cette action supprimera définitivement les embeddings des éléments absents de votre bibliothèque Zotero actuelle. Continuer ?
zotseek-pref-healthPurgeDoneTitle = Éléments orphelins purgés
zotseek-pref-healthPurgeDoneMsg = { $count } entrées non résolues supprimées.
zotseek-pref-healthPurgeFailedTitle = Échec de la purge
zotseek-pref-modelCoverageNoItems = Aucun élément n’a encore été indexé.
zotseek-pref-modelCoverage = Éléments interrogeables avec le modèle actif : { $covered } sur { $total }.
zotseek-pref-modelServerEntry = Serveur local ({ $model }) · { $dimensions } dimensions · { $url }
zotseek-pref-modelIndexStats = Éléments : { $items } · Segments : { $chunks } · { $size }
zotseek-pref-modelNotIndexed = Non indexé
zotseek-pref-modelConfiguredInJson = Configuré dans le fichier JSON
zotseek-pref-modelServerEditHint = Modifiez le fichier de configuration du modèle de serveur et redémarrez Zotero pour modifier cette entrée.
zotseek-pref-modelBundledRemovalHint = Ce modèle intégré à ZotSeek ne peut pas être supprimé.
zotseek-pref-modelActiveRemovalHint = Sélectionnez un autre modèle avant de supprimer le modèle actif.
zotseek-pref-modelTemplate = Fichier de configuration
zotseek-pref-modelActive = Actif
zotseek-pref-manageModelsNote = « Supprimer » efface le modèle local installé et ses vecteurs. Les modèles du serveur local se gèrent dans le fichier de configuration JSON. Le modèle cloud se configure ci-dessous.
zotseek-pref-modelSwitchIndexing = Terminez ou annulez l’indexation en cours avant de changer de modèle.
zotseek-pref-compactDatabaseReclaim =
    .label = Compacter la base de données (libérer { $size })
zotseek-pref-excludeTagPlaceholder =
    .placeholder = Saisir le nom de l’étiquette

## Search dialog

zotseek-search-search =
    .value = Rechercher :
zotseek-search-placeholder =
    .placeholder = Saisissez votre requête (recherche automatique pendant la saisie)… | Ex. : Articles reliant un stress parental élevé à une moindre synchronie cérébrale parent-enfant
zotseek-search-addQuery =
    .label = +
    .tooltiptext = Ajouter une requête pour une combinaison ET/OU
zotseek-search-searchBtn =
    .label = Rechercher
zotseek-search-and =
    .label = ET
zotseek-search-or =
    .label = OU
zotseek-search-using =
    .value = avec
zotseek-search-minimum =
    .label = Minimum
zotseek-search-product =
    .label = Produit
zotseek-search-average =
    .label = Moyenne
zotseek-search-andDesc =
    .value = — les résultats doivent correspondre aux deux requêtes
zotseek-search-query2 =
    .value = Requête 2 :
zotseek-search-query3 =
    .value = Requête 3 :
zotseek-search-query4 =
    .value = Requête 4 :
zotseek-search-enterQuery = Saisissez la requête { $n }…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = Supprimer cette requête
zotseek-search-mode =
    .value = Mode :
zotseek-search-modeHybrid =
    .label = 🔗 Hybride (recommandé)
zotseek-search-modeSemantic =
    .label = 🧠 Sémantique uniquement
zotseek-search-modeKeyword =
    .label = 🔤 Mots-clés uniquement
zotseek-search-modeDesc =
    .value = Type de correspondance : 🔗 les deux recherches · 🧠 correspondance IA · 🔤 correspondance par mots-clés
zotseek-search-results =
    .value = Résultats :
zotseek-search-bySection = Par section
zotseek-search-byLocation = Par emplacement (page et paragraphe exacts)
zotseek-search-settings =
    .label = ⚙ Paramètres
    .tooltiptext = Ouvrir les préférences ZotSeek
zotseek-search-openSelected =
    .label = Ouvrir la sélection
zotseek-search-close =
    .label = Fermer
zotseek-search-initializing = Initialisation de la recherche…
zotseek-search-hybrid = Hybride
zotseek-search-semantic = Sémantique
zotseek-search-keyword = Mot-clé
zotseek-search-loadingModel = Chargement du modèle IA (le premier chargement peut prendre un moment)…
zotseek-search-finding = Recherche { $mode } : recherche des éléments…
zotseek-search-findingMulti = Recherche { $mode } ({ $op }) : recherche des éléments…
zotseek-search-noItemsFound = Aucun élément trouvé
zotseek-search-showInLibrary = Afficher dans la bibliothèque
zotseek-search-showItemsInLibrary = Afficher { $count } éléments dans la bibliothèque
zotseek-search-addToCollection = Ajouter à la collection
zotseek-search-noCollections = Aucune collection
zotseek-search-moreCollections = … et { $count } autres
zotseek-search-foundItems = { $count } éléments trouvés
zotseek-search-foundItemsFromMatches = { $count } éléments trouvés (à partir de { $matches } correspondances)
zotseek-search-foundItemsQuery = { $count } éléments trouvés ({ $query })
zotseek-search-searching = Recherche en cours…
zotseek-search-searchLabel = Rechercher
zotseek-search-searchingMoment = Recherche imminente…
zotseek-search-queryTooShort = Saisissez au moins 2 caractères CJK ou 3 autres caractères
zotseek-search-failed = Échec de la recherche : { $error }
zotseek-search-noItemsMatchingAll = Aucun élément ne correspond à toutes les requêtes
zotseek-search-matchBoth = — les résultats doivent correspondre aux deux requêtes
zotseek-search-matchAll = — les résultats doivent correspondre à toutes les requêtes
zotseek-search-matchAny = — les résultats peuvent correspondre à n’importe quelle requête

## Results table columns

zotseek-column-match = Correspondance
zotseek-column-title = Titre
zotseek-column-authors = Auteurs
zotseek-column-year = Année
zotseek-column-location = Emplacement
zotseek-column-section = Section

## Source labels

zotseek-source-abstract = Résumé
zotseek-source-fulltext = Texte intégral
zotseek-source-title = Titre
zotseek-source-methods = Méthodes
zotseek-source-results = Résultats
zotseek-source-content = Contenu
zotseek-source-note = Note
zotseek-search-hybrid-menuitem =
    .label = 🔗 Hybride (recommandé)
zotseek-search-semantic-menuitem =
    .label = 🧠 Sémantique uniquement
zotseek-search-keyword-menuitem =
    .label = 🔤 Mots-clés uniquement

## Similar documents dialog

zotseek-similar-title =
    .title = Trouver des documents similaires
zotseek-similar-similarTo = Similaire à :{ " " }
zotseek-similar-loading = Chargement…
zotseek-similar-openSelected =
    .label = Ouvrir la sélection
zotseek-similar-close =
    .label = Fermer
zotseek-similar-initFailed = Échec de l’initialisation : { $error }
zotseek-similar-noSource = Aucun document source sélectionné
zotseek-similar-itemNotInLocalLibrary = Cet élément ne figure pas dans votre bibliothèque Zotero locale.
zotseek-similar-finding = Recherche de documents similaires…
zotseek-similar-loadingModel = Chargement du modèle IA…
zotseek-similar-searching = Recherche en cours…
zotseek-similar-noResults = Aucun document similaire trouvé
zotseek-similar-found = { $count } documents similaires trouvés
zotseek-similar-searchFailed = Échec de la recherche : { $error }

## Indexing progress

zotseek-indexing-title = Indexation ZotSeek
zotseek-indexing-clearTitle = Effacement de l’index ZotSeek
zotseek-indexing-clearConfirmTitle = Effacer l’index ZotSeek
zotseek-indexing-clearConfirmMsg =
    · Cette action efface les index ZotSeek de toutes les bibliothèques et de tous les modèles.
    Pour réutiliser la recherche ZotSeek, recréez les index de votre bibliothèque.

    Les références, PDF, notes et caches OCR de Zotero sont conservés.
zotseek-indexing-clearConfirmButton = Effacer l’index
zotseek-indexing-initStorage = Initialisation du stockage…
zotseek-indexing-deletingAll = Suppression de tous les embeddings…
zotseek-indexing-clearedSuccess = Index effacé avec succès !
zotseek-indexing-clearedMsg = Index effacé avec succès.

    Vous pouvez maintenant réindexer votre bibliothèque.
zotseek-indexing-rebuildTitle = Reconstruction de l’index ZotSeek
zotseek-indexing-rebuildConfirmTitle = Reconstruire l’index ZotSeek
zotseek-indexing-rebuildConfirmMsg = L’index du modèle actuel sera d’abord effacé dans toutes les bibliothèques personnelles et de groupe, puis reconstruit pour environ { $count } éléments dans { $scope }. Les index des autres modèles sont conservés.
zotseek-indexing-rebuildOcrNotice = En mode texte intégral, la reconstruction lit les PDF par défaut. Du texte indexé à partir d’un cache OCR fourni manuellement peut disparaître des résultats de ZotSeek même si le cache et ses sauvegardes existent encore.
zotseek-indexing-rebuildConfirmButton = Reconstruire l’index
zotseek-indexing-strategyUpdateTitle = ZotSeek · Stratégie de segmentation mise à jour
zotseek-indexing-strategyUpdateMessage = Dans { $scope }, { $count } éléments utilisent l’ancienne segmentation et peuvent être mis à jour.
zotseek-indexing-strategyUpdateButton = Mettre à jour l’index
zotseek-indexing-strategyUpdateCloud = ZotSeek enverra le texte concerné à { $provider }, qui peut vous facturer des frais.
zotseek-indexing-strategyUpdateResult = { $processed } éléments traités : { $updated } index mis à jour, { $kept } anciens index conservés.
zotseek-indexing-strategyUpdateUnavailable = Aucun ancien index ne peut être mis à jour dans le périmètre actuel.
zotseek-indexing-strategyUpdateBlocked =
    · Des anciens index sont à traiter
    Une indexation est en cours. Réessayez plus tard.
zotseek-indexing-rebuildingTitle = Reconstruction de l’index ZotSeek
zotseek-indexing-clearingExisting = Effacement de l’index existant…
zotseek-indexing-existingCleared = ✓ Index du modèle actuel effacé
zotseek-indexing-loading = Chargement…
zotseek-indexing-alreadyInProgress = Une indexation est en cours. Attendez qu’elle se termine avant de réessayer.
zotseek-indexing-selectItems = Veuillez sélectionner des éléments à indexer.
zotseek-indexing-selectCollection = Veuillez d’abord sélectionner une collection.

    (Cliquez sur une collection dans la barre latérale gauche.)
zotseek-indexing-emptyCollection = La collection « { $name } » ne contient aucune référence.
zotseek-indexing-emptyCollections = Les { $count } collections sélectionnées ne contiennent aucune référence.
zotseek-indexing-updateTitle = ZotSeek – Vérifier et mettre à jour l’index
zotseek-indexing-updateConfirmMsg = Vérifier et mettre à jour l’index pour { $scope } ? ZotSeek ajoutera les éléments manquants, mettra à jour ceux dont les métadonnées, notes ou paramètres d’indexation ont changé, ignorera ceux qui sont inchangés et retirera les enregistrements des éléments supprimés de Zotero ou désormais exclus par les règles d’indexation. Les changements de paramètres d’indexation peuvent recalculer les éléments existants avec les réglages actuels.
zotseek-indexing-updateConfirmButton = Vérifier et mettre à jour l’index
zotseek-indexing-confirmCancel = Annuler
zotseek-indexing-scopeUser = votre bibliothèque personnelle
zotseek-indexing-scopeAll = toutes vos bibliothèques (personnelle + groupes)

zotseek-indexing-configChangeTitle = ZotSeek · Paramètres d’indexation modifiés
zotseek-indexing-configChangeMessage =
    { $affected ->
        [1] Les paramètres d’indexation d’un élément déjà indexé dans { $scope } doivent être actualisés.
       *[other] Les paramètres d’indexation de { $affected } éléments déjà indexés dans { $scope } doivent être actualisés.
    }
    { $rebuildRequired ->
        [0] Ce changement ne nécessite aucun recalcul des plongements.
        [1] Ce changement nécessite de retraiter un élément et peut entraîner un recalcul de ses plongements.
       *[other] Ce changement nécessite de retraiter { $rebuildRequired } éléments et peut entraîner un recalcul de leurs plongements.
    }
    La vérification traite également les nouveaux éléments, les contenus modifiés et les entrées d’index à retirer.
zotseek-indexing-configChangeLater = Plus tard

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · Reprendre l’indexation
zotseek-resume-message =
    · La dernière indexation a été interrompue.

    « Reprendre l’indexation » vérifie { $count } éléments dans { $scope } et traite seulement ceux qui ne sont pas à jour.

    Si vous cliquez sur « Plus tard » ou fermez la fenêtre, ZotSeek vous le demandera au prochain démarrage.
zotseek-resume-confirm = Reprendre l’indexation
zotseek-resume-scopeLibrary = vos bibliothèques
zotseek-resume-scopeUserLibrary = votre bibliothèque personnelle
zotseek-resume-scopeCollection = la collection « { $name } »
zotseek-resume-scopeCollections = les { $count } collections sélectionnées
zotseek-resume-scopeItems = la portée des éléments sélectionnés
zotseek-indexing-noItemsSelected = Aucun élément sélectionné
zotseek-indexing-removedItems = Éléments retirés de l’index : { $count }
zotseek-indexing-notInIndex = Les éléments sélectionnés ne figuraient pas dans l’index
zotseek-indexing-removeFailed = Échec du retrait de l’index
zotseek-indexing-mode = Mode d’indexation : { $mode }
zotseek-indexing-checking = Vérification des éléments déjà indexés…
zotseek-indexing-skippedExcluded = ✓ Éléments exclus ignorés : { $count }
zotseek-indexing-skippedIndexed = ✓ Éléments déjà indexés ignorés : { $count }
zotseek-indexing-allIndexed = Tous les éléments sont déjà indexés !
zotseek-indexing-allInIndex = ✓ { $count } éléments déjà présents dans l’index
zotseek-indexing-nothingToIndex = Rien à indexer — tous les éléments sont à jour !
zotseek-indexing-loadingModel = Chargement du modèle IA (Transformers.js)…
zotseek-indexing-modelLoaded = ✓ Modèle IA chargé
zotseek-indexing-batchExtracting = Lot { $current }/{ $total } : extraction du texte…
zotseek-indexing-batchEmbedding = Lot { $current }/{ $total } : génération des embeddings…
zotseek-indexing-batchEmbeddingChunks = Lot { $current }/{ $total } : génération des embeddings des segments
zotseek-indexing-chunksFailed = ⚠ { $count } segments ignorés dans : { $items }
zotseek-indexing-batchSaving = Lot { $current }/{ $total } : enregistrement du point de contrôle…
zotseek-indexing-checkpoint = ✓ Point de contrôle { $current }/{ $total } : { $items } éléments, { $chunks } segments enregistrés
zotseek-indexing-complete = Indexation terminée !
zotseek-indexing-completeMode = ✓ Mode : { $mode }
zotseek-indexing-completePrevious = ✓ Déjà indexés : { $count } éléments
zotseek-indexing-completeNew = ✓ Nouveaux éléments indexés : { $count }
zotseek-indexing-completeChunks = ✓ Segments totaux : { $count }
zotseek-indexing-completeAvg = ✓ Moy. segments/élément : { $avg }
zotseek-indexing-completeDuration = ✓ Durée : { $duration }
zotseek-indexing-completeNoContent = ⚠ Aucun contenu : { $count } éléments
zotseek-indexing-truncationTitle = Une partie du contenu n’a pas été indexée
zotseek-indexing-truncationDetail = { $count } éléments ont dépassé la limite de segments. Le contenu indexé reste accessible via la recherche.
zotseek-indexing-completeSuccess = Indexation terminée avec succès !
zotseek-indexing-cancelled = Indexation annulée
zotseek-indexing-pauseAction = Mettre l’indexation en pause
zotseek-indexing-pausingAction = Mise en pause…
zotseek-indexing-pauseTooltip = Arrêter après le prochain point de contrôle sûr et reprendre au prochain démarrage de Zotero
zotseek-indexing-paused = Indexation en pause. ZotSeek proposera de reprendre exactement cette portée au prochain démarrage de Zotero.
zotseek-indexing-failed = Échec de l’indexation : { $error }
zotseek-indexing-clearFailed = Impossible d’effacer l’index : { $error }
zotseek-indexing-rebuildFailed = Impossible de reconstruire l’index : { $error }
zotseek-indexing-batchExtractingItem = Lot { $current }/{ $total } : { $title }
zotseek-indexing-progressItems = Éléments en cours d’indexation : { $count }
zotseek-indexing-progressCount = Éléments traités : { $current }/{ $total }
zotseek-indexing-progressEta =
    { $minutes ->
        [0] Temps restant estimé : { $seconds } s
       *[other] Temps restant estimé : { $minutes } min { $seconds } s
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = Indexation : { $title }
zotseek-indexing-progressLoadingModel = Chargement du modèle…
zotseek-indexing-allExcluded = Tous les éléments sont exclus de l’indexation
zotseek-indexing-extracting = Extraction…
zotseek-indexing-noContent = ✗ Aucun contenu trouvé
zotseek-indexing-embedding = Génération des embeddings { $current }/{ $total }…
zotseek-indexing-saving = Enregistrement…
zotseek-indexing-chunksIndexed = ✓ { $count } segments indexés
zotseek-indexing-chunksIndexedWithFailed = ✓ { $count } segments indexés (nombre d’échecs : { $failed })

## Export to Collection (issue #28)

# Keys referenced via data-l10n-id on XUL elements use the .attr = value form
# so Fluent sets the named attribute instead of wiping the element's children.
# Keys consumed via formatValueSync / getString() from JS stay as plain key = text.

zotseek-export-saveAsCollection =
    .label = Enregistrer les résultats comme collection
zotseek-export-addToCollectionNew =
    .label = Nouvelle collection…
zotseek-export-dialogTitle =
    .title = Enregistrer les résultats comme collection
zotseek-export-nameLabel =
    .value = Nom de la collection :
zotseek-export-libraryLabel =
    .value = Bibliothèque :
zotseek-export-ok =
    .label = Enregistrer
zotseek-export-cancel =
    .label = Annuler
zotseek-export-itemcountSimple = { $count } éléments → { $destination }
zotseek-export-itemcountFiltered = Enregistrer { $kept } éléments sur { $total } dans « { $destination } ». Éléments ignorés : { $reasons }.
zotseek-export-reasonOtherLibrary = { $count } dans d’autres bibliothèques
zotseek-export-reasonDeleted = supprimés : { $count }
zotseek-export-itemcountEmpty = Aucun élément à ajouter.
zotseek-export-statusExported = { $count } éléments ajoutés à « { $name } ».
zotseek-export-statusExportedSkipped = { $count } éléments ajoutés à « { $name } » ; éléments ignorés : { $skipped }.
zotseek-export-statusFailed = Échec de l’enregistrement des résultats comme collection.

## Preference group headers

zotseek-prefs-group-status = État
zotseek-prefs-group-models = Modèles
zotseek-prefs-group-indexing = Indexation
zotseek-prefs-group-search = Recherche
zotseek-prefs-group-maintenance = Intégrations et maintenance
zotseek-prefs-exclusions = Exclusions

## Model section headers (fallbacks existed in XHTML only; adds the missing ftl entries)

zotseek-pref-embeddingModelTitle = Modèle d’embeddings
zotseek-pref-manageModelsTitle = Gérer les modèles installés
zotseek-indexing-cloudRebuildConfirmTitle = Reconstruire l’index cloud ?
zotseek-indexing-cloudRebuildConfirmMsg = L’index sera reconstruit pour environ { $count } éléments dans { $scope }. Chaque ancien index ne sera remplacé qu’après le traitement réussi de son élément. Le texte sera envoyé au fournisseur cloud configuré et des frais peuvent s’appliquer.
zotseek-indexing-cloudStrategyRebuildConfirmMsg = L’index cloud utilise une ancienne stratégie de segmentation. L’index du modèle actuel sera effacé dans toutes les bibliothèques personnelles et de groupe, puis reconstruit pour environ { $count } éléments dans { $scope }. Le texte sera envoyé au fournisseur cloud configuré et des frais peuvent s’appliquer. Les index des autres modèles sont conservés.

## Paramètres des synthèses bibliographiques

zotseek-prefs-group-brief = Synthèses bibliographiques (Expérimental)
zotseek-pref-brief-title = Synthèses bibliographiques
zotseek-pref-brief-enabled =
    .label = Activer les synthèses bibliographiques
zotseek-pref-brief-enabled-desc = Générer à la demande une synthèse bibliographique expérimentale à partir du PDF d’un article.
zotseek-pref-brief-provider = Fournisseur partagé
zotseek-pref-brief-open-cloud-settings = Configurer les identifiants
zotseek-pref-brief-model = Modèle de génération
zotseek-pref-brief-test = Tester la connexion
zotseek-pref-brief-create-prompts = Créer mes prompts de synthèse…
zotseek-pref-brief-create-prompts-desc = Créer des prompts associés pour les articles standard et les articles de revue ou de théorie.
zotseek-pref-brief-standard-prompt = Prompt pour article standard
zotseek-pref-brief-review-prompt = Prompt pour revue/théorie
zotseek-pref-brief-advanced = Avancé
zotseek-pref-brief-import-standard = Importer le prompt standard…
zotseek-pref-brief-import-review = Importer le prompt de revue…
zotseek-pref-brief-reset-prompts = Restaurer les prompts intégrés
zotseek-pref-brief-max-input = Nombre maximal de tokens en entrée
zotseek-pref-brief-max-input-desc = Budget d’entrée du modèle de génération.
zotseek-pref-brief-max-output = Nombre maximal de tokens en sortie
zotseek-pref-brief-max-output-desc = Budget de sortie réservé à la génération.
zotseek-pref-brief-thinking-enabled =
    .label = Activer le raisonnement étendu

## Assistant de prompts pour les synthèses bibliographiques

zotseek-brief-prompt-wizard-title = Personnaliser les prompts de synthèse bibliographique
zotseek-brief-prompt-wizard-domain-label = Sujet ou domaine de recherche
zotseek-brief-prompt-wizard-language-label = Langue de sortie
zotseek-brief-prompt-wizard-habits-label = Préférences de lecture et d’analyse
zotseek-brief-prompt-wizard-location-label = Emplacement des prompts
zotseek-brief-prompt-wizard-open-location = Ouvrir le dossier des prompts
zotseek-brief-prompt-wizard-cancel = Annuler

## État et consentement des synthèses bibliographiques

zotseek-pref-brief-prompt-bundled = Intégré ({ $file })
zotseek-pref-brief-prompt-time-unknown = Heure de mise à jour inconnue
zotseek-pref-brief-prompt-custom = Personnalisé ({ $file }), mis à jour le { $updated }
zotseek-pref-brief-provider-summary = Fournisseur : { $provider } · Identifiant : { $credential }
zotseek-pref-brief-key-configured = Clé API configurée
zotseek-pref-brief-key-missing = Clé API non configurée
zotseek-pref-brief-unsupported-provider = Les synthèses bibliographiques ne prennent actuellement en charge qu’Alibaba Bailian.
zotseek-pref-brief-key-required = Configurez une clé API Alibaba Bailian avant d’utiliser les synthèses bibliographiques.
zotseek-pref-brief-connection-verified = Connexion vérifiée
zotseek-pref-brief-connection-not-verified = Connexion non vérifiée
zotseek-pref-brief-invalid-settings = Paramètres de synthèse invalides : { $error }
zotseek-pref-brief-status-failed = Échec de la génération de la synthèse : { $error }
zotseek-pref-brief-settings-saved = Paramètres des synthèses enregistrés.
zotseek-pref-brief-cancelling = Annulation de la génération de la synthèse…
zotseek-pref-brief-consent-title = Autoriser la génération d’une synthèse bibliographique ?
zotseek-pref-brief-test-consent-title = ZotSeek · Tester la connexion des synthèses
zotseek-pref-brief-test-consent-message = ZotSeek enverra uniquement un texte de test fixe à { $provider }. De faibles frais d’API peuvent s’appliquer.
zotseek-pref-brief-consent-message = Pour générer une synthèse, ZotSeek enverra à { $provider } le titre, le résumé et le texte des pages PDF de l’article. Lors de la création de modèles de prompts, les deux modèles et vos réponses au formulaire seront envoyés. Votre compte BYOK peut entraîner des frais ; même un test de connexion peut occasionner de faibles frais. Continuer ?
zotseek-pref-brief-testing = Test de la connexion…
zotseek-pref-brief-test-failed = Échec du test de connexion : { $error }
zotseek-pref-brief-connection-required = Vérifiez la connexion avant de générer une synthèse.
zotseek-pref-brief-import-failed = Échec de l’importation du prompt : { $error }
zotseek-pref-brief-reset-title = ZotSeek · Restaurer les consignes intégrées
zotseek-pref-brief-reset-message =
    Les consignes pour les articles standards et pour les articles de synthèse ou théoriques reviendront aux versions intégrées.

    Les fichiers originaux importés ou téléchargés seront conservés.
zotseek-pref-brief-reset-done = Prompts intégrés restaurés.

## Literature brief menu and runtime status

zotseek-menu-generateBrief = Générer une synthèse bibliographique
zotseek-brief-disabled = Les synthèses bibliographiques sont désactivées.
zotseek-brief-busy = Une génération de synthèses est en cours. Attendez qu’elle se termine avant de réessayer.
zotseek-brief-connection-required = Vérifiez la connexion de synthèse bibliographique avant de générer.
zotseek-brief-start-failed = Impossible de démarrer la génération de la synthèse bibliographique : { $error }
zotseek-brief-cancelling = Annulation de la génération de la synthèse bibliographique…
zotseek-brief-cancel-task = Annuler la tâche
zotseek-brief-cancel-tooltip = Annuler cette tâche de synthèse bibliographique
zotseek-brief-progress-title = Génération de la synthèse bibliographique
zotseek-brief-progress-summary = { $completed } sur { $total } terminés · Réussis : { $success } · Échecs : { $failed } · Ignorés : { $skipped } · Annulés : { $cancelled }
zotseek-brief-progress-active = Traitement : { $title }
zotseek-brief-progress-latest = { $title} : { $status }
zotseek-brief-progress-latest-with-reason = { $title } : { $status } ({ $reason })
zotseek-brief-progress-complete = Tâche de synthèse bibliographique terminée.
zotseek-brief-summary-title = ZotSeek · Résultats des synthèses
zotseek-brief-summary-message = Synthèses créées : { $success }, échecs : { $failed }, références ignorées : { $skipped }.
zotseek-brief-usage-heading = Utilisation des tokens signalée par le fournisseur :
zotseek-brief-usage-input = Entrée { $tokens }
zotseek-brief-usage-output = sortie { $tokens }
zotseek-brief-usage-reasoning = raisonnement { $tokens } (indiqué séparément)
zotseek-brief-usage-total = Total communiqué par le fournisseur : { $tokens } jetons.
zotseek-brief-usage-total-unavailable = Total : aucune valeur exploitable renvoyée par le fournisseur
zotseek-brief-usage-requests = Utilisation exploitable renvoyée : { $reported } requête(s) sur { $total }
zotseek-brief-usage-incomplete = Ce relevé couvre les { $reported } requêtes sur { $total } pour lesquelles le fournisseur a communiqué la consommation.
zotseek-brief-status-success = Réussi
zotseek-brief-status-failed = Échec
zotseek-brief-status-skipped = Ignoré
zotseek-brief-status-cancelled = Annulé
zotseek-brief-skip-reason-insufficient-text = aucun texte PDF exploitable
zotseek-brief-skip-reason-existing-note = Synthèse ZotSeek déjà présente
zotseek-brief-skip-reason-no-main-pdf = pas de PDF principal
zotseek-brief-select-one = Sélectionnez un article standard ou une pièce jointe PDF.
zotseek-brief-invalid-selection = L’élément sélectionné n’est pas un article ni une pièce jointe PDF admissible.
zotseek-brief-existing-note-title = Notes enfants existantes
zotseek-brief-existing-note-message = Cette référence comporte déjà des notes. Créer une note de synthèse distincte ?
zotseek-brief-select-collection = Sélectionnez d’abord une collection.
zotseek-brief-no-eligible = La collection sélectionnée ne comporte aucune référence pouvant être synthétisée. Ajoutez des références ou choisissez une autre collection.
zotseek-brief-preparation-changed = Le fournisseur, le modèle ou la limite de sortie a changé pendant la préparation. Relancez la génération et confirmez à nouveau.
zotseek-brief-generation-confirm-title = Confirmer l’envoi et la génération des synthèses ?
zotseek-brief-generation-confirm-message = Générer des synthèses pour { $count } article(s) et envoyer leurs titres, résumés et textes de pages PDF à { $provider } (modèle : { $model }). Entrée estimée : environ { $inputTokens } tokens ; limite de sortie par requête : { $outputTokens } ; minimum prévu : { $requests } requête(s). L’estimation est indicative. Le compte BYOK peut être facturé ; l’utilisation et la facture du fournisseur font foi. Continuer ?

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = Impossible de démarrer : le service de synthèse bibliographique est indisponible.
zotseek-brief-wizard-generating = Génération des fichiers de prompts associés…
zotseek-brief-wizard-required = Indiquez un domaine de recherche et une langue de sortie.
zotseek-brief-wizard-invalid-result = Le service de synthèse bibliographique n’a renvoyé aucun résultat utilisable.
zotseek-brief-wizard-success = Fichiers de prompts générés avec succès.
zotseek-brief-wizard-success-no-path = Fichiers de prompts générés avec succès ; aucun emplacement n’a été renvoyé.
zotseek-brief-wizard-downloaded-not-enabled = Les fichiers ont été téléchargés, mais la paire gérée n’a pas pu être activée. Réessayez ou importez-les manuellement.
zotseek-brief-wizard-canceled = Génération annulée.
zotseek-brief-wizard-canceling = Annulation de la génération…
zotseek-brief-wizard-failed = Échec de la génération. Aucun fichier de prompt n’a été activé.
zotseek-brief-wizard-open-failed = Impossible d’ouvrir l’emplacement des fichiers de prompts.
zotseek-brief-wizard-init-failed = Impossible de démarrer l’assistant de prompts de synthèse bibliographique.
zotseek-search-itemNotFound = L’élément n’existe pas
zotseek-search-extraQueryPlaceholder =
    .placeholder = Saisir la requête { $number }…
zotseek-search-initFailed = Impossible d’initialiser la fenêtre de recherche : { $error }
zotseek-search-openItemFailed = Impossible d’ouvrir l’élément dans Zotero.
zotseek-search-addedToCollection = Éléments ajoutés à « { $name } » : { $count }
zotseek-search-addToCollectionFailed = Impossible d’ajouter les éléments à la collection.
zotseek-search-untitled = Sans titre
zotseek-search-itemNotSynced = [Non synchronisé] { $title }
zotseek-pref-brief-refresh-models = Actualiser la liste des modèles
zotseek-pref-brief-models-loading = Chargement des modèles disponibles chez le fournisseur actuel…
zotseek-pref-brief-models-loaded = { $count } modèles candidats ont été chargés. Un test de connexion reste nécessaire.
zotseek-pref-brief-models-empty = Aucun modèle candidat n’a été trouvé. Vous pouvez saisir manuellement l’identifiant d’un modèle.
zotseek-pref-brief-models-failed = Impossible de charger les modèles : { $error }. Vous pouvez saisir et tester un modèle manuellement.
zotseek-brief-wizard-service-title = Connecter un modèle de génération de synthèses bibliographiques
zotseek-brief-wizard-service-desc = Les synthèses bibliographiques utilisent le fournisseur et la clé API des paramètres cloud. Sélectionnez et testez ici le modèle qui les générera.
zotseek-brief-wizard-consent =
    .label = J’accepte que les requêtes de test de connexion et de personnalisation des consignes soient envoyées au fournisseur cloud actuel.
zotseek-brief-wizard-consent-desc = Le test envoie uniquement un texte fixe. La personnalisation envoie les deux modèles intégrés et vos réponses. Les publications, notes et chemins de fichiers ne sont jamais envoyés.
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = Saisissez un modèle de génération de synthèses bibliographiques.
zotseek-brief-wizard-consent-required = Autorisez l’envoi des données indiquées avant de tester la connexion ou de personnaliser les consignes.
zotseek-brief-wizard-test-required = Effectuez d’abord le test de connexion propre à ce modèle.
zotseek-brief-wizard-template-title = Choisir les modèles de départ
zotseek-brief-wizard-template-desc = Personnalisez les deux modèles intégrés ou choisissez de les utiliser tels quels.
zotseek-brief-wizard-template-personalized-title = Créer mes consignes
zotseek-brief-wizard-template-personalized-desc = Répondez à trois courtes questions pour que le modèle apporte des modifications ciblées aux deux modèles intégrés.
zotseek-brief-wizard-template-bundled-title = Passer le guide et utiliser les modèles intégrés
zotseek-brief-wizard-template-bundled-desc = Les modèles intégrés sont conçus pour la psychologie, la psychologie du développement et les neurosciences cognitives. La langue de sortie est le chinois par défaut. Si vous les sélectionnez, les deux fichiers seront enregistrés dans votre dossier de téléchargements par défaut.
zotseek-brief-wizard-bundled-failed = Impossible de télécharger ou d’activer les consignes intégrées. Vos paramètres de consignes ont été conservés.
zotseek-brief-wizard-questions-title = Comment lisez-vous vos publications ?
zotseek-brief-wizard-questions-desc = Vos réponses serviront à adapter les deux modèles intégrés. Le modèle s’appuie sur ces deux textes pour rédiger les consignes.
zotseek-brief-wizard-domain-example = Exemples : sciences sociales computationnelles, immunologie du cancer ou technologies éducatives.
zotseek-brief-wizard-focus-example = Facultatif. Par exemple, mettre en avant les méthodes et les chiffres clés, et conserver les définitions et les indications vers les sources originales.
zotseek-brief-wizard-confirm-title = Confirmer les paramètres de génération
zotseek-brief-wizard-confirm-desc = Vérifiez le récapitulatif de vos préférences. Aucune publication ni note n’est lue pendant la génération.
zotseek-brief-wizard-confirm-disclosure = Le modèle réécrit les deux modèles intégrés et doit retourner exactement deux consignes, une pour les articles de recherche et une pour les articles de synthèse.
zotseek-brief-wizard-summary = Fournisseur : { $provider } | Modèle : { $model } | Domaine : { $domain } | Langue : { $language } | Priorités : { $focus }
zotseek-brief-wizard-summary-none = Non précisé
zotseek-brief-wizard-result-title = Configuration des synthèses bibliographiques terminée
zotseek-brief-wizard-bundled-success = Les deux consignes intégrées sont actives et leurs fichiers sont enregistrés dans votre dossier de téléchargements par défaut. Vous pourrez rouvrir le guide ou importer vos propres consignes plus tard.
zotseek-brief-wizard-progress = Étape { $current } sur { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = Présentation
zotseek-brief-wizard-step-service = Service
zotseek-brief-wizard-step-template = Modèles
zotseek-brief-wizard-step-questions = Besoins
zotseek-brief-wizard-step-confirm = Confirmation
zotseek-brief-wizard-intro-title = Qu’est-ce qu’une synthèse bibliographique ?
zotseek-brief-wizard-intro-lead = Un grand modèle de langage lit le PDF de la publication et rédige une synthèse bibliographique concise, précise et vérifiable. Elle va au-delà du résumé et rend accessibles les articles riches en données et en termes techniques. ZotSeek l’enregistre comme note enfant de la référence.
zotseek-brief-wizard-intro-readable-title = Dense et facile à lire
zotseek-brief-wizard-intro-readable-desc = La structure en quatre parties — question, méthode, résultats et discussion — conserve le raisonnement de l’étude, les chiffres clés et les pistes vers les citations originales. Elle permet de comprendre rapidement l’article.
zotseek-brief-wizard-intro-search-title = Facile à lire et à retrouver
zotseek-brief-wizard-intro-search-desc = ZotSeek ajoute les synthèses bibliographiques à l’index des notes. Grâce à leur structure et à leur vocabulaire bilingue, les recherches sémantique et hybride peuvent retrouver directement les méthodes et les résultats des publications.
zotseek-brief-wizard-intro-privacy-title = Vous gardez la maîtrise de vos données
zotseek-brief-wizard-intro-privacy-desc = La fonction est désactivée par défaut. Avant chaque envoi, une confirmation est demandée et une estimation du nombre de jetons est affichée. Vos notes de lecture et vos annotations ne sont jamais lues ni envoyées.
zotseek-brief-wizard-back = Retour
zotseek-brief-wizard-next = Suivant
zotseek-brief-wizard-generate = Générer et activer
zotseek-brief-wizard-finish = Terminer
zotseek-brief-skip-reason-garbled-text = Le texte du PDF est trop altéré pour être interprété de manière fiable
zotseek-pref-brief-model-needs-test = Test de connexion requis
zotseek-brief-wizard-service-restored = Le fournisseur et le modèle actuels ont réussi le test. Vos consignes restent actives. Vous pouvez générer des synthèses bibliographiques.
zotseek-brief-wizard-setup-damaged = La configuration existante des consignes doit être corrigée. Choisissez les consignes intégrées ou créez-en deux nouvelles pour continuer.

zotseek-pref-cloudRemoveApiKeyButton = Supprimer la clé API

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · Remplacer la clé API cloud

zotseek-pref-cloudReplaceApiKeyMessage = Collez la nouvelle clé API de { $provider }. Zotero la conserve chiffrée dans son gestionnaire d’identifiants.

zotseek-pref-cloudReplaceApiKeyStopsBrief = Le remplacement de la clé arrêtera la synthèse en cours s’il aboutit.

zotseek-pref-cloudConsentCustomTitle = ZotSeek · Activer un modèle cloud personnalisé

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · Confirmer la nouvelle adresse cloud

zotseek-pref-cloudConsentNewEndpointMessage =
    L’adresse du service a changé. En continuant, ZotSeek enverra votre clé API, le texte à indexer et les requêtes sémantiques ou hybrides à la nouvelle adresse :

    { $endpoint }

    ZotSeek ne peut pas vérifier comment le service traite les données. Le test de connexion envoie uniquement un texte fixe. Le fournisseur peut vous facturer des frais.

zotseek-pref-cloudConsentContinue = Accepter et continuer

zotseek-indexing-cloudCostTitle = ZotSeek · Frais d’indexation cloud

zotseek-indexing-cloudCostMessage = Si la mise à jour nécessite de nouveaux vecteurs, ZotSeek enverra le texte concerné à { $provider }. Le fournisseur peut vous facturer des frais.

zotseek-indexing-cloudCostContinue = Poursuivre la mise à jour

zotseek-search-serverNeedsConfiguration = Local Server n’est pas configuré. Ouvrez « Paramètres → Modèles » ou passez à la recherche par mots-clés uniquement.

zotseek-search-cloudUnavailable = La recherche a échoué. Le service cloud est temporairement indisponible. Réessayez plus tard.

zotseek-search-cloudCredentialError = La recherche a échoué. Vérifiez la clé API cloud et ses autorisations dans les paramètres de ZotSeek.

zotseek-search-failedTryAgain = La recherche a échoué. Réessayez.

zotseek-search-located = { $found } éléments localisés dans la bibliothèque.

zotseek-search-locatedWithMissing = { $found } éléments localisés dans la bibliothèque. { $missing } restent introuvables.

zotseek-export-statusReasons = Éléments ignorés : { $reasons }.

zotseek-indexing-collectionReadFailed = Impossible de lire la collection « { $name } ». Réessayez plus tard.

zotseek-indexing-collectionsReadFailed = Impossible de lire les { $count } collections sélectionnées. Réessayez plus tard.

zotseek-indexing-scopeCollection = la collection « { $name } »

zotseek-indexing-configChangeChunkReason = · La limite de segments a été relevée

zotseek-indexing-configChangeReason = · Les paramètres d’indexation ont changé

zotseek-indexing-configChangeMixed = Dans { $scope }, { $rebuild } éléments doivent être retraités et { $reuse } peuvent conserver leur index.

zotseek-indexing-configChangeReprocess = Dans { $scope }, { $rebuild } éléments doivent être retraités.

zotseek-indexing-configChangeReuse = Dans { $scope }, { $reuse } éléments peuvent conserver leur index sans retraitement.

zotseek-indexing-configChangeFollowup = « Vérifier et mettre à jour l’index » indexe aussi les nouveaux éléments et retire les entrées des éléments supprimés ou exclus.

zotseek-indexing-strategyUpdateSelected = Parmi les éléments sélectionnés, { $count } utilisent l’ancienne segmentation et peuvent être mis à jour.

zotseek-indexing-strategyUpdatePreserve = ZotSeek traite les éléments un par un et remplace l’ancien index après chaque réussite. Il reste consultable jusque-là. Si le texte PDF manque, l’ancien index est conservé.

zotseek-indexing-resultChecked = { $count } éléments vérifiés

zotseek-indexing-resultNew = Nouvellement indexés : { $count }

zotseek-indexing-resultUpdated = Index existants actualisés : { $count }

zotseek-indexing-resultRemoved = Entrées d’index supprimées : { $count }

zotseek-indexing-resultFailed = Éléments en échec : { $count }

zotseek-indexing-resultExcludedBooks = Livres exclus par les paramètres actuels : { $count }.

zotseek-indexing-truncationAdvice = Pour indexer plus de contenu, relevez la limite de segments puis mettez l’index à jour.

zotseek-indexing-incompleteTitle = Indexation incomplète pour { $count } éléments

zotseek-indexing-reasonSeparator = { ", " }

zotseek-indexing-failureCount = { $reason } : { $count }

zotseek-indexing-failure-no-text = Aucun texte exploitable

zotseek-indexing-failure-embedding = Calcul des vecteurs impossible

zotseek-indexing-failure-storage = Enregistrement de l’index impossible

zotseek-indexing-failure-preserved = Ancien index conservé

zotseek-indexing-failure-other = Indexation inachevée

zotseek-pref-indexActivity =
    .label = Journal d’activité

zotseek-indexing-activityTitle = ZotSeek · Journal d’activité

zotseek-indexing-activityOpenTask = Voir le journal

zotseek-indexing-activityEmpty = Aucune tâche d’indexation récente.

zotseek-indexing-activityReadError = Le journal d’activité n’a pas pu être ouvert.

zotseek-indexing-activitySaved = Index enregistré ou mis à jour

zotseek-indexing-activityPartialHistory = Certaines entrées de l’historique n’ont pas pu être lues.
zotseek-indexing-activityStatusCompleted = Terminé
zotseek-indexing-activityStatusIssues = Terminé · { $count } incomplets
zotseek-indexing-activityStatusPaused = En pause
zotseek-indexing-activityStatusInterrupted = Interrompu
zotseek-indexing-activityStatusUnchanged = Aucun changement
zotseek-indexing-activityCountChecked = Vérifiés
zotseek-indexing-activityCountNew = Nouveaux
zotseek-indexing-activityCountUpdated = Mis à jour
zotseek-indexing-activityCountUnchanged = Inchangés
zotseek-indexing-activityCountFailed = Incomplets
zotseek-indexing-activityCountRemoved = Index retirés
zotseek-indexing-activityItemNew = Index créé
zotseek-indexing-activityItemUpdated = Index mis à jour

zotseek-indexing-activityInterrupted = L’indexation a été interrompue.

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = Vérifiés : { $checked }, enregistrés ou actualisés : { $saved }, échecs : { $failed }, supprimés : { $removed }.

zotseek-indexing-activityKind-update = Mise à jour de l’index

zotseek-indexing-activityKind-rebuild = Reconstruction de l’index

zotseek-indexing-activityKind-startup = Vérification au démarrage

zotseek-indexing-activityKind-strategy = Mise à jour de la segmentation
zotseek-indexing-activityScopeUser = Ma bibliothèque
zotseek-indexing-activityScopeAll = Toutes les bibliothèques (personnelle et de groupe)
zotseek-indexing-activityScopeLibrary = Bibliothèque
zotseek-indexing-activityScopeItems = Éléments sélectionnés
zotseek-indexing-activityScopeCollection = Collection
zotseek-indexing-activityScopeNamedCollection = Collection « { $name } »
zotseek-indexing-activityScopeCollections = Collections sélectionnées : { $count }

zotseek-indexing-removeConfirmTitle = Retirer des index ZotSeek

zotseek-indexing-removeConfirmButton = Retirer les index

zotseek-indexing-removeConfirmMessage = Sur { $selected } éléments sélectionnés, { $indexed } sont indexés. Les index ZotSeek de ces { $indexed } éléments seront supprimés pour tous les modèles.

zotseek-indexing-removeResult = Index retirés : { $count } éléments

zotseek-indexing-removeNotIndexed = Éléments déjà sans index : { $count }

zotseek-pref-purgeOrphansTitle = Nettoyer les index orphelins

zotseek-pref-purgeOrphansConfirm = Nettoyer

zotseek-pref-purgeOrphansMessage = Supprimer définitivement { $count } entrées d’index ZotSeek sans référence correspondante ?

zotseek-pref-purgeOrphansResult = { $count } entrées d’index orphelines supprimées.

zotseek-pref-purgeOrphansError = Impossible de nettoyer les index orphelins.

zotseek-pref-compactionError = Impossible de compacter la base de données. Réessayez plus tard.

zotseek-pref-compactionResult = Base réduite de { $before } Mo à { $after } Mo, libérant { $saved } Mo.

zotseek-pref-modelBuildCloudTitle = ZotSeek · Créer l’index du modèle cloud

zotseek-pref-modelBuildLocalTitle = ZotSeek · Créer l’index du modèle local

zotseek-pref-modelFillCloudTitle = ZotSeek · Compléter l’index du modèle cloud

zotseek-pref-modelFillLocalTitle = ZotSeek · Compléter l’index du modèle local

zotseek-pref-modelBuildCloud = Créer avec le modèle cloud

zotseek-pref-modelBuildLocal = Créer l’index

zotseek-pref-modelFillCloud = Compléter avec le modèle cloud

zotseek-pref-modelFillLocal = Compléter l’index

zotseek-pref-modelBuildLater = Ne pas créer maintenant

zotseek-pref-modelFillLater = Ne pas compléter maintenant

zotseek-pref-modelCoveragePreserve = Le nouveau modèle est actif. Les index de l’ancien modèle sont conservés.

zotseek-pref-modelCoverageEmpty = Aucune des { $total } références indexées n’a d’index pour le nouveau modèle.

zotseek-pref-modelCoveragePartial = Sur { $total } références indexées, { $missing } n’ont pas encore d’index pour le nouveau modèle.

zotseek-pref-modelCoverageBuild = ZotSeek indexera les références admissibles en arrière-plan.

zotseek-pref-modelCoverageFill = ZotSeek terminera l’indexation des références admissibles en arrière-plan.

zotseek-pref-modelCoverageCloud = ZotSeek enverra le texte nécessaire à { $provider } en arrière-plan. Le fournisseur peut vous facturer des frais.

zotseek-pref-modelCoverageStartError = Impossible de lancer l’indexation. Rouvrez les paramètres de ZotSeek puis réessayez.

zotseek-pref-removeModel = Retirer le modèle

zotseek-pref-removeModelMessage =
    Le retrait de { $model } supprimera les éléments suivants :

    · Les fichiers du modèle téléchargés
    · Les index ZotSeek créés par ce modèle dans toutes les bibliothèques

zotseek-indexing-similarUnindexedTitle = ZotSeek · Élément non indexé

zotseek-indexing-similarUnindexedMessage =
    « { $title } » n’a pas d’index pour le modèle actuel.

    ZotSeek recherchera les références similaires après avoir indexé cet élément.

zotseek-indexing-similarIndexNow = Indexer maintenant

zotseek-indexing-similarCloud = ZotSeek enverra le texte nécessaire au calcul des vecteurs à { $provider }. Des frais peuvent s’appliquer.

zotseek-brief-existing-note-continue = Continuer

zotseek-brief-generation-confirm-count = ZotSeek générera des synthèses pour { $count } références.

zotseek-brief-generation-confirm-with-notes = ZotSeek générera des synthèses pour { $count } références, dont { $notes } ont déjà des notes de lecture.

zotseek-brief-generation-confirm-details =
    ZotSeek enverra les titres, résumés et textes des pages PDF à { $provider } (modèle : { $model }). Estimation : { $inputTokens } jetons d’entrée, au plus { $outputTokens } jetons de sortie par requête et au moins { $requests } requêtes.

    Des frais peuvent s’appliquer à votre compte. La facture du fournisseur fait foi.

zotseek-pref-brief-test-confirm = Lancer le test

zotseek-pref-brief-reset-confirm = Restaurer les consignes intégrées

zotseek-brief-summary-with-cancelled = Synthèses créées : { $success }, échecs : { $failed }, références ignorées : { $skipped }, annulations : { $cancelled }.

zotseek-brief-usage-detail-line = { $details }.

zotseek-brief-usage-none = Le fournisseur n’a pas communiqué la consommation de jetons. Consultez sa facture pour les frais.

zotseek-brief-cannot-start-title = ZotSeek · Générer des synthèses

zotseek-pref-cloudApiKeyAccept = OK

zotseek-pref-cloudEndpointApprovalRequired = Confirmez d’abord l’URL actuelle du service cloud dans les paramètres de ZotSeek.
