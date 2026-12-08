# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = Локальный сервер ({ $model })
zotseek-pref-localServerState = Локальный сервер ({ $state })
zotseek-pref-cloudSlotReady = Облако ({ $model })
zotseek-pref-cloudSlotSetup = Облако (требуется настройка)
zotseek-pref-cloudTitle = Облачная модель
zotseek-pref-cloudDesc = Настройте облачный сервис embedding с собственным ключом API (BYOK). Индексируемые материалы и семантические запросы отправляются облачному провайдеру; ZotSeek-U не взимает плату и не получает долю этих платежей. Для индексирования и поиска требуется подключение к Интернету и расходуется квота API провайдера, что может повлечь расходы; подробности см. в тарифной документации провайдера.
zotseek-pref-cloudProvider = Поставщик
zotseek-pref-cloudProviderChoiceTitle = Выбор облачного поставщика
zotseek-pref-cloudProviderChoiceMessage = Выберите поставщика для облачных эмбеддингов. Затем ZotSeek сообщит, какие данные будут передаваться этому поставщику.
zotseek-pref-cloudProviderCustomOption = Пользовательский (совместимый с OpenAI)
zotseek-pref-cloudSetupCustom = Укажите URL сервера, модель, размерность вектора и максимальное число входных токенов, затем снова выберите Cloud.
zotseek-pref-cloudBaseUrl = Базовый URL
zotseek-pref-cloudModel = Модель
zotseek-pref-cloudDimensions = Размерность
zotseek-pref-cloudAdvanced = Дополнительные параметры модели
zotseek-pref-cloudMaxInputTokens = Максимальное число входных токенов
zotseek-pref-cloudRecommendedChunkTokens = Рекомендуемое число токенов на фрагмент
zotseek-pref-cloudQueryParameter = Дополнительный параметр поиска (необязательно)
zotseek-pref-cloudIndexParameter = Дополнительный параметр индексации (необязательно)
zotseek-pref-cloudBatchSize = Максимальное число входных записей в пакете
zotseek-pref-cloudResetSettings = Восстановить настройки по умолчанию
zotseek-pref-cloudApiKey = Ключ API
zotseek-pref-cloudApiKeyMissing = Не настроен
zotseek-pref-cloudSetApiKey =
    .label = Установить или заменить
zotseek-pref-cloudRemoveApiKey =
    .label = Удалить
zotseek-pref-cloudTest =
    .label = Проверить подключение
zotseek-pref-cloudAutoIndex =
    .label = Разрешить Zotero автоматически обслуживать индекс при запуске с Cloud-моделью
zotseek-pref-cloudAutoIndexDesc = По умолчанию отключено. Общая настройка автоматического обслуживания также должна быть включена.
zotseek-pref-cloudConnectionVerified = Подключение проверено.
zotseek-pref-cloudConnectionNotVerified = Подключение не проверено. Укажите ключ API и проверьте подключение, прежде чем выбирать облачную модель.
zotseek-pref-cloudTesting = Подключение проверяется на заранее заданном тексте… Поставщик может взимать небольшую плату за запрос.
zotseek-pref-cloudTestFailed = Не удалось проверить подключение: { $error }
zotseek-pref-cloudInvalidConfig = Недопустимая конфигурация облачного сервиса: { $error }
zotseek-pref-cloudSecureStorageError = Не удалось безопасно сохранить учётные данные: { $error }
zotseek-pref-cloudApiKeyPromptTitle = Настроить ключ облачного API
zotseek-pref-cloudApiKeyPromptMessage = Вставьте ключ API для { $provider }. Zotero зашифрует его в защищённом хранилище учётных данных. Ключ не записывается в настройки, файлы конфигурации или журналы.
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · Удаление ключа Cloud API
zotseek-pref-cloudRemoveApiKeyMessage =
    Ключ Cloud API будет удалён с этого компьютера.

    Если сейчас используется облачная модель, ZotSeek переключится на встроенную E5. Имеющиеся облачные индексы сохранятся.

    Текущие задачи создания обзоров будут отменены.
zotseek-pref-cloudConsentTitle = ZotSeek · Включение облачной модели
zotseek-pref-cloudConsentMessage =
    ZotSeek будет отправлять текст индекса и запросы семантического или гибридного поиска поставщику { $provider }.

    Используйте собственный ключ API. { $provider } может взимать плату. ZotSeek оплату не взимает. При проверке подключения отправляется фиксированный текст, за что возможна небольшая плата.
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek отправит ваш ключ API, текст индекса и запросы семантического или гибридного поиска по адресу:

    { $endpoint }

    ZotSeek не может проверить обработку данных сервисом. При проверке подключения отправляется только фиксированный текст. Поставщик может взимать плату.
zotseek-pref-cloudRegion = Регион Bailian
zotseek-pref-cloudRegionCn = Материковый Китай
zotseek-pref-cloudRegionIntl = Международный
zotseek-pref-cloudCustomWarning = Вы отвечаете за указанный здесь адрес сервиса, модель и размерность. ZotSeek отправляет ваш ключ API и индексируемое содержимое по этому адресу.
zotseek-pref-cloudUnconfigured = Облачная модель не настроена. Выберите модель из списка.
zotseek-pref-cloudRebuildTitle = Индексировать оставшиеся публикации с помощью облачной модели?
zotseek-pref-cloudRebuildMessage = Содержимое подходящих публикаций (всего { $count }) будет отправлено настроенному облачному поставщику. Поставщик может взимать плату. Продолжить?
zotseek-pref-modelBackfillTitle = Проиндексировать оставшиеся документы текущей моделью?
zotseek-pref-modelBackfillMessage = Эта модель охватывает { $covered } из { $total } документов. Проиндексировать оставшиеся { $missing } в фоновом режиме? Во время индексации можно продолжать пользоваться Zotero.
## Context menu items

zotseek-menu-findSimilar = Найти похожие документы
zotseek-menu-openZotSeek = Открыть ZotSeek…
zotseek-menu-indexSelected = Проверить и обновить выбранные элементы
zotseek-menu-indexCollection = Проверить и обновить текущую коллекцию
zotseek-menu-updateLibrary = Проверить и обновить индекс
zotseek-menu-removeFromIndex = Удалить из индекса ZotSeek
zotseek-menu-findRelated = Найти связанные документы

## Toolbar

zotseek-toolbar-openZotSeek = Открыть ZotSeek-U
zotseek-toolbar-findSimilar = Найти похожие документы

## Preference pane

zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = Статистика индекса
zotseek-pref-papersIndexed = Проиндексированные документы
zotseek-pref-totalChunks = Всего фрагментов
zotseek-pref-storageUsed = Использовано места
zotseek-pref-model = Модель:
zotseek-pref-avg = Среднее:
zotseek-pref-chunksPerPaper = фрагментов/документ
zotseek-pref-lastIndexed = Последнее индексирование:
zotseek-pref-refreshStats =
    .label = Обновить статистику
zotseek-pref-compactDatabase =
    .label = Сжать базу данных
zotseek-pref-autoCompact =
    .label = Автоматически сжимать, когда Zotero не используется
zotseek-pref-autoCompactDesc = Требуется Zotero 10 или новее. Запускается только при наличии существенного места для освобождения и когда индексирование не выполняется.
zotseek-pref-indexModeMismatch = Несоответствие режима индексирования
zotseek-pref-indexModeMismatchDesc = Существующий индекс создан в режиме «{ $indexedMode }». Текущий режим — «{ $currentMode }».
zotseek-pref-indexModeMismatchAction = Нажмите «Проверить и обновить индекс», чтобы обновить существующие индексы в режиме { $currentMode }.
zotseek-pref-indexingMode = Режим индексирования
zotseek-pref-abstractOnly = Только аннотация
zotseek-pref-abstractOnlyMenu =
    .label = Только аннотация (быстрее)
zotseek-pref-abstractSpeed = Быстрый · ~1 фрагмент на документ
zotseek-pref-abstractDesc = Индексирует заголовок, аннотацию и метки, не начинающиеся с #.
zotseek-pref-notes = Метаданные + заметки
zotseek-pref-notesMenu =
    .label = Метаданные + заметки (без обработки PDF)
zotseek-pref-notesSpeed = Сфокусированный · без обработки PDF
zotseek-pref-notesDesc = Индексирует те же метаданные и дочерние заметки.
zotseek-pref-fullPaper = Полный текст
zotseek-pref-fullPaperMenu =
    .label = Полный текст (тщательнее)
