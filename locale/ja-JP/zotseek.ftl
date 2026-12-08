# ZotSeek Japanese localization


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = ローカルサーバー（{ $model }）
zotseek-pref-localServerState = ローカルサーバー（{ $state }）
zotseek-pref-cloudSlotReady = クラウド（{ $model }）
zotseek-pref-cloudSlotSetup = クラウド（設定が必要）
zotseek-pref-cloudTitle = クラウドモデル
zotseek-pref-cloudDesc = BYOK のクラウド Embedding サービスを設定します。インデックス対象の内容とセマンティック検索クエリはクラウド事業者に送信されます。ZotSeek-U は料金を請求せず、手数料も受け取りません。インデックス作成と検索にはインターネット接続が必要で、事業者の API 利用枠を消費し、料金が発生する場合があります。詳しくはクラウド事業者の料金資料を確認してください。
zotseek-pref-cloudProvider = プロバイダー
zotseek-pref-cloudProviderChoiceTitle = クラウドプロバイダーを選択
zotseek-pref-cloudProviderChoiceMessage = クラウド埋め込みに使用するプロバイダーを選択してください。続いて、送信されるデータについて説明します。
zotseek-pref-cloudProviderCustomOption = カスタム（OpenAI 互換）
zotseek-pref-cloudSetupCustom = サーバー URL、モデル、ベクトルの次元、最大入力トークン数を入力し、もう一度 Cloud を選択してください。
zotseek-pref-cloudBaseUrl = ベース URL
zotseek-pref-cloudModel = モデル
zotseek-pref-cloudDimensions = 次元数
zotseek-pref-cloudAdvanced = モデルの詳細パラメーター
zotseek-pref-cloudMaxInputTokens = 入力トークン数の上限
zotseek-pref-cloudRecommendedChunkTokens = チャンクあたりの推奨トークン数
zotseek-pref-cloudQueryParameter = 検索の詳細パラメーター（任意）
zotseek-pref-cloudIndexParameter = インデックス作成の詳細パラメーター（任意）
zotseek-pref-cloudBatchSize = バッチあたりの最大入力件数
zotseek-pref-cloudResetSettings = 既定の設定に戻す
zotseek-pref-cloudApiKey = API キー
zotseek-pref-cloudApiKeyMissing = 未設定
zotseek-pref-cloudSetApiKey =
    .label = 設定・変更
zotseek-pref-cloudRemoveApiKey =
    .label = 削除
zotseek-pref-cloudTest =
    .label = 接続テスト
zotseek-pref-cloudAutoIndex =
    .label = Cloud モデル使用時に、Zotero 起動時のインデックス自動メンテナンスを許可
zotseek-pref-cloudAutoIndexDesc = 既定では無効です。全体の自動メンテナンスも有効にする必要があります。
zotseek-pref-cloudConnectionVerified = 接続を確認しました。
zotseek-pref-cloudConnectionNotVerified = 接続が未確認です。クラウドを選択する前に、API キーを設定して接続テストを実行してください。
zotseek-pref-cloudTesting = 固定のテスト文で接続を確認しています。このリクエストには、プロバイダーから少額の料金が請求されることがあります。
zotseek-pref-cloudTestFailed = 接続テストに失敗しました：{ $error }
zotseek-pref-cloudInvalidConfig = クラウドの設定が正しくありません：{ $error }
zotseek-pref-cloudSecureStorageError = 認証情報を安全に保存できませんでした：{ $error }
zotseek-pref-cloudApiKeyPromptTitle = クラウドの API キーを設定
zotseek-pref-cloudApiKeyPromptMessage = { $provider } の API キーを貼り付けてください。キーは Zotero の安全な認証情報ストレージに暗号化して保存され、環境設定、設定ファイル、ログには書き込まれません。
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · クラウド API キーを削除
zotseek-pref-cloudRemoveApiKeyMessage =
    このコンピューターに保存したクラウド API キーを削除します。

    クラウドモデルを使用中の場合のみ、内蔵の E5 に切り替わります。既存のクラウドインデックスは保持されます。

    進行中の文献ブリーフ作成は中止されます。
zotseek-pref-cloudConsentTitle = ZotSeek · クラウドモデルを有効化
zotseek-pref-cloudConsentMessage =
    ZotSeek は、インデックス用テキストとセマンティック・ハイブリッド検索のクエリを { $provider } に送信します。

    ご自身の API キーが必要です。料金は { $provider } によって請求される場合があります。ZotSeek は料金を請求しません。接続テストは固定テキストのみを送り、少額の料金が発生する場合があります。
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek は API キー、インデックス用テキスト、セマンティック・ハイブリッド検索のクエリを次の URL に送信します。

    { $endpoint }

    ZotSeek はサービスのデータ処理を確認できません。接続テストは固定テキストのみを使用し、料金が発生する場合があります。
zotseek-pref-cloudRegion = Bailian のリージョン
zotseek-pref-cloudRegionCn = 中国本土
zotseek-pref-cloudRegionIntl = 国際
zotseek-pref-cloudCustomWarning = ここで設定するエンドポイント、モデル、次元数はご自身で確認してください。ZotSeek はこのアドレスに API キーとインデックス対象の内容を送信します。
zotseek-pref-cloudUnconfigured = クラウドモデルが設定されていません。一覧からモデルを選択してください。
zotseek-pref-cloudRebuildTitle = 残りの文献をクラウドモデルでインデックス化しますか？
zotseek-pref-cloudRebuildMessage = 対象となる { $count } 件の文献の内容を設定済みのクラウドプロバイダーに送信します。利用料金が発生する場合があります。続行しますか？
zotseek-pref-modelBackfillTitle = 現在のモデルで残りの文献を索引しますか？
zotseek-pref-modelBackfillMessage = このモデルで索引済みの文献は { $total } 件中 { $covered } 件です。残りの { $missing } 件をバックグラウンドで索引しますか？処理中も Zotero を使用できます。
## Context menu items
zotseek-menu-findSimilar = 類似文献を検索
zotseek-menu-openZotSeek = ZotSeekを開く…
zotseek-menu-indexSelected = 選択した項目を確認して更新
zotseek-menu-indexCollection = 現在のコレクションを確認して更新
zotseek-menu-updateLibrary = インデックスを確認して更新
zotseek-menu-removeFromIndex = ZotSeekのインデックスから削除
zotseek-menu-findRelated = 関連文献を検索

## Toolbar
zotseek-toolbar-openZotSeek = ZotSeek-Uを開く
zotseek-toolbar-findSimilar = 類似文献を検索

## Preference pane
zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = インデックス統計
zotseek-pref-papersIndexed = インデックス済み文献
zotseek-pref-totalChunks = チャンク数
zotseek-pref-storageUsed = 使用ストレージ
zotseek-pref-model = モデル:
zotseek-pref-avg = 平均:
zotseek-pref-chunksPerPaper = チャンク/文献
zotseek-pref-lastIndexed = 最終インデックス作成:
zotseek-pref-refreshStats =
    .label = 統計を更新
zotseek-pref-compactDatabase =
    .label = データベースを圧縮
zotseek-pref-autoCompact =
    .label = Zoteroがアイドル状態のとき自動的に圧縮
zotseek-pref-autoCompactDesc = Zotero 10以降が必要です。回収できる空き容量が十分で、インデックス作成中でない場合のみ実行します。
zotseek-pref-indexModeMismatch = インデックスモードの不一致
zotseek-pref-indexModeMismatchDesc = 既存のインデックスは「{ $indexedMode }」で作成されました。現在の設定は「{ $currentMode }」です。
zotseek-pref-indexModeMismatchAction = 下の「インデックスを確認して更新」を押して、{ $currentMode }モードで既存のインデックスを更新します。
zotseek-pref-indexingMode = インデックスモード
zotseek-pref-abstractOnly = 要旨のみ
zotseek-pref-abstractOnlyMenu =
    .label = 要旨のみ（高速）
zotseek-pref-abstractSpeed = 高速 · 文献あたり約1チャンク
zotseek-pref-abstractDesc = タイトル、要旨、# で始まらないタグをインデックス化します。
zotseek-pref-notes = メタデータ + ノート
zotseek-pref-notesMenu =
    .label = メタデータ + ノート（PDF処理なし）
