# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = Local Server ({ $model })
zotseek-pref-localServerState = Local Server ({ $state })
zotseek-pref-cloudSlotReady = Cloud ({ $model })
zotseek-pref-cloudSlotSetup = Cloud (SETUP REQUIRED)
zotseek-pref-cloudTitle = Cloud Model
zotseek-pref-cloudDesc = Configura un servicio de embeddings en la nube con BYOK. El contenido indexado y las consultas semánticas se envían al proveedor; ZotSeek-U no cobra ni recibe parte de esas tarifas. Tanto la indexación como la búsqueda requieren conexión a Internet y consumen la cuota de API del proveedor, lo que puede generar costes; consulta su documentación de precios para obtener más información.
zotseek-pref-cloudProvider = Provider
zotseek-pref-cloudBaseUrl = Base URL
zotseek-pref-cloudModel = Model
zotseek-pref-cloudDimensions = Dimensions
zotseek-pref-cloudAdvanced = Advanced model parameters
zotseek-pref-cloudMaxInputTokens = Maximum input Tokens
zotseek-pref-cloudRecommendedChunkTokens = Recommended Chunk Tokens
zotseek-pref-cloudQueryParameter = Advanced query parameter (optional)
zotseek-pref-cloudIndexParameter = Advanced indexing parameter (optional)
zotseek-pref-cloudBatchSize = Maximum inputs per batch
zotseek-pref-cloudResetSettings = Restore default settings
zotseek-pref-cloudApiKey = API Key
zotseek-pref-cloudApiKeyMissing = Not configured
zotseek-pref-cloudSetApiKey =
    .label = Set / replace
zotseek-pref-cloudRemoveApiKey =
    .label = Remove
zotseek-pref-cloudTest =
    .label = Test connection
zotseek-pref-cloudAutoIndex =
    .label = Permitir que Zotero mantenga el índice al iniciar cuando se usa un modelo Cloud
zotseek-pref-cloudAutoIndexDesc = Off by default. The global Automatic Maintenance setting must also be enabled.
zotseek-pref-cloudConnectionVerified = Connection verified.
zotseek-pref-cloudConnectionNotVerified = Connection not verified. Set an API key and test the connection before selecting Cloud.
zotseek-pref-cloudTesting = Testing with a fixed probe text… This call may incur a very small provider charge.
zotseek-pref-cloudTestFailed = Connection test failed: { $error }
zotseek-pref-cloudInvalidConfig = Invalid Cloud configuration: { $error }
zotseek-pref-cloudSecureStorageError = Secure credential storage failed: { $error }
zotseek-pref-cloudApiKeyPromptTitle = Set Cloud API Key
zotseek-pref-cloudApiKeyPromptMessage = Paste your { $provider } API Key. It will be encrypted using Zotero secure credential storage and will not be written to preferences, configuration files, or logs.
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · Eliminar la clave de API de la nube
zotseek-pref-cloudRemoveApiKeyMessage =
    Se eliminará la clave de API de la nube guardada en este equipo.

    Si está activo un modelo en la nube, ZotSeek volverá al modelo E5 integrado. Los índices en la nube existentes se conservarán.

    Se cancelarán las tareas de síntesis en curso.
zotseek-pref-cloudConsentTitle = ZotSeek · Activar un modelo en la nube
zotseek-pref-cloudConsentMessage =
    ZotSeek enviará el texto que se va a indexar y las consultas semánticas o híbridas a { $provider }.

    Usa tu propia clave de API. { $provider } puede cobrarte por el uso. ZotSeek no cobra. Las pruebas envían un texto fijo y pueden generar un cargo pequeño.
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek enviará tu clave de API, el texto que se va a indexar y las consultas semánticas o híbridas a esta dirección:

    { $endpoint }

    ZotSeek no puede verificar cómo trata los datos el servicio. Las pruebas solo envían un texto fijo. El proveedor puede cobrar.
zotseek-pref-cloudRegion = Bailian Region
zotseek-pref-cloudRegionCn = Mainland China
zotseek-pref-cloudRegionIntl = International
zotseek-pref-cloudCustomWarning = You are responsible for the endpoint, model, and dimensions you configure here. ZotSeek sends your API Key and indexed content to this address.
zotseek-pref-cloudUnconfigured = Cloud model is not configured. Select a model from the list.
zotseek-pref-cloudRebuildTitle = Index remaining papers with Cloud?
zotseek-pref-cloudRebuildMessage = This will send content from { $count } eligible papers to the configured Cloud provider. Provider charges may apply. Continue?
zotseek-pref-modelBackfillTitle = ¿Indexar los elementos restantes con el modelo actual?
zotseek-pref-modelBackfillMessage = Este modelo cubre { $covered } de { $total } elementos. ¿Indexar ahora los { $missing } restantes en segundo plano? Puede seguir usando Zotero durante el proceso.
## Elementos del menú contextual

zotseek-menu-findSimilar = Buscar documentos similares
zotseek-menu-openZotSeek = Abrir ZotSeek…
zotseek-menu-indexSelected = Comprobar y actualizar los elementos seleccionados
zotseek-menu-indexCollection = Comprobar y actualizar la colección actual
zotseek-menu-updateLibrary = Comprobar y actualizar el índice
zotseek-menu-removeFromIndex = Quitar del índice de ZotSeek
zotseek-menu-findRelated = Buscar documentos relacionados

## Barra de herramientas

zotseek-toolbar-openZotSeek = Abrir ZotSeek-U
zotseek-toolbar-findSimilar = Buscar documentos similares

## Panel de preferencias

zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = Estadísticas del índice
zotseek-pref-papersIndexed = Artículos indexados
zotseek-pref-totalChunks = Fragmentos totales
zotseek-pref-storageUsed = Espacio utilizado
zotseek-pref-model = Modelo:
zotseek-pref-avg = Media:
zotseek-pref-chunksPerPaper = fragmentos/artículo
zotseek-pref-lastIndexed = Última indexación:
zotseek-pref-refreshStats =
    .label = Actualizar estadísticas
zotseek-pref-compactDatabase =
    .label = Compactar base de datos
zotseek-pref-autoCompact =
    .label = Compactar automáticamente cuando Zotero esté inactivo
zotseek-pref-autoCompactDesc = Requiere Zotero 10 o posterior. Solo se ejecuta cuando se puede recuperar una cantidad significativa de espacio y no hay ninguna indexación en curso.
zotseek-pref-indexModeMismatch = El modo de indexación no coincide
zotseek-pref-indexModeMismatchDesc = Los índices existentes se crearon en el modo «{ $indexedMode }». El ajuste actual es «{ $currentMode }».
zotseek-pref-indexModeMismatchAction = Pulsa «Comprobar y actualizar el índice» para actualizar los índices existentes en el modo { $currentMode }.
zotseek-pref-indexingMode = Modo de indexación
zotseek-pref-abstractOnly = Solo resumen
zotseek-pref-abstractOnlyMenu =
    .label = Solo resumen (más rápido)
zotseek-pref-abstractSpeed = Rápido · ~1 fragmento por artículo
zotseek-pref-abstractDesc = Indexa el título, el resumen y las etiquetas que no empiecen por #.
zotseek-pref-notes = Metadatos + notas
zotseek-pref-notesMenu =
    .label = Metadatos + notas (sin procesar PDF)
zotseek-pref-notesSpeed = Enfocado · sin procesar PDF
zotseek-pref-notesDesc = Indexa los mismos metadatos y las notas secundarias.
zotseek-pref-fullPaper = Artículo completo
zotseek-pref-fullPaperMenu =
    .label = Artículo completo (más exhaustivo)
zotseek-pref-fullSpeed = Exhaustivo · Resumen + notas + PDF
zotseek-pref-fullDesc = Indexa los mismos metadatos, las notas secundarias y todo el PDF con números de página.
zotseek-pref-mcpServer = Acceso de agentes de IA
zotseek-pref-mcpServerLabel =
    .label = Permitir que los agentes de IA lean tu biblioteca y mantengan los índices de los elementos (servidor MCP local)