zotseek-pref-fullSpeed = Тщательный · аннотация + заметки + PDF
zotseek-pref-fullDesc = Индексирует те же метаданные, дочерние заметки и полный текст PDF с номерами страниц.
zotseek-pref-mcpServer = Доступ для AI-агентов
zotseek-pref-mcpServerLabel =
    .label = Разрешить AI-агентам читать вашу библиотеку и поддерживать индексы записей (локальный MCP-сервер)
zotseek-pref-mcpServerDesc = Позволяет локальным клиентам читать метаданные, заметки и PDF, обновлять индекс ZotSeek для указанных записей и сохранять резервные копии OCR как вложения через REST. Облачное создание эмбеддингов отправляет текст выбранному провайдеру.
zotseek-pref-mcpServerUrl = Подключиться:
zotseek-pref-mcpServerWarning = Локальный HTTP-сервер Zotero отключён. Включите в настройках → «Дополнительно» параметр «Разрешить другим приложениям на этом компьютере взаимодействовать с Zotero».
zotseek-pref-autoIndexing = Автоматическое обслуживание
zotseek-pref-autoIndexLabel =
    .label = Проверять и обновлять индекс при запуске Zotero
zotseek-pref-autoIndexDesc = При запуске проверяет выбранную область библиотеки, обновляет добавленные или изменённые элементы, удаляет записи об элементах, удалённых из Zotero или исключённых правилами индексирования, и показывает ход выполнения в правом нижнем углу.
zotseek-pref-checkNowResult = Проверено элементов: { $checked }; обновлено: { $changed }; удалено записей индекса: { $removed }.
zotseek-indexing-noteUpdate = Обновление заметок для элементов: { $count }…
zotseek-indexing-noteUpdateComplete = Заметки обновлены для элементов: { $count }
zotseek-pref-indexScope = Область индексирования
zotseek-pref-indexScopeUser =
 .label = Моя библиотека
zotseek-pref-indexScopeAll =
 .label = Все библиотеки
zotseek-pref-indexScopeDesc = Эта область применяется к действию «Проверить и обновить индекс» вручную и к автоматическому обслуживанию при запуске.
zotseek-pref-searchSettings = Настройки поиска
zotseek-pref-resultsToShow = Показывать результатов
zotseek-pref-resultsToShowDesc = Количество отображаемых совпадений (5–100)
zotseek-pref-minSimilarity = Минимальное сходство
zotseek-pref-minSimilarityDesc = % — отфильтровывать низкокачественные совпадения (0–100)
zotseek-pref-defaultSearchMode = Режим поиска по умолчанию
zotseek-pref-defaultSearchModeDesc = Изменить режим поиска по умолчанию.
zotseek-pref-advancedSettings = Расширенные настройки
zotseek-pref-modelInputSettings = Разбиение и ввод для модели
zotseek-pref-modelOptionalHint = (настраивается при выборе)
zotseek-pref-maxTokens = Максимум токенов на фрагмент
zotseek-pref-maxTokensDesc = Необязательное пользовательское ограничение; итоговый предел определяется политикой активной модели
zotseek-pref-modelInputPolicy = Ограничение: { $limit } · Рекомендуется: { $recommended }
zotseek-pref-modelInputUnknown = управляется сервером
zotseek-pref-modelInputPrefixRequired = требуется
zotseek-pref-modelInputPrefixNone = нет
zotseek-pref-modelStatusBundled = Встроенная
zotseek-pref-modelStatusInstalled = Установлена
zotseek-pref-modelStatusDownload = Требуется загрузка · около { $size } МБ
zotseek-pref-modelMultilingual = многоязычная
zotseek-modelDownloadChoiceTitle = ZotSeek · Установка локальной модели
zotseek-modelDownloadChoiceMessage =
    Модель { $model } не установлена. При автоматическом скачивании на этот компьютер будет сохранено около { $size } МБ файлов с Hugging Face.

    Содержимое библиотеки Zotero при скачивании не передаётся.
zotseek-modelDownloadAutomatic = Автоматическая загрузка (рекомендуется)
zotseek-modelDownloadManual = Загрузка вручную
zotseek-modelDownloadCancel = Отмена
zotseek-modelDownloadManualTitle = Ручная загрузка модели
zotseek-modelDownloadManualMessage = Загрузите необходимые файлы с официальной страницы модели и сохраните их в месте установки, сохранив указанные подкаталоги.

    Модель: { $model }
    Официальная страница: { $page }

    Необходимые файлы:
    { $files }

    Место установки:
    { $path }
zotseek-modelDownloadOpenPage = Открыть страницу модели
zotseek-modelDownloadOpenLocation = Открыть место установки
zotseek-modelDownloadClose = Закрыть
zotseek-modelDownloadStarting = Загрузка { $model }…
zotseek-modelDownloadProgress = Загрузка { $model }: файл { $done } из { $total }
zotseek-modelDownloadFailed = Операция с моделью не выполнена: { $error }
zotseek-modelDownloadRevealFailedTitle = Не удалось открыть место установки
zotseek-modelDownloadRevealFailedMessage = ZotSeek не удалось открыть место установки модели. Скопируйте этот путь и откройте его вручную:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = Использовать рекомендуемое
zotseek-pref-serverConfigTitle = Модель Local Server
zotseek-pref-serverConfigDesc = Настройте фиксированный слот модели Local Server в JSON-шаблоне профиля. ZotSeek проверяет его при запуске; отредактируйте файл и перезапустите Zotero, чтобы применить изменения.
zotseek-pref-serverConfigPath = Шаблон:
zotseek-pref-serverConfigNotLoaded = Шаблон ещё не загружен. Перезапустите Zotero.
zotseek-pref-serverConfigLoaded = Local Server ({ $model }) настроен. Отредактируйте файл и перезапустите Zotero, чтобы применить изменения.
zotseek-pref-serverConfigNone = Local Server (NONE): модель Local Server не настроена. Выберите Local Server в меню моделей, чтобы увидеть инструкции по настройке.
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN). Количество ошибок конфигурации: { $errors }. Проверьте ID модели, URL loopback-сервиса, размерность векторов, бюджеты токенов и префиксы запросов/документов в шаблоне.
zotseek-pref-serverModelIncomplete = Информация о модели Local Server неполна. Настройте JSON-шаблон и перезапустите Zotero.
zotseek-serverConfigRequiredTitle = Настройка Local Server
zotseek-serverConfigRequiredMessage =
    Выбран Local Server. До завершения настройки индексация и семантический поиск недоступны. Поиск по ключевым словам продолжает работать.

    { $guidance }

    Файл настроек: { $path }
zotseek-serverConfigMissingEntry = Заполните поле «model» в файле настроек, сохраните его и перезапустите Zotero.
zotseek-serverConfigInvalidEntry = В шаблоне обнаружены ошибки конфигурации. Количество: { $errors }. Используйте пример в шаблоне, чтобы заполнить ID модели, URL loopback-сервиса, размерность векторов, бюджеты токенов и префиксы запросов/документов.
zotseek-serverConfigOpenLocation = Открыть расположение файла
    .label = Открыть расположение файла
zotseek-serverConfigClose = Закрыть
zotseek-serverConfigRevealFailedTitle = Не удалось открыть расположение файла
zotseek-serverConfigRevealFailedMessage = ZotSeek не удалось открыть расположение файла конфигурации. Скопируйте этот путь и откройте его вручную:

    { $path }
zotseek-pref-maxChunks = Максимум фрагментов на документ
zotseek-pref-maxChunksDesc = Ограничение для длинных документов (1–200)
zotseek-pref-excludeBooks =
    .label = Исключать книги из индексирования
zotseek-pref-excludeBooksDesc = Книги не индексируются. Существующие индексы ZotSeek-U для книг удаляются при следующей проверке индекса.
zotseek-pref-excludeTag = Исключаемая метка
zotseek-pref-excludeTagDesc = Элементы с этой меткой не индексируются. Существующие индексы ZotSeek-U для таких элементов удаляются при следующей проверке индекса. Оставьте поле пустым, чтобы отключить.
zotseek-pref-actions = Действия
zotseek-pref-maintenanceRepair = Обслуживание и восстановление
zotseek-pref-updateIndex =
    .label = Проверить и обновить индекс