zotseek-pref-notesSpeed = 集中的 · PDF処理なし
zotseek-pref-notesDesc = 同じメタデータと子ノートをインデックス化します。
zotseek-pref-fullPaper = 論文全文
zotseek-pref-fullPaperMenu =
    .label = 論文全文（より詳細）
zotseek-pref-fullSpeed = 詳細 · 要旨 + ノート + PDF
zotseek-pref-fullDesc = 同じメタデータ、子ノート、ページ番号付きのPDF全文をインデックス化します。
zotseek-pref-mcpServer = AIエージェントアクセス
zotseek-pref-mcpServerLabel =
    .label = AIエージェントがライブラリを読み取り、アイテムのインデックスを管理することを許可（ローカルMCPサーバー）
zotseek-pref-mcpServerDesc = ローカルクライアントによるメタデータ、ノート、PDF の読み取り、指定したアイテムの ZotSeek インデックスの更新、REST 経由での OCR バックアップ添付ファイルの保存を許可します。クラウド埋め込みでは、設定済みのプロバイダーにテキストが送信されます。
zotseek-pref-mcpServerUrl = 接続先:
zotseek-pref-mcpServerWarning = ZoteroのローカルHTTPサーバーが無効です。設定 → 詳細設定で「このコンピューター上の他のアプリケーションによるZoteroとの通信を許可」を有効にしてください。
zotseek-pref-autoIndexing = 自動メンテナンス
zotseek-pref-autoIndexLabel =
    .label = Zoteroの起動時にインデックスを確認して更新
zotseek-pref-autoIndexDesc = 起動時に選択したライブラリ範囲を確認し、追加・変更された項目を更新します。Zoteroから削除された項目やインデックス規則で除外された項目のレコードを削除し、右下に進捗を表示します。
zotseek-pref-checkNowResult = { $checked }件を確認、{ $changed }件を更新、{ $removed }件のインデックスレコードを削除しました。
zotseek-indexing-noteUpdate = { $count }件の項目のノートを更新中…
zotseek-indexing-noteUpdateComplete = { $count }件の項目のノートを更新しました
zotseek-pref-indexScope = インデックス範囲
zotseek-pref-indexScopeUser =
 .label = マイライブラリ
zotseek-pref-indexScopeAll =
 .label = すべてのライブラリ
zotseek-pref-indexScopeDesc = この範囲は、手動の「インデックスを確認して更新」と起動時の自動メンテナンスに適用されます。
zotseek-pref-searchSettings = 検索設定
zotseek-pref-resultsToShow = 表示する結果数
zotseek-pref-resultsToShowDesc = 表示する一致件数（5～100）
zotseek-pref-minSimilarity = 最小類似度
zotseek-pref-minSimilarityDesc = % — 品質の低い一致を除外（0～100）
zotseek-pref-defaultSearchMode = デフォルトの検索モード
zotseek-pref-defaultSearchModeDesc = デフォルトの検索モードを変更します。
zotseek-pref-advancedSettings = 詳細設定
zotseek-pref-modelInputSettings = チャンク分割とモデル入力
zotseek-pref-modelOptionalHint = （選択時に設定）
zotseek-pref-maxTokens = チャンクあたりの最大トークン数
zotseek-pref-maxTokensDesc = 任意のユーザー設定値。最終的な上限はアクティブなモデルポリシーが適用します
zotseek-pref-modelInputPolicy = 上限: { $limit } · 推奨: { $recommended }
zotseek-pref-modelInputUnknown = サーバー管理
zotseek-pref-modelInputPrefixRequired = 必須
zotseek-pref-modelInputPrefixNone = なし
zotseek-pref-modelStatusBundled = 組み込み
zotseek-pref-modelStatusInstalled = インストール済み
zotseek-pref-modelStatusDownload = ダウンロードが必要 · 約{ $size } MB
zotseek-pref-modelMultilingual = 多言語
zotseek-modelDownloadChoiceTitle = ZotSeek · ローカルモデルをインストール
zotseek-modelDownloadChoiceMessage =
    { $model } は未インストールです。自動ダウンロードでは Hugging Face から約 { $size } MB のモデルファイルをこのコンピューターに保存します。

    ダウンロード時に Zotero ライブラリの内容は送信されません。
zotseek-modelDownloadAutomatic = 自動ダウンロード（推奨）
zotseek-modelDownloadManual = 手動ダウンロード
zotseek-modelDownloadCancel = キャンセル
zotseek-modelDownloadManualTitle = モデルを手動でダウンロード
zotseek-modelDownloadManualMessage = 公式モデルページから必要なファイルをダウンロードし、一覧のサブディレクトリ構成を保ったままインストール場所の下に保存してください。

    モデル: { $model }
    公式ページ: { $page }

    必要なファイル:
    { $files }

    インストール場所:
    { $path }
zotseek-modelDownloadOpenPage = モデルページを開く
zotseek-modelDownloadOpenLocation = インストール場所を開く
zotseek-modelDownloadClose = 閉じる
zotseek-modelDownloadStarting = { $model }をダウンロード中…
zotseek-modelDownloadProgress = { $model }をダウンロード中: ファイル{ $done }/{ $total }
zotseek-modelDownloadFailed = モデル操作に失敗しました: { $error }
zotseek-modelDownloadRevealFailedTitle = インストール場所を開けませんでした
zotseek-modelDownloadRevealFailedMessage = ZotSeekはモデルのインストール場所を開けませんでした。次のパスをコピーして手動で開いてください:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = 推奨値を使用
zotseek-pref-serverConfigTitle = Local Server モデル
zotseek-pref-serverConfigDesc = プロファイルJSONテンプレートで固定の Local Server モデルスロットを設定します。ZotSeekは起動時に検証します。ファイルを編集し、変更を適用するにはZoteroを再起動してください。
zotseek-pref-serverConfigPath = テンプレート:
zotseek-pref-serverConfigNotLoaded = テンプレートはまだ読み込まれていません。Zoteroを再起動してください。
zotseek-pref-serverConfigLoaded = Local Server（{ $model }）が設定されています。ファイルを編集し、変更を適用するにはZoteroを再起動してください。
zotseek-pref-serverConfigNone = Local Server（NONE）: Local Server モデルが設定されていません。モデルメニューで Local Server を選択すると設定手順を確認できます。
zotseek-pref-serverConfigErrors = Local Server（UNKNOWN）: 設定エラー{ $errors }件。モデルID、ループバックサービスURL、ベクトル次元数、トークン予算、クエリ/文書プレフィックスを確認してください。
zotseek-pref-serverModelIncomplete = Local Server モデル情報が不完全です。JSONテンプレートを設定し、Zoteroを再起動してください。
zotseek-serverConfigRequiredTitle = Local Server を設定
zotseek-serverConfigRequiredMessage =
    Local Server を選択しました。設定が完了するまでインデックス作成とセマンティック検索は使えません。キーワード検索は引き続き利用できます。

    { $guidance }

    設定ファイル：{ $path }
zotseek-serverConfigMissingEntry = 設定ファイルの model フィールドを入力して保存し、Zotero を再起動してください。
zotseek-serverConfigInvalidEntry = テンプレートに設定エラーが{ $errors }件あります。テンプレートの例を使い、モデルID、ループバックサービスURL、ベクトル次元数、トークン予算、クエリ/文書プレフィックスを完成させてください。
zotseek-serverConfigOpenLocation = ファイルの場所を開く
    .label = ファイルの場所を開く
zotseek-serverConfigClose = 閉じる
zotseek-serverConfigRevealFailedTitle = ファイルの場所を開けませんでした
zotseek-serverConfigRevealFailedMessage = ZotSeekは設定ファイルの場所を開けませんでした。次のパスをコピーして手動で開いてください:

    { $path }
zotseek-pref-maxChunks = 文献あたりの最大チャンク数
zotseek-pref-maxChunksDesc = 長い文書の上限（1～200）
zotseek-pref-excludeBooks =
    .label = 書籍をインデックスから除外
zotseek-pref-excludeBooksDesc = 書籍はインデックス化されません。書籍の既存のZotSeek-Uインデックスは、次回のインデックス確認時に削除されます。
zotseek-pref-excludeTag = 除外タグ
zotseek-pref-excludeTagDesc = このタグを持つ項目はインデックス化されません。一致する項目の既存ZotSeek-Uインデックスは、次回の確認時に削除されます。無効にするには空欄にしてください。
zotseek-pref-actions = 操作
zotseek-pref-maintenanceRepair = メンテナンスと修復
zotseek-pref-updateIndex =
    .label = インデックスを確認して更新