zotseek-pref-mcpServerDesc = Permite a los clientes locales leer metadatos, notas y PDF, actualizar el índice de ZotSeek de los elementos indicados y guardar copias de OCR como adjuntos mediante REST. Los embeddings en la nube envían texto al proveedor configurado.
zotseek-pref-mcpServerUrl = Conectar con:
zotseek-pref-mcpServerOpenDocs =
    .label = Abrir la documentación de la API
zotseek-pref-mcpServerWarning = El servidor HTTP local de Zotero está desactivado. Activa «Permitir que otras aplicaciones de este equipo se comuniquen con Zotero» en Ajustes → Avanzado.
zotseek-pref-autoIndexing = Mantenimiento automático
zotseek-pref-autoIndexLabel =
    .label = Comprobar y actualizar el índice al iniciar Zotero
zotseek-pref-autoIndexDesc = Comprueba el alcance de biblioteca seleccionado al iniciar, actualiza los elementos añadidos o modificados, elimina los registros de elementos borrados de Zotero o que ahora estén excluidos por las reglas de indexación y muestra el progreso en la esquina inferior derecha.
zotseek-pref-checkNowResult = Elementos comprobados: { $checked }; actualizados: { $changed }; registros eliminados del índice: { $removed }.
zotseek-indexing-noteUpdate = Actualizando notas — elementos afectados: { $count }…
zotseek-indexing-noteUpdateComplete = Notas actualizadas — elementos afectados: { $count }
zotseek-pref-indexScope = Alcance de indexación
zotseek-pref-indexScopeUser =
    .label = Mi biblioteca
zotseek-pref-indexScopeAll =
    .label = Todas las bibliotecas
zotseek-pref-indexScopeDesc = Este alcance se aplica a la acción manual «Comprobar y actualizar el índice» y al mantenimiento automático al iniciar.
zotseek-pref-searchSettings = Ajustes de búsqueda
zotseek-pref-resultsToShow = Resultados que mostrar
zotseek-pref-resultsToShowDesc = Cuántas coincidencias mostrar (5-100)
zotseek-pref-minSimilarity = Similitud mínima
zotseek-pref-minSimilarityDesc = % — Filtra las coincidencias de baja calidad (0-100)
zotseek-pref-defaultSearchMode = Modo de búsqueda predeterminado
zotseek-pref-defaultSearchModeDesc = Cambia el modo de búsqueda predeterminado.
zotseek-pref-advancedSettings = Ajustes avanzados
zotseek-pref-modelInputSettings = Fragmentación y entrada del modelo
zotseek-pref-modelOptionalHint = (configurar al seleccionarlo)
zotseek-pref-maxTokens = Máximo de tokens por fragmento
zotseek-pref-maxTokensDesc = Anulación opcional del usuario; la política del modelo activo aplica el límite final
zotseek-pref-modelInputPolicy = Límite: { $limit } · Recomendado: { $recommended }
zotseek-pref-modelInputUnknown = gestionado por el servidor
zotseek-pref-modelInputPrefixRequired = obligatorio
zotseek-pref-modelInputPrefixNone = ninguno
zotseek-pref-modelStatusBundled = Integrado
zotseek-pref-modelStatusInstalled = Instalado
zotseek-pref-modelStatusDownload = Descarga necesaria · aproximadamente { $size } MB
zotseek-pref-modelMultilingual = multilingüe
zotseek-modelDownloadChoiceTitle = ZotSeek · Instalar un modelo local
zotseek-modelDownloadChoiceMessage =
    { $model } no está instalado. La descarga automática guardará unos { $size } MB de archivos de Hugging Face en este equipo.

    Durante la descarga no se envía contenido de la biblioteca de Zotero.
zotseek-modelDownloadAutomatic = Descarga automática (recomendada)
zotseek-modelDownloadManual = Descarga manual
zotseek-modelDownloadCancel = Cancelar
zotseek-modelDownloadManualTitle = Descarga manual del modelo
zotseek-modelDownloadManualMessage = Descarga los archivos necesarios desde la página oficial del modelo y guárdalos en la ubicación de instalación, conservando las subcarpetas indicadas.

    Modelo: { $model }
    Página oficial: { $page }

    Archivos necesarios:
    { $files }

    Ubicación de instalación:
    { $path }
zotseek-modelDownloadOpenPage = Abrir página del modelo
zotseek-modelDownloadOpenLocation = Abrir ubicación de instalación
zotseek-modelDownloadClose = Cerrar
zotseek-modelDownloadStarting = Descargando { $model }…
zotseek-modelDownloadProgress = Descargando { $model }: archivo { $done } de { $total }
zotseek-modelDownloadFailed = La operación del modelo ha fallado: { $error }
zotseek-modelDownloadRevealFailedTitle = No se pudo abrir la ubicación de instalación
zotseek-modelDownloadRevealFailedMessage = ZotSeek no pudo abrir la ubicación de instalación del modelo. Puedes copiar esta ruta y abrirla manualmente:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = Usar valor recomendado
zotseek-pref-serverConfigTitle = Modelo Local Server
zotseek-pref-serverConfigDesc = Configura la posición fija del modelo Local Server en la plantilla JSON del perfil. ZotSeek la valida al iniciar; edita el archivo y reinicia Zotero para aplicar los cambios.
zotseek-pref-serverConfigPath = Plantilla:
zotseek-pref-serverConfigNotLoaded = La plantilla aún no se ha cargado. Reinicia Zotero.
zotseek-pref-serverConfigLoaded = Local Server ({ $model }) está configurado. Edita el archivo y reinicia Zotero para aplicar los cambios.
zotseek-pref-serverConfigNone = Local Server (NONE): no hay ningún modelo Local Server configurado. Selecciona Local Server en el menú de modelos para ver las instrucciones de configuración.
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN). Errores de configuración: { $errors }. Comprueba el ID del modelo, la URL del servicio de loopback, las dimensiones de los vectores, los presupuestos de tokens y los prefijos de consulta/documento de la plantilla.
zotseek-pref-serverModelIncomplete = La información del modelo Local Server está incompleta. Configura la plantilla JSON y reinicia Zotero.
zotseek-serverConfigRequiredTitle = Configurar Local Server
zotseek-serverConfigRequiredMessage =
    Has seleccionado Local Server. La indexación y la búsqueda semántica estarán disponibles tras configurarlo. Puedes seguir buscando por palabras clave.

    { $guidance }

    Archivo de configuración: { $path }
zotseek-serverConfigMissingEntry = Completa el campo «model» del archivo de configuración, guárdalo y reinicia Zotero.
zotseek-serverConfigInvalidEntry = La plantilla contiene errores de configuración: { $errors }. Usa el ejemplo de la plantilla para completar el ID del modelo, la URL del servicio de loopback, las dimensiones de los vectores, los presupuestos de tokens y los prefijos de consulta/documento.
zotseek-serverConfigOpenLocation = Abrir ubicación del archivo
    .label = Abrir ubicación del archivo
zotseek-serverConfigClose = Cerrar
zotseek-serverConfigRevealFailedTitle = No se pudo abrir la ubicación del archivo
zotseek-serverConfigRevealFailedMessage = ZotSeek no pudo abrir la ubicación del archivo de configuración. Puedes copiar esta ruta y abrirla manualmente:

    { $path }
zotseek-pref-maxChunks = Máximo de fragmentos por artículo
zotseek-pref-maxChunksDesc = Límite para documentos largos (1-200)
zotseek-pref-excludeBooks =
    .label = Excluir libros de la indexación
zotseek-pref-excludeBooksDesc = Los libros no se indexarán. Los índices de ZotSeek-U existentes para libros se eliminarán en la siguiente comprobación del índice.
zotseek-pref-excludeTag = Excluir etiqueta
zotseek-pref-excludeTagDesc = Los elementos con esta etiqueta no se indexarán. Los índices de ZotSeek-U existentes para los elementos coincidentes se eliminarán en la siguiente comprobación del índice. Déjalo vacío para desactivar esta opción.
zotseek-pref-actions = Acciones
zotseek-pref-maintenanceRepair = Mantenimiento y reparación
zotseek-pref-updateIndex =
    .label = Comprobar y actualizar el índice