zotseek-pref-recommended = ✓ Рекомендуется
zotseek-pref-updateIndexDesc = Добавляет отсутствующие элементы, обновляет элементы с изменившимися метаданными, заметками или настройками индексирования, пропускает элементы без изменений и удаляет записи об элементах, удалённых из Zotero или исключённых правилами индексирования. Изменение настроек индексирования может привести к повторному вычислению существующих элементов.
zotseek-pref-rebuildIndex =
    .label = Перестроить индекс
zotseek-pref-rebuildIndexDesc = Перестроить индекс текущей модели. Подтверждение покажет, что будет удалено и перестроено и как это повлияет на добавленный вручную текст OCR.
zotseek-pref-clearIndex =
    .label = Очистить индекс
zotseek-pref-dangerZone = Опасная зона
zotseek-pref-destructive = ⚠ Разрушительное действие
zotseek-pref-clearIndexDesc = Удаляет все embedding из базы данных. После этого потребуется повторно проиндексировать библиотеку.
zotseek-pref-about = О программе
zotseek-pref-version = Версия:
zotseek-pref-githubRepo =
    .value = Репозиторий GitHub
zotseek-pref-modelLine = Модель: { $model }
zotseek-pref-avgLine = Среднее: { $avg } фрагментов/документ
zotseek-pref-lastIndexedLine = Последнее индексирование: { $date }
zotseek-pref-compacted = База данных сжата
zotseek-pref-compactionFailed = Сжатие не выполнено
zotseek-pref-healthHeader = Состояние базы данных
zotseek-pref-healthOrphans = Неразрешённые embedding: { $count }
zotseek-pref-healthOrphansDesc = Embedding, исходные элементы которых не удалось сопоставить с текущей библиотекой. Очистка освобождает место, но необратима.
zotseek-pref-healthPurgeOrphans =
    .label = Удалить сироты
zotseek-pref-healthPurgeConfirmTitle = Удалить неразрешённые embedding
zotseek-pref-healthPurgeConfirmMsg = Будут навсегда удалены embedding элементов, не найденных в текущей библиотеке Zotero. Продолжить?
zotseek-pref-healthPurgeDoneTitle = Сироты удалены
zotseek-pref-healthPurgeDoneMsg = Удалено неразрешённых записей: { $count }.
zotseek-pref-healthPurgeFailedTitle = Удаление не выполнено
zotseek-pref-modelCoverageNoItems = Пока ни одна запись не проиндексирована.
zotseek-pref-modelCoverage = Доступно для поиска с активной моделью: { $covered } из { $total } записей.
zotseek-pref-modelServerEntry = Локальный сервер ({ $model }) · размерность { $dimensions } · { $url }
zotseek-pref-modelIndexStats = Записей: { $items } · Фрагментов: { $chunks } · { $size }
zotseek-pref-modelNotIndexed = Нет индекса
zotseek-pref-modelConfiguredInJson = Настроено в JSON
zotseek-pref-modelServerEditHint = Чтобы изменить эту запись, отредактируйте шаблон серверной модели и перезапустите Zotero.
zotseek-pref-modelBundledRemovalHint = Эта модель входит в состав ZotSeek и не подлежит удалению.
zotseek-pref-modelActiveRemovalHint = Перед удалением активной модели переключитесь на другую.
zotseek-pref-modelTemplate = Шаблон
zotseek-pref-modelActive = Активная
zotseek-pref-manageModelsNote = Кнопка «Удалить» удаляет установленную локальную модель и её векторы. Модели локального сервера настраиваются в шаблоне JSON. Настройки облачной модели находятся ниже.
zotseek-pref-modelSwitchIndexing = Завершите или отмените текущую индексацию перед переключением модели.
zotseek-pref-compactDatabaseReclaim =
    .label = Сжать базу данных (освободить { $size })
zotseek-pref-excludeTagPlaceholder =
    .placeholder = Введите название метки

## Search dialog

zotseek-search-search =
    .value = Поиск:
zotseek-search-placeholder =
    .placeholder = Введите поисковый запрос (поиск запускается во время ввода)... | Например: публикации о связи высокого родительского стресса с низкой межмозговой синхронизацией родителя и ребёнка
zotseek-search-addQuery =
    .label = +
    .tooltiptext = Добавить запрос для комбинации AND/OR
zotseek-search-searchBtn =
    .label = Поиск
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = с помощью
zotseek-search-minimum =
    .label = Минимум
zotseek-search-product =
    .label = Произведение
zotseek-search-average =
    .label = Среднее
zotseek-search-andDesc =
    .value = — результаты должны соответствовать обоим запросам
zotseek-search-query2 =
    .value = Запрос 2:
zotseek-search-query3 =
    .value = Запрос 3:
zotseek-search-query4 =
    .value = Запрос 4:
zotseek-search-enterQuery = Введите запрос { $n }...
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = Удалить этот запрос
zotseek-search-mode =
    .value = Режим:
zotseek-search-modeHybrid =
    .label = 🔗 Гибридный (рекомендуется)
zotseek-search-modeSemantic =
    .label = 🧠 Только семантический
zotseek-search-modeKeyword =
    .label = 🔤 Только ключевые слова
zotseek-search-modeDesc =
    .value = Тип совпадения: 🔗 оба поиска · 🧠 AI-сопоставление · 🔤 по ключевым словам
zotseek-search-results =
    .value = Результаты:
zotseek-search-bySection = По разделу
zotseek-search-byLocation = По расположению (точная страница и абзац)
zotseek-search-settings =
    .label = ⚙ Настройки
    .tooltiptext = Открыть настройки ZotSeek
zotseek-search-openSelected =
    .label = Открыть выбранное
zotseek-search-close =
    .label = Закрыть
zotseek-search-initializing = Инициализация поиска...
zotseek-search-hybrid = Гибридный
zotseek-search-semantic = Семантический
zotseek-search-keyword = По ключевым словам
zotseek-search-loadingModel = Загрузка AI-модели (при первом запуске это может занять некоторое время)...
zotseek-search-finding = Поиск { $mode }: поиск элементов...
zotseek-search-findingMulti = Поиск { $mode } ({ $op }): поиск элементов...
zotseek-search-noItemsFound = Элементы не найдены
zotseek-search-showInLibrary = Показать в библиотеке
zotseek-search-showItemsInLibrary = Показать в библиотеке — элементов: { $count }
zotseek-search-addToCollection = Добавить в коллекцию
zotseek-search-noCollections = Коллекции отсутствуют
zotseek-search-moreCollections = … и другие коллекции: { $count }
zotseek-search-foundItems = Найдено элементов: { $count }
zotseek-search-foundItemsFromMatches = Найдено элементов: { $count } (совпадений: { $matches })
zotseek-search-foundItemsQuery = Найдено элементов: { $count } ({ $query })
zotseek-search-searching = Поиск...
zotseek-search-searchLabel = Поиск
zotseek-search-searchingMoment = Поиск начнётся через мгновение...
zotseek-search-queryTooShort = Введите не менее 2 символов CJK или 3 других символов
zotseek-search-failed = Поиск не выполнен: { $error }
zotseek-search-noItemsMatchingAll = Элементы, соответствующие всем запросам, не найдены
zotseek-search-matchBoth = — результаты должны соответствовать обоим запросам
zotseek-search-matchAll = — результаты должны соответствовать всем запросам
zotseek-search-matchAny = — результаты могут соответствовать любому запросу

## Results table columns

zotseek-column-match = Совпадение
zotseek-column-title = Заголовок
zotseek-column-authors = Авторы
zotseek-column-year = Год
zotseek-column-location = Расположение
zotseek-column-section = Раздел

## Source labels

zotseek-source-abstract = Аннотация
zotseek-source-fulltext = Полный текст
zotseek-source-title = Заголовок
zotseek-source-methods = Методы
zotseek-source-results = Результаты
zotseek-source-content = Содержание
zotseek-source-note = Заметка
zotseek-search-hybrid-menuitem =
    .label = 🔗 Гибридный (рекомендуется)
zotseek-search-semantic-menuitem =
    .label = 🧠 Только семантический
zotseek-search-keyword-menuitem =
    .label = 🔤 Только ключевые слова

## Similar documents dialog

zotseek-similar-title =
    .title = Найти похожие документы