zotseek-pref-recommended = ✓ 推奨
zotseek-pref-updateIndexDesc = 不足している項目を追加し、メタデータ・ノート・インデックス設定が変更された項目を更新します。変更のない項目はスキップし、Zoteroから削除された項目やインデックス規則で除外された項目のレコードを削除します。インデックス設定の変更により既存項目を再計算する場合があります。
zotseek-pref-rebuildIndex =
    .label = インデックスを再構築
zotseek-pref-rebuildIndexDesc = 現在のモデルのインデックスを再構築します。削除と再構築の範囲、および手動で追加した OCR への影響を確認できます。
zotseek-pref-clearIndex =
    .label = インデックスを消去
zotseek-pref-dangerZone = 危険な操作
zotseek-pref-destructive = ⚠ 破壊的操作
zotseek-pref-clearIndexDesc = データベースからすべての埋め込みを削除します。その後、再度インデックス化が必要です。
zotseek-pref-about = 情報
zotseek-pref-version = バージョン：
zotseek-pref-githubRepo =
    .value = GitHub リポジトリ
zotseek-pref-modelLine = モデル: { $model }
zotseek-pref-avgLine = 平均: { $avg }チャンク/文献
zotseek-pref-lastIndexedLine = 最終インデックス作成: { $date }
zotseek-pref-compacted = データベースを圧縮しました
zotseek-pref-compactionFailed = データベースの圧縮に失敗しました
zotseek-pref-healthHeader = データベースの状態
zotseek-pref-healthOrphans = 未解決の埋め込み: { $count }
zotseek-pref-healthOrphansDesc = 現在のライブラリで元の項目と照合できない埋め込みです。削除すると空き容量を確保できますが、元に戻せません。
zotseek-pref-healthPurgeOrphans =
    .label = 未解決データを削除
zotseek-pref-healthPurgeConfirmTitle = 未解決の埋め込みを削除
zotseek-pref-healthPurgeConfirmMsg = 現在のZoteroライブラリに見つからない項目の埋め込みを完全に削除します。続行しますか？
zotseek-pref-healthPurgeDoneTitle = 未解決データを削除しました
zotseek-pref-healthPurgeDoneMsg = 未解決のエントリを{ $count }件削除しました。
zotseek-pref-healthPurgeFailedTitle = 削除に失敗しました
zotseek-pref-modelCoverageNoItems = まだインデックス化されたアイテムはありません。
zotseek-pref-modelCoverage = 使用中のモデルで検索可能なアイテム：{ $total } 件中 { $covered } 件
zotseek-pref-modelServerEntry = ローカルサーバー（{ $model }）· { $dimensions } 次元 · { $url }
zotseek-pref-modelIndexStats = アイテム { $items } 件 · チャンク { $chunks } 件 · { $size }
zotseek-pref-modelNotIndexed = 未インデックス
zotseek-pref-modelConfiguredInJson = JSON で設定済み
zotseek-pref-modelServerEditHint = この項目を変更するには、サーバーモデルのテンプレートを編集して Zotero を再起動してください。
zotseek-pref-modelBundledRemovalHint = この組み込みモデルは ZotSeek に含まれており、削除できません。
zotseek-pref-modelActiveRemovalHint = 使用中のモデルを削除するには、先に別のモデルへ切り替えてください。
zotseek-pref-modelTemplate = テンプレート
zotseek-pref-modelActive = 使用中
zotseek-pref-manageModelsNote = 「削除」を選ぶと、インストール済みのローカルモデルとその埋め込みが削除されます。ローカルサーバーのモデルは JSON テンプレートで管理します。クラウドモデルは下の欄で設定できます。
zotseek-pref-modelSwitchIndexing = モデルを切り替える前に、現在のインデックス作成を完了するか中止してください。
zotseek-pref-compactDatabaseReclaim =
    .label = データベースを最適化（{ $size } 解放可能）
zotseek-pref-excludeTagPlaceholder =
    .placeholder = タグ名を入力

## Search dialog
zotseek-search-search =
    .value = 検索:
zotseek-search-placeholder =
    .placeholder = 検索語を入力（入力中に自動検索）… | 例：育児ストレスの高さと親子間脳同期の低さに関連する文献
zotseek-search-addQuery =
    .label = +
    .tooltiptext = AND/OR結合用の検索語を追加
zotseek-search-searchBtn =
    .label = 検索
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = 使用:
zotseek-search-minimum =
    .label = 最小
zotseek-search-product =
    .label = 積
zotseek-search-average =
    .label = 平均
zotseek-search-andDesc =
    .value = — 両方の検索語に一致する結果
zotseek-search-query2 =
    .value = 検索語2:
zotseek-search-query3 =
    .value = 検索語3:
zotseek-search-query4 =
    .value = 検索語4:
zotseek-search-enterQuery = 検索語{ $n }を入力…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = この検索語を削除
zotseek-search-mode =
    .value = モード:
zotseek-search-modeHybrid =
    .label = 🔗 ハイブリッド（推奨）
zotseek-search-modeSemantic =
    .label = 🧠 セマンティックのみ
zotseek-search-modeKeyword =
    .label = 🔤 キーワードのみ
zotseek-search-modeDesc =
    .value = 一致方式: 🔗 両方の検索 · 🧠 AI一致 · 🔤 キーワード一致
zotseek-search-results =
    .value = 結果:
zotseek-search-bySection = セクション別
zotseek-search-byLocation = 場所別（正確なページと段落）
zotseek-search-settings =
    .label = ⚙ 設定
    .tooltiptext = ZotSeekの設定を開く
zotseek-search-openSelected =
    .label = 選択項目を開く
zotseek-search-close =
    .label = 閉じる
zotseek-search-initializing = 検索を初期化中…
zotseek-search-hybrid = ハイブリッド
zotseek-search-semantic = セマンティック
zotseek-search-keyword = キーワード
zotseek-search-loadingModel = AIモデルを読み込み中（初回は時間がかかる場合があります）…
zotseek-search-finding = { $mode }検索: 項目を検索中…
zotseek-search-findingMulti = { $mode }検索（{ $op }）: 項目を検索中…
zotseek-search-noItemsFound = 項目が見つかりません
zotseek-search-showInLibrary = ライブラリで表示
zotseek-search-showItemsInLibrary = ライブラリで{ $count }件を表示
zotseek-search-addToCollection = コレクションに追加
zotseek-search-noCollections = コレクションなし
zotseek-search-moreCollections = …ほか{ $count }件
zotseek-search-foundItems = { $count }件の項目が見つかりました
zotseek-search-foundItemsFromMatches = { $matches }件の一致から{ $count }件の項目が見つかりました
zotseek-search-foundItemsQuery = { $count }件の項目が見つかりました（{ $query }）
zotseek-search-searching = 検索中…
zotseek-search-searchLabel = 検索
zotseek-search-searchingMoment = まもなく検索します…
zotseek-search-queryTooShort = CJK文字は2文字以上、それ以外は3文字以上入力してください
zotseek-search-failed = 検索に失敗しました: { $error }
zotseek-search-noItemsMatchingAll = すべての検索語に一致する項目が見つかりません
zotseek-search-matchBoth = — 両方の検索語に一致する結果
zotseek-search-matchAll = — すべての検索語に一致する結果
zotseek-search-matchAny = — いずれかの検索語に一致する結果

## Results table columns
zotseek-column-match = 一致度
zotseek-column-title = タイトル
zotseek-column-authors = 著者
zotseek-column-year = 年
zotseek-column-location = 場所
zotseek-column-section = セクション

## Source labels
zotseek-source-abstract = 要旨
zotseek-source-fulltext = 全文
zotseek-source-title = タイトル
zotseek-source-methods = 方法
zotseek-source-results = 結果
zotseek-source-content = 内容
zotseek-source-note = ノート
zotseek-search-hybrid-menuitem =
    .label = 🔗 ハイブリッド（推奨）
zotseek-search-semantic-menuitem =
    .label = 🧠 セマンティックのみ
zotseek-search-keyword-menuitem =
    .label = 🔤 キーワードのみ

## Similar documents dialog
zotseek-similar-title =
    .title = 類似文献を検索