zotseek-pref-recommended = ✓ Recomendado
zotseek-pref-updateIndexDesc = Añade los elementos que faltan, actualiza los elementos cuyos metadatos, notas o ajustes de indexación hayan cambiado, omite los elementos sin cambios y elimina los registros de elementos borrados de Zotero o excluidos por las reglas de indexación. Los cambios en los ajustes de indexación pueden volver a calcular elementos existentes.
zotseek-pref-rebuildIndex =
    .label = Reconstruir índice
zotseek-pref-rebuildIndexDesc = Reconstruye el índice del modelo actual. Antes de confirmar se mostrará qué se borrará y reconstruirá, así como las consecuencias para el texto OCR añadido manualmente.
zotseek-pref-clearIndex =
    .label = Borrar índice
zotseek-pref-dangerZone = Zona de peligro
zotseek-pref-destructive = ⚠ Destructivo
zotseek-pref-clearIndexDesc = Elimina todos los embeddings de la base de datos. Después tendrás que volver a indexar.
zotseek-pref-about = Acerca de
zotseek-pref-version = Versión:
zotseek-pref-githubRepo =
    .value = Repositorio de GitHub
zotseek-pref-modelLine = Modelo: { $model }
zotseek-pref-avgLine = Media: { $avg } fragmentos/artículo
zotseek-pref-lastIndexedLine = Última indexación: { $date }
zotseek-pref-compacted = Base de datos compactada
zotseek-pref-compactionFailed = Error al compactar
zotseek-pref-healthHeader = Estado de la base de datos
zotseek-pref-healthOrphans = Embeddings sin resolver: { $count }
zotseek-pref-healthOrphansDesc = Embeddings cuyos elementos de origen no se pudieron relacionar con tu biblioteca actual. Purgarlos libera espacio, pero esta acción no se puede deshacer.
zotseek-pref-healthPurgeOrphans =
    .label = Purgar huérfanos
zotseek-pref-healthPurgeConfirmTitle = Purgar embeddings sin resolver
zotseek-pref-healthPurgeConfirmMsg = Esto eliminará permanentemente los embeddings de los elementos que no se encuentren en tu biblioteca actual de Zotero. ¿Continuar?
zotseek-pref-healthPurgeDoneTitle = Huérfanos purgados
zotseek-pref-healthPurgeDoneMsg = Se eliminaron { $count } entradas sin resolver.
zotseek-pref-healthPurgeFailedTitle = Error al purgar

## Diálogo de búsqueda

zotseek-search-search =
    .value = Buscar:
zotseek-search-placeholder =
    .placeholder = Introduce tu consulta (la búsqueda se realiza automáticamente mientras escribes)… | Ej.: Estudios que relacionan un mayor estrés parental con una menor sincronía cerebral entre padres e hijos
zotseek-search-addQuery =
    .label = +
    .tooltiptext = Añadir otra consulta para combinarla con AND/OR
zotseek-search-searchBtn =
    .label = Buscar
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = usando
zotseek-search-minimum =
    .label = Mínimo
zotseek-search-product =
    .label = Producto
zotseek-search-average =
    .label = Media
zotseek-search-andDesc =
    .value = — los resultados deben coincidir con ambas consultas
zotseek-search-query2 =
    .value = Consulta 2:
zotseek-search-query3 =
    .value = Consulta 3:
zotseek-search-query4 =
    .value = Consulta 4:
zotseek-search-enterQuery = Introduce la consulta { $n }…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = Eliminar esta consulta
zotseek-search-mode =
    .value = Modo:
zotseek-search-modeHybrid =
    .label = 🔗 Híbrido (recomendado)
zotseek-search-modeSemantic =
    .label = 🧠 Solo semántico
zotseek-search-modeKeyword =
    .label = 🔤 Solo palabras clave
zotseek-search-modeDesc =
    .value = Tipo de coincidencia: 🔗 ambas búsquedas · 🧠 coincidencia de IA · 🔤 coincidencia de palabras clave
zotseek-search-results =
    .value = Resultados:
zotseek-search-bySection = Por sección
zotseek-search-byLocation = Por ubicación (página y párrafo exactos)
zotseek-search-settings =
    .label = ⚙ Ajustes
    .tooltiptext = Abrir las preferencias de ZotSeek
zotseek-search-openSelected =
    .label = Abrir selección
zotseek-search-close =
    .label = Cerrar
zotseek-search-initializing = Inicializando la búsqueda…
zotseek-search-hybrid = Híbrido
zotseek-search-semantic = Semántico
zotseek-search-keyword = Palabras clave
zotseek-search-loadingModel = Cargando el modelo de IA (la primera vez puede tardar un momento)…
zotseek-search-finding = Búsqueda { $mode }: buscando elementos…
zotseek-search-findingMulti = Búsqueda { $mode } ({ $op }): buscando elementos…
zotseek-search-noItemsFound = No se encontraron elementos
zotseek-search-showInLibrary = Mostrar en la biblioteca
zotseek-search-showItemsInLibrary = Mostrar { $count } elementos en la biblioteca
zotseek-search-addToCollection = Añadir a la colección
zotseek-search-noCollections = No hay colecciones
zotseek-search-moreCollections = … y { $count } más
zotseek-search-foundItems = Se encontraron { $count } elementos
zotseek-search-foundItemsFromMatches = Se encontraron { $count } elementos (de { $matches } coincidencias)
zotseek-search-foundItemsQuery = Se encontraron { $count } elementos ({ $query })
zotseek-search-searching = Buscando…
zotseek-search-searchLabel = Buscar
zotseek-search-searchingMoment = Buscando en un momento…
zotseek-search-queryTooShort = Introduce al menos 2 caracteres CJK o 3 caracteres de otro tipo
zotseek-search-failed = Error en la búsqueda: { $error }
zotseek-search-noItemsMatchingAll = No se encontraron elementos que coincidan con todas las consultas
zotseek-search-matchBoth = — los resultados deben coincidir con ambas consultas
zotseek-search-matchAll = — los resultados deben coincidir con todas las consultas
zotseek-search-matchAny = — los resultados pueden coincidir con cualquier consulta

## Columnas de la tabla de resultados

zotseek-column-match = Coincidencia
zotseek-column-title = Título
zotseek-column-authors = Autores
zotseek-column-year = Año
zotseek-column-location = Ubicación
zotseek-column-section = Sección

## Etiquetas de origen

zotseek-source-abstract = Resumen
zotseek-source-fulltext = Texto completo
zotseek-source-title = Título
zotseek-source-methods = Métodos
zotseek-source-results = Resultados
zotseek-source-content = Contenido
zotseek-source-note = Nota
zotseek-search-hybrid-menuitem =
    .label = 🔗 Híbrido (recomendado)
zotseek-search-semantic-menuitem =
    .label = 🧠 Solo semántico
zotseek-search-keyword-menuitem =
    .label = 🔤 Solo palabras clave

## Diálogo de documentos similares

zotseek-similar-title =
    .title = Buscar documentos similares
zotseek-similar-similarTo = Similar a:{ " " }
zotseek-similar-loading = Cargando…
zotseek-similar-openSelected =
    .label = Abrir selección
zotseek-similar-close =
    .label = Cerrar
zotseek-similar-initFailed = Error al inicializar: { $error }
zotseek-similar-noSource = No se ha seleccionado ningún documento de origen
zotseek-similar-finding = Buscando documentos similares…
zotseek-similar-loadingModel = Cargando el modelo de IA…
zotseek-similar-searching = Buscando…
zotseek-similar-noResults = No se encontraron documentos similares
zotseek-similar-found = Se encontraron { $count } documentos similares
zotseek-similar-searchFailed = Error en la búsqueda: { $error }

