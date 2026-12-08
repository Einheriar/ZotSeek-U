# ZotSeek Traditional Chinese (Taiwan)


## Cloud Embedding 與 Local Server 命名

zotseek-pref-localServerReady = Local Server（{ $model }）
zotseek-pref-localServerState = Local Server（{ $state }）
zotseek-pref-cloudSlotReady = Cloud（{ $model }）
zotseek-pref-cloudSlotSetup = Cloud（需要設定）
zotseek-pref-cloudTitle = Cloud 模型
zotseek-pref-cloudDesc = 設定 BYOK 雲端 Embedding 服務。索引內容和語意查詢會傳送給雲端供應商；ZotSeek-U 不收費，也不從中分成。索引和查詢均需連線並消耗雲端供應商的 API 額度，可能產生費用；具體計費請參閱雲端供應商的費率文件。
zotseek-pref-cloudProvider = 服務商
zotseek-pref-cloudProviderChoiceTitle = 選擇雲端服務商
zotseek-pref-cloudProviderChoiceMessage = 請選擇雲端嵌入服務商。接下來會顯示該服務商的資料傳送說明。
zotseek-pref-cloudProviderCustomOption = 自訂（相容 OpenAI）
zotseek-pref-cloudSetupCustom = 請填寫伺服器網址、模型、向量維度和最大輸入 Token，然後再次選擇 Cloud。
zotseek-pref-cloudBaseUrl = Base URL
zotseek-pref-cloudModel = 模型
zotseek-pref-cloudDimensions = 向量維度
zotseek-pref-cloudAdvanced = 進階模型參數
zotseek-pref-cloudMaxInputTokens = 最大輸入 Tokens
zotseek-pref-cloudRecommendedChunkTokens = 建議 Chunk Tokens
zotseek-pref-cloudQueryParameter = 查詢參數（選填）
zotseek-pref-cloudIndexParameter = 索引參數（選填）
zotseek-pref-cloudBatchSize = 單批最大輸入數
zotseek-pref-cloudResetSettings = 還原預設設定
zotseek-pref-cloudApiKey = API Key
zotseek-pref-cloudApiKeyMissing = 尚未設定
zotseek-pref-cloudSetApiKey =
    .label = 設定 / 更換
zotseek-pref-cloudRemoveApiKey =
    .label = 刪除
zotseek-pref-cloudTest =
    .label = 測試連線
zotseek-pref-cloudAutoIndex =
    .label = 使用 Cloud 模型時，允許 Zotero 在啟動時自動維護索引
zotseek-pref-cloudAutoIndexDesc = 預設關閉；同時還需要啟用全域「自動維護」設定。
zotseek-pref-cloudConnectionVerified = 連線已驗證。
zotseek-pref-cloudConnectionNotVerified = 連線尚未驗證。選擇 Cloud 前請設定 API Key 並測試連線。
zotseek-pref-cloudTesting = 正在使用固定探測文字測試……本次呼叫可能產生極少量雲端供應商費用。
zotseek-pref-cloudTestFailed = 連線測試失敗：{ $error }
zotseek-pref-cloudInvalidConfig = Cloud 設定無效：{ $error }
zotseek-pref-cloudSecureStorageError = 安全憑證儲存失敗：{ $error }
zotseek-pref-cloudApiKeyPromptTitle = 設定 Cloud API Key
zotseek-pref-cloudApiKeyPromptMessage = 請貼上{ $provider } API Key。密鑰會使用 Zotero 安全憑證儲存加密，不會寫入一般偏好、設定檔或日誌。
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · 刪除 Cloud API Key
zotseek-pref-cloudRemoveApiKeyMessage =
    將刪除本機保存的 Cloud API Key。

    只有當前使用的是 Cloud 模型，刪除后才會切回內置 E5。已建好的云端索引會保留。

    進行中的文獻簡報任務會取消。
zotseek-pref-cloudConsentTitle = ZotSeek · 啟用云端模型
zotseek-pref-cloudConsentMessage =
    啟用后，ZotSeek 會將索引文本以及語義、混合搜索的查詢詞發送給{ $provider }。

    需使用你自己的 API Key，費用由{ $provider }收取，ZotSeek 不收費（連接測試僅發固定文本，也可能產生極少量費用）。
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek 會將 API Key、索引文本以及語義、混合搜索的查詢詞發送到以下網址：

    { $endpoint }

    ZotSeek 無法核實該服務如何處理資料。連接測試只使用固定測試文本，服務供應商可能收費。
zotseek-pref-cloudRegion = 百煉區域
zotseek-pref-cloudRegionCn = 中國大陸
zotseek-pref-cloudRegionIntl = 國際站
zotseek-pref-cloudCustomWarning = 您自行負責在此設定的端點、模型與維度。ZotSeek 會把您的 API Key 和索引內容傳送到該位址。
zotseek-pref-cloudUnconfigured = Cloud 模型尚未設定，請從清單中選擇一個模型。
zotseek-pref-cloudRebuildTitle = 是否使用 Cloud 補齊文獻索引？
zotseek-pref-cloudRebuildMessage = 這會把 { $count } 篇符合條件的文獻內容傳送給已設定的雲端供應商，並可能產生供應商費用。是否繼續？
zotseek-pref-modelBackfillTitle = 是否補齊目前模型的文獻索引？
zotseek-pref-modelBackfillMessage = 目前模型已涵蓋 { $covered }/{ $total } 篇文獻。是否在背景為其餘 { $missing } 篇建立索引？索引期間仍可繼續使用 Zotero。
## 快顯功能表與工具列
zotseek-menu-findSimilar = 尋找相似文獻
zotseek-menu-openZotSeek = 開啟 ZotSeek…
zotseek-menu-indexSelected = 檢查並更新所選項目
zotseek-menu-indexCollection = 檢查並更新目前的分類
zotseek-menu-updateLibrary = 檢查並更新索引
zotseek-menu-removeFromIndex = 從 ZotSeek 索引移除
zotseek-menu-findRelated = 尋找相關文獻
zotseek-toolbar-openZotSeek = 開啟 ZotSeek-U
zotseek-toolbar-findSimilar = 尋找相似文獻

## 偏好設定
zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = 索引統計
zotseek-pref-papersIndexed = 已索引文獻
zotseek-pref-totalChunks = 分塊總數
zotseek-pref-storageUsed = 儲存空間用量
zotseek-pref-model = 模型：
zotseek-pref-avg = 平均：
zotseek-pref-chunksPerPaper = 分塊/文獻
zotseek-pref-lastIndexed = 上次索引：
zotseek-pref-refreshStats =
    .label = 重新整理統計
zotseek-pref-compactDatabase =
    .label = 壓縮資料庫
zotseek-pref-autoCompact =
    .label = Zotero 閒置時自動壓縮
zotseek-pref-autoCompactDesc = 需要 Zotero 10 或更新版本。只有在可回收空間足夠且沒有索引工作進行時才會執行。
zotseek-pref-indexModeMismatch = 索引模式不符
zotseek-pref-indexModeMismatchDesc = 已有索引按「{ $indexedMode }」模式建立，目前設定為「{ $currentMode }」。
zotseek-pref-indexModeMismatchAction = 點選下方的「檢查并更新索引」，按{ $currentMode }模式更新已有索引。
zotseek-pref-indexingMode = 索引模式
zotseek-pref-abstractOnly = 僅摘要
zotseek-pref-abstractOnlyMenu =
    .label = 僅摘要（較快）
zotseek-pref-abstractSpeed = 快速 · 每篇文獻約 1 個分塊
zotseek-pref-abstractDesc = 索引標題、摘要，以及不以 # 開頭的標籤。
zotseek-pref-notes = 中繼資料 + 筆記
zotseek-pref-notesMenu =
    .label = 中繼資料 + 筆記（不處理 PDF）
zotseek-pref-notesSpeed = 專注 · 不處理 PDF
zotseek-pref-notesDesc = 索引相同的中繼資料及子筆記。
zotseek-pref-fullPaper = 全文
zotseek-pref-fullPaperMenu =
    .label = 全文（較完整）