zotseek-similar-similarTo = 類似対象:{ " " }
zotseek-similar-loading = 読み込み中…
zotseek-similar-openSelected =
    .label = 選択項目を開く
zotseek-similar-close =
    .label = 閉じる
zotseek-similar-initFailed = 初期化に失敗しました: { $error }
zotseek-similar-noSource = 元の文献が選択されていません
zotseek-similar-itemNotInLocalLibrary = このアイテムはローカルの Zotero ライブラリにありません。
zotseek-similar-finding = 類似文献を検索中…
zotseek-similar-loadingModel = AIモデルを読み込み中…
zotseek-similar-searching = 検索中…
zotseek-similar-noResults = 類似文献が見つかりません
zotseek-similar-found = 類似文献が{ $count }件見つかりました
zotseek-similar-searchFailed = 検索に失敗しました: { $error }

## Indexing progress
zotseek-indexing-title = ZotSeekのインデックス作成
zotseek-indexing-clearTitle = ZotSeekインデックスを消去
zotseek-indexing-clearConfirmTitle = ZotSeekインデックスを消去
zotseek-indexing-clearConfirmMsg =
    · すべてのライブラリとモデルの ZotSeek インデックスを消去します。
    ZotSeek で再び検索するには、インデックスを作り直してください。

    Zotero の文献、PDF、ノート、OCR キャッシュは保持されます。
zotseek-indexing-clearConfirmButton = インデックスを消去
zotseek-indexing-initStorage = ストレージを初期化中…
zotseek-indexing-deletingAll = すべての埋め込みを削除中…
zotseek-indexing-clearedSuccess = インデックスを消去しました！
zotseek-indexing-clearedMsg = インデックスを消去しました。

    これでライブラリを再度インデックス化できます。
zotseek-indexing-rebuildTitle = ZotSeekインデックスを再構築
zotseek-indexing-rebuildConfirmTitle = ZotSeekインデックスを再構築
zotseek-indexing-rebuildConfirmMsg = 現在のモデルのインデックスを、個人およびグループの全ライブラリから削除します。その後、{ $scope }の約 { $count } 件を再構築します。他のモデルのインデックスは保持します。
zotseek-indexing-rebuildOcrNotice = 全文モードの再構築では既定で PDF ファイルから読み取ります。手動で用意した OCR キャッシュからインデックス化した文章は、キャッシュやバックアップが残っていても ZotSeek の検索結果から消える場合があります。
zotseek-indexing-rebuildConfirmButton = インデックスを再構築
zotseek-indexing-strategyUpdateTitle = ZotSeek · インデックスの分割方式が更新されました
zotseek-indexing-strategyUpdateMessage = { $scope }の { $count } 件が古い分割方式を使用しており、インデックスを更新できます。
zotseek-indexing-strategyUpdateButton = インデックスを更新
zotseek-indexing-strategyUpdateCloud = 更新時に対象テキストを { $provider } に送信します。料金が発生する場合があります。
zotseek-indexing-strategyUpdateResult = { $processed } 件を処理し、{ $updated } 件を更新、{ $kept } 件の古いインデックスを保持しました。
zotseek-indexing-strategyUpdateUnavailable = 現在の範囲に更新できる古いインデックスはありません。
zotseek-indexing-strategyUpdateBlocked =
    · 古いインデックスがあります
    インデックス処理が実行中です。しばらくしてからお試しください。
zotseek-indexing-rebuildingTitle = ZotSeekインデックスを再構築中
zotseek-indexing-clearingExisting = 既存のインデックスを消去中…
zotseek-indexing-existingCleared = ✓ 現在のモデルのインデックスを消去しました
zotseek-indexing-loading = 読み込み中…
zotseek-indexing-alreadyInProgress = インデックス処理が実行中です。完了してからもう一度お試しください。
zotseek-indexing-selectItems = インデックス化する項目を選択してください。
zotseek-indexing-selectCollection = 先にコレクションを選択してください。

    （左側のサイドバーでコレクションをクリック）
zotseek-indexing-emptyCollection = コレクション「{ $name }」に文献がありません。
zotseek-indexing-emptyCollections = 選択した { $count } 件のコレクションに文献がありません。
zotseek-indexing-updateTitle = ZotSeek - インデックスを確認して更新
zotseek-indexing-updateConfirmMsg = { $scope }のインデックスを確認して更新しますか？ZotSeekは不足している項目を追加し、メタデータ・ノート・インデックス設定が変更された項目を更新します。変更のない項目はスキップし、Zoteroから削除された項目やインデックス規則で除外された項目のレコードを削除します。インデックス設定の変更により、現在の設定で既存項目を再計算する場合があります。
zotseek-indexing-updateConfirmButton = インデックスを確認して更新
zotseek-indexing-confirmCancel = キャンセル
zotseek-indexing-scopeUser = 個人ライブラリ
zotseek-indexing-scopeAll = すべてのライブラリ（個人 + グループ）
zotseek-indexing-configChangeTitle = ZotSeek · インデックス設定が変更されました
zotseek-indexing-configChangeMessage =
    { $scope }のインデックス済み項目 { $affected } 件で設定の記録を更新する必要があります。
    { $rebuildRequired ->
        [0] 今回の設定変更による埋め込みの再計算は不要です。
       *[other] 今回の設定変更により { $rebuildRequired } 件を再処理します。埋め込みを再計算する場合があります。
    }
    確認では、新規項目、内容が変更された項目、削除対象のインデックスも処理します。
zotseek-indexing-configChangeLater = 後で

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · インデックス作成を再開
zotseek-resume-message =
    · 前回の処理は途中で中断されました。

    「再開」を押すと、{ $scope }の { $count } 件を確認し、未完了または更新が必要な項目のみ処理します。

    「後で」を選ぶか閉じると、次回起動時に再度確認します。