## Progreso de indexación

zotseek-indexing-title = Indexación de ZotSeek
zotseek-indexing-clearTitle = Borrando el índice de ZotSeek
zotseek-indexing-clearConfirmTitle = Borrar el índice de ZotSeek
zotseek-indexing-clearConfirmMsg =
    · Se borrarán los índices de ZotSeek de todas las bibliotecas y todos los modelos.
    Vuelve a indexar la biblioteca para poder usar la búsqueda de ZotSeek.

    Las referencias, los PDF, las notas y la caché de OCR de Zotero se conservarán.
zotseek-indexing-clearConfirmButton = Borrar índice
zotseek-indexing-initStorage = Inicializando el almacenamiento…
zotseek-indexing-deletingAll = Eliminando todos los embeddings…
zotseek-indexing-clearedSuccess = ¡Índice borrado correctamente!
zotseek-indexing-clearedMsg = El índice se ha borrado correctamente.

    Ya puedes volver a indexar tu biblioteca.
zotseek-indexing-rebuildTitle = Reconstruir el índice de ZotSeek
zotseek-indexing-rebuildConfirmTitle = Reconstruir el índice de ZotSeek
zotseek-indexing-rebuildConfirmMsg = Primero se borrará el índice del modelo actual en todas las bibliotecas personales y de grupo. Después se reconstruirá el índice de unos { $count } elementos en { $scope }. Se conservarán los índices de otros modelos.
zotseek-indexing-rebuildOcrNotice = Una reconstrucción en modo de texto completo lee los archivos PDF de forma predeterminada. El texto indexado antes desde una caché OCR proporcionada manualmente puede desaparecer de la búsqueda de ZotSeek aunque las copias y la caché sigan disponibles.
zotseek-indexing-rebuildConfirmButton = Reconstruir índice
zotseek-indexing-strategyUpdateTitle = ZotSeek · Estrategia de fragmentación actualizada
zotseek-indexing-strategyUpdateMessage = En { $scope }, { $count } elementos usan la estrategia anterior y se pueden actualizar.
zotseek-indexing-strategyUpdateButton = Actualizar índice
zotseek-indexing-strategyUpdateCloud = ZotSeek enviará el texto de la actualización a { $provider }. El proveedor puede cobrarte por el uso.
zotseek-indexing-strategyUpdateResult = Procesados: { $processed }. Índices actualizados: { $updated }. Índices antiguos conservados: { $kept }.
zotseek-indexing-strategyUpdateUnavailable = No hay índices antiguos que se puedan actualizar en el ámbito actual.
zotseek-indexing-strategyUpdateBlocked =
    · Hay índices antiguos pendientes
    Ya hay una tarea de indexación en curso. Vuelve a intentarlo más tarde.
zotseek-indexing-rebuildingTitle = Reconstruyendo el índice de ZotSeek
zotseek-indexing-clearingExisting = Borrando el índice existente…
zotseek-indexing-existingCleared = ✓ Índice del modelo actual borrado
zotseek-indexing-loading = Cargando…
zotseek-indexing-alreadyInProgress = Ya hay una tarea de indexación en curso. Espera a que termine y vuelve a intentarlo.
zotseek-indexing-selectItems = Selecciona los elementos que quieres indexar.
zotseek-indexing-selectCollection = Selecciona primero una colección.

    (Haz clic en una colección de la barra lateral izquierda)
zotseek-indexing-emptyCollection = La colección «{ $name }» no contiene referencias.
zotseek-indexing-emptyCollections = Las { $count } colecciones seleccionadas no contienen referencias.
zotseek-indexing-updateTitle = ZotSeek - Comprobar y actualizar el índice
zotseek-indexing-updateConfirmMsg = ¿Comprobar y actualizar el índice para { $scope }? ZotSeek añadirá los elementos que falten, actualizará los elementos cuyos metadatos, notas o ajustes de indexación hayan cambiado, omitirá los elementos sin cambios y eliminará los registros de elementos borrados de Zotero o excluidos por las reglas de indexación. Los cambios en los ajustes de indexación pueden volver a calcular elementos existentes con los ajustes actuales.
zotseek-indexing-updateConfirmButton = Comprobar y actualizar el índice
zotseek-indexing-confirmCancel = Cancelar
zotseek-indexing-scopeUser = tu biblioteca personal
zotseek-indexing-scopeAll = todas tus bibliotecas (personales y de grupos)

zotseek-indexing-configChangeTitle = ZotSeek · Cambios en los ajustes de indexación
zotseek-indexing-configChangeMessage =
    { $affected ->
        [one] Hay que actualizar la configuración de un elemento ya indexado en { $scope }.
       *[other] Hay que actualizar la configuración de { $affected } elementos ya indexados en { $scope }.
    }
    { $rebuildRequired ->
        [0] Este cambio no requiere recalcular las incrustaciones.
        [one] Este cambio requiere volver a procesar un elemento y puede recalcular sus incrustaciones.
       *[other] Este cambio requiere volver a procesar { $rebuildRequired } elementos existentes y puede recalcular sus incrustaciones.
    }
    La comprobación también procesa elementos nuevos o modificados y los registros que deben eliminarse del índice.
zotseek-indexing-configChangeLater = Más tarde

# Aviso mostrado al iniciar cuando se interrumpió una indexación masiva anterior.
zotseek-resume-title = ZotSeek · Reanudar la indexación
zotseek-resume-message =
    · La última indexación se interrumpió.

    «Reanudar la indexación» comprueba { $count } elementos en { $scope } y solo procesa los pendientes o los que necesitan actualización.

    Si pulsas «Más tarde» o cierras la ventana, ZotSeek volverá a preguntar al iniciarse.
zotseek-resume-confirm = Reanudar la indexación
zotseek-resume-scopeLibrary = tus bibliotecas
zotseek-resume-scopeUserLibrary = tu biblioteca personal
zotseek-resume-scopeCollection = la colección «{ $name }»
zotseek-resume-scopeCollections = { $count } colecciones seleccionadas
zotseek-resume-scopeItems = el alcance de elementos seleccionados
zotseek-indexing-noItemsSelected = No se han seleccionado elementos
zotseek-indexing-removedItems = Elementos retirados del índice: { $count }
zotseek-indexing-notInIndex = Los elementos seleccionados no estaban en el índice
zotseek-indexing-removeFailed = No se pudo quitar del índice
zotseek-indexing-mode = Modo de indexación: { $mode }
zotseek-indexing-checking = Comprobando los elementos ya indexados…
zotseek-indexing-skippedExcluded = ✓ Elementos excluidos omitidos: { $count }
zotseek-indexing-skippedIndexed = ✓ Elementos ya indexados omitidos: { $count }
zotseek-indexing-allIndexed = ¡Todos los elementos ya están indexados!
zotseek-indexing-allInIndex = ✓ { $count } elementos ya están en el índice
zotseek-indexing-nothingToIndex = No hay nada que indexar: todos los elementos están actualizados.
zotseek-indexing-loadingModel = Cargando el modelo de IA (Transformers.js)…
zotseek-indexing-modelLoaded = ✓ Modelo de IA cargado
zotseek-indexing-batchExtracting = Lote { $current }/{ $total }: extrayendo texto…
zotseek-indexing-batchEmbedding = Lote { $current }/{ $total }: generando embeddings…
zotseek-indexing-batchEmbeddingChunks = Lote { $current }/{ $total }: generando embeddings de los fragmentos
zotseek-indexing-chunksFailed = ⚠ Se omitieron { $count } fragmentos en: { $items }
zotseek-indexing-batchSaving = Lote { $current }/{ $total }: guardando punto de control…
zotseek-indexing-checkpoint = ✓ Punto de control { $current }/{ $total }: se guardaron { $items } elementos y { $chunks } fragmentos
zotseek-indexing-complete = ¡Indexación completada!
zotseek-indexing-completeMode = ✓ Modo: { $mode }
zotseek-indexing-completePrevious = ✓ Ya indexados: { $count } elementos
zotseek-indexing-completeNew = ✓ Indexados ahora: { $count } elementos
zotseek-indexing-completeChunks = ✓ Fragmentos totales: { $count }
zotseek-indexing-completeAvg = ✓ Media de fragmentos/elemento: { $avg }
zotseek-indexing-completeDuration = ✓ Duración: { $duration }
zotseek-indexing-completeNoContent = ⚠ Sin contenido: { $count } elementos
zotseek-indexing-truncationTitle = Parte del contenido no se ha indexado
zotseek-indexing-truncationDetail = { $count } elementos superaron el límite de fragmentos. El contenido indexado sigue disponible en la búsqueda.
zotseek-indexing-completeSuccess = ¡La indexación se completó correctamente!
zotseek-indexing-cancelled = Indexación cancelada
zotseek-indexing-pauseAction = Pausar indexación
zotseek-indexing-pausingAction = Pausando…
zotseek-indexing-pauseTooltip = Detener después del punto de control seguro actual y reanudar la próxima vez que se inicie Zotero
zotseek-indexing-paused = Indexación pausada. ZotSeek ofrecerá reanudar este mismo alcance la próxima vez que se inicie Zotero.
zotseek-indexing-failed = Error en la indexación: { $error }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = Indexando: { $title }
zotseek-indexing-progressLoadingModel = Cargando modelo…
zotseek-indexing-allExcluded = Todos los elementos están excluidos de la indexación
zotseek-indexing-extracting = Extrayendo…
zotseek-indexing-noContent = ✗ No se encontró contenido
zotseek-indexing-embedding = Generando embeddings { $current }/{ $total }…
zotseek-indexing-saving = Guardando…
zotseek-indexing-chunksIndexed = ✓ { $count } fragmentos indexados
zotseek-indexing-chunksIndexedWithFailed = ✓ { $count } fragmentos indexados ({ $failed } fallidos)