zotseek-pref-fullSpeed = 完整 · 摘要 + 筆記 + PDF
zotseek-pref-fullDesc = 索引相同的中繼資料、子筆記，以及含頁碼的完整 PDF 內容。
zotseek-pref-mcpServer = AI 代理程式存取
zotseek-pref-mcpServerLabel =
    .label = 允許 AI 代理程式讀取您的文獻庫並維護條目索引（本機 MCP 伺服器）
zotseek-pref-mcpServerDesc = 允許本機用戶端讀取中繼資料、筆記和 PDF、更新指定條目的 ZotSeek 索引，以及透過 REST 儲存 OCR 備份附件。使用雲端嵌入時，文字會傳送至已設定的供應商。
zotseek-pref-mcpServerUrl = 連線方式：
zotseek-pref-mcpServerWarning = Zotero 的本機 HTTP 伺服器已停用。請在「設定 → 進階」啟用「允許此電腦上的其他應用程式與 Zotero 通訊」。
zotseek-pref-autoIndexing = 自動維護
zotseek-pref-autoIndexLabel =
    .label = Zotero 啟動時檢查並更新索引
zotseek-pref-autoIndexDesc = 啟動時檢查所選文獻庫範圍，更新新增或變更的項目，移除已從 Zotero 刪除或目前遭索引規則排除的記錄，並在右下角顯示進度。
zotseek-pref-checkNowResult = 已檢查 { $checked } 個項目；更新 { $changed } 個；移除 { $removed } 筆索引記錄。
zotseek-indexing-noteUpdate = 正在更新 { $count } 個項目的筆記…
zotseek-indexing-noteUpdateComplete = 已更新 { $count } 個項目的筆記
zotseek-pref-indexScope = 索引範圍
zotseek-pref-indexScopeUser =
    .label = 我的文獻庫
zotseek-pref-indexScopeAll =
    .label = 所有文獻庫
zotseek-pref-indexScopeDesc = 此範圍同時套用於手動「檢查並更新索引」及 Zotero 啟動時的自動維護。
zotseek-pref-searchSettings = 搜尋設定
zotseek-pref-resultsToShow = 顯示結果數
zotseek-pref-resultsToShowDesc = 要顯示的相符結果數（5–100）
zotseek-pref-minSimilarity = 最低相似度
zotseek-pref-minSimilarityDesc = % — 篩除品質較差的相符結果（0–100）
zotseek-pref-defaultSearchMode = 預設搜尋模式
zotseek-pref-defaultSearchModeDesc = 更改預設搜尋模式。
zotseek-pref-advancedSettings = 進階設定
zotseek-pref-modelInputSettings = 分塊與模型輸入
zotseek-pref-modelOptionalHint = （選用時填寫）
zotseek-pref-maxTokens = 每個分塊的 Token 上限
zotseek-pref-maxTokensDesc = 可選的使用者覆寫值；最終限制由目前的模型策略決定
zotseek-pref-modelInputPolicy = 上限：{ $limit } · 建議值：{ $recommended }
zotseek-pref-modelInputUnknown = 由伺服器管理
zotseek-pref-modelInputPrefixRequired = 必要
zotseek-pref-modelInputPrefixNone = 無
zotseek-pref-modelStatusBundled = 內建
zotseek-pref-modelStatusInstalled = 已安裝
zotseek-pref-modelStatusDownload = 需要下載 · 約 { $size } MB
zotseek-pref-modelMultilingual = 多語言
zotseek-modelDownloadChoiceTitle = ZotSeek · 安裝本地模型
zotseek-modelDownloadChoiceMessage =
    { $model } 尚未安裝。自動下載會從 Hugging Face 下載約 { $size } MB 的模型文件到本機。

    下載時不會發送 Zotero 文獻庫內容。
zotseek-modelDownloadAutomatic = 自動下載（建議）
zotseek-modelDownloadManual = 手動下載
zotseek-modelDownloadCancel = 取消
zotseek-modelDownloadManualTitle = 手動下載模型
zotseek-modelDownloadManualMessage = 請從官方模型頁面下載必要檔案，並在保留所列子目錄的情況下儲存至安裝位置。

    模型：{ $model }
    官方頁面：{ $page }

    必要檔案：
    { $files }

    安裝位置：
    { $path }
zotseek-modelDownloadOpenPage = 開啟模型頁面
zotseek-modelDownloadOpenLocation = 開啟安裝位置
zotseek-modelDownloadClose = 關閉
zotseek-modelDownloadStarting = 正在下載 { $model }…
zotseek-modelDownloadProgress = 正在下載 { $model }：檔案 { $done}/{ $total }
zotseek-modelDownloadFailed = 模型操作失敗：{ $error }
zotseek-modelDownloadRevealFailedTitle = 無法開啟安裝位置
zotseek-modelDownloadRevealFailedMessage = ZotSeek 無法開啟模型安裝位置。您可以複製此路徑並手動開啟：

    { $path }
zotseek-pref-resetMaxTokens =
    .label = 使用建議值
zotseek-pref-serverConfigTitle = Local Server 模型
zotseek-pref-serverConfigDesc = 在設定檔的 JSON 範本中設定固定的 Local Server 模型槽位。ZotSeek 會在啟動時驗證；編輯檔案後請重新啟動 Zotero 以套用變更。
zotseek-pref-serverConfigPath = 範本：
zotseek-pref-serverConfigNotLoaded = 尚未載入範本。請重新啟動 Zotero。
zotseek-pref-serverConfigLoaded = 已設定 Local Server（{ $model }）。編輯檔案後請重新啟動 Zotero 以套用變更。
zotseek-pref-serverConfigNone = Local Server（NONE）：尚未設定 Local Server 模型。請在模型選單中選擇 Local Server 以查看設定說明。
zotseek-pref-serverConfigErrors = Local Server（UNKNOWN）：有 { $errors } 個設定錯誤。請檢查範本中的模型 ID、回送服務 URL、向量維度、Token 配額，以及查詢/文件前綴。
zotseek-pref-serverModelIncomplete = Local Server 模型資訊不完整。請設定 JSON 範本並重新啟動 Zotero。
zotseek-serverConfigRequiredTitle = 設定 Local Server
zotseek-serverConfigRequiredMessage =
    已選擇 Local Server。設定完成前，索引和語義搜索暫不可用，仍可使用關鍵詞搜索。

    { $guidance }

    設定檔：{ $path }
zotseek-serverConfigMissingEntry = 請填寫設定檔中的 model 字段，保存后重啟 Zotero。
zotseek-serverConfigInvalidEntry = 範本有 { $errors } 個設定錯誤。請依照範例補齊模型 ID、回送服務 URL、向量維度、Token 配額，以及查詢/文件前綴。
zotseek-serverConfigOpenLocation = 開啟檔案位置
    .label = 開啟檔案位置
zotseek-serverConfigClose = 關閉
zotseek-serverConfigRevealFailedTitle = 無法開啟檔案位置
zotseek-serverConfigRevealFailedMessage = ZotSeek 無法開啟設定檔位置。您可以複製此路徑並手動開啟：

    { $path }
zotseek-pref-maxChunks = 每篇文獻的分塊上限
zotseek-pref-maxChunksDesc = 長篇文件的限制（1–200）
zotseek-pref-excludeBooks =
    .label = 不索引書籍
zotseek-pref-excludeBooksDesc = 書籍不會建立索引。現有的書籍 ZotSeek-U 索引會在下次索引檢查時移除。
zotseek-pref-excludeTag = 排除標籤
zotseek-pref-excludeTagDesc = 含有此標籤的項目不會建立索引。相符項目的現有 ZotSeek-U 索引會在下次索引檢查時移除。留空即可停用。
zotseek-pref-actions = 操作
zotseek-pref-maintenanceRepair = 維護與修復
zotseek-pref-updateIndex =
    .label = 檢查並更新索引