zotseek-resume-confirm = 再開
zotseek-resume-scopeLibrary = ライブラリ
zotseek-resume-scopeUserLibrary = 個人ライブラリ
zotseek-resume-scopeCollection = 「{ $name }」コレクション
zotseek-resume-scopeCollections = 選択した{ $count }件のコレクション
zotseek-resume-scopeItems = 選択項目の範囲
zotseek-indexing-noItemsSelected = 項目が選択されていません
zotseek-indexing-removedItems = インデックスから{ $count }件を削除しました
zotseek-indexing-notInIndex = 選択した項目はインデックスにありません
zotseek-indexing-removeFailed = インデックスからの削除に失敗しました
zotseek-indexing-mode = インデックスモード: { $mode }
zotseek-indexing-checking = インデックス済みの項目を確認中…
zotseek-indexing-skippedExcluded = ✓ 除外された{ $count }件をスキップ
zotseek-indexing-skippedIndexed = ✓ インデックス済みの{ $count }件をスキップ
zotseek-indexing-allIndexed = すべての項目はすでにインデックス済みです！
zotseek-indexing-allInIndex = ✓ { $count }件はすでにインデックスにあります
zotseek-indexing-nothingToIndex = インデックス化するものはありません — すべて最新です！
zotseek-indexing-loadingModel = AIモデルを読み込み中（Transformers.js）…
zotseek-indexing-modelLoaded = ✓ AIモデルを読み込みました
zotseek-indexing-batchExtracting = バッチ{ $current }/{ $total }: テキストを抽出中…
zotseek-indexing-batchEmbedding = バッチ{ $current }/{ $total }: 埋め込みを生成中…
zotseek-indexing-batchEmbeddingChunks = バッチ{ $current }/{ $total }: チャンクを埋め込み中
zotseek-indexing-chunksFailed = ⚠ { $items }で{ $count }チャンクをスキップ
zotseek-indexing-batchSaving = バッチ{ $current }/{ $total }: チェックポイントを保存中…
zotseek-indexing-checkpoint = ✓ チェックポイント{ $current }/{ $total }: { $items }件、{ $chunks }チャンクを保存
zotseek-indexing-complete = インデックス作成完了！
zotseek-indexing-completeMode = ✓ モード: { $mode }
zotseek-indexing-completePrevious = ✓ 既存: { $count }件
zotseek-indexing-completeNew = ✓ 新規: { $count }件
zotseek-indexing-completeChunks = ✓ チャンク合計: { $count }
zotseek-indexing-completeAvg = ✓ 平均チャンク/項目: { $avg }
zotseek-indexing-completeDuration = ✓ 所要時間: { $duration }
zotseek-indexing-completeNoContent = ⚠ 内容なし: { $count }件
zotseek-indexing-truncationTitle = 一部の内容がインデックスに登録されていません
zotseek-indexing-truncationDetail = { $count } 件がチャンク数の上限を超えました。登録済みの内容は引き続き検索できます。
zotseek-indexing-completeSuccess = インデックス作成が正常に完了しました！
zotseek-indexing-cancelled = インデックス作成をキャンセルしました
zotseek-indexing-pauseAction = インデックス作成を一時停止
zotseek-indexing-pausingAction = 一時停止中…
zotseek-indexing-pauseTooltip = 現在の安全なチェックポイント後に停止し、次回のZotero起動時に再開
zotseek-indexing-paused = インデックス作成を一時停止しました。次回のZotero起動時に、この範囲の再開を提案します。
zotseek-indexing-failed = インデックス作成に失敗しました: { $error }
zotseek-indexing-clearFailed = インデックスを消去できませんでした：{ $error }
zotseek-indexing-rebuildFailed = インデックスを再構築できませんでした：{ $error }
zotseek-indexing-batchExtractingItem = バッチ { $current }/{ $total }：{ $title }
zotseek-indexing-progressItems = { $count } 件をインデックス化しています…
zotseek-indexing-progressCount = 処理済み：{ $current }/{ $total } 件
zotseek-indexing-progressEta =
    { $minutes ->
        [0] 残り時間の目安：{ $seconds } 秒
       *[other] 残り時間の目安：{ $minutes } 分 { $seconds } 秒
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = インデックス作成中: { $title }
zotseek-indexing-progressLoadingModel = モデルを読み込み中…
zotseek-indexing-allExcluded = すべての項目がインデックスから除外されています
zotseek-indexing-extracting = 抽出中…
zotseek-indexing-noContent = ✗ 内容が見つかりません
zotseek-indexing-embedding = 埋め込み中 { $current }/{ $total }…
zotseek-indexing-saving = 保存中…
zotseek-indexing-chunksIndexed = ✓ { $count }チャンクをインデックス化しました
zotseek-indexing-chunksIndexedWithFailed = ✓ { $count }チャンクをインデックス化（{ $failed }件失敗）

## Export to Collection
zotseek-export-saveAsCollection =
    .label = 結果をコレクションとして保存
zotseek-export-addToCollectionNew =
    .label = 新しいコレクション…
zotseek-export-dialogTitle =
    .title = 結果をコレクションとして保存
zotseek-export-nameLabel =
    .value = コレクション名:
zotseek-export-libraryLabel =
    .value = ライブラリ:
zotseek-export-ok =
    .label = 保存
zotseek-export-cancel =
    .label = キャンセル
zotseek-export-itemcountSimple = { $count }件 → { $destination }
zotseek-export-itemcountFiltered = 全 { $total } 件のうち { $kept } 件を「{ $destination }」に保存します。除外理由：{ $reasons }。
zotseek-export-reasonOtherLibrary = 他のライブラリに{ $count }件
zotseek-export-reasonDeleted = 削除済み{ $count }件
zotseek-export-itemcountEmpty = 追加する項目がありません。
zotseek-export-statusExported = 「{ $name }」に{ $count }件を追加しました。
zotseek-export-statusExportedSkipped = 「{ $name }」に{ $count }件を追加、{ $skipped }件をスキップしました。
zotseek-export-statusFailed = 結果をコレクションとして保存できませんでした。

## Preference group headers
zotseek-prefs-group-status = ステータス
zotseek-prefs-group-models = モデル
zotseek-prefs-group-indexing = インデックス作成
zotseek-prefs-group-search = 検索
zotseek-prefs-group-maintenance = 統合とメンテナンス
zotseek-prefs-exclusions = 除外

## Model section headers
zotseek-pref-embeddingModelTitle = 埋め込みモデル
zotseek-pref-manageModelsTitle = インストール済みモデルの管理
zotseek-indexing-cloudRebuildConfirmTitle = クラウドのインデックスを再構築しますか？
zotseek-indexing-cloudRebuildConfirmMsg = { $scope }の約 { $count } 件のインデックスを再構築します。既存のインデックスは項目ごとに処理が完了してから置き換えます。テキストは設定済みのクラウドプロバイダーに送信され、料金が発生する場合があります。
zotseek-indexing-cloudStrategyRebuildConfirmMsg = クラウドのインデックスは旧版の分割方法を使用しています。現在のモデルのインデックスを個人およびグループの全ライブラリから削除し、{ $scope }の約 { $count } 件を再構築します。テキストは設定済みのクラウドプロバイダーに送信され、料金が発生する場合があります。他のモデルのインデックスは保持します。

## 文献ブリーフ設定

zotseek-prefs-group-brief = 文献ブリーフ（実験的）
zotseek-pref-brief-title = 文献ブリーフ
zotseek-pref-brief-enabled =
    .label = 文献ブリーフを有効にする
zotseek-pref-brief-enabled-desc = 必要に応じて論文の PDF から実験的な文献ブリーフを生成します。
zotseek-pref-brief-provider = 共有プロバイダー
zotseek-pref-brief-open-cloud-settings = 認証情報を設定
zotseek-pref-brief-model = 生成モデル
zotseek-pref-brief-test = 接続をテスト
zotseek-pref-brief-create-prompts = 自分用のブリーフプロンプトを作成…
zotseek-pref-brief-create-prompts-desc = 通常論文用とレビュー・理論論文用のペアプロンプトを作成します。
zotseek-pref-brief-standard-prompt = 通常論文用プロンプト
zotseek-pref-brief-review-prompt = レビュー／理論論文用プロンプト
zotseek-pref-brief-advanced = 詳細設定
zotseek-pref-brief-import-standard = 通常論文用プロンプトをインポート…
zotseek-pref-brief-import-review = レビュープロンプトをインポート…
zotseek-pref-brief-reset-prompts = 組み込みプロンプトに戻す
zotseek-pref-brief-max-input = 最大入力トークン数
zotseek-pref-brief-max-input-desc = 生成モデルの入力予算です。
zotseek-pref-brief-max-output = 最大出力トークン数
zotseek-pref-brief-max-output-desc = 生成用に確保する出力予算です。
zotseek-pref-brief-thinking-enabled =
    .label = 拡張推論を有効にする

## 文献ブリーフプロンプトウィザード

zotseek-brief-prompt-wizard-title = 文献ブリーフプロンプトをカスタマイズ
zotseek-brief-prompt-wizard-domain-label = トピックまたは研究分野
zotseek-brief-prompt-wizard-language-label = 出力言語
zotseek-brief-prompt-wizard-habits-label = 読み方・分析の好み
zotseek-brief-prompt-wizard-location-label = プロンプトの場所
zotseek-brief-prompt-wizard-open-location = プロンプトフォルダーを開く
zotseek-brief-prompt-wizard-cancel = キャンセル

## 文献ブリーフの状態と同意

zotseek-pref-brief-prompt-bundled = 組み込み（{ $file }）
zotseek-pref-brief-prompt-time-unknown = 更新日時不明
zotseek-pref-brief-prompt-custom = カスタム（{ $file }）、更新日時 { $updated }
zotseek-pref-brief-provider-summary = プロバイダー：{ $provider } · 認証情報：{ $credential }
zotseek-pref-brief-key-configured = API キー設定済み
zotseek-pref-brief-key-missing = API キー未設定
zotseek-pref-brief-unsupported-provider = 文献ブリーフは現在 Alibaba Bailian のみをサポートしています。
zotseek-pref-brief-key-required = 文献ブリーフを使用する前に Alibaba Bailian API キーを設定してください。
zotseek-pref-brief-connection-verified = 接続を確認済み
zotseek-pref-brief-connection-not-verified = 接続未確認
zotseek-pref-brief-invalid-settings = 文献ブリーフの設定が無効です：{ $error }
zotseek-pref-brief-status-failed = 文献ブリーフの生成に失敗しました：{ $error }
zotseek-pref-brief-settings-saved = 文献ブリーフの設定を保存しました。
zotseek-pref-brief-cancelling = 文献ブリーフの生成をキャンセルしています…
zotseek-pref-brief-consent-title = 文献ブリーフの生成を許可しますか？
zotseek-pref-brief-test-consent-title = ZotSeek · 文献ブリーフの接続をテスト
zotseek-pref-brief-test-consent-message = { $provider } に固定のテストテキストのみを送信します。少額の API 料金が発生する場合があります。
zotseek-pref-brief-consent-message = ブリーフを生成するため、ZotSeek は論文のタイトル、要旨、PDF ページのテキストを { $provider } に送信します。プロンプトテンプレートの作成時には、2 つのテンプレートとフォームの回答を送信します。BYOK アカウントに料金が発生する場合があり、接続テストにも少額の料金が発生する可能性があります。続行しますか？
zotseek-pref-brief-testing = 接続をテストしています…
zotseek-pref-brief-test-failed = 接続テストに失敗しました：{ $error }
zotseek-pref-brief-connection-required = ブリーフを生成する前に接続を確認してください。
zotseek-pref-brief-import-failed = プロンプトのインポートに失敗しました：{ $error }
zotseek-pref-brief-reset-title = ZotSeek · 内蔵プロンプトに戻す
zotseek-pref-brief-reset-message =
    通常論文用とレビュー・理論論文用の両方が内蔵プロンプトに切り替わります。

    インポート元のファイルとダウンロードしたファイルは保持されます。
zotseek-pref-brief-reset-done = 組み込みプロンプトに戻しました。

## Literature brief menu and runtime status

zotseek-menu-generateBrief = 文献ブリーフを生成
zotseek-brief-disabled = 文献ブリーフは無効になっています。
zotseek-brief-busy = 文献ブリーフを作成中です。完了してからもう一度お試しください。
zotseek-brief-connection-required = 生成する前に文献ブリーフの接続を確認してください。
zotseek-brief-start-failed = 文献ブリーフの生成を開始できませんでした：{ $error }
zotseek-brief-cancelling = 文献ブリーフの生成をキャンセルしています…
zotseek-brief-cancel-task = タスクをキャンセル
zotseek-brief-cancel-tooltip = この文献ブリーフタスクをキャンセル
zotseek-brief-progress-title = 文献ブリーフを生成中
zotseek-brief-progress-summary = { $total } 件中 { $completed } 件完了 · 成功：{ $success } · 失敗：{ $failed } · スキップ：{ $skipped } · キャンセル：{ $cancelled }
zotseek-brief-progress-active = 処理中：{ $title }
zotseek-brief-progress-latest = { $title }：{ $status }
zotseek-brief-progress-latest-with-reason = { $title }：{ $status }（{ $reason }）
zotseek-brief-progress-complete = 文献ブリーフタスクが完了しました。
zotseek-brief-summary-title = ZotSeek · 文献ブリーフの結果
zotseek-brief-summary-message = 作成 { $success } 件、失敗 { $failed } 件、スキップ { $skipped } 件。
zotseek-brief-usage-heading = プロバイダー報告の Token 使用量：
zotseek-brief-usage-input = 入力 { $tokens }
zotseek-brief-usage-output = 出力 { $tokens }
zotseek-brief-usage-reasoning = 推論 { $tokens }（別記）
zotseek-brief-usage-total = サービス提供元の報告：合計 { $tokens } トークン。
zotseek-brief-usage-total-unavailable = 合計：プロバイダーから利用可能な値が返されませんでした
zotseek-brief-usage-requests = 使用量取得済み：{ $reported } / { $total } リクエスト
zotseek-brief-usage-incomplete = 使用量は、報告のあった { $reported } 件分のみ（全 { $total } 件）です。
zotseek-brief-status-success = 成功
zotseek-brief-status-failed = 失敗
zotseek-brief-status-skipped = スキップ
zotseek-brief-status-cancelled = キャンセル
zotseek-brief-skip-reason-insufficient-text = 抽出可能な PDF テキストなし
zotseek-brief-skip-reason-existing-note = ZotSeek ブリーフが作成済み
zotseek-brief-skip-reason-no-main-pdf = メイン PDF なし
zotseek-brief-select-one = 通常の論文または PDF 添付ファイルを 1 つ選択してください。
zotseek-brief-invalid-selection = 選択した項目は対象の論文または PDF 添付ファイルではありません。
zotseek-brief-existing-note-title = 子ノートがあります
zotseek-brief-existing-note-message = この文献にはすでにノートがあります。別の文献ブリーフノートを作成しますか？
zotseek-brief-select-collection = 先にコレクションを選択してください。
zotseek-brief-no-eligible = 選択したコレクションにブリーフを作成できる文献がありません。文献を追加するか、別のコレクションを選択してください。
zotseek-brief-preparation-changed = 準備中にプロバイダー、モデル、または出力上限が変わりました。生成をやり直して再確認してください。
zotseek-brief-generation-confirm-title = 送信して文献ブリーフを生成しますか？
zotseek-brief-generation-confirm-message = { $count } 件の論文についてブリーフを生成し、タイトル、抄録、PDF ページテキストを { $provider }（モデル：{ $model }）へ送信します。推定入力：約 { $inputTokens } tokens、1 リクエストの出力上限：{ $outputTokens } tokens、予想最少リクエスト数：{ $requests }。推定値は参考情報です。BYOK アカウントに料金が発生する場合があり、最終的な使用量と請求はプロバイダー情報に従います。続行しますか？

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = 開始できません：文献ブリーフサービスを利用できません。
zotseek-brief-wizard-generating = ペアのプロンプトファイルを生成中…
zotseek-brief-wizard-required = 研究分野と出力言語の両方を入力してください。
zotseek-brief-wizard-invalid-result = 文献ブリーフサービスから使用可能な結果が返されませんでした。
zotseek-brief-wizard-success = プロンプトファイルを正常に生成しました。
zotseek-brief-wizard-success-no-path = プロンプトファイルを生成しましたが、保存場所が返されませんでした。
zotseek-brief-wizard-downloaded-not-enabled = プロンプトファイルはダウンロードされましたが、管理対象のペアを有効化できませんでした。再試行するか、手動でインポートしてください。
zotseek-brief-wizard-canceled = 生成をキャンセルしました。
zotseek-brief-wizard-canceling = 生成をキャンセルしています…
zotseek-brief-wizard-failed = 生成に失敗しました。プロンプトファイルは有効化されていません。
zotseek-brief-wizard-open-failed = プロンプトファイルの場所を開けません。
zotseek-brief-wizard-init-failed = 文献ブリーフプロンプトウィザードを開始できません。
zotseek-search-itemNotFound = アイテムが存在しません
zotseek-search-extraQueryPlaceholder =
    .placeholder = クエリ { $number } を入力…
zotseek-search-initFailed = 検索ウィンドウを初期化できませんでした：{ $error }
zotseek-search-openItemFailed = Zotero でアイテムを開けませんでした。
zotseek-search-addedToCollection = 「{ $name }」に { $count } 件を追加しました。
zotseek-search-addToCollectionFailed = アイテムをコレクションに追加できませんでした。
zotseek-search-untitled = タイトルなし
zotseek-search-itemNotSynced = ［未同期］{ $title }
zotseek-pref-brief-refresh-models = モデル一覧を更新
zotseek-pref-brief-models-loading = 現在のプロバイダーで利用できるモデルを取得しています…
zotseek-pref-brief-models-loaded = 候補モデルを { $count } 件取得しました。接続テストは別途必要です。
zotseek-pref-brief-models-empty = 候補モデルが見つかりませんでした。モデル ID を手動で入力できます。
zotseek-pref-brief-models-failed = モデルの取得に失敗しました：{ $error }。モデルを手動で入力して接続をテストできます。
zotseek-brief-wizard-service-title = 文献ブリーフの生成モデルに接続
zotseek-brief-wizard-service-desc = 文献ブリーフではクラウド設定のプロバイダーと API キーを使用します。ここでは生成モデルの選択と接続テストを行います。
zotseek-brief-wizard-consent =
    .label = 現在のクラウドプロバイダーへの接続テストおよびプロンプト調整のリクエスト送信に同意します
zotseek-brief-wizard-consent-desc = テストでは固定の文面のみを送信します。調整時に送信するのは組み込みテンプレート 2 種類と回答のみです。文献、ノート、ファイルパスは送信されません。
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = 文献ブリーフの生成モデルを入力してください。
zotseek-brief-wizard-consent-required = 接続テストやプロンプト調整の前に、上記のデータ送信に同意してください。
zotseek-brief-wizard-test-required = 先に、このモデル専用の接続テストを実行してください。
zotseek-brief-wizard-template-title = プロンプトの元になるテンプレートを選ぶ
zotseek-brief-wizard-template-desc = 組み込みテンプレート 2 種類を調整するか、そのまま使うかを選択してください。
zotseek-brief-wizard-template-personalized-title = 自分用のプロンプトを作成
zotseek-brief-wizard-template-personalized-desc = 3 つの短い質問に答えると、モデルが組み込みテンプレート 2 種類の必要な箇所を調整します。
zotseek-brief-wizard-template-bundled-title = ガイドを省略して組み込みテンプレートを使う
zotseek-brief-wizard-template-bundled-desc = 組み込みテンプレートは心理学、発達心理学、認知神経科学向けで、既定の出力言語は中国語です。選択すると、両方のファイルが既定のダウンロードフォルダーに保存されます。
zotseek-brief-wizard-bundled-failed = 組み込みプロンプトをダウンロードまたは有効化できませんでした。現在のプロンプト設定は維持されます。
zotseek-brief-wizard-questions-title = 文献の読み方を教えてください
zotseek-brief-wizard-questions-desc = 回答をもとに、組み込みテンプレート 2 種類を調整します。モデルは既存のテンプレートを土台に使います。
zotseek-brief-wizard-domain-example = 例：計算社会科学、がん免疫学、教育工学。
zotseek-brief-wizard-focus-example = 任意。例：研究方法と主要な数値を重視し、定義と原典への手がかりを残す。
zotseek-brief-wizard-confirm-title = 生成設定を確認
zotseek-brief-wizard-confirm-desc = 設定の概要を確認してください。プロンプトの生成時に文献やノートは読み込まれません。
zotseek-brief-wizard-confirm-disclosure = モデルは組み込みテンプレート 2 種類を書き換え、一般論文用とレビュー論文用のプロンプトを 1 つずつ返します。
zotseek-brief-wizard-summary = プロバイダー：{ $provider } | モデル：{ $model } | 分野：{ $domain } | 言語：{ $language } | 重視する点：{ $focus }
zotseek-brief-wizard-summary-none = 指定なし
zotseek-brief-wizard-result-title = 文献ブリーフの設定が完了しました
zotseek-brief-wizard-bundled-success = 組み込みプロンプト 2 種類が有効になり、両方のファイルが既定のダウンロードフォルダーに保存されました。後からガイドを開き直したり、独自のプロンプトをインポートしたりできます。
zotseek-brief-wizard-progress = ステップ { $current } / { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = はじめに
zotseek-brief-wizard-step-service = サービス
zotseek-brief-wizard-step-template = テンプレート
zotseek-brief-wizard-step-questions = 要望
zotseek-brief-wizard-step-confirm = 確認
zotseek-brief-wizard-intro-title = 文献ブリーフとは？
zotseek-brief-wizard-intro-lead = 大規模言語モデルが文献の PDF を読み、内容を簡潔、正確にまとめ、根拠をたどれるようにしたものです。用語やデータの多い論文を読みやすく整理し、対象アイテムの子ノートとして保存します。
zotseek-brief-wizard-intro-readable-title = 情報量が多くても読みやすい
zotseek-brief-wizard-intro-readable-desc = 問い、方法、結果、考察の構成で、研究の流れ、主要な数値、原典への手がかりを残します。短い時間で論文の内容をつかめます。
zotseek-brief-wizard-intro-search-title = 読みやすく、検索でも見つけやすい
zotseek-brief-wizard-intro-search-desc = 文献ブリーフの子ノートは ZotSeek のノートインデックスに含まれます。構造化された文章と二言語の専門用語により、セマンティック検索やハイブリッド検索で手法や研究結果も直接探せます。
zotseek-brief-wizard-intro-privacy-title = プライバシーと安全性を自分で管理
zotseek-brief-wizard-intro-privacy-desc = 既定では無効です。リクエストを送信する前に、毎回確認を求め、推定トークン使用量を表示します。読書ノートや注釈が読み込まれたりアップロードされたりすることはありません。
zotseek-brief-wizard-back = 戻る
zotseek-brief-wizard-next = 次へ
zotseek-brief-wizard-generate = 生成して有効化
zotseek-brief-wizard-finish = 完了
zotseek-brief-skip-reason-garbled-text = PDF のテキストが大きく崩れており、内容を正確に読み取れません
zotseek-pref-brief-model-needs-test = 接続テストが必要
zotseek-brief-wizard-service-restored = 現在のプロバイダーとモデルの接続を確認しました。既存のプロンプトは有効なままで、文献ブリーフを生成できます。
zotseek-brief-wizard-setup-damaged = 現在のプロンプト設定を修復する必要があります。組み込みプロンプトを選ぶか、2 種類のプロンプトを作成して続行してください。

zotseek-pref-cloudRemoveApiKeyButton = API キーを削除

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · クラウド API キーを変更

zotseek-pref-cloudReplaceApiKeyMessage = { $provider } の新しい API キーを貼り付けてください。キーは Zotero の認証情報ストアに暗号化して保存されます。

zotseek-pref-cloudReplaceApiKeyStopsBrief = キーの変更が成功すると、実行中のブリーフ作成が停止します。

zotseek-pref-cloudConsentCustomTitle = ZotSeek · カスタムクラウドモデルを有効化

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · 新しいクラウド URL を確認

zotseek-pref-cloudConsentNewEndpointMessage =
    サービスの URL が変わりました。続行すると、ZotSeek は API キー、インデックス用テキスト、セマンティック・ハイブリッド検索のクエリを次の URL に送信します。

    { $endpoint }

    ZotSeek はサービスのデータ処理を確認できません。接続テストは固定テキストのみを使用し、料金が発生する場合があります。

zotseek-pref-cloudConsentContinue = 同意して続行

zotseek-indexing-cloudCostTitle = ZotSeek · クラウドでのインデックス更新料金

zotseek-indexing-cloudCostMessage = ベクトルの計算が必要な場合、ZotSeek は対象テキストを { $provider } に送信します。料金が発生する場合があります。

zotseek-indexing-cloudCostContinue = 更新を続ける

zotseek-search-serverNeedsConfiguration = Local Server は未設定です。「設定 → モデル」で設定するか、キーワード検索に切り替えてください。

zotseek-search-cloudUnavailable = 検索に失敗しました。クラウドサービスが一時的に利用できません。しばらくしてからお試しください。

zotseek-search-cloudCredentialError = 検索に失敗しました。ZotSeek の設定で API キーと権限を確認してください。

zotseek-search-failedTryAgain = 検索に失敗しました。もう一度お試しください。

zotseek-search-located = ライブラリで { $found } 件を表示しました。

zotseek-search-locatedWithMissing = ライブラリで { $found } 件を表示しました。{ $missing } 件は見つかりませんでした。

zotseek-export-statusReasons = 除外：{ $reasons }。

zotseek-indexing-collectionReadFailed = コレクション「{ $name }」を読み込めません。しばらくしてからお試しください。

zotseek-indexing-collectionsReadFailed = 選択した { $count } 件のコレクションを読み込めません。しばらくしてからお試しください。

zotseek-indexing-scopeCollection = 「{ $name }」コレクション

zotseek-indexing-configChangeChunkReason = · チャンク数の上限が引き上げられました

zotseek-indexing-configChangeReason = · インデックス設定が変更されました

zotseek-indexing-configChangeMixed = { $scope }の { $rebuild } 件は再処理が必要で、{ $reuse } 件は既存のインデックスを使い続けられます。

zotseek-indexing-configChangeReprocess = { $scope }の { $rebuild } 件は再処理が必要です。

zotseek-indexing-configChangeReuse = { $scope }の { $reuse } 件は再処理せず既存のインデックスを使い続けられます。

zotseek-indexing-configChangeFollowup = 「インデックスを確認して更新」を押すと、新しい項目も登録し、削除済みまたは除外対象の項目のインデックスを削除します。

zotseek-indexing-strategyUpdateSelected = 選択した項目のうち { $count } 件が古い分割方式を使用しており、更新できます。

zotseek-indexing-strategyUpdatePreserve = ZotSeek は各項目を個別に処理し、成功した場合だけ古いインデックスを置き換えます。それまでは検索できます。PDF の本文が欠けている場合、古いインデックスを保持します。

zotseek-indexing-resultChecked = { $count } 件を確認

zotseek-indexing-resultNew = 新規作成：{ $count } 件

zotseek-indexing-resultUpdated = 既存インデックス更新：{ $count } 件

zotseek-indexing-resultRemoved = インデックス削除：{ $count } 件

zotseek-indexing-resultFailed = 処理失敗：{ $count } 件

zotseek-indexing-resultExcludedBooks = 現在の設定により書籍 { $count } 件を除外しました。

zotseek-indexing-truncationAdvice = さらに収録するにはチャンク数の上限を引き上げ、インデックスを更新してください。

zotseek-indexing-incompleteTitle = { $count } 件のインデックスが未完了

zotseek-indexing-reasonSeparator = { "、" }

zotseek-indexing-failureCount = { $reason }：{ $count } 件

zotseek-indexing-failure-no-text = 利用できるテキストなし

zotseek-indexing-failure-embedding = ベクトル計算に失敗

zotseek-indexing-failure-storage = インデックスの保存に失敗

zotseek-indexing-failure-preserved = 古いインデックスを保持

zotseek-indexing-failure-other = インデックス処理が未完了

zotseek-pref-indexActivity =
    .label = アクティビティログ

zotseek-indexing-activityTitle = ZotSeek · アクティビティログ

zotseek-indexing-activityOpenTask = ログを表示

zotseek-indexing-activityEmpty = 最近のインデックス処理はありません。

zotseek-indexing-activityReadError = アクティビティログを開けません。

zotseek-indexing-activitySaved = インデックスを保存または更新

zotseek-indexing-activityPartialHistory = 一部の履歴を読み込めませんでした。
zotseek-indexing-activityStatusCompleted = 完了
zotseek-indexing-activityStatusIssues = 処理終了 · 未完了 { $count } 件
zotseek-indexing-activityStatusPaused = 一時停止
zotseek-indexing-activityStatusInterrupted = 中断
zotseek-indexing-activityStatusUnchanged = 変更なし
zotseek-indexing-activityCountChecked = 確認
zotseek-indexing-activityCountNew = 新規
zotseek-indexing-activityCountUpdated = 更新
zotseek-indexing-activityCountUnchanged = 変更なし
zotseek-indexing-activityCountFailed = 未完了
zotseek-indexing-activityCountRemoved = 削除した索引
zotseek-indexing-activityItemNew = インデックスを作成
zotseek-indexing-activityItemUpdated = インデックスを更新

zotseek-indexing-activityInterrupted = インデックス処理が中断されました。

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = 確認 { $checked } 件、保存・更新 { $saved } 件、失敗 { $failed } 件、削除 { $removed } 件。

zotseek-indexing-activityKind-update = インデックス更新

zotseek-indexing-activityKind-rebuild = インデックス再構築

zotseek-indexing-activityKind-startup = 起動時のインデックス確認

zotseek-indexing-activityKind-strategy = 分割方式の更新
zotseek-indexing-activityScopeUser = マイライブラリ
zotseek-indexing-activityScopeAll = すべてのライブラリ（個人とグループ）
zotseek-indexing-activityScopeLibrary = ライブラリ
zotseek-indexing-activityScopeItems = 選択したアイテム
zotseek-indexing-activityScopeCollection = コレクション
zotseek-indexing-activityScopeNamedCollection = コレクション「{ $name }」
zotseek-indexing-activityScopeCollections = 選択したコレクション：{ $count } 件

zotseek-indexing-removeConfirmTitle = ZotSeek インデックスを削除

zotseek-indexing-removeConfirmButton = インデックスを削除

zotseek-indexing-removeConfirmMessage = 選択した { $selected } 件のうち { $indexed } 件にインデックスがあります。この { $indexed } 件の ZotSeek インデックスをすべてのモデルから削除します。

zotseek-indexing-removeResult = インデックスを削除：{ $count } 件

zotseek-indexing-removeNotIndexed = インデックスなし：{ $count } 件

zotseek-pref-purgeOrphansTitle = 孤立インデックスを削除

zotseek-pref-purgeOrphansConfirm = 削除

zotseek-pref-purgeOrphansMessage = 対応する文献を確認できない ZotSeek インデックス { $count } 件を完全に削除します。

zotseek-pref-purgeOrphansResult = 孤立インデックス { $count } 件を削除しました。

zotseek-pref-purgeOrphansError = 孤立インデックスを削除できませんでした。

zotseek-pref-compactionError = データベースを圧縮できません。しばらくしてからお試しください。

zotseek-pref-compactionResult = { $before } MB から { $after } MB に圧縮し、{ $saved } MB を解放しました。

zotseek-pref-modelBuildCloudTitle = ZotSeek · クラウドモデル用インデックスを作成

zotseek-pref-modelBuildLocalTitle = ZotSeek · ローカルモデル用インデックスを作成

zotseek-pref-modelFillCloudTitle = ZotSeek · クラウドモデルのインデックスを補完

zotseek-pref-modelFillLocalTitle = ZotSeek · ローカルモデルのインデックスを補完

zotseek-pref-modelBuildCloud = クラウドで作成

zotseek-pref-modelBuildLocal = インデックスを作成

zotseek-pref-modelFillCloud = クラウドで補完

zotseek-pref-modelFillLocal = インデックスを補完

zotseek-pref-modelBuildLater = 今は作成しない

zotseek-pref-modelFillLater = 今は補完しない

zotseek-pref-modelCoveragePreserve = 新しいモデルに切り替えました。以前のモデルのインデックスは保持されます。

zotseek-pref-modelCoverageEmpty = インデックス済みの { $total } 件に、新しいモデルのインデックスはありません。

zotseek-pref-modelCoveragePartial = インデックス済みの { $total } 件のうち { $missing } 件に、新しいモデルのインデックスがありません。

zotseek-pref-modelCoverageBuild = 設定に合う文献をバックグラウンドでインデックスに登録します。

zotseek-pref-modelCoverageFill = 設定に合う文献のインデックスをバックグラウンドで補完します。

zotseek-pref-modelCoverageCloud = 対象テキストをバックグラウンドで { $provider } に送信します。料金が発生する場合があります。

zotseek-pref-modelCoverageStartError = インデックス処理を開始できません。ZotSeek の設定を開き直してください。

zotseek-pref-removeModel = モデルを削除

zotseek-pref-removeModelMessage =
    { $model } を削除すると、次の両方が削除されます。

    · ダウンロード済みのモデルファイル
    · すべてのライブラリにある、このモデルの ZotSeek インデックス

zotseek-indexing-similarUnindexedTitle = ZotSeek · インデックス未作成

zotseek-indexing-similarUnindexedMessage =
    「{ $title }」は現在のモデルでインデックスされていません。

    この文献のインデックスを作成した後、類似文献を検索します。

zotseek-indexing-similarIndexNow = 今すぐ作成

zotseek-indexing-similarCloud = ベクトル計算用のテキストを { $provider } に送信します。料金が発生する場合があります。

zotseek-brief-existing-note-continue = 続行

zotseek-brief-generation-confirm-count = { $count } 件の文献のブリーフを作成します。

zotseek-brief-generation-confirm-with-notes = { $count } 件の文献のブリーフを作成します。うち { $notes } 件には読書ノートがあります。

zotseek-brief-generation-confirm-details =
    タイトル、抄録、PDF のページ本文を { $provider }（モデル：{ $model }）に送信します。推定入力 { $inputTokens } トークン、1 リクエスト当たりの出力上限 { $outputTokens } トークン、推定 { $requests } リクエスト以上です。

    お使いのアカウントに料金が発生する場合があります。実際の料金は提供元の請求をご確認ください。

zotseek-pref-brief-test-confirm = テスト開始

zotseek-pref-brief-reset-confirm = 内蔵プロンプトに戻す

zotseek-brief-summary-with-cancelled = 作成 { $success } 件、失敗 { $failed } 件、スキップ { $skipped } 件、中止 { $cancelled } 件。

zotseek-brief-usage-detail-line = { $details }。

zotseek-brief-usage-none = 提供元はトークン使用量を返しませんでした。料金は提供元の請求をご確認ください。

zotseek-brief-cannot-start-title = ZotSeek · 文献ブリーフを作成

zotseek-pref-cloudApiKeyAccept = OK

zotseek-pref-cloudEndpointApprovalRequired = 先に ZotSeek の設定で現在のクラウドサービスの URL を確認してください。