## Exportar a una colección (incidencia n.º 28)

# Las claves referenciadas mediante data-l10n-id en elementos XUL usan el formato .attr = value
# para que Fluent establezca el atributo indicado en lugar de borrar los elementos secundarios.
# Las claves consumidas mediante formatValueSync / getString() desde JS siguen siendo key = text.

zotseek-export-saveAsCollection =
    .label = Guardar resultados como colección
zotseek-export-addToCollectionNew =
    .label = Nueva colección…
zotseek-export-dialogTitle =
    .title = Guardar resultados como colección
zotseek-export-nameLabel =
    .value = Nombre de la colección:
zotseek-export-libraryLabel =
    .value = Biblioteca:
zotseek-export-ok =
    .label = Guardar
zotseek-export-cancel =
    .label = Cancelar
zotseek-export-itemcountSimple = { $count } elementos → { $destination }
zotseek-export-itemcountFiltered = Se guardarán { $kept } de { $total } elementos en «{ $destination }». Motivos de exclusión: { $reasons }.
zotseek-export-reasonOtherLibrary = { $count } en otras bibliotecas
zotseek-export-reasonDeleted = { $count } eliminados
zotseek-export-itemcountEmpty = No hay elementos que añadir.
zotseek-export-statusExported = Se añadieron { $count } elementos a «{ $name }».
zotseek-export-statusExportedSkipped = Se añadieron { $count } elementos a «{ $name }»; se omitieron { $skipped }.
zotseek-export-statusFailed = No se pudieron guardar los resultados como colección.

## Encabezados de grupos de preferencias

zotseek-prefs-group-status = Estado
zotseek-prefs-group-models = Modelos
zotseek-prefs-group-indexing = Indexación
zotseek-prefs-group-search = Búsqueda
zotseek-prefs-group-maintenance = Integraciones y mantenimiento
zotseek-prefs-exclusions = Exclusiones

## Encabezados de secciones de modelos (antes solo había textos alternativos en XHTML; se añaden aquí las entradas FTL que faltaban)

zotseek-pref-embeddingModelTitle = Modelo de embeddings
zotseek-pref-manageModelsTitle = Gestionar modelos instalados
zotseek-indexing-cloudRebuildConfirmTitle = ¿Reconstruir el índice en la nube?
zotseek-indexing-cloudRebuildConfirmMsg = Se reconstruirá el índice de unos { $count } elementos en { $scope }. El índice anterior de cada elemento se reemplazará solo si el proceso termina correctamente. El texto se enviará al proveedor en la nube configurado y puede generar cargos.
zotseek-indexing-cloudStrategyRebuildConfirmMsg = El índice en la nube usa una estrategia de segmentación antigua. Se borrará el índice del modelo actual en todas las bibliotecas personales y de grupo y se reconstruirá para unos { $count } elementos en { $scope }. El texto se enviará al proveedor en la nube configurado y puede generar cargos. Se conservarán los índices de otros modelos.

## Configuración de resúmenes bibliográficos

zotseek-prefs-group-brief = Resúmenes bibliográficos (Experimental)
zotseek-pref-brief-title = Resúmenes bibliográficos
zotseek-pref-brief-enabled =
    .label = Activar resúmenes bibliográficos
zotseek-pref-brief-enabled-desc = Genera, cuando se solicite, un resumen bibliográfico experimental a partir del PDF de un artículo.
zotseek-pref-brief-provider = Proveedor compartido
zotseek-pref-brief-open-cloud-settings = Configurar credenciales
zotseek-pref-brief-model = Modelo de generación
zotseek-pref-brief-test = Probar conexión
zotseek-pref-brief-create-prompts = Crear mis prompts de resumen…
zotseek-pref-brief-create-prompts-desc = Crea prompts emparejados para artículos normales y artículos de revisión o teoría.
zotseek-pref-brief-standard-prompt = Prompt para artículos normales
zotseek-pref-brief-review-prompt = Prompt para revisiones/teoría
zotseek-pref-brief-advanced = Avanzado
zotseek-pref-brief-import-standard = Importar prompt normal…
zotseek-pref-brief-import-review = Importar prompt de revisión…
zotseek-pref-brief-reset-prompts = Restaurar prompts integrados
zotseek-pref-brief-max-input = Máximo de tokens de entrada
zotseek-pref-brief-max-input-desc = Presupuesto de entrada del modelo de generación.
zotseek-pref-brief-max-output = Máximo de tokens de salida
zotseek-pref-brief-max-output-desc = Presupuesto de salida reservado para la generación.
zotseek-pref-brief-thinking-enabled =
    .label = Activar razonamiento ampliado

## Asistente de prompts de resúmenes bibliográficos

zotseek-brief-prompt-wizard-title = Personalizar prompts de resúmenes bibliográficos
zotseek-brief-prompt-wizard-domain-label = Tema o área de investigación
zotseek-brief-prompt-wizard-language-label = Idioma de salida
zotseek-brief-prompt-wizard-habits-label = Preferencias de lectura y análisis
zotseek-brief-prompt-wizard-location-label = Ubicación de los prompts
zotseek-brief-prompt-wizard-open-location = Abrir carpeta de prompts
zotseek-brief-prompt-wizard-cancel = Cancelar

## Estado y consentimiento de los resúmenes bibliográficos