zotseek-pref-recommended = ✓ 建議
zotseek-pref-updateIndexDesc = 新增缺少的項目，更新中繼資料、筆記或索引設定已變更的項目，略過未變更項目，並移除已從 Zotero 刪除或目前遭索引規則排除的記錄。索引設定變更可能會使用目前設定重新計算現有項目。
zotseek-pref-rebuildIndex =
    .label = 重建索引
zotseek-pref-rebuildIndexDesc = 完整重建目前模型的索引。確認前會顯示清理和重建範圍，以及手動補入的 OCR 可能受到的影響。
zotseek-pref-clearIndex =
    .label = 清除索引
zotseek-pref-dangerZone = 危險區域
zotseek-pref-destructive = ⚠ 破壞性操作
zotseek-pref-clearIndexDesc = 從資料庫移除所有 Embedding。之後必須重新建立索引。
zotseek-pref-about = 關於
zotseek-pref-version = 版本：
zotseek-pref-githubRepo =
    .value = GitHub 儲存庫
zotseek-pref-modelLine = 模型：{ $model }
zotseek-pref-avgLine = 平均：{ $avg } 個分塊/文獻
zotseek-pref-lastIndexedLine = 上次索引：{ $date }
zotseek-pref-compacted = 資料庫已壓縮
zotseek-pref-compactionFailed = 壓縮失敗
zotseek-pref-healthHeader = 資料庫健康狀態
zotseek-pref-healthOrphans = 未解析的 Embedding：{ $count }
zotseek-pref-healthOrphansDesc = 來源項目無法與目前文獻庫配對的 Embedding。清除可釋放空間，但無法復原。
zotseek-pref-healthPurgeOrphans =
    .label = 清除孤立項目
zotseek-pref-healthPurgeConfirmTitle = 清除未解析的 Embedding
zotseek-pref-healthPurgeConfirmMsg = 這會永久刪除目前 Zotero 文獻庫中找不到的項目所對應的 Embedding。要繼續嗎？
zotseek-pref-healthPurgeDoneTitle = 已清除孤立項目
zotseek-pref-healthPurgeDoneMsg = 已移除 { $count } 筆未解析的記錄。
zotseek-pref-healthPurgeFailedTitle = 清除失敗
zotseek-pref-modelCoverageNoItems = 尚未索引任何項目。
zotseek-pref-modelCoverage = 目前模型可搜尋 { $total } 個項目中的 { $covered } 個。
zotseek-pref-modelServerEntry = 本機服務（{ $model }）· { $dimensions } 維 · { $url }
zotseek-pref-modelIndexStats = { $items } 個項目 · { $chunks } 個分塊 · { $size }
zotseek-pref-modelNotIndexed = 未索引
zotseek-pref-modelConfiguredInJson = 在 JSON 中設定
zotseek-pref-modelServerEditHint = 編輯本機服務模型範本並重新啟動 Zotero，即可修改此項目。
zotseek-pref-modelBundledRemovalHint = 這是 ZotSeek 隨附的內建模型，無法移除。
zotseek-pref-modelActiveRemovalHint = 若要移除目前的模型，請先切換到其他模型。
zotseek-pref-modelTemplate = 範本
zotseek-pref-modelActive = 目前使用
zotseek-pref-manageModelsNote = 「移除」會刪除已安裝的本機模型及其向量。本機服務模型在 JSON 範本中管理，雲端模型在下方設定。
zotseek-pref-modelSwitchIndexing = 請先完成或取消目前的索引工作，再切換模型。
zotseek-pref-compactDatabaseReclaim =
    .label = 壓縮資料庫（可回收 { $size }）
zotseek-pref-excludeTagPlaceholder =
    .placeholder = 輸入標籤名稱

## 搜尋對話方塊
zotseek-search-search =
    .value = 搜尋：
zotseek-search-placeholder =
    .placeholder = 輸入搜尋查詢（輸入時會自動搜尋）… | 例：與較高育兒壓力及較低親子腦同步相關的文獻
zotseek-search-addQuery =
    .label = +
    .tooltiptext = 新增查詢以進行 AND/OR 組合
zotseek-search-searchBtn =
    .label = 搜尋
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = 使用
zotseek-search-minimum =
    .label = 最小值
zotseek-search-product =
    .label = 乘積
zotseek-search-average =
    .label = 平均值
zotseek-search-andDesc =
    .value = — 結果必須符合兩個查詢
zotseek-search-query2 =
    .value = 查詢 2：
zotseek-search-query3 =
    .value = 查詢 3：
zotseek-search-query4 =
    .value = 查詢 4：
zotseek-search-enterQuery = 輸入查詢 { $n }…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = 移除此查詢
zotseek-search-mode =
    .value = 模式：
zotseek-search-modeHybrid =
    .label = 🔗 混合（建議）
zotseek-search-modeSemantic =
    .label = 🧠 僅語意
zotseek-search-modeKeyword =
    .label = 🔤 僅關鍵字
zotseek-search-modeDesc =
    .value = 相符類型：🔗 兩種搜尋 · 🧠 AI 相符 · 🔤 關鍵字相符
zotseek-search-results =
    .value = 結果：
zotseek-search-bySection = 依章節
zotseek-search-byLocation = 依位置（精確頁碼與段落）
zotseek-search-settings =
    .label = ⚙ 設定
    .tooltiptext = 開啟 ZotSeek 偏好設定
zotseek-search-openSelected =
    .label = 開啟所選項目
zotseek-search-close =
    .label = 關閉
zotseek-search-initializing = 正在初始化搜尋…
zotseek-search-hybrid = 混合
zotseek-search-semantic = 語意
zotseek-search-keyword = 關鍵字
zotseek-search-loadingModel = 正在載入 AI 模型（第一次可能需要稍候）…
zotseek-search-finding = { $mode }搜尋：正在尋找項目…
zotseek-search-findingMulti = { $mode }搜尋（{ $op }）：正在尋找項目…
zotseek-search-noItemsFound = 找不到項目
zotseek-search-showInLibrary = 顯示於文獻庫
zotseek-search-showItemsInLibrary = 在文獻庫中顯示 { $count } 個項目
zotseek-search-addToCollection = 新增至分類
zotseek-search-noCollections = 沒有分類
zotseek-search-moreCollections = …以及其他 { $count } 個
zotseek-search-foundItems = 找到 { $count } 個項目
zotseek-search-foundItemsFromMatches = 找到 { $count } 個項目（來自 { $matches } 個相符結果）
zotseek-search-foundItemsQuery = 找到 { $count } 個項目（{ $query }）
zotseek-search-searching = 正在搜尋…
zotseek-search-searchLabel = 搜尋
zotseek-search-searchingMoment = 即將開始搜尋…
zotseek-search-queryTooShort = 請至少輸入 2 個中日韓字元或 3 個其他字元
zotseek-search-failed = 搜尋失敗：{ $error }
zotseek-search-noItemsMatchingAll = 找不到符合所有查詢的項目
zotseek-search-matchBoth = — 結果必須符合兩個查詢
zotseek-search-matchAll = — 結果必須符合所有查詢
zotseek-search-matchAny = — 結果可以符合任一查詢

## 結果表格與來源
zotseek-column-match = 相符度
zotseek-column-title = 標題
zotseek-column-authors = 作者
zotseek-column-year = 年份
zotseek-column-location = 位置
zotseek-column-section = 章節
zotseek-source-abstract = 摘要
zotseek-source-fulltext = 全文
zotseek-source-title = 標題
zotseek-source-methods = 方法
zotseek-source-results = 結果
zotseek-source-content = 內容
zotseek-source-note = 筆記
zotseek-search-hybrid-menuitem =
    .label = 🔗 混合（建議）
zotseek-search-semantic-menuitem =
    .label = 🧠 僅語意
zotseek-search-keyword-menuitem =
    .label = 🔤 僅關鍵字

## 相似文獻對話方塊
zotseek-similar-title =
    .title = 尋找相似文獻