zotseek-similar-similarTo = Похожие на:{ " " }
zotseek-similar-loading = Загрузка...
zotseek-similar-openSelected =
    .label = Открыть выбранное
zotseek-similar-close =
    .label = Закрыть
zotseek-similar-initFailed = Не удалось инициализировать: { $error }
zotseek-similar-noSource = Исходный документ не выбран
zotseek-similar-itemNotInLocalLibrary = Этой записи нет в локальной библиотеке Zotero.
zotseek-similar-finding = Поиск похожих документов...
zotseek-similar-loadingModel = Загрузка AI-модели...
zotseek-similar-searching = Поиск...
zotseek-similar-noResults = Похожие документы не найдены
zotseek-similar-found = Найдено похожих документов: { $count }
zotseek-similar-searchFailed = Поиск не выполнен: { $error }

## Indexing progress

zotseek-indexing-title = Индексирование ZotSeek
zotseek-indexing-clearTitle = Очистка индекса ZotSeek
zotseek-indexing-clearConfirmTitle = Очистить индекс ZotSeek
zotseek-indexing-clearConfirmMsg =
    · Будут очищены индексы ZotSeek всех библиотек и моделей.
    Чтобы снова пользоваться поиском ZotSeek, выполните индексацию библиотеки.

    Публикации, PDF, заметки и кэш OCR в Zotero сохранятся.
zotseek-indexing-clearConfirmButton = Очистить индекс
zotseek-indexing-initStorage = Инициализация хранилища...
zotseek-indexing-deletingAll = Удаление всех embedding...
zotseek-indexing-clearedSuccess = Индекс успешно очищен!
zotseek-indexing-clearedMsg = Индекс успешно очищен.

    Теперь можно заново проиндексировать библиотеку.
zotseek-indexing-rebuildTitle = Перестроение индекса ZotSeek
zotseek-indexing-rebuildConfirmTitle = Перестроить индекс ZotSeek
zotseek-indexing-rebuildConfirmMsg = Сначала индекс текущей модели будет удалён во всех личных и групповых библиотеках. Затем индекс будет перестроен примерно для { $count } элементов в области «{ $scope }». Индексы других моделей сохранятся.
zotseek-indexing-rebuildOcrNotice = При перестроении полнотекстового индекса по умолчанию читаются файлы PDF. Текст из добавленного вручную кеша OCR может исчезнуть из результатов ZotSeek, даже если кеш и резервные копии сохранились.
zotseek-indexing-rebuildConfirmButton = Перестроить индекс
zotseek-indexing-strategyUpdateTitle = ZotSeek · Стратегия разбиения обновлена
zotseek-indexing-strategyUpdateMessage = В области «{ $scope }» старая стратегия используется для { $count } элементов, которые можно обновить.
zotseek-indexing-strategyUpdateButton = Обновить индекс
zotseek-indexing-strategyUpdateCloud = Текст для обновления будет отправлен поставщику { $provider }. Поставщик может взимать плату.
zotseek-indexing-strategyUpdateResult = Обработано: { $processed }. Обновлено индексов: { $updated }. Сохранено старых индексов: { $kept }.
zotseek-indexing-strategyUpdateUnavailable = В текущей области нет старых индексов, доступных для обновления.
zotseek-indexing-strategyUpdateBlocked =
    · Найдены необработанные старые индексы
    Выполняется индексация. Повторите попытку позже.
zotseek-indexing-rebuildingTitle = Перестроение индекса ZotSeek
zotseek-indexing-clearingExisting = Очистка существующего индекса...
zotseek-indexing-existingCleared = ✓ Индекс текущей модели очищен
zotseek-indexing-loading = Загрузка...
zotseek-indexing-alreadyInProgress = Выполняется индексация. Дождитесь её завершения и повторите попытку.
zotseek-indexing-selectItems = Выберите элементы для индексирования.
zotseek-indexing-selectCollection = Сначала выберите коллекцию.

    (Щёлкните коллекцию на левой боковой панели)
zotseek-indexing-emptyCollection = В коллекции «{ $name }» нет публикаций.
zotseek-indexing-emptyCollections = В выбранных коллекциях ({ $count }) нет публикаций.
zotseek-indexing-updateTitle = ZotSeek — проверка и обновление индекса
zotseek-indexing-updateConfirmMsg = Проверить и обновить индекс для области «{ $scope }»? ZotSeek добавит отсутствующие элементы, обновит элементы с изменившимися метаданными, заметками или настройками индексирования, пропустит элементы без изменений и удалит записи об элементах, удалённых из Zotero или исключённых правилами индексирования. Изменение настроек индексирования может привести к повторному вычислению существующих элементов с текущими настройками.
zotseek-indexing-updateConfirmButton = Проверить и обновить индекс
zotseek-indexing-confirmCancel = Отмена
zotseek-indexing-scopeUser = вашей личной библиотеки
zotseek-indexing-scopeAll = всех ваших библиотек (личных и групповых)

zotseek-indexing-configChangeTitle = ZotSeek · Настройки индекса изменились
zotseek-indexing-configChangeMessage =
    Область проверки — «{ $scope }». Число уже проиндексированных элементов, требующих обновления настроек, — { $affected }.
    { $rebuildRequired ->
        [0] Это изменение настроек не требует пересчёта векторных представлений.
       *[other] Из-за изменения настроек число элементов для повторной обработки — { $rebuildRequired }. Возможно, их векторные представления будут пересчитаны.
    }
    Проверка также учитывает новые и изменённые элементы и записи, которые нужно удалить из индекса.
zotseek-indexing-configChangeLater = Позже

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · Возобновление индексации
zotseek-resume-message =
    · Предыдущая индексация была прервана.

    «Возобновить индексацию» проверит { $count } элементов в области «{ $scope }» и обработает только незавершённые или требующие обновления элементы.

    Если нажать «Позже» или закрыть окно, ZotSeek спросит снова при следующем запуске.