zotseek-pref-brief-prompt-bundled = Integrado ({ $file })
zotseek-pref-brief-prompt-time-unknown = Hora de actualización desconocida
zotseek-pref-brief-prompt-custom = Personalizado ({ $file }), actualizado el { $updated }
zotseek-pref-brief-provider-summary = Proveedor: { $provider } · Credencial: { $credential }
zotseek-pref-brief-key-configured = Clave API configurada
zotseek-pref-brief-key-missing = Clave API no configurada
zotseek-pref-brief-unsupported-provider = Los resúmenes bibliográficos solo admiten Alibaba Bailian por ahora.
zotseek-pref-brief-key-required = Configura una clave API de Alibaba Bailian antes de usar los resúmenes bibliográficos.
zotseek-pref-brief-connection-verified = Conexión verificada
zotseek-pref-brief-connection-not-verified = Conexión no verificada
zotseek-pref-brief-invalid-settings = Configuración de resumen no válida: { $error }
zotseek-pref-brief-status-failed = Error al generar el resumen: { $error }
zotseek-pref-brief-settings-saved = Configuración de resúmenes guardada.
zotseek-pref-brief-cancelling = Cancelando la generación del resumen…
zotseek-pref-brief-consent-title = ¿Permitir generar un resumen bibliográfico?
zotseek-pref-brief-test-consent-title = ZotSeek · Probar la conexión para las síntesis
zotseek-pref-brief-test-consent-message = ZotSeek solo enviará un texto de prueba fijo a { $provider }. Puede aplicarse un pequeño cargo de API.
zotseek-pref-brief-consent-message = Para generar un resumen, ZotSeek enviará a { $provider } el título, el resumen y el texto de las páginas PDF del artículo. Al crear plantillas de prompts, enviará las dos plantillas y tus respuestas del formulario. Tu cuenta BYOK puede incurrir en cargos, y una prueba de conexión también puede tener un pequeño coste. ¿Continuar?
zotseek-pref-brief-testing = Probando la conexión…
zotseek-pref-brief-test-failed = Error en la prueba de conexión: { $error }
zotseek-pref-brief-connection-required = Verifica la conexión antes de generar un resumen.
zotseek-pref-brief-import-failed = No se pudo importar el prompt: { $error }
zotseek-pref-brief-reset-title = ZotSeek · Restaurar las instrucciones integradas
zotseek-pref-brief-reset-message =
    Las instrucciones para artículos estándar y para revisiones o artículos teóricos volverán a las versiones integradas.

    Se conservarán los archivos originales importados y los descargados.
zotseek-pref-brief-reset-done = Prompts integrados restaurados.

## Literature brief menu and runtime status

zotseek-menu-generateBrief = Generar resumen bibliográfico
zotseek-brief-disabled = Los resúmenes bibliográficos están desactivados.
zotseek-brief-busy = Hay una tarea de síntesis en curso. Espera a que termine y vuelve a intentarlo.
zotseek-brief-connection-required = Verifica la conexión del resumen bibliográfico antes de generar.
zotseek-brief-start-failed = No se pudo iniciar la generación del resumen bibliográfico: { $error }
zotseek-brief-cancelling = Cancelando la generación del resumen bibliográfico…
zotseek-brief-cancel-task = Cancelar tarea
zotseek-brief-cancel-tooltip = Cancelar esta tarea de resumen bibliográfico
zotseek-brief-progress-title = Generación de resumen bibliográfico
zotseek-brief-progress-summary = Completados { $completed } de { $total } · Correctos: { $success } · Fallidos: { $failed } · Omitidos: { $skipped } · Cancelados: { $cancelled }
zotseek-brief-progress-active = Procesando: { $title }
zotseek-brief-progress-latest = { $title }: { $status }
zotseek-brief-progress-latest-with-reason = { $title }: { $status } ({ $reason })
zotseek-brief-progress-complete = Tarea de resumen bibliográfico completada.
zotseek-brief-summary-title = ZotSeek · Resultados de las síntesis
zotseek-brief-summary-message = Generadas: { $success }, fallidas: { $failed }, omitidas: { $skipped }.
zotseek-brief-usage-heading = Uso de tokens informado por el proveedor:
zotseek-brief-usage-input = Entrada { $tokens }
zotseek-brief-usage-output = salida { $tokens }
zotseek-brief-usage-reasoning = razonamiento { $tokens } (por separado)
zotseek-brief-usage-total = Total comunicado por el proveedor: { $tokens } tokens.
zotseek-brief-usage-total-unavailable = Total: el proveedor no devolvió un valor utilizable
zotseek-brief-usage-requests = Uso utilizable devuelto: { $reported } de { $total } solicitudes
zotseek-brief-usage-incomplete = El uso incluye las { $reported } de { $total } solicitudes para las que el proveedor informó del consumo.
zotseek-brief-status-success = Correcto
zotseek-brief-status-failed = Fallido
zotseek-brief-status-skipped = Omitido
zotseek-brief-status-cancelled = Cancelado
zotseek-brief-skip-reason-insufficient-text = sin texto PDF extraíble
zotseek-brief-skip-reason-existing-note = Ya hay una síntesis de ZotSeek
zotseek-brief-skip-reason-no-main-pdf = sin PDF principal
zotseek-brief-select-one = Selecciona un artículo normal o un adjunto PDF.
zotseek-brief-invalid-selection = El elemento seleccionado no es un artículo ni un adjunto PDF válido.
zotseek-brief-existing-note-title = Ya hay notas secundarias
zotseek-brief-existing-note-message = Esta referencia ya tiene notas. ¿Quieres crear una nota de síntesis aparte?
zotseek-brief-select-collection = Selecciona primero una colección.
zotseek-brief-no-eligible = La colección seleccionada no contiene referencias que se puedan sintetizar. Añade referencias o selecciona otra colección.
zotseek-brief-preparation-changed = El proveedor, el modelo o el límite de salida cambió durante la preparación. Inicia de nuevo la generación y vuelve a confirmar.
zotseek-brief-generation-confirm-title = ¿Confirmar el envío y la generación de resúmenes?
zotseek-brief-generation-confirm-message = Se generarán resúmenes para { $count } artículo(s) y se enviarán títulos, resúmenes y texto de páginas PDF a { $provider } (modelo: { $model }). Entrada estimada: unos { $inputTokens } tokens; límite de salida por solicitud: { $outputTokens }; mínimo previsto: { $requests } solicitud(es). La estimación es orientativa. La cuenta BYOK puede generar cargos; prevalecen el uso y la factura del proveedor. ¿Continuar?

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = No se puede iniciar: el servicio de resúmenes bibliográficos no está disponible.
zotseek-brief-wizard-generating = Generando archivos de prompts emparejados…
zotseek-brief-wizard-required = Indica un campo de investigación y un idioma de salida.
zotseek-brief-wizard-invalid-result = El servicio de resúmenes bibliográficos no devolvió un resultado utilizable.
zotseek-brief-wizard-success = Archivos de prompts generados correctamente.
zotseek-brief-wizard-success-no-path = Archivos de prompts generados correctamente; no se devolvió la ubicación.
zotseek-brief-wizard-downloaded-not-enabled = Los archivos se descargaron, pero no se pudo activar el par administrado. Puede volver a intentarlo o importarlos manualmente.
zotseek-brief-wizard-canceled = Generación cancelada.
zotseek-brief-wizard-canceling = Cancelando la generación…
zotseek-brief-wizard-failed = Error de generación. No se activaron archivos de prompts.
zotseek-brief-wizard-open-failed = No se pudo abrir la ubicación de los archivos de prompts.
zotseek-brief-wizard-init-failed = No se pudo iniciar el asistente de prompts de resúmenes bibliográficos.
zotseek-search-itemNotFound = El elemento no existe
zotseek-pref-brief-refresh-models = Refresh models
zotseek-pref-brief-models-loading = Loading models available to the current provider…
zotseek-pref-brief-models-loaded = Loaded { $count } candidate models; a connection test is still required.
zotseek-pref-brief-models-empty = No candidate models were found. You can still enter a model ID manually.
zotseek-pref-brief-models-failed = Could not load models: { $error }. You can still enter and test a model manually.
zotseek-brief-wizard-service-title = Connect a brief generation model
zotseek-brief-wizard-service-desc = Briefs inherit the provider and API key from Cloud settings. Choose and test only the generation model here.
zotseek-brief-wizard-consent =
    .label = I agree to send connection-test and prompt-customization requests to the current Cloud provider