zotseek-similar-similarTo = 相似於：{ " " }
zotseek-similar-loading = 正在載入…
zotseek-similar-openSelected =
    .label = 開啟所選項目
zotseek-similar-close =
    .label = 關閉
zotseek-similar-initFailed = 初始化失敗：{ $error }
zotseek-similar-noSource = 未選擇來源文獻
zotseek-similar-itemNotInLocalLibrary = 此項目不在本機 Zotero 文獻庫中。
zotseek-similar-finding = 正在尋找相似文獻…
zotseek-similar-loadingModel = 正在載入 AI 模型…
zotseek-similar-searching = 正在搜尋…
zotseek-similar-noResults = 找不到相似文獻
zotseek-similar-found = 找到 { $count } 篇相似文獻
zotseek-similar-searchFailed = 搜尋失敗：{ $error }

## 索引進度
zotseek-indexing-title = ZotSeek 索引
zotseek-indexing-clearTitle = 正在清除 ZotSeek 索引
zotseek-indexing-clearConfirmTitle = 清除 ZotSeek 索引
zotseek-indexing-clearConfirmMsg =
    · 此操作會清空所有文獻庫和所有模型的 ZotSeek 索引
    清除后需要重新索引文獻庫，才能繼續使用 ZotSeek 搜索功能。

    Zotero 中的文獻、PDF、筆記和 OCR 緩存不會受影響。
zotseek-indexing-clearConfirmButton = 清除索引
zotseek-indexing-initStorage = 正在初始化儲存空間…
zotseek-indexing-deletingAll = 正在刪除所有 Embedding…
zotseek-indexing-clearedSuccess = 已成功清除索引！
zotseek-indexing-clearedMsg = 已成功清除索引。

    現在可以重新索引您的文獻庫。
zotseek-indexing-rebuildTitle = 重建 ZotSeek 索引
zotseek-indexing-rebuildConfirmTitle = 重建 ZotSeek 索引
zotseek-indexing-rebuildConfirmMsg = 將先清除目前模型在所有文庫（個人庫和群組庫）中的索引，再重建{ $scope }中約 { $count } 個項目的索引。其他模型的索引會保留。
zotseek-indexing-rebuildOcrNotice = 全文重建預設從 PDF 檔案擷取正文。先前從 OCR 快取手動匯入的文字，即使快取和備份仍在，也可能從 ZotSeek 搜尋結果中消失。
zotseek-indexing-rebuildConfirmButton = 重建索引
zotseek-indexing-strategyUpdateTitle = ZotSeek · 索引分塊策略已更新
zotseek-indexing-strategyUpdateMessage = { $scope }中有 { $count } 個項目使用舊版分塊策略，可以更新索引。
zotseek-indexing-strategyUpdateButton = 更新索引
zotseek-indexing-strategyUpdateCloud = 更新時，ZotSeek 會把相關索引文本發送給{ $provider }，可能產生費用。
zotseek-indexing-strategyUpdateResult = 本次處理 { $processed } 條，更新 { $updated } 條索引，保留 { $kept } 條舊索引。
zotseek-indexing-strategyUpdateUnavailable = 當前范圍內未找到可更新的舊索引。
zotseek-indexing-strategyUpdateBlocked =
    · 發現未處理的舊索引
    索引任務正在運行，請稍后再試。
zotseek-indexing-rebuildingTitle = 正在重建 ZotSeek 索引
zotseek-indexing-clearingExisting = 正在清除現有索引…
zotseek-indexing-existingCleared = ✓ 已清除目前模型索引
zotseek-indexing-loading = 正在載入…
zotseek-indexing-alreadyInProgress = 索引任務正在運行，請等待當前任務結束后再試。
zotseek-indexing-selectItems = 請選取要索引的項目。
zotseek-indexing-selectCollection = 請先選取一個分類。

    （在左側邊欄按一下分類）
zotseek-indexing-emptyCollection = 合集「{ $name }」里沒有文獻項目。
zotseek-indexing-emptyCollections = 所選 { $count } 個合集中沒有文獻項目。
zotseek-indexing-updateTitle = ZotSeek — 檢查並更新索引
zotseek-indexing-updateConfirmMsg = 要檢查並更新{ $scope }的索引嗎？ZotSeek 會新增缺少的項目，更新中繼資料、筆記或索引設定已變更的項目，略過未變更項目，並移除已從 Zotero 刪除或目前遭索引規則排除的記錄。索引設定變更可能會使用目前設定重新計算現有項目。
zotseek-indexing-updateConfirmButton = 檢查并更新索引
zotseek-indexing-confirmCancel = 取消
zotseek-indexing-scopeUser = 您的個人文獻庫
zotseek-indexing-scopeAll = 您的所有文獻庫（個人 + 群組）
zotseek-indexing-configChangeTitle = ZotSeek · 索引設定已變化
zotseek-indexing-configChangeMessage =
    { $scope }中有 { $affected } 個已索引項目的設定記錄需要更新。
    { $rebuildRequired ->
        [0] 這次設定變更無須重新計算向量。
       *[other] 這次設定變更需要重新處理 { $rebuildRequired } 個既有項目，可能會重新計算向量。
    }
    檢查也會處理新增、內容變更和符合清理條件的項目。
zotseek-indexing-configChangeLater = 稍後
zotseek-resume-title = ZotSeek · 恢復索引
zotseek-resume-message =
    · 上次索引中斷了，請選擇是否繼續。

    點選「繼續索引」后，ZotSeek 會檢查{ $scope }中的 { $count } 個項目，只處理尚未完成或需要更新的項目。

    點「稍后」或關閉窗口，下次啟動 Zotero 時會再次詢問是否繼續。