zotseek-resume-confirm = Возобновить индексацию
zotseek-resume-scopeLibrary = ваших библиотек
zotseek-resume-scopeUserLibrary = вашей личной библиотеки
zotseek-resume-scopeCollection = коллекции «{ $name }»
zotseek-resume-scopeCollections = выбранных коллекций: { $count }
zotseek-resume-scopeItems = области выбранных элементов
zotseek-indexing-noItemsSelected = Элементы не выбраны
zotseek-indexing-removedItems = Удалено элементов из индекса: { $count }
zotseek-indexing-notInIndex = Выбранные элементы отсутствовали в индексе
zotseek-indexing-removeFailed = Не удалось удалить из индекса
zotseek-indexing-mode = Режим индексирования: { $mode }
zotseek-indexing-checking = Проверка уже проиндексированных элементов...
zotseek-indexing-skippedExcluded = ✓ Пропущено исключённых элементов: { $count }
zotseek-indexing-skippedIndexed = ✓ Пропущено уже проиндексированных элементов: { $count }
zotseek-indexing-allIndexed = Все элементы уже проиндексированы!
zotseek-indexing-allInIndex = ✓ Элементов уже в индексе: { $count }
zotseek-indexing-nothingToIndex = Нечего индексировать — все элементы актуальны!
zotseek-indexing-loadingModel = Загрузка AI-модели (Transformers.js)...
zotseek-indexing-modelLoaded = ✓ AI-модель загружена
zotseek-indexing-batchExtracting = Пакет { $current }/{ $total }: извлечение текста...
zotseek-indexing-batchEmbedding = Пакет { $current }/{ $total }: создание embedding...
zotseek-indexing-batchEmbeddingChunks = Пакет { $current }/{ $total }: создание embedding для фрагментов
zotseek-indexing-chunksFailed = ⚠ Пропущено фрагментов: { $count } (элементы: { $items })
zotseek-indexing-batchSaving = Пакет { $current }/{ $total }: сохранение контрольной точки...
zotseek-indexing-checkpoint = ✓ Контрольная точка { $current }/{ $total }: сохранено элементов: { $items }, фрагментов: { $chunks }
zotseek-indexing-complete = Индексирование завершено!
zotseek-indexing-completeMode = ✓ Режим: { $mode }
zotseek-indexing-completePrevious = ✓ Уже проиндексировано: { $count } элементов
zotseek-indexing-completeNew = ✓ Проиндексировано новых элементов: { $count }
zotseek-indexing-completeChunks = ✓ Всего фрагментов: { $count }
zotseek-indexing-completeAvg = ✓ Среднее фрагментов на элемент: { $avg }
zotseek-indexing-completeDuration = ✓ Длительность: { $duration }
zotseek-indexing-completeNoContent = ⚠ Без содержимого: { $count } элементов
zotseek-indexing-truncationTitle = Часть содержимого не проиндексирована
zotseek-indexing-truncationDetail = Превышен предел числа фрагментов. Затронуто элементов: { $count }. Поиск по проиндексированному содержимому по-прежнему доступен.
zotseek-indexing-completeSuccess = Индексирование успешно завершено!
zotseek-indexing-cancelled = Индексирование отменено
zotseek-indexing-pauseAction = Приостановить индексирование
zotseek-indexing-pausingAction = Приостановка…
zotseek-indexing-pauseTooltip = Остановить после текущей безопасной контрольной точки и продолжить при следующем запуске Zotero
zotseek-indexing-paused = Индексирование приостановлено. При следующем запуске Zotero предложит продолжить эту же область.
zotseek-indexing-failed = Индексирование не выполнено: { $error }
zotseek-indexing-clearFailed = Не удалось очистить индекс: { $error }
zotseek-indexing-rebuildFailed = Не удалось перестроить индекс: { $error }
zotseek-indexing-batchExtractingItem = Пакет { $current }/{ $total }: { $title }
zotseek-indexing-progressItems = Индексируется записей: { $count }
zotseek-indexing-progressCount = Обработано записей: { $current }/{ $total }
zotseek-indexing-progressEta =
    { $minutes ->
        [0] Примерно осталось: { $seconds } с
       *[other] Примерно осталось: { $minutes } мин { $seconds } с
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = Индексирование: { $title }
zotseek-indexing-progressLoadingModel = Загрузка модели...
zotseek-indexing-allExcluded = Все элементы исключены из индексирования
zotseek-indexing-extracting = Извлечение...
zotseek-indexing-noContent = ✗ Содержимое не найдено
zotseek-indexing-embedding = Создание embedding { $current }/{ $total }...
zotseek-indexing-saving = Сохранение...
zotseek-indexing-chunksIndexed = ✓ Проиндексировано фрагментов: { $count }
zotseek-indexing-chunksIndexedWithFailed = ✓ Проиндексировано фрагментов: { $count } (ошибок: { $failed })

## Export to Collection (issue #28)

# Keys referenced via data-l10n-id on XUL elements use the .attr = value form
# so Fluent sets the named attribute instead of wiping the element's children.
# Keys consumed via formatValueSync / getString() from JS stay as plain key = text.

zotseek-export-saveAsCollection =
    .label = Сохранить результаты как коллекцию
zotseek-export-addToCollectionNew =
    .label = Новая коллекция...
zotseek-export-dialogTitle =
    .title = Сохранить результаты как коллекцию
zotseek-export-nameLabel =
    .value = Название коллекции:
zotseek-export-libraryLabel =
    .value = Библиотека:
zotseek-export-ok =
    .label = Сохранить
zotseek-export-cancel =
    .label = Отмена
zotseek-export-itemcountSimple = Элементов: { $count } → { $destination }
zotseek-export-itemcountFiltered = В «{ $destination }» будет сохранено { $kept } из { $total } элементов. Причины пропуска: { $reasons }.
zotseek-export-reasonOtherLibrary = В других библиотеках: { $count }
zotseek-export-reasonDeleted = Удалено: { $count }
zotseek-export-itemcountEmpty = Нет элементов для добавления.
zotseek-export-statusExported = Добавлено элементов в «{ $name }»: { $count }.
zotseek-export-statusExportedSkipped = Добавлено элементов в «{ $name }»: { $count }, пропущено: { $skipped }.
zotseek-export-statusFailed = Не удалось сохранить результаты как коллекцию.

## Preference group headers

zotseek-prefs-group-status = Состояние
zotseek-prefs-group-models = Модели
zotseek-prefs-group-indexing = Индексирование
zotseek-prefs-group-search = Поиск
zotseek-prefs-group-maintenance = Интеграции и обслуживание
zotseek-prefs-exclusions = Исключения

## Model section headers (fallbacks existed in XHTML only; adds the missing ftl entries)

zotseek-pref-embeddingModelTitle = Embedding-модель
zotseek-pref-manageModelsTitle = Управление установленными моделями
zotseek-indexing-cloudRebuildConfirmTitle = Перестроить облачный индекс?
zotseek-indexing-cloudRebuildConfirmMsg = Индекс будет перестроен примерно для { $count } элементов в области «{ $scope }». Старая запись заменяется только после успешной обработки элемента. Текст будет передан настроенному облачному провайдеру. Это может повлечь расходы.
zotseek-indexing-cloudStrategyRebuildConfirmMsg = Облачный индекс использует устаревший способ разбиения текста. Индекс текущей модели будет удалён во всех личных и групповых библиотеках, а затем перестроен примерно для { $count } элементов в области «{ $scope }». Текст будет передан настроенному облачному провайдеру. Это может повлечь расходы. Индексы других моделей сохранятся.

## Настройки литературных обзоров

zotseek-prefs-group-brief = Литературные обзоры (Экспериментальная функция)
zotseek-pref-brief-title = Литературные обзоры
zotseek-pref-brief-enabled =
    .label = Включить литературные обзоры
zotseek-pref-brief-enabled-desc = По запросу создавать экспериментальный литературный обзор по PDF статьи.
zotseek-pref-brief-provider = Общий провайдер
zotseek-pref-brief-open-cloud-settings = Настроить учетные данные
zotseek-pref-brief-model = Модель генерации
zotseek-pref-brief-test = Проверить подключение
zotseek-pref-brief-create-prompts = Создать мои промпты для обзоров…
zotseek-pref-brief-create-prompts-desc = Создать парные промпты для обычных статей и обзорных или теоретических работ.
zotseek-pref-brief-standard-prompt = Промпт для обычных статей
zotseek-pref-brief-review-prompt = Промпт для обзоров/теории
zotseek-pref-brief-advanced = Дополнительно
zotseek-pref-brief-import-standard = Импортировать обычный промпт…
zotseek-pref-brief-import-review = Импортировать промпт для обзоров…
zotseek-pref-brief-reset-prompts = Восстановить встроенные промпты
zotseek-pref-brief-max-input = Максимум входных токенов
zotseek-pref-brief-max-input-desc = Бюджет входных токенов модели генерации.
zotseek-pref-brief-max-output = Максимум выходных токенов
zotseek-pref-brief-max-output-desc = Зарезервированный бюджет выходных токенов.
zotseek-pref-brief-thinking-enabled =
    .label = Включить расширенное рассуждение

## Мастер настройки промптов литературных обзоров

zotseek-brief-prompt-wizard-title = Настройка промптов литературных обзоров
zotseek-brief-prompt-wizard-domain-label = Тема или область исследования
zotseek-brief-prompt-wizard-language-label = Язык вывода
zotseek-brief-prompt-wizard-habits-label = Предпочтения чтения и анализа
zotseek-brief-prompt-wizard-location-label = Расположение промптов
zotseek-brief-prompt-wizard-open-location = Открыть папку с промптами
zotseek-brief-prompt-wizard-cancel = Отмена

## Состояние и подтверждение для литературных обзоров

zotseek-pref-brief-prompt-bundled = Встроенный ({ $file })
zotseek-pref-brief-prompt-time-unknown = Время обновления неизвестно
zotseek-pref-brief-prompt-custom = Пользовательский ({ $file }), обновлено { $updated }
zotseek-pref-brief-provider-summary = Провайдер: { $provider } · Учетные данные: { $credential }
zotseek-pref-brief-key-configured = API-ключ настроен
zotseek-pref-brief-key-missing = API-ключ не настроен
zotseek-pref-brief-unsupported-provider = Литературные обзоры сейчас поддерживают только Alibaba Bailian.
zotseek-pref-brief-key-required = Настройте API-ключ Alibaba Bailian перед использованием литературных обзоров.
zotseek-pref-brief-connection-verified = Подключение проверено
zotseek-pref-brief-connection-not-verified = Подключение не проверено
zotseek-pref-brief-invalid-settings = Недопустимые настройки обзора: { $error }
zotseek-pref-brief-status-failed = Не удалось создать обзор: { $error }
zotseek-pref-brief-settings-saved = Настройки обзоров сохранены.
zotseek-pref-brief-cancelling = Отмена создания обзора…
zotseek-pref-brief-consent-title = Разрешить создание литературного обзора?
zotseek-pref-brief-test-consent-title = ZotSeek · Проверка подключения для обзоров
zotseek-pref-brief-test-consent-message = ZotSeek отправит поставщику { $provider } только фиксированный тестовый текст. Возможна небольшая плата за API.
zotseek-pref-brief-consent-message = Для создания обзора ZotSeek отправит провайдеру { $provider } название статьи, аннотацию и текст страниц PDF. При создании шаблонов промптов будут отправлены два шаблона и ваши ответы в форме. Для вашего BYOK-аккаунта может взиматься плата; даже проверка подключения может стоить небольшую сумму. Продолжить?
zotseek-pref-brief-testing = Проверка подключения…
zotseek-pref-brief-test-failed = Ошибка проверки подключения: { $error }
zotseek-pref-brief-connection-required = Проверьте подключение перед созданием обзора.
zotseek-pref-brief-import-failed = Не удалось импортировать промпт: { $error }
zotseek-pref-brief-reset-title = ZotSeek · Восстановление встроенных инструкций
zotseek-pref-brief-reset-message =
    Инструкции для обычных статей и для обзоров или теоретических работ будут заменены встроенными версиями.

    Импортированные оригиналы и скачанные файлы сохранятся.
zotseek-pref-brief-reset-done = Встроенные промпты восстановлены.

## Literature brief menu and runtime status

zotseek-menu-generateBrief = Создать литературный обзор
zotseek-brief-disabled = Литературные обзоры отключены.
zotseek-brief-busy = Выполняется задача создания обзоров. Дождитесь её завершения и повторите попытку.
zotseek-brief-connection-required = Проверьте подключение литературного обзора перед созданием.
zotseek-brief-start-failed = Не удалось начать создание литературного обзора: { $error }
zotseek-brief-cancelling = Отмена создания литературного обзора…
zotseek-brief-cancel-task = Отменить задачу
zotseek-brief-cancel-tooltip = Отменить эту задачу литературного обзора
zotseek-brief-progress-title = Создание литературного обзора
zotseek-brief-progress-summary = Завершено { $completed } из { $total } · Успешно: { $success } · Ошибок: { $failed } · Пропущено: { $skipped } · Отменено: { $cancelled }
zotseek-brief-progress-active = Обработка: { $title }
zotseek-brief-progress-latest = { $title }: { $status }
zotseek-brief-progress-latest-with-reason = { $title }: { $status } ({ $reason })
zotseek-brief-progress-complete = Задача литературного обзора завершена.
zotseek-brief-summary-title = ZotSeek · Результаты создания обзоров
zotseek-brief-summary-message = Создано: { $success }, ошибок: { $failed }, пропущено: { $skipped }.
zotseek-brief-usage-heading = Использование токенов по данным провайдера:
zotseek-brief-usage-input = Вход: { $tokens }
zotseek-brief-usage-output = выход: { $tokens }
zotseek-brief-usage-reasoning = рассуждение: { $tokens } (отдельно)
zotseek-brief-usage-total = По данным поставщика использовано { $tokens } токенов.
zotseek-brief-usage-total-unavailable = Всего: провайдер не вернул пригодное значение
zotseek-brief-usage-requests = Получены данные об использовании: { $reported } из { $total } запросов
zotseek-brief-usage-incomplete = Учтены { $reported } из { $total } запросов, для которых поставщик вернул сведения об использовании.
zotseek-brief-status-success = Успешно
zotseek-brief-status-failed = Ошибка
zotseek-brief-status-skipped = Пропущено
zotseek-brief-status-cancelled = Отменено
zotseek-brief-skip-reason-insufficient-text = нет извлекаемого текста PDF
zotseek-brief-skip-reason-existing-note = Уже есть обзор ZotSeek
zotseek-brief-skip-reason-no-main-pdf = нет основного PDF
zotseek-brief-select-one = Выберите обычную статью или PDF-вложение.
zotseek-brief-invalid-selection = Выбранный элемент не является подходящей статьёй или PDF-вложением.
zotseek-brief-existing-note-title = Есть вложенные заметки
zotseek-brief-existing-note-message = К этой публикации уже есть заметки. Создать отдельную заметку с кратким обзором?
zotseek-brief-select-collection = Сначала выберите коллекцию.
zotseek-brief-no-eligible = В выбранной коллекции нет публикаций для создания обзоров. Добавьте публикации или выберите другую коллекцию.
zotseek-brief-preparation-changed = Во время подготовки изменились провайдер, модель или лимит вывода. Запустите создание заново и подтвердите ещё раз.
zotseek-brief-generation-confirm-title = Подтвердить отправку и создание литературных обзоров?
zotseek-brief-generation-confirm-message = Создать обзоры для { $count } статей и отправить названия, аннотации и текст страниц PDF провайдеру { $provider } (модель: { $model }). Оценка ввода: около { $inputTokens } tokens; лимит вывода на запрос: { $outputTokens } tokens; ожидаемый минимум: { $requests } запрос(а/ов). Оценка носит справочный характер. Для BYOK-аккаунта может взиматься плата; окончательные данные и счёт предоставляет провайдер. Продолжить?

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = Не удалось начать: сервис литературных обзоров недоступен.
zotseek-brief-wizard-generating = Создание парных файлов промптов…
zotseek-brief-wizard-required = Укажите область исследования и язык вывода.
zotseek-brief-wizard-invalid-result = Сервис литературных обзоров не вернул пригодный результат.
zotseek-brief-wizard-success = Файлы промптов успешно созданы.
zotseek-brief-wizard-success-no-path = Файлы промптов созданы, но расположение не возвращено.
zotseek-brief-wizard-downloaded-not-enabled = Файлы загружены, но управляемую пару не удалось активировать. Повторите попытку или импортируйте файлы вручную.
zotseek-brief-wizard-canceled = Создание отменено.
zotseek-brief-wizard-canceling = Отмена создания…
zotseek-brief-wizard-failed = Ошибка создания. Файлы промптов не активированы.
zotseek-brief-wizard-open-failed = Не удалось открыть расположение файлов промптов.
zotseek-brief-wizard-init-failed = Не удалось запустить мастер промптов литературного обзора.
zotseek-search-itemNotFound = Элемент не найден
zotseek-search-extraQueryPlaceholder =
    .placeholder = Введите запрос { $number }…
zotseek-search-initFailed = Не удалось инициализировать окно поиска: { $error }
zotseek-search-openItemFailed = Не удалось открыть запись в Zotero.
zotseek-search-addedToCollection = Добавлено записей в коллекцию «{ $name }»: { $count }
zotseek-search-addToCollectionFailed = Не удалось добавить записи в коллекцию.
zotseek-search-untitled = Без названия
zotseek-search-itemNotSynced = [Не синхронизировано] { $title }
zotseek-pref-brief-refresh-models = Обновить список моделей
zotseek-pref-brief-models-loading = Загружается список моделей текущего поставщика…
zotseek-pref-brief-models-loaded = Загружено моделей-кандидатов: { $count }. Подключение нужно проверить отдельно.
zotseek-pref-brief-models-empty = Подходящие модели не найдены. Можно ввести идентификатор модели вручную.
zotseek-pref-brief-models-failed = Не удалось загрузить модели: { $error }. Можно ввести и проверить модель вручную.
zotseek-brief-wizard-service-title = Подключите модель для подготовки обзоров публикаций
zotseek-brief-wizard-service-desc = Для обзоров используются поставщик и ключ API из настроек облачного сервиса. Здесь нужно выбрать и проверить модель для генерации.
zotseek-brief-wizard-consent =
    .label = Разрешаю отправить текущему облачному поставщику запросы на проверку подключения и настройку инструкций
zotseek-brief-wizard-consent-desc = При проверке отправляется только заранее заданный текст. Для настройки отправляются два встроенных шаблона и ваши ответы. Публикации, заметки и пути к файлам не отправляются.
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = Укажите модель для подготовки обзоров публикаций.
zotseek-brief-wizard-consent-required = Подтвердите разрешение на отправку указанных данных, прежде чем проверять подключение или настраивать инструкции.
zotseek-brief-wizard-test-required = Сначала отдельно проверьте подключение для этой модели.
zotseek-brief-wizard-template-title = Выберите исходные шаблоны
zotseek-brief-wizard-template-desc = Настройте два встроенных шаблона или выберите их без изменений.
zotseek-brief-wizard-template-personalized-title = Создать свои инструкции
zotseek-brief-wizard-template-personalized-desc = Ответьте на три коротких вопроса. Модель внесёт целевые изменения в оба встроенных шаблона.
zotseek-brief-wizard-template-bundled-title = Пропустить настройку и использовать встроенные шаблоны
zotseek-brief-wizard-template-bundled-desc = Шаблоны предназначены для психологии, психологии развития и когнитивной нейронауки. По умолчанию результат формируется на китайском языке. При выборе этого варианта оба файла также сохраняются в папку загрузок по умолчанию.
zotseek-brief-wizard-bundled-failed = Не удалось скачать или активировать встроенные инструкции. Текущие настройки инструкций сохранены.
zotseek-brief-wizard-questions-title = Расскажите, как вы читаете публикации
zotseek-brief-wizard-questions-desc = Модель использует ваши ответы для изменения двух встроенных шаблонов, которые служат основой для инструкций.
zotseek-brief-wizard-domain-example = Примеры: вычислительные социальные науки, иммунология рака или образовательные технологии.
zotseek-brief-wizard-focus-example = Необязательно. Например, уделить внимание методам и ключевым числам, сохранить определения и указания на первоисточники.
zotseek-brief-wizard-confirm-title = Подтвердите параметры генерации
zotseek-brief-wizard-confirm-desc = Проверьте сводку ваших настроек. Во время генерации публикации и заметки не читаются.
zotseek-brief-wizard-confirm-disclosure = Модель переписывает оба встроенных шаблона и должна вернуть ровно две инструкции: для исследовательских и обзорных статей.
zotseek-brief-wizard-summary = Поставщик: { $provider } | Модель: { $model } | Область: { $domain } | Язык: { $language } | Акценты: { $focus }
zotseek-brief-wizard-summary-none = Не указано
zotseek-brief-wizard-result-title = Настройка обзоров публикаций завершена
zotseek-brief-wizard-bundled-success = Обе встроенные инструкции активны, и оба файла сохранены в папку загрузок по умолчанию. Можно снова открыть мастер настройки или позже импортировать свои инструкции.
zotseek-brief-wizard-progress = Шаг { $current } из { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = Введение
zotseek-brief-wizard-step-service = Сервис
zotseek-brief-wizard-step-template = Шаблоны
zotseek-brief-wizard-step-questions = Пожелания
zotseek-brief-wizard-step-confirm = Подтверждение
zotseek-brief-wizard-intro-title = Что такое обзор публикации?
zotseek-brief-wizard-intro-lead = Большая языковая модель читает PDF и составляет краткий и точный обзор, выводы которого можно проверить по публикации. Он помогает разобраться в статьях с большим количеством терминов и данных. ZotSeek сохраняет его как дочернюю заметку записи.
zotseek-brief-wizard-intro-readable-title = Много информации в доступной форме
zotseek-brief-wizard-intro-readable-desc = В обзоре выделены исследовательский вопрос, метод, результаты и обсуждение. Это помогает сохранить логику исследования, ключевые числовые данные и ссылки на первоисточники, чтобы быстро понять статью.
zotseek-brief-wizard-intro-search-title = Удобно читать и искать
zotseek-brief-wizard-intro-search-desc = ZotSeek включает дочерние заметки с обзорами в индекс заметок. Благодаря структуре и терминам на двух языках семантический и гибридный поиск находят непосредственно методы и результаты исследований.
zotseek-brief-wizard-intro-privacy-title = Вы управляете конфиденциальностью и безопасностью
zotseek-brief-wizard-intro-privacy-desc = По умолчанию функция отключена. Перед отправкой каждого запроса требуется подтверждение и показывается оценка расхода токенов. Ваши заметки к прочитанному и аннотации не читаются и не загружаются.
zotseek-brief-wizard-back = Назад
zotseek-brief-wizard-next = Далее
zotseek-brief-wizard-generate = Создать и включить
zotseek-brief-wizard-finish = Готово
zotseek-brief-skip-reason-garbled-text = Текст PDF слишком сильно искажён для надёжной обработки
zotseek-pref-brief-model-needs-test = Требуется проверка подключения
zotseek-brief-wizard-service-restored = Текущие поставщик и модель прошли проверку. Ваши инструкции остаются активными. Обзоры можно создавать.
zotseek-brief-wizard-setup-damaged = Текущие настройки инструкций требуют исправления. Чтобы продолжить, выберите встроенные инструкции или создайте новую пару.

zotseek-pref-cloudRemoveApiKeyButton = Удалить ключ API

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · Замена ключа Cloud API

zotseek-pref-cloudReplaceApiKeyMessage = Вставьте новый ключ API для { $provider }. Zotero хранит ключ в зашифрованном виде в хранилище учётных данных.

zotseek-pref-cloudReplaceApiKeyStopsBrief = После успешной замены ключа текущая задача создания обзоров остановится.

zotseek-pref-cloudConsentCustomTitle = ZotSeek · Включение пользовательской облачной модели

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · Подтверждение нового адреса облачного сервиса

zotseek-pref-cloudConsentNewEndpointMessage =
    Адрес сервиса изменился. Если вы продолжите, ZotSeek отправит ключ API, текст индекса и запросы семантического или гибридного поиска по новому адресу:

    { $endpoint }

    ZotSeek не может проверить обработку данных сервисом. При проверке подключения отправляется только фиксированный текст. Поставщик может взимать плату.

zotseek-pref-cloudConsentContinue = Принять и продолжить

zotseek-indexing-cloudCostTitle = ZotSeek · Стоимость облачной индексации

zotseek-indexing-cloudCostMessage = Если понадобятся новые векторы, ZotSeek отправит нужный текст для индексации поставщику { $provider }. Поставщик может взимать плату.

zotseek-indexing-cloudCostContinue = Продолжить обновление

zotseek-search-serverNeedsConfiguration = Local Server не настроен. Откройте «Настройки → Модели» или переключитесь на поиск по ключевым словам.

zotseek-search-cloudUnavailable = Поиск не выполнен. Облачный сервис временно недоступен. Повторите попытку позже.

zotseek-search-cloudCredentialError = Поиск не выполнен. Проверьте ключ Cloud API и разрешения в настройках ZotSeek.

zotseek-search-failedTryAgain = Поиск не выполнен. Повторите попытку.

zotseek-search-located = Найдено в библиотеке: { $found }.

zotseek-search-locatedWithMissing = Найдено в библиотеке: { $found }. Не найдено: { $missing }.

zotseek-export-statusReasons = Пропущено: { $reasons }.

zotseek-indexing-collectionReadFailed = Не удалось прочитать коллекцию «{ $name }». Повторите попытку позже.

zotseek-indexing-collectionsReadFailed = Не удалось прочитать выбранные коллекции ({ $count }). Повторите попытку позже.

zotseek-indexing-scopeCollection = коллекции «{ $name }»

zotseek-indexing-configChangeChunkReason = · Предел числа фрагментов увеличен

zotseek-indexing-configChangeReason = · Настройки индекса изменились

zotseek-indexing-configChangeMixed = В области «{ $scope }» требуется обработать заново { $rebuild } элементов. Для { $reuse } можно сохранить прежний индекс.

zotseek-indexing-configChangeReprocess = В области «{ $scope }» требуется обработать заново { $rebuild } элементов.

zotseek-indexing-configChangeReuse = В области «{ $scope }» { $reuse } элементов сохранят прежний индекс без повторной обработки.

zotseek-indexing-configChangeFollowup = «Проверить и обновить индекс» также индексирует новые элементы и удаляет записи индекса для удалённых или исключённых элементов.

zotseek-indexing-strategyUpdateSelected = Из выбранных элементов { $count } используют старую стратегию и могут быть обновлены.

zotseek-indexing-strategyUpdatePreserve = ZotSeek обрабатывает элементы по одному и заменяет старый индекс после успеха. До этого по нему можно искать. При отсутствии текста PDF старый индекс сохраняется.

zotseek-indexing-resultChecked = Проверено элементов: { $count }

zotseek-indexing-resultNew = Создано индексов: { $count }

zotseek-indexing-resultUpdated = Обновлено существующих индексов: { $count }

zotseek-indexing-resultRemoved = Удалено записей индекса: { $count }

zotseek-indexing-resultFailed = Элементов с ошибками: { $count }

zotseek-indexing-resultExcludedBooks = Книг исключено текущими настройками: { $count }.

zotseek-indexing-truncationAdvice = Чтобы индексировать больше текста, увеличьте предел числа фрагментов и обновите индекс.

zotseek-indexing-incompleteTitle = Индексация { $count } элементов не завершена

zotseek-indexing-reasonSeparator = { ", " }

zotseek-indexing-failureCount = { $reason }: { $count }

zotseek-indexing-failure-no-text = Нет пригодного текста

zotseek-indexing-failure-embedding = Ошибка вычисления векторов

zotseek-indexing-failure-storage = Ошибка сохранения индекса

zotseek-indexing-failure-preserved = Сохранён старый индекс

zotseek-indexing-failure-other = Индексация не завершена

zotseek-pref-indexActivity =
    .label = Журнал задач

zotseek-indexing-activityTitle = ZotSeek · Журнал задач

zotseek-indexing-activityOpenTask = Открыть журнал

zotseek-indexing-activityEmpty = Недавних задач индексации нет.

zotseek-indexing-activityReadError = Не удалось открыть журнал задач.

zotseek-indexing-activitySaved = Индекс сохранён или обновлён

zotseek-indexing-activityPartialHistory = Некоторые записи журнала не удалось прочитать.
zotseek-indexing-activityStatusCompleted = Завершено
zotseek-indexing-activityStatusIssues = Завершено · незаконченных: { $count }
zotseek-indexing-activityStatusPaused = Приостановлено
zotseek-indexing-activityStatusInterrupted = Прервано
zotseek-indexing-activityStatusUnchanged = Без изменений
zotseek-indexing-activityCountChecked = Проверено
zotseek-indexing-activityCountNew = Новые
zotseek-indexing-activityCountUpdated = Обновлено
zotseek-indexing-activityCountUnchanged = Без изменений
zotseek-indexing-activityCountFailed = Не завершено
zotseek-indexing-activityCountRemoved = Индексы удалены
zotseek-indexing-activityItemNew = Индекс создан
zotseek-indexing-activityItemUpdated = Индекс обновлён

zotseek-indexing-activityInterrupted = Индексация прервана.

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = Проверено: { $checked }, сохранено или обновлено: { $saved }, ошибок: { $failed }, удалено: { $removed }.

zotseek-indexing-activityKind-update = Обновление индекса

zotseek-indexing-activityKind-rebuild = Перестроение индекса

zotseek-indexing-activityKind-startup = Проверка при запуске

zotseek-indexing-activityKind-strategy = Обновление стратегии разбиения
zotseek-indexing-activityScopeUser = Моя библиотека
zotseek-indexing-activityScopeAll = Все библиотеки (личная и групповые)
zotseek-indexing-activityScopeLibrary = Библиотека
zotseek-indexing-activityScopeItems = Выбранные записи
zotseek-indexing-activityScopeCollection = Коллекция
zotseek-indexing-activityScopeNamedCollection = Коллекция «{ $name }»
zotseek-indexing-activityScopeCollections = Выбрано коллекций: { $count }

zotseek-indexing-removeConfirmTitle = Удаление индексов ZotSeek

zotseek-indexing-removeConfirmButton = Удалить индексы

zotseek-indexing-removeConfirmMessage = Выбрано { $selected } элементов, из них проиндексировано { $indexed }. Индексы ZotSeek для этих { $indexed } элементов будут удалены у всех моделей.

zotseek-indexing-removeResult = Удалены индексы элементов: { $count }

zotseek-indexing-removeNotIndexed = Элементов, у которых не было индекса: { $count }

zotseek-pref-purgeOrphansTitle = Очистка осиротевших индексов

zotseek-pref-purgeOrphansConfirm = Очистить

zotseek-pref-purgeOrphansMessage = Будут навсегда удалены { $count } записей индекса ZotSeek, которым не соответствуют публикации.

zotseek-pref-purgeOrphansResult = Удалено осиротевших записей: { $count }.

zotseek-pref-purgeOrphansError = Не удалось очистить осиротевшие индексы.

zotseek-pref-compactionError = Не удалось сжать базу данных. Повторите попытку позже.

zotseek-pref-compactionResult = Размер уменьшен с { $before } МБ до { $after } МБ. Освобождено { $saved } МБ.

zotseek-pref-modelBuildCloudTitle = ZotSeek · Создание индекса для облачной модели

zotseek-pref-modelBuildLocalTitle = ZotSeek · Создание индекса для локальной модели

zotseek-pref-modelFillCloudTitle = ZotSeek · Дополнение индекса облачной модели

zotseek-pref-modelFillLocalTitle = ZotSeek · Дополнение индекса локальной модели

zotseek-pref-modelBuildCloud = Создать в облаке

zotseek-pref-modelBuildLocal = Создать индекс

zotseek-pref-modelFillCloud = Дополнить в облаке

zotseek-pref-modelFillLocal = Дополнить индекс

zotseek-pref-modelBuildLater = Пока не создавать

zotseek-pref-modelFillLater = Пока не дополнять

zotseek-pref-modelCoveragePreserve = Новая модель выбрана. Индексы прежней модели сохраняются.

zotseek-pref-modelCoverageEmpty = Ни у одной из { $total } проиндексированных публикаций нет индекса новой модели.

zotseek-pref-modelCoveragePartial = У { $missing } из { $total } проиндексированных публикаций нет индекса новой модели.

zotseek-pref-modelCoverageBuild = ZotSeek проиндексирует подходящие по настройкам публикации в фоновом режиме.

zotseek-pref-modelCoverageFill = ZotSeek дополнит индекс подходящих публикаций в фоновом режиме.

zotseek-pref-modelCoverageCloud = ZotSeek отправит необходимый текст поставщику { $provider } в фоновом режиме. Поставщик может взимать плату.

zotseek-pref-modelCoverageStartError = Не удалось начать индексацию. Откройте настройки ZotSeek снова и повторите попытку.

zotseek-pref-removeModel = Удалить модель

zotseek-pref-removeModelMessage =
    При удалении { $model } будут удалены:

    · Загруженные файлы модели
    · Индексы ZotSeek, созданные этой моделью во всех библиотеках

zotseek-indexing-similarUnindexedTitle = ZotSeek · Элемент не проиндексирован

zotseek-indexing-similarUnindexedMessage =
    У «{ $title }» нет индекса текущей модели.

    После индексации ZotSeek продолжит поиск похожих публикаций.

zotseek-indexing-similarIndexNow = Индексировать сейчас

zotseek-indexing-similarCloud = ZotSeek отправит текст для вычисления векторов поставщику { $provider }. Поставщик может взимать плату.

zotseek-brief-existing-note-continue = Продолжить

zotseek-brief-generation-confirm-count = Будут созданы краткие обзоры для { $count } публикаций.

zotseek-brief-generation-confirm-with-notes = Будут созданы краткие обзоры для { $count } публикаций. У { $notes } уже есть заметки для чтения.

zotseek-brief-generation-confirm-details =
    ZotSeek отправит заголовки, аннотации и текст страниц PDF поставщику { $provider } (модель: { $model }). Оценка: { $inputTokens } входных токенов, до { $outputTokens } выходных токенов за запрос и не менее { $requests } запросов.

    Ваш аккаунт может быть тарифицирован. Сумма определяется счётом поставщика.

zotseek-pref-brief-test-confirm = Начать проверку

zotseek-pref-brief-reset-confirm = Восстановить встроенные инструкции

zotseek-brief-summary-with-cancelled = Создано: { $success }, ошибок: { $failed }, пропущено: { $skipped }, отменено: { $cancelled }.

zotseek-brief-usage-detail-line = { $details }.

zotseek-brief-usage-none = Поставщик не вернул сведения об использовании токенов. Стоимость указана в его счёте.

zotseek-brief-cannot-start-title = ZotSeek · Создание кратких обзоров

zotseek-pref-cloudApiKeyAccept = ОК

zotseek-pref-cloudEndpointApprovalRequired = Сначала подтвердите текущий URL облачного сервиса в настройках ZotSeek.