zotseek-brief-wizard-consent-desc = The test sends fixed text only. Customization sends the two built-in templates and your answers, never papers, notes, or file paths.
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = Enter a brief generation model.
zotseek-brief-wizard-consent-required = Confirm the narrow disclosure before testing the connection or customizing prompts.
zotseek-brief-wizard-test-required = Run the independent connection test for this model first.
zotseek-brief-wizard-template-title = Choose a prompt starting point
zotseek-brief-wizard-template-desc = Personalize the built-in pair or explicitly use it unchanged.
zotseek-brief-wizard-template-personalized-title = Create my prompts
zotseek-brief-wizard-template-personalized-desc = Answer three short questions so the model can make constrained changes to both built-in templates.
zotseek-brief-wizard-template-bundled-title = Skip guidance and use built-in templates
zotseek-brief-wizard-template-bundled-desc = The built-ins target psychology, developmental psychology, and cognitive neuroscience, and output Chinese by default. Choosing them also saves both files to your default Downloads folder.
zotseek-brief-wizard-bundled-failed = The built-in prompts could not be downloaded or activated. Your current prompt settings were not changed.
zotseek-brief-wizard-questions-title = Tell us how you read
zotseek-brief-wizard-questions-desc = Your answers modify the built-in pair; they do not ask the model to create prompts from scratch.
zotseek-brief-wizard-domain-example = Examples: computational social science, cancer immunology, or educational technology.
zotseek-brief-wizard-focus-example = Optional. For example: emphasize methods and key values; preserve definitions and original citation leads.
zotseek-brief-wizard-confirm-title = Confirm generation settings
zotseek-brief-wizard-confirm-desc = Review the preference summary. No papers or notes are read during generation.
zotseek-brief-wizard-confirm-disclosure = The model rewrites both built-in templates and must return exactly the standard and review prompts.
zotseek-brief-wizard-summary = Provider: { $provider } | Model: { $model } | Field: { $domain } | Language: { $language } | Focus: { $focus }
zotseek-brief-wizard-summary-none = None
zotseek-brief-wizard-result-title = Brief setup complete
zotseek-brief-wizard-bundled-success = The built-in prompt pair is active, and both files were saved to your default Downloads folder. You can reopen the guide or import custom prompts later.
zotseek-brief-wizard-progress = Step { $current } of { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = Intro
zotseek-brief-wizard-step-service = Service
zotseek-brief-wizard-step-template = Template
zotseek-brief-wizard-step-questions = Needs
zotseek-brief-wizard-step-confirm = Confirm
zotseek-brief-wizard-intro-title = What is a literature brief?
zotseek-brief-wizard-intro-lead = A brief is written by an LLM after reading the paper PDF. It is not a compressed abstract but a rebuilt understanding: a concise, accurate, traceable academic brief that turns terminology- and data-dense papers into readable notes saved as child notes under the item.
zotseek-brief-wizard-intro-readable-title = Dense, yet highly readable
zotseek-brief-wizard-intro-readable-desc = A fixed section structure (question, method, findings, discussion) keeps the research logic, key numbers, and original citation trails intact, so one coffee is enough to understand a paper.
zotseek-brief-wizard-intro-search-title = Written for people, and a better search entry
zotseek-brief-wizard-intro-search-desc = Brief child notes join ZotSeek's notes index. The structured, bilingual-terminology text lets semantic and hybrid search hit a paper's methods and findings directly, not just its title and abstract.
zotseek-brief-wizard-intro-privacy-title = Privacy and safety under your control
zotseek-brief-wizard-intro-privacy-desc = The feature is off by default. Every generation asks for explicit confirmation and shows the estimated token cost before any request is sent. Your reading notes and annotations are never read or uploaded.
zotseek-brief-wizard-back = Back
zotseek-brief-wizard-next = Next
zotseek-brief-wizard-generate = Generate and enable
zotseek-brief-wizard-finish = Finish
zotseek-brief-skip-reason-garbled-text = PDF text is too garbled to understand reliably
zotseek-pref-brief-model-needs-test = connection test required
zotseek-brief-wizard-service-restored = The current provider and model passed the test. Your existing prompts remain active and brief setup is ready.
zotseek-brief-wizard-setup-damaged = The existing prompt setup needs repair. Choose the built-in prompts or create a new pair to continue.

zotseek-pref-cloudRemoveApiKeyButton = Eliminar clave de API

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · Cambiar la clave de API de la nube

zotseek-pref-cloudReplaceApiKeyMessage = Pega la nueva clave de API de { $provider }. Zotero la guarda cifrada en su almacén de credenciales.

zotseek-pref-cloudReplaceApiKeyStopsBrief = Si se guarda la nueva clave, se detendrá la tarea de síntesis en curso.

zotseek-pref-cloudConsentCustomTitle = ZotSeek · Activar un modelo en la nube personalizado

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · Confirmar la nueva dirección de la nube

zotseek-pref-cloudConsentNewEndpointMessage =
    Ha cambiado la dirección del servicio. Si continúas, ZotSeek enviará tu clave de API, el texto que se va a indexar y las consultas semánticas o híbridas a la nueva dirección:

    { $endpoint }

    ZotSeek no puede verificar cómo trata los datos el servicio. Las pruebas solo envían un texto fijo. El proveedor puede cobrar.

zotseek-pref-cloudConsentContinue = Aceptar y continuar

zotseek-indexing-cloudCostTitle = ZotSeek · Costes de indexación en la nube

zotseek-indexing-cloudCostMessage = Si la actualización necesita nuevos vectores, ZotSeek enviará el texto correspondiente a { $provider }. El proveedor puede cobrarte por el uso.

zotseek-indexing-cloudCostContinue = Continuar con la actualización

zotseek-search-serverNeedsConfiguration = Local Server no está configurado. Abre «Ajustes → Modelos» o cambia a la búsqueda solo por palabras clave.

zotseek-search-cloudUnavailable = La búsqueda ha fallado. El servicio en la nube no está disponible temporalmente. Vuelve a intentarlo más tarde.

zotseek-search-cloudCredentialError = La búsqueda ha fallado. Revisa la clave de API de la nube y sus permisos en los ajustes de ZotSeek.

zotseek-search-failedTryAgain = La búsqueda ha fallado. Vuelve a intentarlo.

zotseek-search-located = Se localizaron { $found } elementos en la biblioteca.

zotseek-search-locatedWithMissing = Se localizaron { $found } elementos en la biblioteca. No se encontraron { $missing }.

zotseek-export-statusReasons = Elementos omitidos: { $reasons }.

zotseek-indexing-collectionReadFailed = No se pudo leer la colección «{ $name }». Vuelve a intentarlo más tarde.

zotseek-indexing-collectionsReadFailed = No se pudieron leer las { $count } colecciones seleccionadas. Vuelve a intentarlo más tarde.

zotseek-indexing-scopeCollection = la colección «{ $name }»

zotseek-indexing-configChangeChunkReason = · Se ha elevado el límite de fragmentos

zotseek-indexing-configChangeReason = · Han cambiado los ajustes de indexación

zotseek-indexing-configChangeMixed = En { $scope }, se deben reprocesar { $rebuild } elementos y { $reuse } pueden conservar su índice.

zotseek-indexing-configChangeReprocess = En { $scope }, se deben reprocesar { $rebuild } elementos.

zotseek-indexing-configChangeReuse = En { $scope }, { $reuse } elementos pueden conservar su índice sin reprocesarse.

zotseek-indexing-configChangeFollowup = «Comprobar y actualizar el índice» también indexa los elementos nuevos y quita las entradas de los elementos eliminados o excluidos.

zotseek-indexing-strategyUpdateSelected = De los elementos seleccionados, { $count } usan la estrategia anterior y se pueden actualizar.

zotseek-indexing-strategyUpdatePreserve = ZotSeek procesa cada elemento por separado y reemplaza el índice antiguo solo tras una actualización correcta. Hasta entonces seguirá disponible en las búsquedas. Si falta el texto del PDF, se conserva el índice antiguo.

zotseek-indexing-resultChecked = Elementos comprobados: { $count }

zotseek-indexing-resultNew = Nuevos índices: { $count } elementos

zotseek-indexing-resultUpdated = Índices existentes actualizados: { $count }

zotseek-indexing-resultRemoved = Entradas de índice retiradas: { $count }

zotseek-indexing-resultFailed = Elementos con errores: { $count }

zotseek-indexing-resultExcludedBooks = Libros excluidos por los ajustes actuales: { $count }.

zotseek-indexing-truncationAdvice = Para indexar más contenido, aumenta el límite de fragmentos y vuelve a actualizar el índice.

zotseek-indexing-incompleteTitle = Indexación incompleta en { $count } elementos

zotseek-indexing-reasonSeparator = { ", " }

zotseek-indexing-failureCount = { $reason }: { $count }

zotseek-indexing-failure-no-text = Sin texto aprovechable

zotseek-indexing-failure-embedding = Error al calcular los vectores

zotseek-indexing-failure-storage = Error al guardar el índice

zotseek-indexing-failure-preserved = Índice anterior conservado

zotseek-indexing-failure-other = Indexación incompleta

zotseek-pref-indexActivity =
    .label = Registro de actividad

zotseek-indexing-activityTitle = ZotSeek · Registro de actividad

zotseek-indexing-activityOpenTask = Ver registro

zotseek-indexing-activityEmpty = No hay tareas de indexación recientes.

zotseek-indexing-activityReadError = No se pudo abrir el registro de actividad.

zotseek-indexing-activitySaved = Índice guardado o actualizado

zotseek-indexing-activityPartialHistory = No se pudieron leer algunos registros del historial.
zotseek-indexing-activityStatusCompleted = Completado
zotseek-indexing-activityStatusIssues = Finalizado · { $count } sin completar
zotseek-indexing-activityStatusPaused = En pausa
zotseek-indexing-activityStatusInterrupted = Interrumpido
zotseek-indexing-activityStatusUnchanged = Sin cambios
zotseek-indexing-activityCountChecked = Revisados
zotseek-indexing-activityCountNew = Nuevos
zotseek-indexing-activityCountUpdated = Actualizados
zotseek-indexing-activityCountUnchanged = Sin cambios
zotseek-indexing-activityCountFailed = Incompletos
zotseek-indexing-activityCountRemoved = Índices eliminados
zotseek-indexing-activityItemNew = Índice creado
zotseek-indexing-activityItemUpdated = Índice actualizado

zotseek-indexing-activityInterrupted = La indexación se ha interrumpido.

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = Comprobados: { $checked }, guardados o actualizados: { $saved }, fallidos: { $failed }, retirados: { $removed }.

zotseek-indexing-activityKind-update = Actualización del índice

zotseek-indexing-activityKind-rebuild = Reconstrucción del índice

zotseek-indexing-activityKind-startup = Comprobación del índice al iniciar

zotseek-indexing-activityKind-strategy = Actualización de la fragmentación

zotseek-indexing-removeConfirmTitle = Retirar índices de ZotSeek

zotseek-indexing-removeConfirmButton = Retirar índices

zotseek-indexing-removeConfirmMessage = De los { $selected } elementos seleccionados, { $indexed } están indexados. Se retirarán sus { $indexed } índices de ZotSeek de todos los modelos.

zotseek-indexing-removeResult = Índices retirados: { $count } elementos

zotseek-indexing-removeNotIndexed = Ya estaban sin índice: { $count } elementos

zotseek-pref-purgeOrphansTitle = Limpiar índices huérfanos

zotseek-pref-purgeOrphansConfirm = Limpiar

zotseek-pref-purgeOrphansMessage = Se borrarán permanentemente { $count } entradas del índice de ZotSeek sin una referencia correspondiente.

zotseek-pref-purgeOrphansResult = Se limpiaron { $count } entradas de índice huérfanas.

zotseek-pref-purgeOrphansError = No se pudieron limpiar los índices huérfanos.

zotseek-pref-compactionError = No se pudo compactar la base de datos. Vuelve a intentarlo más tarde.

zotseek-pref-compactionResult = Se compactó de { $before } MB a { $after } MB y se liberaron { $saved } MB.

zotseek-pref-modelBuildCloudTitle = ZotSeek · Crear el índice del modelo en la nube

zotseek-pref-modelBuildLocalTitle = ZotSeek · Crear el índice del modelo local

zotseek-pref-modelFillCloudTitle = ZotSeek · Completar el índice del modelo en la nube

zotseek-pref-modelFillLocalTitle = ZotSeek · Completar el índice del modelo local

zotseek-pref-modelBuildCloud = Crear con el modelo en la nube

zotseek-pref-modelBuildLocal = Crear índice

zotseek-pref-modelFillCloud = Completar con el modelo en la nube

zotseek-pref-modelFillLocal = Completar índice

zotseek-pref-modelBuildLater = No crear ahora

zotseek-pref-modelFillLater = No completar ahora

zotseek-pref-modelCoveragePreserve = Se ha cambiado al nuevo modelo. Se conservan los índices del modelo anterior.

zotseek-pref-modelCoverageEmpty = Ninguna de las { $total } referencias indexadas tiene índice para el nuevo modelo.

zotseek-pref-modelCoveragePartial = De las { $total } referencias indexadas, { $missing } siguen sin índice para el nuevo modelo.

zotseek-pref-modelCoverageBuild = ZotSeek indexará las referencias que cumplan los requisitos en segundo plano.

zotseek-pref-modelCoverageFill = ZotSeek terminará de indexar en segundo plano las referencias que cumplan los requisitos.

zotseek-pref-modelCoverageCloud = ZotSeek enviará en segundo plano el texto que necesita indexar a { $provider }. El proveedor puede cobrarte por el uso.

zotseek-pref-modelCoverageStartError = No se pudo iniciar la indexación. Abre de nuevo los ajustes de ZotSeek e inténtalo otra vez.

zotseek-pref-removeModel = Retirar modelo

zotseek-pref-removeModelMessage =
    Al retirar { $model } se borrarán ambos elementos:

    · Los archivos descargados del modelo
    · Los índices de ZotSeek que creó este modelo en todas las bibliotecas

zotseek-indexing-similarUnindexedTitle = ZotSeek · Elemento sin indexar

zotseek-indexing-similarUnindexedMessage =
    «{ $title }» no tiene índice para el modelo actual.

    Tras indexar este elemento, ZotSeek buscará referencias similares.

zotseek-indexing-similarIndexNow = Indexar ahora

zotseek-indexing-similarCloud = ZotSeek enviará a { $provider } el texto necesario para calcular los vectores. Es posible que se apliquen cargos.

zotseek-brief-existing-note-continue = Continuar

zotseek-brief-generation-confirm-count = ZotSeek generará síntesis para { $count } referencias.

zotseek-brief-generation-confirm-with-notes = ZotSeek generará síntesis para { $count } referencias. { $notes } ya tienen notas de lectura.

zotseek-brief-generation-confirm-details =
    ZotSeek enviará títulos, resúmenes y texto de páginas PDF a { $provider } (modelo: { $model }). Se estiman { $inputTokens } tokens de entrada, un máximo de { $outputTokens } tokens de salida por solicitud y al menos { $requests } solicitudes.

    Tu cuenta puede tener cargos. Los costes se rigen por la factura del proveedor.

zotseek-pref-brief-test-confirm = Iniciar prueba

zotseek-pref-brief-reset-confirm = Restaurar las instrucciones integradas

zotseek-brief-summary-with-cancelled = Generadas: { $success }, fallidas: { $failed }, omitidas: { $skipped }, canceladas: { $cancelled }.

zotseek-brief-usage-detail-line = { $details }.

zotseek-brief-usage-none = El proveedor no informó del uso de tokens. Consulta su factura para conocer los cargos.

zotseek-brief-cannot-start-title = ZotSeek · Generar síntesis de referencias

zotseek-pref-cloudApiKeyAccept = Aceptar

zotseek-pref-cloudEndpointApprovalRequired = Confirma primero la URL actual del servicio en la nube en los ajustes de ZotSeek.