zotseek-resume-confirm = 繼續索引
zotseek-resume-scopeLibrary = 您的文獻庫
zotseek-resume-scopeUserLibrary = 您的個人文獻庫
zotseek-resume-scopeCollection = 「{ $name }」合集
zotseek-resume-scopeCollections = 所選的 { $count } 個分類
zotseek-resume-scopeItems = 所選項目範圍
zotseek-indexing-noItemsSelected = 未選取任何項目
zotseek-indexing-removedItems = 已從索引移除 { $count } 個項目
zotseek-indexing-notInIndex = 所選項目不在索引中
zotseek-indexing-removeFailed = 無法從索引移除
zotseek-indexing-mode = 索引模式：{ $mode }
zotseek-indexing-checking = 正在檢查已索引項目…
zotseek-indexing-skippedExcluded = ✓ 已略過 { $count } 個排除項目
zotseek-indexing-skippedIndexed = ✓ 已略過 { $count } 個已索引項目
zotseek-indexing-allIndexed = 所有項目都已索引！
zotseek-indexing-allInIndex = ✓ { $count } 個項目已在索引中
zotseek-indexing-nothingToIndex = 無需索引 — 所有項目都是最新狀態！
zotseek-indexing-loadingModel = 正在載入 AI 模型（Transformers.js）…
zotseek-indexing-modelLoaded = ✓ 已載入 AI 模型
zotseek-indexing-batchExtracting = 批次 { $current }/{ $total }：正在擷取文字…
zotseek-indexing-batchEmbedding = 批次 { $current }/{ $total }：正在產生 Embedding…
zotseek-indexing-batchEmbeddingChunks = 批次 { $current }/{ $total }：正在嵌入分塊
zotseek-indexing-chunksFailed = ⚠ 已略過 { $count } 個分塊：{ $items }
zotseek-indexing-batchSaving = 批次 { $current }/{ $total }：正在儲存檢查點…
zotseek-indexing-checkpoint = ✓ 檢查點 { $current }/{ $total }：已儲存 { $items } 個項目、{ $chunks } 個分塊
zotseek-indexing-complete = 索引完成！
zotseek-indexing-completeMode = ✓ 模式：{ $mode }
zotseek-indexing-completePrevious = ✓ 先前已索引：{ $count } 個項目
zotseek-indexing-completeNew = ✓ 新增索引：{ $count } 個項目
zotseek-indexing-completeChunks = ✓ 分塊總數：{ $count }
zotseek-indexing-completeAvg = ✓ 平均分塊/項目：{ $avg }
zotseek-indexing-completeDuration = ✓ 花費時間：{ $duration }
zotseek-indexing-completeNoContent = ⚠ 沒有內容：{ $count } 個項目
zotseek-indexing-truncationTitle = 部分內容未收錄
zotseek-indexing-truncationDetail = 有 { $count } 個項目超過分塊上限，已收錄的內容仍可搜尋。
zotseek-indexing-completeSuccess = 已成功完成索引！
zotseek-indexing-cancelled = 已取消索引
zotseek-indexing-pauseAction = 暫停索引
zotseek-indexing-pausingAction = 正在暫停…
zotseek-indexing-pauseTooltip = 在目前的安全檢查點後停止，並於下次啟動 Zotero 時繼續
zotseek-indexing-paused = 索引已暫停。下次啟動 Zotero 時，ZotSeek 會詢問是否繼續此確切範圍。
zotseek-indexing-failed = 索引失敗：{ $error }
zotseek-indexing-clearFailed = 清除索引失敗：{ $error }
zotseek-indexing-rebuildFailed = 重建索引失敗：{ $error }
zotseek-indexing-batchExtractingItem = 第 { $current }/{ $total } 批：{ $title }
zotseek-indexing-progressItems = 正在索引 { $count } 個項目…
zotseek-indexing-progressCount = 已處理 { $current }/{ $total } 個項目
zotseek-indexing-progressEta =
    { $minutes ->
        [0] 預計剩餘 { $seconds } 秒
       *[other] 預計剩餘 { $minutes } 分 { $seconds } 秒
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = 正在索引：{ $title }
zotseek-indexing-progressLoadingModel = 正在載入模型…
zotseek-indexing-allExcluded = 所有項目都已排除，不會建立索引
zotseek-indexing-extracting = 正在擷取…
zotseek-indexing-noContent = ✗ 找不到內容
zotseek-indexing-embedding = 正在嵌入 { $current }/{ $total }…
zotseek-indexing-saving = 正在儲存…
zotseek-indexing-chunksIndexed = ✓ 已索引 { $count } 個分塊
zotseek-indexing-chunksIndexedWithFailed = ✓ 已索引 { $count } 個分塊（{ $failed } 個失敗）

## 匯出至分類
zotseek-export-saveAsCollection =
    .label = 將結果儲存為分類
zotseek-export-addToCollectionNew =
    .label = 新分類…
zotseek-export-dialogTitle =
    .title = 將結果儲存為分類
zotseek-export-nameLabel =
    .value = 分類名稱：
zotseek-export-libraryLabel =
    .value = 文獻庫：
zotseek-export-ok =
    .label = 儲存
zotseek-export-cancel =
    .label = 取消
zotseek-export-itemcountSimple = { $count } 個項目 → { $destination }
zotseek-export-itemcountFiltered = 將 { $total } 個項目中的 { $kept } 個保存到「{ $destination }」。跳過原因：{ $reasons }。
zotseek-export-reasonOtherLibrary = { $count } 個位於其他文獻庫
zotseek-export-reasonDeleted = { $count } 個已刪除
zotseek-export-itemcountEmpty = 沒有可新增的項目。
zotseek-export-statusExported = 已將 { $count } 個項目新增至「{ $name }」。
zotseek-export-statusExportedSkipped = 已將 { $count } 個項目新增至「{ $name }」，略過 { $skipped } 個。
zotseek-export-statusFailed = 無法將結果儲存為分類。

## 群組與模型標題
zotseek-prefs-group-status = 狀態
zotseek-prefs-group-models = 模型
zotseek-prefs-group-indexing = 索引
zotseek-prefs-group-search = 搜尋
zotseek-prefs-group-maintenance = 整合與維護
zotseek-prefs-exclusions = 排除項目
zotseek-pref-embeddingModelTitle = Embedding 模型
zotseek-pref-manageModelsTitle = 管理已安裝的模型
zotseek-indexing-cloudRebuildConfirmTitle = 重建雲端索引？
zotseek-indexing-cloudRebuildConfirmMsg = 將重建{ $scope }中約 { $count } 個項目的索引。每個項目成功後才會取代該項目的舊索引。索引文字會傳送給已設定的雲端供應商，可能產生費用。
zotseek-indexing-cloudStrategyRebuildConfirmMsg = 目前的雲端索引使用舊版分塊策略。將先清除目前模型在所有文庫（個人庫和群組庫）中的索引，再重建{ $scope }中約 { $count } 個項目的索引。索引文字會傳送給已設定的雲端供應商，可能產生費用。其他模型的索引會保留。

## 文獻簡報設定

zotseek-prefs-group-brief = 文獻簡報（實驗性）
zotseek-pref-brief-title = 文獻簡報
zotseek-pref-brief-enabled =
    .label = 啟用文獻簡報
zotseek-pref-brief-enabled-desc = 需要時，從論文 PDF 產生實驗性的文獻簡報。
zotseek-pref-brief-provider = 共用供應商
zotseek-pref-brief-open-cloud-settings = 設定憑證
zotseek-pref-brief-model = 生成模型
zotseek-pref-brief-test = 測試連線
zotseek-pref-brief-create-prompts = 建立我的簡報提示詞……
zotseek-pref-brief-create-prompts-desc = 為一般論文和評論或理論論文建立配對提示詞。
zotseek-pref-brief-standard-prompt = 一般論文提示詞
zotseek-pref-brief-review-prompt = 評論／理論論文提示詞
zotseek-pref-brief-advanced = 進階
zotseek-pref-brief-import-standard = 匯入一般論文提示詞……
zotseek-pref-brief-import-review = 匯入評論提示詞……
zotseek-pref-brief-reset-prompts = 還原內建提示詞
zotseek-pref-brief-max-input = 最大輸入 token 數
zotseek-pref-brief-max-input-desc = 生成模型的輸入預算。
zotseek-pref-brief-max-output = 最大輸出 token 數
zotseek-pref-brief-max-output-desc = 為生成保留的輸出預算。
zotseek-pref-brief-thinking-enabled =
    .label = 啟用延伸推理

## 文獻簡報提示詞精靈

zotseek-brief-prompt-wizard-title = 自訂文獻簡報提示詞
zotseek-brief-prompt-wizard-domain-label = 主題或研究領域
zotseek-brief-prompt-wizard-language-label = 輸出語言
zotseek-brief-prompt-wizard-habits-label = 閱讀與分析習慣
zotseek-brief-prompt-wizard-location-label = 提示詞位置
zotseek-brief-prompt-wizard-open-location = 開啟提示詞資料夾
zotseek-brief-prompt-wizard-cancel = 取消

## 文獻簡報狀態與同意

zotseek-pref-brief-prompt-bundled = 內建（{ $file }）
zotseek-pref-brief-prompt-time-unknown = 更新時間未知
zotseek-pref-brief-prompt-custom = 自訂（{ $file }），更新於 { $updated }
zotseek-pref-brief-provider-summary = 供應商：{ $provider } · 憑證：{ $credential }
zotseek-pref-brief-key-configured = 已設定 API 金鑰
zotseek-pref-brief-key-missing = 尚未設定 API 金鑰
zotseek-pref-brief-unsupported-provider = 文獻簡報目前僅支援 Alibaba Bailian。
zotseek-pref-brief-key-required = 使用文獻簡報前，請先設定 Alibaba Bailian API 金鑰。
zotseek-pref-brief-connection-verified = 連線已驗證
zotseek-pref-brief-connection-not-verified = 連線未驗證
zotseek-pref-brief-invalid-settings = 文獻簡報設定無效：{ $error }
zotseek-pref-brief-status-failed = 文獻簡報產生失敗：{ $error }
zotseek-pref-brief-settings-saved = 文獻簡報設定已儲存。
zotseek-pref-brief-cancelling = 正在取消文獻簡報產生……
zotseek-pref-brief-consent-title = 允許產生文獻簡報嗎？
zotseek-pref-brief-test-consent-title = ZotSeek · 測試文獻簡報連接
zotseek-pref-brief-test-consent-message = ZotSeek 只會向{ $provider }發送固定測試文本，可能產生少量 API 費用。
zotseek-pref-brief-consent-message = 產生簡報時，ZotSeek 會將文獻標題、摘要和 PDF 頁面文字傳送至 { $provider }；建立提示詞範本時，會傳送兩份範本和你填寫的表單內容。你的 BYOK 帳戶可能產生費用，連線測試也可能產生少量費用。是否繼續？
zotseek-pref-brief-testing = 正在測試連線……
zotseek-pref-brief-test-failed = 連線測試失敗：{ $error }
zotseek-pref-brief-connection-required = 產生文獻簡報前必須先驗證連線。
zotseek-pref-brief-import-failed = 匯入提示詞失敗：{ $error }
zotseek-pref-brief-reset-title = ZotSeek · 恢復內置提示詞
zotseek-pref-brief-reset-message =
    普通論文和綜述／理論論文的兩套提示詞都會改用內置版本。

    你導入時使用的原文件和已下載的文件會保留。
zotseek-pref-brief-reset-done = 內建提示詞已還原。

## Literature brief menu and runtime status

zotseek-menu-generateBrief = 產生文獻簡報
zotseek-brief-disabled = 文獻簡報功能已停用。
zotseek-brief-busy = 文獻簡報任務正在運行，請等待當前任務結束后再試。
zotseek-brief-connection-required = 產生前請先驗證文獻簡報連線。
zotseek-brief-start-failed = 無法開始產生文獻簡報：{ $error }
zotseek-brief-cancelling = 正在取消文獻簡報產生……
zotseek-brief-cancel-task = 取消工作
zotseek-brief-cancel-tooltip = 取消這項文獻簡報工作
zotseek-brief-progress-title = 文獻簡報產生
zotseek-brief-progress-summary = 已完成 { $completed } / { $total } · 成功：{ $success } · 失敗：{ $failed } · 略過：{ $skipped } · 取消：{ $cancelled }
zotseek-brief-progress-active = 處理中：{ $title }
zotseek-brief-progress-latest = { $title }：{ $status }
zotseek-brief-progress-latest-with-reason = { $title }：{ $status }（{ $reason }）
zotseek-brief-progress-complete = 文獻簡報工作已完成。
zotseek-brief-summary-title = ZotSeek · 文獻簡報結果
zotseek-brief-summary-message = 已生成 { $success } 篇，失敗 { $failed } 篇，跳過 { $skipped } 篇。
zotseek-brief-usage-heading = 服務商回報的 Token 用量：
zotseek-brief-usage-input = 輸入 { $tokens }
zotseek-brief-usage-output = 輸出 { $tokens }
zotseek-brief-usage-reasoning = 另列推理 { $tokens }
zotseek-brief-usage-total = 服務供應商報告用量共 { $tokens } Token。
zotseek-brief-usage-total-unavailable = 總計：服務商未回傳可用資料
zotseek-brief-usage-requests = 回傳可用用量：{ $reported } / { $total } 次請求
zotseek-brief-usage-incomplete = 用量僅統計服務供應商有回報的請求（{ $reported }／{ $total } 次）。
zotseek-brief-status-success = 成功
zotseek-brief-status-failed = 失敗
zotseek-brief-status-skipped = 已略過
zotseek-brief-status-cancelled = 已取消
zotseek-brief-skip-reason-insufficient-text = 無可提取的 PDF 文字
zotseek-brief-skip-reason-existing-note = 已有 ZotSeek 簡報
zotseek-brief-skip-reason-no-main-pdf = 無主要 PDF
zotseek-brief-select-one = 請選取一篇一般論文或一個 PDF 附件。
zotseek-brief-invalid-selection = 選取項目不是可處理的論文或 PDF 附件。
zotseek-brief-existing-note-title = 已有子筆記
zotseek-brief-existing-note-message = 這篇文獻已有筆記。是否另建一條文獻簡報筆記？
zotseek-brief-select-collection = 請先選取一個文獻庫藏集。
zotseek-brief-no-eligible = 所選合集沒有可生成簡報的文獻。請添加文獻項目，或選擇其他合集后再試。
zotseek-brief-preparation-changed = 本次準備中的服務商、模型或輸出限制不一致。請重新發起產生並再次確認。
zotseek-brief-generation-confirm-title = 確認傳送並產生文獻簡報嗎？
zotseek-brief-generation-confirm-message = 本次將為 { $count } 篇文獻產生簡報，並把標題、摘要和 PDF 頁面文字傳送至 { $provider }（模型：{ $model }）。預估輸入約 { $inputTokens } tokens；單次輸出上限 { $outputTokens } tokens；預計至少 { $requests } 次請求。預估僅供參考，BYOK 帳戶可能產生費用，最終以服務商回傳的用量和帳單為準。是否繼續？

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = 無法啟動：文獻簡報服務無法使用。
zotseek-brief-wizard-generating = 正在產生配對提示詞檔案……
zotseek-brief-wizard-required = 請同時填寫研究領域和輸出語言。
zotseek-brief-wizard-invalid-result = 文獻簡報服務沒有回傳可用結果。
zotseek-brief-wizard-success = 提示詞檔案已成功產生。
zotseek-brief-wizard-success-no-path = 提示詞檔案已成功產生，但服務沒有回傳輸出位置。
zotseek-brief-wizard-downloaded-not-enabled = 提示詞檔案已下載，但無法啟用受控雙範本。你可以重試，或手動匯入已下載的檔案。
zotseek-brief-wizard-canceled = 產生已取消。
zotseek-brief-wizard-canceling = 正在取消產生……
zotseek-brief-wizard-failed = 產生失敗，未啟用任何提示詞檔案。
zotseek-brief-wizard-open-failed = 無法開啟提示詞檔案位置。
zotseek-brief-wizard-init-failed = 無法啟動文獻簡報提示詞引導。
zotseek-search-itemNotFound = 條目不存在
zotseek-search-extraQueryPlaceholder =
    .placeholder = 輸入第 { $number } 個查詢…
zotseek-search-initFailed = 無法初始化搜尋視窗：{ $error }
zotseek-search-openItemFailed = 無法在 Zotero 中開啟此項目。
zotseek-search-addedToCollection = 已將 { $count } 個項目加入「{ $name }」。
zotseek-search-addToCollectionFailed = 無法將項目加入分類。
zotseek-search-untitled = 無標題
zotseek-search-itemNotSynced = ［未同步］{ $title }
zotseek-pref-brief-refresh-models = 重新整理模型
zotseek-pref-brief-models-loading = 正在讀取目前提供者可用的模型……
zotseek-pref-brief-models-loaded = 已讀取 { $count } 個候選模型；仍需透過連線測試確認可用性。
zotseek-pref-brief-models-empty = 沒有發現候選模型，你仍可手動輸入模型 ID。
zotseek-pref-brief-models-failed = 無法讀取模型清單：{ $error }。你仍可手動輸入並測試。
zotseek-brief-wizard-service-title = 連接簡報生成模型
zotseek-brief-wizard-service-desc = 簡報沿用 Cloud 設定中的提供者和 API Key；這裡只單獨選擇並測試生成模型。
zotseek-brief-wizard-consent =
    .label = 我同意向目前 Cloud 提供者傳送連線測試和提示詞客製化請求
zotseek-brief-wizard-consent-desc = 連線測試只傳送固定測試文字；客製化只傳送兩份內建範本和下方回答，不傳送論文、筆記或檔案路徑。
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = 請輸入一個簡報生成模型。
zotseek-brief-wizard-consent-required = 請先確認窄用途外傳說明，再測試連線或自訂提示詞。
zotseek-brief-wizard-test-required = 請先讓目前模型通過獨立連線測試。
zotseek-brief-wizard-template-title = 選擇提示詞起點
zotseek-brief-wizard-template-desc = 你可以在內建雙範本基礎上生成個人版本，也可以直接使用內建版本。
zotseek-brief-wizard-template-personalized-title = 生成我的提示詞
zotseek-brief-wizard-template-personalized-desc = 回答三個簡短問題，讓模型受控修改內建的普通論文與綜述雙範本。
zotseek-brief-wizard-template-bundled-title = 跳過引導，使用內建範本
zotseek-brief-wizard-template-bundled-desc = 內建範本面向心理學、發展心理學和認知神經科學，預設生成中文簡報；選擇後也會將兩份範本儲存到預設下載目錄。
zotseek-brief-wizard-bundled-failed = 內建範本下載或啟用失敗，目前的提示詞設定未變更。
zotseek-brief-wizard-questions-title = 告訴我們你的閱讀需求
zotseek-brief-wizard-questions-desc = 這些回答只用於修改內建雙範本，不會讓模型從空白建立提示詞。
zotseek-brief-wizard-domain-example = 例如：計算社會科學、腫瘤免疫學、教育技術。
zotseek-brief-wizard-focus-example = 選填。例如：更關注研究方法與關鍵數值；保留理論定義和原始引用線索。
zotseek-brief-wizard-confirm-title = 確認生成設定
zotseek-brief-wizard-confirm-desc = 請檢查偏好摘要。生成時不會讀取任何論文或筆記。
zotseek-brief-wizard-confirm-disclosure = 模型會改寫兩份內建範本，並嚴格返回 standard 與 review 兩個提示詞。
zotseek-brief-wizard-summary = 提供者：{ $provider } | 模型：{ $model } | 研究領域：{ $domain } | 輸出語言：{ $language } | 特別關注：{ $focus }
zotseek-brief-wizard-summary-none = 無
zotseek-brief-wizard-result-title = 簡報設定已完成
zotseek-brief-wizard-bundled-success = 已啟用內建雙範本，並將兩份範本儲存到預設下載目錄。以後可以從設定頁重新進入引導或匯入自訂範本。
zotseek-brief-wizard-progress = 第 { $current } / { $total } 步
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = 簡介
zotseek-brief-wizard-step-service = 服務
zotseek-brief-wizard-step-template = 範本
zotseek-brief-wizard-step-questions = 需求
zotseek-brief-wizard-step-confirm = 確認
zotseek-brief-wizard-intro-title = 什麼是文獻簡報？
zotseek-brief-wizard-intro-lead = 大型語言模型閱讀論文 PDF 後，會把專有名詞和資料密集的內容整理成簡明、準確、可追溯的學術筆記，並儲存為該文獻的子筆記。簡報會重新梳理全文，涵蓋摘要之外的方法與結果。
zotseek-brief-wizard-intro-readable-title = 資訊完整，容易閱讀
zotseek-brief-wizard-intro-readable-desc = 依照研究問題、方法、結果和討論分段，保留研究脈絡、關鍵數字和原始引文線索，讓你在短時間內掌握論文內容。
zotseek-brief-wizard-intro-search-title = 方便閱讀，也方便搜尋
zotseek-brief-wizard-intro-search-desc = ZotSeek 會把簡報子筆記納入筆記索引。結構清楚的內容和雙語術語，讓語意與混合搜尋能直接找到論文的方法和結果。
zotseek-brief-wizard-intro-privacy-title = 隱私與安全由你掌控
zotseek-brief-wizard-intro-privacy-desc = 這項功能預設關閉。每次送出生成請求前都會請你確認，並顯示預估的 Token 用量。你的閱讀筆記與註解不會被讀取或上傳。
zotseek-brief-wizard-back = 上一步
zotseek-brief-wizard-next = 下一步
zotseek-brief-wizard-generate = 生成並啟用
zotseek-brief-wizard-finish = 完成
zotseek-brief-skip-reason-garbled-text = PDF 文字亂碼，模型無法可靠理解
zotseek-pref-brief-model-needs-test = 需要連線測試
zotseek-brief-wizard-service-restored = 目前提供者和模型已通過測試，原有提示詞繼續有效，簡報設定已恢復就緒。
zotseek-brief-wizard-setup-damaged = 現有提示詞設定需要修復。請選擇內置範本或重新產生一對提示詞後再繼續。

zotseek-pref-cloudRemoveApiKeyButton = 刪除 API Key

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · 更換 Cloud API Key

zotseek-pref-cloudReplaceApiKeyMessage = 請粘貼新的{ $provider } API Key。金鑰會加密保存在 Zotero 的認證儲存空間中。

zotseek-pref-cloudReplaceApiKeyStopsBrief = 更換成功后，當前簡報任務會停止。

zotseek-pref-cloudConsentCustomTitle = ZotSeek · 啟用自定義云端模型

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · 確認新的云端網址

zotseek-pref-cloudConsentNewEndpointMessage =
    服務網址已更換。繼續后，ZotSeek 會將 API Key、索引文本以及語義、混合搜索的查詢詞發送到新網址：

    { $endpoint }

    ZotSeek 無法核實該服務如何處理資料。連接測試只使用固定測試文本，服務供應商可能收費。

zotseek-pref-cloudConsentContinue = 同意并繼續

zotseek-indexing-cloudCostTitle = ZotSeek · 云端索引費用提醒

zotseek-indexing-cloudCostMessage = 如果這次更新需要計算向量，ZotSeek 會把相關索引文本發送給{ $provider }，可能產生費用。

zotseek-indexing-cloudCostContinue = 繼續更新

zotseek-search-serverNeedsConfiguration = Local Server 尚未設定。請到「設置 → 模型」完成設定，或切換到「僅關鍵詞」。

zotseek-search-cloudUnavailable = 搜索失敗。云端服務暫時不可用，請稍后再試一次。

zotseek-search-cloudCredentialError = 搜索失敗。請到 ZotSeek 設置檢查云端 API Key 和權限。

zotseek-search-failedTryAgain = 搜索失敗，請再試一次。

zotseek-search-located = 已在文獻庫中定位 { $found } 個項目。

zotseek-search-locatedWithMissing = 已在文獻庫中定位 { $found } 個項目，另有 { $missing } 個項目找不到。

zotseek-export-statusReasons = 已跳過：{ $reasons }。

zotseek-indexing-collectionReadFailed = 無法讀取合集「{ $name }」，請稍后再試。

zotseek-indexing-collectionsReadFailed = 無法讀取所選的 { $count } 個合集，請稍后再試。

zotseek-indexing-scopeCollection = 「{ $name }」

zotseek-indexing-configChangeChunkReason = · 偵測到分塊上限已提高

zotseek-indexing-configChangeReason = · 偵測到索引設定已變化

zotseek-indexing-configChangeMixed = { $scope }中有 { $rebuild } 個項目需要重新處理，另有 { $reuse } 個可沿用已有索引。

zotseek-indexing-configChangeReprocess = { $scope }中有 { $rebuild } 個項目需要重新處理。

zotseek-indexing-configChangeReuse = { $scope }中有 { $reuse } 個項目可沿用已有索引，無需重新處理。

zotseek-indexing-configChangeFollowup = 點選「檢查并更新索引」后，ZotSeek 還會為新增項目更新索引，并移除已刪除或設為排除的項目所對應的索引紀錄。

zotseek-indexing-strategyUpdateSelected = 你選中的項目中，有 { $count } 個使用舊版分塊策略，可以更新索引。

zotseek-indexing-strategyUpdatePreserve = ZotSeek 會逐條處理，成功后才替換舊索引。舊索引在更新前仍可搜索。PDF 內容缺失時不會覆蓋舊索引。

zotseek-indexing-resultChecked = 已檢查 { $count } 個項目

zotseek-indexing-resultNew = 新建索引　{ $count } 個項目

zotseek-indexing-resultUpdated = 更新已有索引　{ $count } 個項目

zotseek-indexing-resultRemoved = 移除索引紀錄　{ $count } 條

zotseek-indexing-resultFailed = 處理失敗　{ $count } 個項目

zotseek-indexing-resultExcludedBooks = { $count } 本書因當前索引設定被排除。

zotseek-indexing-truncationAdvice = 如需收錄更多內容，可提高分塊上限再更新索引。

zotseek-indexing-incompleteTitle = { $count } 個項目未完成索引

zotseek-indexing-reasonSeparator = { "，" }

zotseek-indexing-failureCount = { $reason } { $count } 個

zotseek-indexing-failure-no-text = 未提取到可用文字

zotseek-indexing-failure-embedding = 向量計算失敗

zotseek-indexing-failure-storage = 保存索引失敗

zotseek-indexing-failure-preserved = 保留舊索引

zotseek-indexing-failure-other = 索引未完成

zotseek-pref-indexActivity =
    .label = 活動日志

zotseek-indexing-activityTitle = ZotSeek · 活動日志

zotseek-indexing-activityOpenTask = 查看日志

zotseek-indexing-activityEmpty = 暫無近期索引任務。

zotseek-indexing-activityReadError = 無法打開活動日志。

zotseek-indexing-activitySaved = 索引已保存或更新

zotseek-indexing-activityPartialHistory = 部分歷史記錄無法讀取。
zotseek-indexing-activityStatusCompleted = 已完成
zotseek-indexing-activityStatusIssues = 已結束 · { $count } 個未完成
zotseek-indexing-activityStatusPaused = 已暫停
zotseek-indexing-activityStatusInterrupted = 已中斷
zotseek-indexing-activityStatusUnchanged = 無變化
zotseek-indexing-activityCountChecked = 檢查
zotseek-indexing-activityCountNew = 新建
zotseek-indexing-activityCountUpdated = 更新
zotseek-indexing-activityCountUnchanged = 未變化
zotseek-indexing-activityCountFailed = 未完成
zotseek-indexing-activityCountRemoved = 移除索引
zotseek-indexing-activityItemNew = 已新建索引
zotseek-indexing-activityItemUpdated = 已更新索引

zotseek-indexing-activityInterrupted = 索引任務中斷。

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = 檢查 { $checked } 個項目，保存或更新 { $saved } 個，失敗 { $failed } 個，移除 { $removed } 條索引紀錄。

zotseek-indexing-activityKind-update = 更新索引

zotseek-indexing-activityKind-rebuild = 重建索引

zotseek-indexing-activityKind-startup = 啟動索引檢查

zotseek-indexing-activityKind-strategy = 更新分塊策略
zotseek-indexing-activityScopeUser = 我的文獻庫
zotseek-indexing-activityScopeAll = 所有文獻庫（個人與群組）
zotseek-indexing-activityScopeLibrary = 文獻庫
zotseek-indexing-activityScopeItems = 所選項目
zotseek-indexing-activityScopeCollection = 分類
zotseek-indexing-activityScopeNamedCollection = 分類「{ $name }」
zotseek-indexing-activityScopeCollections = 所選分類（{ $count } 個）

zotseek-indexing-removeConfirmTitle = 移除 ZotSeek 索引

zotseek-indexing-removeConfirmButton = 移除索引

zotseek-indexing-removeConfirmMessage = 所選 { $selected } 個項目中，有 { $indexed } 個已建立索引。將移除這 { $indexed } 個項目在所有模型下的 ZotSeek 索引。

zotseek-indexing-removeResult = 已移除索引　{ $count } 個項目

zotseek-indexing-removeNotIndexed = 原本沒有索引　{ $count } 個項目

zotseek-pref-purgeOrphansTitle = 清理孤立索引

zotseek-pref-purgeOrphansConfirm = 清理

zotseek-pref-purgeOrphansMessage = 將永久刪除 { $count } 條找不到對應文獻的 ZotSeek 索引紀錄。

zotseek-pref-purgeOrphansResult = 已清理 { $count } 條孤立索引紀錄。

zotseek-pref-purgeOrphansError = 無法清理孤立索引。

zotseek-pref-compactionError = 無法壓縮資料庫，請稍后再試。

zotseek-pref-compactionResult = 從 { $before } MB 壓縮到 { $after } MB，釋放 { $saved } MB。

zotseek-pref-modelBuildCloudTitle = ZotSeek · 為云端模型建立索引

zotseek-pref-modelBuildLocalTitle = ZotSeek · 為本地模型建立索引

zotseek-pref-modelFillCloudTitle = ZotSeek · 補齊云端模型索引

zotseek-pref-modelFillLocalTitle = ZotSeek · 補齊本地模型索引

zotseek-pref-modelBuildCloud = 用云端建立索引

zotseek-pref-modelBuildLocal = 建立索引

zotseek-pref-modelFillCloud = 用云端補齊索引

zotseek-pref-modelFillLocal = 補齊索引

zotseek-pref-modelBuildLater = 暫不建立

zotseek-pref-modelFillLater = 暫不補齊

zotseek-pref-modelCoveragePreserve = 已切換到新模型，舊模型的索引會保留。

zotseek-pref-modelCoverageEmpty = 偵測到已索引的 { $total } 篇文獻中，還沒有新模型的索引。

zotseek-pref-modelCoveragePartial = 偵測到已索引的 { $total } 篇文獻中，還有 { $missing } 篇缺少新模型的索引。

zotseek-pref-modelCoverageBuild = ZotSeek 會在后臺為其中符合目前設定的文獻建立索引。

zotseek-pref-modelCoverageFill = ZotSeek 會在后臺為其中符合目前設定的文獻補齊索引。

zotseek-pref-modelCoverageCloud = ZotSeek 會在后臺把需要處理的索引文本發送給{ $provider }，可能產生費用。

zotseek-pref-modelCoverageStartError = 無法啟動索引，請重新打開 ZotSeek 設置后再試。

zotseek-pref-removeModel = 移除模型

zotseek-pref-removeModelMessage =
    移除{ $model }會刪除以下兩項。

    · 已下載的模型文件
    · 所有文獻庫中由該模型建立的 ZotSeek 索引

zotseek-indexing-similarUnindexedTitle = ZotSeek · 項目未索引

zotseek-indexing-similarUnindexedMessage =
    「{ $title }」在當前模型下還沒有索引。

    為這篇文獻建立索引后，ZotSeek 會繼續查找相似文獻。

zotseek-indexing-similarIndexNow = 現在索引

zotseek-indexing-similarCloud = 建立索引時，ZotSeek 會把需要計算向量的文本發送給{ $provider }，可能產生費用。

zotseek-brief-existing-note-continue = 繼續

zotseek-brief-generation-confirm-count = 本次將為 { $count } 篇文獻生成簡報。

zotseek-brief-generation-confirm-with-notes = 本次將為 { $count } 篇文獻生成簡報，其中 { $notes } 篇已有普通閱讀筆記。

zotseek-brief-generation-confirm-details =
    本次會把標題、摘要和 PDF 頁文本發送至{ $provider }（模型：{ $model }）。預計輸入約 { $inputTokens } tokens，單次輸出上限 { $outputTokens } tokens，預計至少 { $requests } 次請求。

    BYOK 賬戶可能產生費用，實際費用以服務供應商賬單為準。

zotseek-pref-brief-test-confirm = 開始測試

zotseek-pref-brief-reset-confirm = 恢復內置提示詞

zotseek-brief-summary-with-cancelled = 已生成 { $success } 篇，失敗 { $failed } 篇，跳過 { $skipped } 篇，取消 { $cancelled } 篇。

zotseek-brief-usage-detail-line = { $details }。

zotseek-brief-usage-none = 服務供應商未返回 Token 用量。費用以服務供應商賬單為準。

zotseek-brief-cannot-start-title = ZotSeek · 生成文獻簡報

zotseek-pref-cloudApiKeyAccept = 確定

zotseek-pref-cloudEndpointApprovalRequired = 請先在 ZotSeek 設定中確認目前雲端服務的網址。
