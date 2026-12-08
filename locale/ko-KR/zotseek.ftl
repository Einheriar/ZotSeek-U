# ZotSeek Korean localization


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = 로컬 서버 ({ $model })
zotseek-pref-localServerState = 로컬 서버 ({ $state })
zotseek-pref-cloudSlotReady = 클라우드 ({ $model })
zotseek-pref-cloudSlotSetup = 클라우드 (설정 필요)
zotseek-pref-cloudTitle = 클라우드 모델
zotseek-pref-cloudDesc = BYOK 클라우드 Embedding 서비스를 구성합니다. 색인 콘텐츠와 의미 검색어가 클라우드 제공업체로 전송되며, ZotSeek-U는 요금을 부과하거나 수수료를 받지 않습니다. 색인과 검색 모두 인터넷 연결이 필요하고 제공업체의 API 할당량을 사용하므로 비용이 발생할 수 있습니다. 자세한 요금은 클라우드 제공업체의 요금 문서를 참조하세요.
zotseek-pref-cloudProvider = 제공업체
zotseek-pref-cloudProviderChoiceTitle = 클라우드 제공업체 선택
zotseek-pref-cloudProviderChoiceMessage = 클라우드 임베딩에 사용할 제공업체를 선택하세요. 이어서 ZotSeek이 해당 업체로 전송하는 데이터를 안내합니다.
zotseek-pref-cloudProviderCustomOption = 사용자 지정(OpenAI 호환)
zotseek-pref-cloudSetupCustom = 서버 URL, 모델, 벡터 차원 및 최대 입력 토큰 수를 입력한 후 Cloud를 다시 선택하세요.
zotseek-pref-cloudBaseUrl = 기본 URL
zotseek-pref-cloudModel = 모델
zotseek-pref-cloudDimensions = 차원 수
zotseek-pref-cloudAdvanced = 모델 고급 매개변수
zotseek-pref-cloudMaxInputTokens = 최대 입력 토큰 수
zotseek-pref-cloudRecommendedChunkTokens = 청크당 권장 토큰 수
zotseek-pref-cloudQueryParameter = 고급 검색 매개변수 (선택 사항)
zotseek-pref-cloudIndexParameter = 고급 색인 매개변수 (선택 사항)
zotseek-pref-cloudBatchSize = 배치당 최대 입력 수
zotseek-pref-cloudResetSettings = 기본 설정으로 복원
zotseek-pref-cloudApiKey = API 키
zotseek-pref-cloudApiKeyMissing = 설정되지 않음
zotseek-pref-cloudSetApiKey =
    .label = 설정 또는 교체
zotseek-pref-cloudRemoveApiKey =
    .label = 삭제
zotseek-pref-cloudTest =
    .label = 연결 테스트
zotseek-pref-cloudAutoIndex =
    .label = Cloud 모델 사용 시 Zotero 시작 시 색인을 자동으로 유지 관리하도록 허용
zotseek-pref-cloudAutoIndexDesc = 기본적으로 꺼져 있습니다. 전체 자동 유지 관리 설정도 켜야 합니다.
zotseek-pref-cloudConnectionVerified = 연결을 확인했습니다.
zotseek-pref-cloudConnectionNotVerified = 아직 연결이 확인되지 않았습니다. 클라우드를 선택하기 전에 API 키를 설정하고 연결을 테스트하세요.
zotseek-pref-cloudTesting = 고정된 문장으로 연결을 테스트하는 중입니다. 이 요청에 대해 제공업체에서 소액의 요금을 부과할 수 있습니다.
zotseek-pref-cloudTestFailed = 연결 테스트에 실패했습니다: { $error }
zotseek-pref-cloudInvalidConfig = 클라우드 설정이 올바르지 않습니다: { $error }
zotseek-pref-cloudSecureStorageError = 인증 정보를 안전하게 저장하지 못했습니다: { $error }
zotseek-pref-cloudApiKeyPromptTitle = 클라우드 API 키 설정
zotseek-pref-cloudApiKeyPromptMessage = { $provider } API 키를 붙여넣으세요. Zotero의 보안 인증 정보 저장소에 암호화하여 저장하며, 환경 설정, 구성 파일 또는 로그에는 기록하지 않습니다.
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · 클라우드 API 키 삭제
zotseek-pref-cloudRemoveApiKeyMessage =
    이 컴퓨터에 저장된 클라우드 API 키를 삭제합니다.

    현재 클라우드 모델을 사용 중인 경우에만 내장 E5로 전환합니다. 기존 클라우드 색인은 유지됩니다.

    진행 중인 문헌 브리프 작업은 취소됩니다.
zotseek-pref-cloudConsentTitle = ZotSeek · 클라우드 모델 사용
zotseek-pref-cloudConsentMessage =
    ZotSeek가 색인 텍스트와 의미 또는 혼합 검색어를 { $provider }에 전송합니다.

    본인의 API 키를 사용해야 합니다. 요금은 { $provider }에서 청구할 수 있으며 ZotSeek는 요금을 받지 않습니다. 연결 테스트는 고정 문구만 전송하며 소액의 요금이 발생할 수 있습니다.
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek가 사용자의 API 키, 색인 텍스트와 의미 또는 혼합 검색어를 다음 주소로 전송합니다.

    { $endpoint }

    ZotSeek는 서비스가 데이터를 처리하는 방식을 확인할 수 없습니다. 연결 테스트에는 고정 문구만 사용하며 제공업체에서 요금을 청구할 수 있습니다.
zotseek-pref-cloudRegion = Bailian 리전
zotseek-pref-cloudRegionCn = 중국 본토
zotseek-pref-cloudRegionIntl = 글로벌
zotseek-pref-cloudCustomWarning = 여기에서 설정하는 엔드포인트, 모델 및 차원 수를 직접 확인하세요. ZotSeek는 이 주소로 API 키와 색인 대상 콘텐츠를 보냅니다.
zotseek-pref-cloudUnconfigured = 클라우드 모델이 설정되지 않았습니다. 목록에서 모델을 선택하세요.
zotseek-pref-cloudRebuildTitle = 나머지 문헌을 클라우드 모델로 색인할까요?
zotseek-pref-cloudRebuildMessage = 설정된 클라우드 제공업체에 대상 문헌 { $count }건의 내용을 전송합니다. 제공업체 요금이 부과될 수 있습니다. 계속할까요?
zotseek-pref-modelBackfillTitle = 현재 모델로 나머지 문헌을 색인하시겠습니까?
zotseek-pref-modelBackfillMessage = 이 모델로 색인된 문헌은 { $total }개 중 { $covered }개입니다. 나머지 { $missing }개를 백그라운드에서 색인하시겠습니까? 색인 중에도 Zotero를 계속 사용할 수 있습니다.
## Context menu items
zotseek-menu-findSimilar = 유사 문서 찾기
zotseek-menu-openZotSeek = ZotSeek 열기…
zotseek-menu-indexSelected = 선택 항목 확인 및 업데이트
zotseek-menu-indexCollection = 현재 컬렉션 확인 및 업데이트
zotseek-menu-updateLibrary = 색인 확인 및 업데이트
zotseek-menu-removeFromIndex = ZotSeek 색인에서 제거
zotseek-menu-findRelated = 관련 문서 찾기

## Toolbar
zotseek-toolbar-openZotSeek = ZotSeek-U 열기
zotseek-toolbar-findSimilar = 유사 문서 찾기

## Preference pane
zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = 색인 통계
zotseek-pref-papersIndexed = 색인된 문서
zotseek-pref-totalChunks = 총 청크 수
zotseek-pref-storageUsed = 사용 중인 저장 공간
zotseek-pref-model = 모델:
zotseek-pref-avg = 평균:
zotseek-pref-chunksPerPaper = 문서당 청크
zotseek-pref-lastIndexed = 마지막 색인:
zotseek-pref-refreshStats =
    .label = 통계 새로 고침
zotseek-pref-compactDatabase =
    .label = 데이터베이스 압축
zotseek-pref-autoCompact =
    .label = Zotero가 유휴 상태일 때 자동으로 압축
zotseek-pref-autoCompactDesc = Zotero 10 이상이 필요합니다. 회수할 공간이 충분하고 색인 작업이 진행 중이 아닐 때만 실행됩니다.
zotseek-pref-indexModeMismatch = 색인 모드 불일치
zotseek-pref-indexModeMismatchDesc = 기존 색인은 ‘{ $indexedMode }’ 모드에서 만들었습니다. 현재 설정은 ‘{ $currentMode }’입니다.
zotseek-pref-indexModeMismatchAction = 아래의 ‘색인 확인 및 업데이트’를 눌러 { $currentMode } 모드로 기존 색인을 업데이트하세요.
zotseek-pref-indexingMode = 색인 모드
zotseek-pref-abstractOnly = 초록만
zotseek-pref-abstractOnlyMenu =
    .label = 초록만 (빠름)
zotseek-pref-abstractSpeed = 빠름 · 문서당 약 1개 청크
zotseek-pref-abstractDesc = 제목, 초록, #으로 시작하지 않는 태그를 색인합니다.
zotseek-pref-notes = 메타데이터 + 노트
zotseek-pref-notesMenu =
    .label = 메타데이터 + 노트 (PDF 처리 안 함)
zotseek-pref-notesSpeed = 집중 · PDF 처리 안 함
zotseek-pref-notesDesc = 동일한 메타데이터와 하위 노트를 색인합니다.
zotseek-pref-fullPaper = 전체 문서
zotseek-pref-fullPaperMenu =
    .label = 전체 문서 (더 철저함)
zotseek-pref-fullSpeed = 철저 · 초록 + 노트 + PDF
zotseek-pref-fullDesc = 동일한 메타데이터, 하위 노트 및 페이지 번호가 포함된 PDF 전체 내용을 색인합니다.
zotseek-pref-mcpServer = AI 에이전트 액세스
zotseek-pref-mcpServerLabel =
    .label = AI 에이전트가 라이브러리를 읽고 항목 인덱스를 관리하도록 허용 (로컬 MCP 서버)
zotseek-pref-mcpServerDesc = 로컬 클라이언트가 메타데이터, 노트, PDF를 읽고 지정된 항목의 ZotSeek 인덱스를 업데이트하며 REST를 통해 OCR 백업 첨부 파일을 저장할 수 있습니다. 클라우드 임베딩을 사용하면 텍스트가 설정된 제공업체로 전송됩니다.
zotseek-pref-mcpServerUrl = 연결 방법:
zotseek-pref-mcpServerWarning = Zotero의 로컬 HTTP 서버가 비활성화되어 있습니다. 설정 → 고급에서 “이 컴퓨터의 다른 애플리케이션이 Zotero와 통신하도록 허용”을 활성화하세요.
zotseek-pref-autoIndexing = 자동 유지 관리
zotseek-pref-autoIndexLabel =
    .label = Zotero 시작 시 색인 확인 및 업데이트
zotseek-pref-autoIndexDesc = 시작할 때 선택한 라이브러리 범위를 확인하고 추가되거나 변경된 항목을 업데이트합니다. Zotero에서 삭제되었거나 색인 규칙에서 제외된 항목의 레코드를 제거하고 오른쪽 아래에 진행률을 표시합니다.
zotseek-pref-checkNowResult = { $checked }개 항목 확인, { $changed }개 업데이트, 색인 레코드 { $removed }개 제거.
zotseek-indexing-noteUpdate = { $count }개 항목의 노트 업데이트 중…
zotseek-indexing-noteUpdateComplete = { $count }개 항목의 노트를 업데이트했습니다
zotseek-pref-indexScope = 색인 범위
zotseek-pref-indexScopeUser =
 .label = 내 라이브러리
zotseek-pref-indexScopeAll =
 .label = 모든 라이브러리
zotseek-pref-indexScopeDesc = 이 범위는 수동 “색인 확인 및 업데이트” 작업과 시작 시 자동 유지 관리에 적용됩니다.
zotseek-pref-searchSettings = 검색 설정
zotseek-pref-resultsToShow = 표시할 결과 수
zotseek-pref-resultsToShowDesc = 표시할 일치 항목 수 (5~100)
zotseek-pref-minSimilarity = 최소 유사도
zotseek-pref-minSimilarityDesc = % — 품질이 낮은 일치 항목 제외 (0~100)
zotseek-pref-defaultSearchMode = 기본 검색 모드
zotseek-pref-defaultSearchModeDesc = 기본 검색 모드를 변경합니다.
zotseek-pref-advancedSettings = 고급 설정
zotseek-pref-modelInputSettings = 청킹 및 모델 입력
zotseek-pref-modelOptionalHint = (선택 시 설정)
zotseek-pref-maxTokens = 청크당 최대 토큰
zotseek-pref-maxTokensDesc = 선택적 사용자 지정값이며 최종 제한은 활성 모델 정책이 적용합니다
zotseek-pref-modelInputPolicy = 제한: { $limit } · 권장: { $recommended }
zotseek-pref-modelInputUnknown = 서버 관리
zotseek-pref-modelInputPrefixRequired = 필수
zotseek-pref-modelInputPrefixNone = 없음
zotseek-pref-modelStatusBundled = 기본 제공
zotseek-pref-modelStatusInstalled = 설치됨
zotseek-pref-modelStatusDownload = 다운로드 필요 · 약 { $size }MB
zotseek-pref-modelMultilingual = 다국어
zotseek-modelDownloadChoiceTitle = ZotSeek · 로컬 모델 설치
zotseek-modelDownloadChoiceMessage =
    { $model } 모델이 설치되어 있지 않습니다. 자동 다운로드는 Hugging Face에서 약 { $size } MB의 파일을 이 컴퓨터에 저장합니다.

    다운로드할 때 Zotero 라이브러리 내용은 전송되지 않습니다.
zotseek-modelDownloadAutomatic = 자동 다운로드 (권장)
zotseek-modelDownloadManual = 수동 다운로드
zotseek-modelDownloadCancel = 취소
zotseek-modelDownloadManualTitle = 모델 수동 다운로드
zotseek-modelDownloadManualMessage = 공식 모델 페이지에서 필요한 파일을 다운로드하고 나열된 하위 디렉터리를 유지한 채 설치 위치 아래에 저장하세요.

    모델: { $model }
    공식 페이지: { $page }

    필요한 파일:
    { $files }

    설치 위치:
    { $path }
zotseek-modelDownloadOpenPage = 모델 페이지 열기
zotseek-modelDownloadOpenLocation = 설치 위치 열기
zotseek-modelDownloadClose = 닫기
zotseek-modelDownloadStarting = { $model } 다운로드 중…
zotseek-modelDownloadProgress = { $model } 다운로드 중: 파일 { $done }/{ $total }
zotseek-modelDownloadFailed = 모델 작업 실패: { $error }
zotseek-modelDownloadRevealFailedTitle = 설치 위치를 열 수 없음
zotseek-modelDownloadRevealFailedMessage = ZotSeek가 모델 설치 위치를 열 수 없습니다. 다음 경로를 복사하여 수동으로 여세요:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = 권장값 사용
zotseek-pref-serverConfigTitle = Local Server 모델
zotseek-pref-serverConfigDesc = 프로필 JSON 템플릿에서 고정된 Local Server 모델 슬롯을 설정합니다. ZotSeek는 시작할 때 이를 검증합니다. 파일을 편집한 뒤 Zotero를 다시 시작해야 적용됩니다.
zotseek-pref-serverConfigPath = 템플릿:
zotseek-pref-serverConfigNotLoaded = 템플릿이 아직 로드되지 않았습니다. Zotero를 다시 시작하세요.
zotseek-pref-serverConfigLoaded = Local Server ({ $model })이(가) 설정되었습니다. 파일을 편집한 뒤 Zotero를 다시 시작해야 적용됩니다.
zotseek-pref-serverConfigNone = Local Server (NONE): Local Server 모델이 설정되지 않았습니다. 모델 메뉴에서 Local Server를 선택하면 설정 안내를 볼 수 있습니다.
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN): 구성 오류 { $errors }개. 모델 ID, 루프백 서비스 URL, 벡터 차원, 토큰 예산 및 쿼리/문서 접두사를 확인하세요.
zotseek-pref-serverModelIncomplete = Local Server 모델 정보가 불완전합니다. JSON 템플릿을 구성하고 Zotero를 다시 시작하세요.
zotseek-serverConfigRequiredTitle = Local Server 설정
zotseek-serverConfigRequiredMessage =
    Local Server를 선택했습니다. 설정을 마칠 때까지 색인과 의미 검색을 사용할 수 없습니다. 키워드 검색은 계속 사용할 수 있습니다.

    { $guidance }

    설정 파일: { $path }
zotseek-serverConfigMissingEntry = 설정 파일의 model 필드를 입력하고 저장한 뒤 Zotero를 다시 시작하세요.
zotseek-serverConfigInvalidEntry = 템플릿에 구성 오류가 { $errors }개 있습니다. 템플릿의 예시를 사용하여 모델 ID, 루프백 서비스 URL, 벡터 차원, 토큰 예산 및 쿼리/문서 접두사를 완성하세요.
zotseek-serverConfigOpenLocation = 파일 위치 열기
    .label = 파일 위치 열기
zotseek-serverConfigClose = 닫기
zotseek-serverConfigRevealFailedTitle = 파일 위치를 열 수 없음
zotseek-serverConfigRevealFailedMessage = ZotSeek가 구성 파일 위치를 열 수 없습니다. 다음 경로를 복사하여 수동으로 여세요:

    { $path }
zotseek-pref-maxChunks = 문서당 최대 청크
zotseek-pref-maxChunksDesc = 긴 문서의 제한 (1~200)
zotseek-pref-excludeBooks =
    .label = 책을 색인에서 제외
zotseek-pref-excludeBooksDesc = 책은 색인되지 않습니다. 책의 기존 ZotSeek-U 색인은 다음 색인 확인 때 제거됩니다.
zotseek-pref-excludeTag = 제외할 태그
zotseek-pref-excludeTagDesc = 이 태그가 있는 항목은 색인되지 않습니다. 일치하는 항목의 기존 ZotSeek-U 색인은 다음 확인 때 제거됩니다. 사용하지 않으려면 비워 두세요.
zotseek-pref-actions = 작업
zotseek-pref-maintenanceRepair = 유지 관리 및 복구
zotseek-pref-updateIndex =
    .label = 색인 확인 및 업데이트
zotseek-pref-recommended = ✓ 권장
zotseek-pref-updateIndexDesc = 누락된 항목을 추가하고 메타데이터, 노트 또는 색인 설정이 변경된 항목을 업데이트합니다. 변경되지 않은 항목은 건너뛰며 Zotero에서 삭제되었거나 색인 규칙에서 제외된 항목의 레코드를 제거합니다. 색인 설정 변경으로 기존 항목을 다시 계산할 수 있습니다.
zotseek-pref-rebuildIndex =
    .label = 색인 재구성
zotseek-pref-rebuildIndexDesc = 현재 모델의 색인을 다시 만듭니다. 확인 창에서 삭제 및 재구성 범위와 수동 OCR에 미치는 영향을 확인할 수 있습니다.
zotseek-pref-clearIndex =
    .label = 색인 지우기
zotseek-pref-dangerZone = 위험 영역
zotseek-pref-destructive = ⚠ 되돌릴 수 없는 작업
zotseek-pref-clearIndexDesc = 데이터베이스에서 모든 임베딩을 제거합니다. 이후 다시 색인해야 합니다.
zotseek-pref-about = 정보
zotseek-pref-version = 버전:
zotseek-pref-githubRepo =
    .value = GitHub 저장소
zotseek-pref-modelLine = 모델: { $model }
zotseek-pref-avgLine = 평균: { $avg } 청크/문서
zotseek-pref-lastIndexedLine = 마지막 색인: { $date }
zotseek-pref-compacted = 데이터베이스 압축 완료
zotseek-pref-compactionFailed = 데이터베이스 압축 실패
zotseek-pref-healthHeader = 데이터베이스 상태
zotseek-pref-healthOrphans = 해결되지 않은 임베딩: { $count }
zotseek-pref-healthOrphansDesc = 현재 라이브러리의 원본 항목과 연결되지 않은 임베딩입니다. 삭제하면 공간이 확보되지만 되돌릴 수 없습니다.
zotseek-pref-healthPurgeOrphans =
    .label = 고아 데이터 삭제
zotseek-pref-healthPurgeConfirmTitle = 해결되지 않은 임베딩 삭제
zotseek-pref-healthPurgeConfirmMsg = 현재 Zotero 라이브러리에서 찾을 수 없는 항목의 임베딩을 영구 삭제합니다. 계속하시겠습니까?
zotseek-pref-healthPurgeDoneTitle = 고아 데이터 삭제 완료
zotseek-pref-healthPurgeDoneMsg = 해결되지 않은 항목 { $count }개를 제거했습니다.
zotseek-pref-healthPurgeFailedTitle = 삭제 실패
zotseek-pref-modelCoverageNoItems = 아직 색인된 항목이 없습니다.
zotseek-pref-modelCoverage = 현재 모델로 검색 가능한 항목: { $total }개 중 { $covered }개
zotseek-pref-modelServerEntry = 로컬 서버 ({ $model }) · { $dimensions }차원 · { $url }
zotseek-pref-modelIndexStats = 항목 { $items }개 · 청크 { $chunks }개 · { $size }
zotseek-pref-modelNotIndexed = 색인되지 않음
zotseek-pref-modelConfiguredInJson = JSON에서 설정
zotseek-pref-modelServerEditHint = 이 항목을 변경하려면 서버 모델 템플릿을 편집하고 Zotero를 다시 시작하세요.
zotseek-pref-modelBundledRemovalHint = ZotSeek에 포함된 기본 모델은 삭제할 수 없습니다.
zotseek-pref-modelActiveRemovalHint = 현재 모델을 삭제하려면 먼저 다른 모델로 전환하세요.
zotseek-pref-modelTemplate = 템플릿
zotseek-pref-modelActive = 사용 중
zotseek-pref-manageModelsNote = ‘삭제’를 누르면 설치된 로컬 모델과 해당 임베딩이 삭제됩니다. 로컬 서버 모델은 JSON 템플릿에서 관리합니다. 클라우드 모델은 아래에서 설정할 수 있습니다.
zotseek-pref-modelSwitchIndexing = 모델을 전환하기 전에 현재 색인 작업을 완료하거나 취소하세요.
zotseek-pref-compactDatabaseReclaim =
    .label = 데이터베이스 압축 ({ $size } 확보 가능)
zotseek-pref-excludeTagPlaceholder =
    .placeholder = 태그 이름 입력

## Search dialog
zotseek-search-search =
    .value = 검색:
zotseek-search-placeholder =
    .placeholder = 검색어를 입력하세요 (입력하는 동안 자동 검색)… | 예: 높은 양육 스트레스와 낮은 부모-자녀 간 뇌 동기화의 관련 문헌
zotseek-search-addQuery =
    .label = +
    .tooltiptext = AND/OR 조합을 위한 검색어 추가
zotseek-search-searchBtn =
    .label = 검색
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = 사용:
zotseek-search-minimum =
    .label = 최소
zotseek-search-product =
    .label = 곱
zotseek-search-average =
    .label = 평균
zotseek-search-andDesc =
    .value = — 두 검색어 모두와 일치하는 결과
zotseek-search-query2 =
    .value = 검색어 2:
zotseek-search-query3 =
    .value = 검색어 3:
zotseek-search-query4 =
    .value = 검색어 4:
zotseek-search-enterQuery = 검색어 { $n } 입력…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = 이 검색어 제거
zotseek-search-mode =
    .value = 모드:
zotseek-search-modeHybrid =
    .label = 🔗 하이브리드 (권장)
zotseek-search-modeSemantic =
    .label = 🧠 의미 검색만
zotseek-search-modeKeyword =
    .label = 🔤 키워드만
zotseek-search-modeDesc =
    .value = 일치 유형: 🔗 두 검색 모두 · 🧠 AI 일치 · 🔤 키워드 일치
zotseek-search-results =
    .value = 결과:
zotseek-search-bySection = 섹션별
zotseek-search-byLocation = 위치별 (정확한 페이지 및 문단)
zotseek-search-settings =
    .label = ⚙ 설정
    .tooltiptext = ZotSeek 환경 설정 열기
zotseek-search-openSelected =
    .label = 선택 항목 열기
zotseek-search-close =
    .label = 닫기
zotseek-search-initializing = 검색 초기화 중…
zotseek-search-hybrid = 하이브리드
zotseek-search-semantic = 의미 검색
zotseek-search-keyword = 키워드
zotseek-search-loadingModel = AI 모델 로드 중 (처음에는 시간이 걸릴 수 있음)…
zotseek-search-finding = { $mode } 검색: 항목 찾는 중…
zotseek-search-findingMulti = { $mode } 검색 ({ $op }): 항목 찾는 중…
zotseek-search-noItemsFound = 항목을 찾을 수 없습니다
zotseek-search-showInLibrary = 라이브러리에서 보기
zotseek-search-showItemsInLibrary = 라이브러리에서 { $count }개 항목 보기
zotseek-search-addToCollection = 컬렉션에 추가
zotseek-search-noCollections = 컬렉션 없음
zotseek-search-moreCollections = …외 { $count }개
zotseek-search-foundItems = { $count }개 항목을 찾았습니다
zotseek-search-foundItemsFromMatches = { $matches }개 일치에서 { $count }개 항목을 찾았습니다
zotseek-search-foundItemsQuery = { $query }에서 { $count }개 항목을 찾았습니다
zotseek-search-searching = 검색 중…
zotseek-search-searchLabel = 검색
zotseek-search-searchingMoment = 잠시 후 검색합니다…
zotseek-search-queryTooShort = CJK 문자는 2자 이상, 그 외 문자는 3자 이상 입력하세요
zotseek-search-failed = 검색 실패: { $error }
zotseek-search-noItemsMatchingAll = 모든 검색어와 일치하는 항목이 없습니다
zotseek-search-matchBoth = — 두 검색어 모두와 일치하는 결과
zotseek-search-matchAll = — 모든 검색어와 일치하는 결과
zotseek-search-matchAny = — 검색어 중 하나와 일치하는 결과

## Results table columns
zotseek-column-match = 일치도
zotseek-column-title = 제목
zotseek-column-authors = 저자
zotseek-column-year = 연도
zotseek-column-location = 위치
zotseek-column-section = 섹션

## Source labels
zotseek-source-abstract = 초록
zotseek-source-fulltext = 전체 텍스트
zotseek-source-title = 제목
zotseek-source-methods = 방법
zotseek-source-results = 결과
zotseek-source-content = 내용
zotseek-source-note = 노트
zotseek-search-hybrid-menuitem =
    .label = 🔗 하이브리드 (권장)
zotseek-search-semantic-menuitem =
    .label = 🧠 의미 검색만
zotseek-search-keyword-menuitem =
    .label = 🔤 키워드만

## Similar documents dialog
zotseek-similar-title =
    .title = 유사 문서 찾기
zotseek-similar-similarTo = 다음과 유사:{ " " }
zotseek-similar-loading = 로드 중…
zotseek-similar-openSelected =
    .label = 선택 항목 열기
zotseek-similar-close =
    .label = 닫기
zotseek-similar-initFailed = 초기화 실패: { $error }
zotseek-similar-noSource = 원본 문서를 선택하지 않았습니다
zotseek-similar-itemNotInLocalLibrary = 이 항목은 로컬 Zotero 라이브러리에 없습니다.
zotseek-similar-finding = 유사 문서를 찾는 중…
zotseek-similar-loadingModel = AI 모델 로드 중…
zotseek-similar-searching = 검색 중…
zotseek-similar-noResults = 유사 문서를 찾을 수 없습니다
zotseek-similar-found = 유사 문서 { $count }개를 찾았습니다
zotseek-similar-searchFailed = 검색 실패: { $error }

## Indexing progress
zotseek-indexing-title = ZotSeek 색인 작업
zotseek-indexing-clearTitle = ZotSeek 색인 지우기
zotseek-indexing-clearConfirmTitle = ZotSeek 색인 지우기
zotseek-indexing-clearConfirmMsg =
    · 모든 라이브러리와 모델의 ZotSeek 색인을 비웁니다.
    ZotSeek 검색을 다시 사용하려면 라이브러리를 다시 색인해야 합니다.

    Zotero 문헌, PDF, 노트와 OCR 캐시는 유지됩니다.
zotseek-indexing-clearConfirmButton = 색인 지우기
zotseek-indexing-initStorage = 저장 공간 초기화 중…
zotseek-indexing-deletingAll = 모든 임베딩 삭제 중…
zotseek-indexing-clearedSuccess = 색인을 성공적으로 지웠습니다!
zotseek-indexing-clearedMsg = 색인을 성공적으로 지웠습니다.

    이제 라이브러리를 다시 색인할 수 있습니다.
zotseek-indexing-rebuildTitle = ZotSeek 색인 재구성
zotseek-indexing-rebuildConfirmTitle = ZotSeek 색인 재구성
zotseek-indexing-rebuildConfirmMsg = 개인 및 그룹의 모든 라이브러리에서 현재 모델의 색인을 먼저 지운 뒤 { $scope }의 항목 약 { $count }개를 다시 색인합니다. 다른 모델의 색인은 유지됩니다.
zotseek-indexing-rebuildOcrNotice = 전문 모드로 다시 색인할 때 기본적으로 PDF 파일을 읽습니다. 수동으로 제공한 OCR 캐시에서 읽었던 텍스트는 캐시와 백업이 남아 있어도 ZotSeek 검색 결과에서 사라질 수 있습니다.
zotseek-indexing-rebuildConfirmButton = 색인 재구성
zotseek-indexing-strategyUpdateTitle = ZotSeek · 색인 분할 방식 업데이트
zotseek-indexing-strategyUpdateMessage = { $scope }의 항목 { $count }개가 이전 분할 방식을 사용하며 색인을 업데이트할 수 있습니다.
zotseek-indexing-strategyUpdateButton = 색인 업데이트
zotseek-indexing-strategyUpdateCloud = 업데이트할 때 해당 색인 텍스트를 { $provider }에 전송합니다. 요금이 발생할 수 있습니다.
zotseek-indexing-strategyUpdateResult = { $processed }개 처리, 색인 { $updated }개 업데이트, 이전 색인 { $kept }개 유지.
zotseek-indexing-strategyUpdateUnavailable = 현재 범위에서 업데이트할 수 있는 이전 색인을 찾지 못했습니다.
zotseek-indexing-strategyUpdateBlocked =
    · 처리할 이전 색인이 있습니다
    색인 작업이 진행 중입니다. 나중에 다시 시도하세요.
zotseek-indexing-rebuildingTitle = ZotSeek 색인 재구성 중
zotseek-indexing-clearingExisting = 기존 색인 지우는 중…
zotseek-indexing-existingCleared = ✓ 현재 모델의 색인을 지웠습니다
zotseek-indexing-loading = 로드 중…
zotseek-indexing-alreadyInProgress = 색인 작업이 진행 중입니다. 작업이 끝난 뒤 다시 시도하세요.
zotseek-indexing-selectItems = 색인할 항목을 선택하세요.
zotseek-indexing-selectCollection = 먼저 컬렉션을 선택하세요.

    (왼쪽 사이드바에서 컬렉션을 클릭)
zotseek-indexing-emptyCollection = ‘{ $name }’ 컬렉션에 문헌이 없습니다.
zotseek-indexing-emptyCollections = 선택한 컬렉션 { $count }개에 문헌이 없습니다.
zotseek-indexing-updateTitle = ZotSeek - 색인 확인 및 업데이트
zotseek-indexing-updateConfirmMsg = { $scope }의 색인을 확인하고 업데이트하시겠습니까? ZotSeek는 누락된 항목을 추가하고 메타데이터, 노트 또는 색인 설정이 변경된 항목을 업데이트합니다. 변경되지 않은 항목은 건너뛰며 Zotero에서 삭제되었거나 색인 규칙에서 제외된 항목의 레코드를 제거합니다. 색인 설정 변경으로 현재 설정을 사용해 기존 항목을 다시 계산할 수 있습니다.
zotseek-indexing-updateConfirmButton = 색인 확인 및 업데이트
zotseek-indexing-confirmCancel = 취소
zotseek-indexing-scopeUser = 개인 라이브러리
zotseek-indexing-scopeAll = 모든 라이브러리 (개인 + 그룹)
zotseek-indexing-configChangeTitle = ZotSeek · 색인 설정이 변경됨
zotseek-indexing-configChangeMessage =
    { $scope }에서 이미 색인된 항목 { $affected }개의 설정 기록을 업데이트해야 합니다.
    { $rebuildRequired ->
        [0] 이번 설정 변경으로 인한 임베딩 재계산은 필요하지 않습니다.
       *[other] 이번 설정 변경으로 기존 항목 { $rebuildRequired }개를 다시 처리합니다. 임베딩을 다시 계산할 수 있습니다.
    }
    새 항목, 내용이 바뀐 항목, 삭제 대상 색인도 확인합니다.
zotseek-indexing-configChangeLater = 나중에

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · 색인 다시 시작
zotseek-resume-message =
    · 이전 색인 작업이 중단되었습니다.

    ‘색인 계속’을 누르면 { $scope }의 항목 { $count }개를 확인한 뒤 미완료 또는 업데이트가 필요한 것만 처리합니다.

    ‘나중에’를 누르거나 창을 닫으면 Zotero를 다음에 시작할 때 다시 묻습니다.
zotseek-resume-confirm = 색인 계속
zotseek-resume-scopeLibrary = 라이브러리
zotseek-resume-scopeUserLibrary = 개인 라이브러리
zotseek-resume-scopeCollection = ‘{ $name }’ 컬렉션
zotseek-resume-scopeCollections = 선택한 컬렉션 { $count }개
zotseek-resume-scopeItems = 선택 항목 범위
zotseek-indexing-noItemsSelected = 선택한 항목이 없습니다
zotseek-indexing-removedItems = 색인에서 항목 { $count }개를 제거했습니다
zotseek-indexing-notInIndex = 선택한 항목이 색인에 없습니다
zotseek-indexing-removeFailed = 색인에서 제거하지 못했습니다
zotseek-indexing-mode = 색인 모드: { $mode }
zotseek-indexing-checking = 이미 색인된 항목 확인 중…
zotseek-indexing-skippedExcluded = ✓ 제외된 항목 { $count }개 건너뜀
zotseek-indexing-skippedIndexed = ✓ 이미 색인된 항목 { $count }개 건너뜀
zotseek-indexing-allIndexed = 모든 항목이 이미 색인되어 있습니다!
zotseek-indexing-allInIndex = ✓ 항목 { $count }개가 이미 색인에 있습니다
zotseek-indexing-nothingToIndex = 색인할 항목이 없습니다 — 모두 최신 상태입니다!
zotseek-indexing-loadingModel = AI 모델 로드 중 (Transformers.js)…
zotseek-indexing-modelLoaded = ✓ AI 모델을 로드했습니다
zotseek-indexing-batchExtracting = 배치 { $current }/{ $total }: 텍스트 추출 중…
zotseek-indexing-batchEmbedding = 배치 { $current }/{ $total }: 임베딩 생성 중…
zotseek-indexing-batchEmbeddingChunks = 배치 { $current }/{ $total }: 청크 임베딩 중
zotseek-indexing-chunksFailed = ⚠ { $items }에서 청크 { $count }개 건너뜀
zotseek-indexing-batchSaving = 배치 { $current }/{ $total }: 체크포인트 저장 중…
zotseek-indexing-checkpoint = ✓ 체크포인트 { $current }/{ $total }: 항목 { $items }개, 청크 { $chunks }개 저장
zotseek-indexing-complete = 색인 완료!
zotseek-indexing-completeMode = ✓ 모드: { $mode }
zotseek-indexing-completePrevious = ✓ 기존 색인: 항목 { $count }개
zotseek-indexing-completeNew = ✓ 새로 색인: 항목 { $count }개
zotseek-indexing-completeChunks = ✓ 총 청크: { $count }
zotseek-indexing-completeAvg = ✓ 항목당 평균 청크: { $avg }
zotseek-indexing-completeDuration = ✓ 소요 시간: { $duration }
zotseek-indexing-completeNoContent = ⚠ 내용 없음: 항목 { $count }개
zotseek-indexing-truncationTitle = 일부 내용이 색인되지 않았습니다
zotseek-indexing-truncationDetail = 항목 { $count }개가 청크 수 제한을 초과했습니다. 이미 색인된 내용은 계속 검색할 수 있습니다.
zotseek-indexing-completeSuccess = 색인이 성공적으로 완료되었습니다!
zotseek-indexing-cancelled = 색인 취소됨
zotseek-indexing-pauseAction = 색인 일시 중지
zotseek-indexing-pausingAction = 일시 중지 중…
zotseek-indexing-pauseTooltip = 현재 안전한 체크포인트 후 중지하고 다음 Zotero 시작 때 재개
zotseek-indexing-paused = 색인이 일시 중지되었습니다. 다음 Zotero 시작 때 이 범위의 재개를 제안합니다.
zotseek-indexing-failed = 색인 실패: { $error }
zotseek-indexing-clearFailed = 색인을 지우지 못했습니다: { $error }
zotseek-indexing-rebuildFailed = 색인을 다시 만들지 못했습니다: { $error }
zotseek-indexing-batchExtractingItem = 배치 { $current }/{ $total }: { $title }
zotseek-indexing-progressItems = 항목 { $count }개를 색인하는 중…
zotseek-indexing-progressCount = 처리한 항목: { $current }/{ $total }개
zotseek-indexing-progressEta =
    { $minutes ->
        [0] 예상 남은 시간: { $seconds }초
       *[other] 예상 남은 시간: { $minutes }분 { $seconds }초
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = 색인 중: { $title }
zotseek-indexing-progressLoadingModel = 모델 로드 중…
zotseek-indexing-allExcluded = 모든 항목이 색인에서 제외되었습니다
zotseek-indexing-extracting = 추출 중…
zotseek-indexing-noContent = ✗ 내용을 찾을 수 없음
zotseek-indexing-embedding = 임베딩 중 { $current }/{ $total }…
zotseek-indexing-saving = 저장 중…
zotseek-indexing-chunksIndexed = ✓ 청크 { $count }개 색인됨
zotseek-indexing-chunksIndexedWithFailed = ✓ 청크 { $count }개 색인됨 ({ $failed }개 실패)

## Export to Collection
zotseek-export-saveAsCollection =
    .label = 결과를 컬렉션으로 저장
zotseek-export-addToCollectionNew =
    .label = 새 컬렉션…
zotseek-export-dialogTitle =
    .title = 결과를 컬렉션으로 저장
zotseek-export-nameLabel =
    .value = 컬렉션 이름:
zotseek-export-libraryLabel =
    .value = 라이브러리:
zotseek-export-ok =
    .label = 저장
zotseek-export-cancel =
    .label = 취소
zotseek-export-itemcountSimple = 항목 { $count }개 → { $destination }
zotseek-export-itemcountFiltered = 전체 { $total }개 중 { $kept }개를 ‘{ $destination }’에 저장합니다. 건너뛴 이유: { $reasons }.
zotseek-export-reasonOtherLibrary = 다른 라이브러리에 { $count }개
zotseek-export-reasonDeleted = 삭제됨 { $count }개
zotseek-export-itemcountEmpty = 추가할 항목이 없습니다.
zotseek-export-statusExported = “{ $name }”에 항목 { $count }개를 추가했습니다.
zotseek-export-statusExportedSkipped = “{ $name }”에 항목 { $count }개를 추가하고 { $skipped }개를 건너뛰었습니다.
zotseek-export-statusFailed = 결과를 컬렉션으로 저장하지 못했습니다.

## Preference group headers
zotseek-prefs-group-status = 상태
zotseek-prefs-group-models = 모델
zotseek-prefs-group-indexing = 색인
zotseek-prefs-group-search = 검색
zotseek-prefs-group-maintenance = 통합 및 유지 관리
zotseek-prefs-exclusions = 제외

## Model section headers
zotseek-pref-embeddingModelTitle = 임베딩 모델
zotseek-pref-manageModelsTitle = 설치된 모델 관리
zotseek-indexing-cloudRebuildConfirmTitle = 클라우드 색인을 다시 만들까요?
zotseek-indexing-cloudRebuildConfirmMsg = { $scope }에서 항목 약 { $count }개의 색인을 다시 만듭니다. 각 항목의 처리가 성공한 뒤 기존 색인을 교체합니다. 텍스트는 설정된 클라우드 제공업체로 전송되며 요금이 부과될 수 있습니다.
zotseek-indexing-cloudStrategyRebuildConfirmMsg = 클라우드 색인이 이전 분할 방식을 사용합니다. 개인 및 그룹의 모든 라이브러리에서 현재 모델의 색인을 지우고 { $scope }의 항목 약 { $count }개를 다시 색인합니다. 텍스트는 설정된 클라우드 제공업체로 전송되며 요금이 부과될 수 있습니다. 다른 모델의 색인은 유지됩니다.

## 문헌 브리프 설정

zotseek-prefs-group-brief = 문헌 브리프 (실험적)
zotseek-pref-brief-title = 문헌 브리프
zotseek-pref-brief-enabled =
    .label = 문헌 브리프 활성화
zotseek-pref-brief-enabled-desc = 필요할 때 논문의 PDF에서 실험적인 문헌 브리프를 생성합니다.
zotseek-pref-brief-provider = 공유 제공업체
zotseek-pref-brief-open-cloud-settings = 자격 증명 구성
zotseek-pref-brief-model = 생성 모델
zotseek-pref-brief-test = 연결 테스트
zotseek-pref-brief-create-prompts = 내 브리프 프롬프트 만들기…
zotseek-pref-brief-create-prompts-desc = 일반 논문과 리뷰 또는 이론 논문에 사용할 프롬프트 쌍을 만듭니다.
zotseek-pref-brief-standard-prompt = 일반 논문 프롬프트
zotseek-pref-brief-review-prompt = 리뷰/이론 프롬프트
zotseek-pref-brief-advanced = 고급
zotseek-pref-brief-import-standard = 일반 프롬프트 가져오기…
zotseek-pref-brief-import-review = 리뷰 프롬프트 가져오기…
zotseek-pref-brief-reset-prompts = 기본 제공 프롬프트 복원
zotseek-pref-brief-max-input = 최대 입력 토큰
zotseek-pref-brief-max-input-desc = 생성 모델 입력 예산입니다.
zotseek-pref-brief-max-output = 최대 출력 토큰
zotseek-pref-brief-max-output-desc = 생성을 위해 예약된 출력 예산입니다.
zotseek-pref-brief-thinking-enabled =
    .label = 확장 추론 활성화

## 문헌 브리프 프롬프트 마법사

zotseek-brief-prompt-wizard-title = 문헌 브리프 프롬프트 사용자 지정
zotseek-brief-prompt-wizard-domain-label = 주제 또는 연구 분야
zotseek-brief-prompt-wizard-language-label = 출력 언어
zotseek-brief-prompt-wizard-habits-label = 읽기 및 분석 선호 사항
zotseek-brief-prompt-wizard-location-label = 프롬프트 위치
zotseek-brief-prompt-wizard-open-location = 프롬프트 폴더 열기
zotseek-brief-prompt-wizard-cancel = 취소

## 문헌 브리프 상태 및 동의

zotseek-pref-brief-prompt-bundled = 기본 제공 ({ $file })
zotseek-pref-brief-prompt-time-unknown = 업데이트 시간 알 수 없음
zotseek-pref-brief-prompt-custom = 사용자 지정 ({ $file }), 업데이트됨 { $updated }
zotseek-pref-brief-provider-summary = 제공업체: { $provider } · 자격 증명: { $credential }
zotseek-pref-brief-key-configured = API 키 구성됨
zotseek-pref-brief-key-missing = API 키가 구성되지 않음
zotseek-pref-brief-unsupported-provider = 문헌 브리프는 현재 Alibaba Bailian만 지원합니다.
zotseek-pref-brief-key-required = 문헌 브리프를 사용하기 전에 Alibaba Bailian API 키를 구성하세요.
zotseek-pref-brief-connection-verified = 연결 확인됨
zotseek-pref-brief-connection-not-verified = 연결이 확인되지 않음
zotseek-pref-brief-invalid-settings = 잘못된 브리프 설정: { $error }
zotseek-pref-brief-status-failed = 브리프 생성 실패: { $error }
zotseek-pref-brief-settings-saved = 브리프 설정이 저장되었습니다.
zotseek-pref-brief-cancelling = 브리프 생성을 취소하는 중…
zotseek-pref-brief-consent-title = 문헌 브리프 생성을 허용하시겠습니까?
zotseek-pref-brief-test-consent-title = ZotSeek · 문헌 브리프 연결 테스트
zotseek-pref-brief-test-consent-message = { $provider }에 고정된 테스트 문구만 보냅니다. 소액의 API 요금이 발생할 수 있습니다.
zotseek-pref-brief-consent-message = 브리프를 생성하기 위해 ZotSeek가 논문의 제목, 초록, PDF 페이지 텍스트를 { $provider }으로 전송합니다. 프롬프트 템플릿을 만들 때는 두 템플릿과 양식 응답을 전송합니다. BYOK 계정에 요금이 발생할 수 있으며 연결 테스트에도 소액의 요금이 발생할 수 있습니다. 계속하시겠습니까?
zotseek-pref-brief-testing = 연결 테스트 중…
zotseek-pref-brief-test-failed = 연결 테스트 실패: { $error }
zotseek-pref-brief-connection-required = 브리프를 생성하기 전에 연결을 확인하세요.
zotseek-pref-brief-import-failed = 프롬프트 가져오기 실패: { $error }
zotseek-pref-brief-reset-title = ZotSeek · 내장 프롬프트 복원
zotseek-pref-brief-reset-message =
    일반 논문과 리뷰·이론 논문에 사용하는 두 프롬프트를 모두 내장 버전으로 되돌립니다.

    가져온 원본과 다운로드한 파일은 유지됩니다.
zotseek-pref-brief-reset-done = 기본 제공 프롬프트가 복원되었습니다.

## Literature brief menu and runtime status

zotseek-menu-generateBrief = 문헌 브리프 생성
zotseek-brief-disabled = 문헌 브리프가 비활성화되어 있습니다.
zotseek-brief-busy = 문헌 브리프 작업이 진행 중입니다. 작업이 끝난 뒤 다시 시도하세요.
zotseek-brief-connection-required = 생성하기 전에 문헌 브리프 연결을 확인하세요.
zotseek-brief-start-failed = 문헌 브리프 생성을 시작하지 못했습니다: { $error }
zotseek-brief-cancelling = 문헌 브리프 생성을 취소하는 중…
zotseek-brief-cancel-task = 작업 취소
zotseek-brief-cancel-tooltip = 이 문헌 브리프 작업 취소
zotseek-brief-progress-title = 문헌 브리프 생성
zotseek-brief-progress-summary = { $total }개 중 { $completed }개 완료 · 성공: { $success } · 실패: { $failed } · 건너뜀: { $skipped } · 취소됨: { $cancelled }
zotseek-brief-progress-active = 처리 중: { $title }
zotseek-brief-progress-latest = { $title }: { $status }
zotseek-brief-progress-latest-with-reason = { $title }: { $status } ({ $reason })
zotseek-brief-progress-complete = 문헌 브리프 작업이 완료되었습니다.
zotseek-brief-summary-title = ZotSeek · 문헌 브리프 결과
zotseek-brief-summary-message = 생성 { $success }편, 실패 { $failed }편, 건너뜀 { $skipped }편.
zotseek-brief-usage-heading = 제공자가 보고한 Token 사용량:
zotseek-brief-usage-input = 입력 { $tokens }
zotseek-brief-usage-output = 출력 { $tokens }
zotseek-brief-usage-reasoning = 추론 { $tokens } (별도)
zotseek-brief-usage-total = 제공업체가 보고한 총 사용량: { $tokens } 토큰.
zotseek-brief-usage-total-unavailable = 합계: 제공자가 사용 가능한 값을 반환하지 않음
zotseek-brief-usage-requests = 사용량 반환: { $reported } / { $total } 요청
zotseek-brief-usage-incomplete = 전체 요청 { $total }건 중 사용량이 반환된 { $reported }건만 집계했습니다.
zotseek-brief-status-success = 성공
zotseek-brief-status-failed = 실패
zotseek-brief-status-skipped = 건너뜀
zotseek-brief-status-cancelled = 취소됨
zotseek-brief-skip-reason-insufficient-text = 추출 가능한 PDF 텍스트 없음
zotseek-brief-skip-reason-existing-note = ZotSeek 브리프가 이미 있음
zotseek-brief-skip-reason-no-main-pdf = 기본 PDF 없음
zotseek-brief-select-one = 일반 논문 또는 PDF 첨부 파일 하나를 선택하세요.
zotseek-brief-invalid-selection = 선택한 항목은 유효한 논문 또는 PDF 첨부 파일이 아닙니다.
zotseek-brief-existing-note-title = 기존 하위 노트
zotseek-brief-existing-note-message = 이 문헌에 이미 노트가 있습니다. 별도의 브리프 노트를 만들까요?
zotseek-brief-select-collection = 먼저 컬렉션을 선택하세요.
zotseek-brief-no-eligible = 선택한 컬렉션에 브리프를 생성할 수 있는 문헌이 없습니다. 문헌을 추가하거나 다른 컬렉션을 선택하세요.
zotseek-brief-preparation-changed = 준비 중 제공자, 모델 또는 출력 제한이 변경되었습니다. 생성을 다시 시작하고 다시 확인하세요.
zotseek-brief-generation-confirm-title = 전송 및 문헌 브리프 생성을 확인할까요?
zotseek-brief-generation-confirm-message = { $count }개 논문의 브리프를 생성하고 제목, 초록 및 PDF 페이지 텍스트를 { $provider }(모델: { $model })에 전송합니다. 예상 입력: 약 { $inputTokens } tokens, 요청당 출력 한도: { $outputTokens } tokens, 예상 최소 요청 수: { $requests }회. 예상치는 참고용입니다. BYOK 계정에 요금이 발생할 수 있으며 최종 사용량과 청구는 제공자 정보를 따릅니다. 계속할까요?

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = 시작할 수 없습니다. 문헌 브리프 서비스를 사용할 수 없습니다.
zotseek-brief-wizard-generating = 쌍으로 된 프롬프트 파일을 생성하는 중…
zotseek-brief-wizard-required = 연구 분야와 출력 언어를 모두 입력하세요.
zotseek-brief-wizard-invalid-result = 문헌 브리프 서비스에서 사용할 수 있는 결과를 반환하지 않았습니다.
zotseek-brief-wizard-success = 프롬프트 파일을 성공적으로 생성했습니다.
zotseek-brief-wizard-success-no-path = 프롬프트 파일을 생성했지만 출력 위치가 반환되지 않았습니다.
zotseek-brief-wizard-downloaded-not-enabled = 프롬프트 파일은 다운로드되었지만 관리되는 쌍을 활성화하지 못했습니다. 다시 시도하거나 파일을 수동으로 가져오세요.
zotseek-brief-wizard-canceled = 생성을 취소했습니다.
zotseek-brief-wizard-canceling = 생성을 취소하는 중…
zotseek-brief-wizard-failed = 생성에 실패했습니다. 프롬프트 파일을 활성화하지 않았습니다.
zotseek-brief-wizard-open-failed = 프롬프트 파일 위치를 열 수 없습니다.
zotseek-brief-wizard-init-failed = 문헌 브리프 프롬프트 마법사를 시작할 수 없습니다.
zotseek-search-itemNotFound = 항목이 존재하지 않습니다
zotseek-search-extraQueryPlaceholder =
    .placeholder = 검색어 { $number } 입력…
zotseek-search-initFailed = 검색 창을 초기화하지 못했습니다: { $error }
zotseek-search-openItemFailed = Zotero에서 항목을 열지 못했습니다.
zotseek-search-addedToCollection = ‘{ $name }’에 항목 { $count }개를 추가했습니다.
zotseek-search-addToCollectionFailed = 컬렉션에 항목을 추가하지 못했습니다.
zotseek-search-untitled = 제목 없음
zotseek-search-itemNotSynced = [동기화되지 않음] { $title }
zotseek-pref-brief-refresh-models = 모델 목록 새로 고침
zotseek-pref-brief-models-loading = 현재 제공업체에서 사용할 수 있는 모델을 불러오는 중…
zotseek-pref-brief-models-loaded = 후보 모델 { $count }개를 불러왔습니다. 연결 테스트를 별도로 실행해야 합니다.
zotseek-pref-brief-models-empty = 후보 모델을 찾지 못했습니다. 모델 ID를 직접 입력할 수 있습니다.
zotseek-pref-brief-models-failed = 모델을 불러오지 못했습니다: { $error }. 모델을 직접 입력하고 테스트할 수 있습니다.
zotseek-brief-wizard-service-title = 문헌 브리프 생성 모델 연결
zotseek-brief-wizard-service-desc = 문헌 브리프는 클라우드 설정의 제공업체와 API 키를 사용합니다. 여기에서는 생성 모델을 선택하고 테스트하세요.
zotseek-brief-wizard-consent =
    .label = 현재 클라우드 제공업체에 연결 테스트 및 프롬프트 맞춤 설정 요청을 보내는 데 동의합니다
zotseek-brief-wizard-consent-desc = 테스트에서는 고정된 문장만 보냅니다. 맞춤 설정에서는 기본 템플릿 두 개와 답변을 보냅니다. 문헌, 노트 또는 파일 경로는 전송하지 않습니다.
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = 문헌 브리프를 생성할 모델을 입력하세요.
zotseek-brief-wizard-consent-required = 연결을 테스트하거나 프롬프트를 맞춤 설정하기 전에 위에 명시된 데이터 전송에 동의하세요.
zotseek-brief-wizard-test-required = 먼저 이 모델에 대한 별도의 연결 테스트를 실행하세요.
zotseek-brief-wizard-template-title = 프롬프트의 기본 템플릿 선택
zotseek-brief-wizard-template-desc = 기본 템플릿 두 개를 맞춤 설정하거나 그대로 사용하도록 선택하세요.
zotseek-brief-wizard-template-personalized-title = 나만의 프롬프트 만들기
zotseek-brief-wizard-template-personalized-desc = 짧은 질문 세 가지에 답하면 모델이 기본 템플릿 두 개의 필요한 부분을 수정합니다.
zotseek-brief-wizard-template-bundled-title = 안내를 건너뛰고 기본 템플릿 사용
zotseek-brief-wizard-template-bundled-desc = 기본 템플릿은 심리학, 발달심리학 및 인지신경과학 분야를 대상으로 하며 기본 출력 언어는 중국어입니다. 이 옵션을 선택하면 두 파일이 기본 다운로드 폴더에도 저장됩니다.
zotseek-brief-wizard-bundled-failed = 기본 프롬프트를 다운로드하거나 활성화하지 못했습니다. 기존 프롬프트 설정은 유지됩니다.
zotseek-brief-wizard-questions-title = 문헌을 어떻게 읽는지 알려주세요
zotseek-brief-wizard-questions-desc = 답변은 기본 템플릿 두 개를 조정하는 데 사용됩니다. 모델은 기존 템플릿을 바탕으로 프롬프트를 작성합니다.
zotseek-brief-wizard-domain-example = 예: 계산사회과학, 암 면역학, 교육공학.
zotseek-brief-wizard-focus-example = 선택 사항입니다. 예를 들어 연구 방법과 주요 수치를 강조하고, 정의와 원문 인용을 찾을 단서를 유지할 수 있습니다.
zotseek-brief-wizard-confirm-title = 생성 설정 확인
zotseek-brief-wizard-confirm-desc = 설정 요약을 확인하세요. 프롬프트를 생성하는 동안 문헌이나 노트를 읽지 않습니다.
zotseek-brief-wizard-confirm-disclosure = 모델은 기본 템플릿 두 개를 수정하여 일반 논문용 프롬프트와 리뷰 논문용 프롬프트를 하나씩 반환해야 합니다.
zotseek-brief-wizard-summary = 제공업체: { $provider } | 모델: { $model } | 분야: { $domain } | 언어: { $language } | 중점: { $focus }
zotseek-brief-wizard-summary-none = 지정 안 함
zotseek-brief-wizard-result-title = 문헌 브리프 설정 완료
zotseek-brief-wizard-bundled-success = 기본 프롬프트 두 개를 활성화했으며, 두 파일을 기본 다운로드 폴더에 저장했습니다. 나중에 안내를 다시 열거나 사용자 프롬프트를 가져올 수 있습니다.
zotseek-brief-wizard-progress = { $total }단계 중 { $current }단계
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = 소개
zotseek-brief-wizard-step-service = 서비스
zotseek-brief-wizard-step-template = 템플릿
zotseek-brief-wizard-step-questions = 요구 사항
zotseek-brief-wizard-step-confirm = 확인
zotseek-brief-wizard-intro-title = 문헌 브리프란?
zotseek-brief-wizard-intro-lead = 대규모 언어 모델이 문헌의 PDF를 읽고 간결하고 정확하며 근거를 확인할 수 있는 브리프를 작성합니다. 전문 용어와 데이터가 많은 논문을 읽기 쉽게 정리하여 해당 항목의 하위 노트로 저장합니다.
zotseek-brief-wizard-intro-readable-title = 정보가 풍부하고 읽기 쉬움
zotseek-brief-wizard-intro-readable-desc = 연구 질문, 방법, 결과, 논의로 구성하여 연구의 흐름, 주요 수치, 원문 인용을 찾을 단서를 유지합니다. 짧은 시간 안에 논문의 내용을 파악할 수 있습니다.
zotseek-brief-wizard-intro-search-title = 읽기도 쉽고 찾기도 쉬움
zotseek-brief-wizard-intro-search-desc = ZotSeek는 브리프 하위 노트를 노트 색인에 포함합니다. 구조화된 내용과 두 언어로 표시된 전문 용어 덕분에 의미 검색과 혼합 검색에서 논문의 방법과 결과를 직접 찾을 수 있습니다.
zotseek-brief-wizard-intro-privacy-title = 개인정보 보호와 안전을 직접 관리
zotseek-brief-wizard-intro-privacy-desc = 기본적으로 이 기능은 꺼져 있습니다. 요청을 보내기 전에 매번 확인을 요청하고 예상 토큰 사용량을 표시합니다. 사용자의 읽기 노트나 주석은 읽거나 업로드하지 않습니다.
zotseek-brief-wizard-back = 뒤로
zotseek-brief-wizard-next = 다음
zotseek-brief-wizard-generate = 생성 및 활성화
zotseek-brief-wizard-finish = 완료
zotseek-brief-skip-reason-garbled-text = PDF 텍스트가 심하게 손상되어 내용을 정확하게 파악할 수 없습니다
zotseek-pref-brief-model-needs-test = 연결 테스트 필요
zotseek-brief-wizard-service-restored = 현재 제공업체와 모델이 테스트를 통과했습니다. 기존 프롬프트는 활성 상태이며 문헌 브리프를 생성할 수 있습니다.
zotseek-brief-wizard-setup-damaged = 기존 프롬프트 설정을 수정해야 합니다. 기본 프롬프트를 선택하거나 두 개의 새 프롬프트를 만들어 계속하세요.

zotseek-pref-cloudRemoveApiKeyButton = API 키 삭제

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · 클라우드 API 키 교체

zotseek-pref-cloudReplaceApiKeyMessage = { $provider }의 새 API 키를 붙여 넣으세요. Zotero의 자격 증명 저장소에 암호화하여 저장합니다.

zotseek-pref-cloudReplaceApiKeyStopsBrief = 키를 교체하면 진행 중인 브리프 작업이 중단됩니다.

zotseek-pref-cloudConsentCustomTitle = ZotSeek · 사용자 지정 클라우드 모델 사용

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · 새 클라우드 주소 확인

zotseek-pref-cloudConsentNewEndpointMessage =
    서비스 주소가 변경되었습니다. 계속하면 ZotSeek가 API 키, 색인 텍스트와 의미 또는 혼합 검색어를 새 주소로 전송합니다.

    { $endpoint }

    ZotSeek는 서비스가 데이터를 처리하는 방식을 확인할 수 없습니다. 연결 테스트에는 고정 문구만 사용하며 제공업체에서 요금을 청구할 수 있습니다.

zotseek-pref-cloudConsentContinue = 동의하고 계속

zotseek-indexing-cloudCostTitle = ZotSeek · 클라우드 색인 비용 안내

zotseek-indexing-cloudCostMessage = 새 벡터 계산이 필요하면 ZotSeek가 해당 색인 텍스트를 { $provider }에 전송합니다. 요금이 발생할 수 있습니다.

zotseek-indexing-cloudCostContinue = 업데이트 계속

zotseek-search-serverNeedsConfiguration = Local Server가 설정되지 않았습니다. ‘설정 → 모델’에서 설정하거나 키워드 전용 검색으로 전환하세요.

zotseek-search-cloudUnavailable = 검색에 실패했습니다. 클라우드 서비스를 일시적으로 사용할 수 없습니다. 나중에 다시 시도하세요.

zotseek-search-cloudCredentialError = 검색에 실패했습니다. ZotSeek 설정에서 클라우드 API 키와 권한을 확인하세요.

zotseek-search-failedTryAgain = 검색에 실패했습니다. 다시 시도하세요.

zotseek-search-located = 라이브러리에서 항목 { $found }개를 찾았습니다.

zotseek-search-locatedWithMissing = 라이브러리에서 항목 { $found }개를 찾았으며 { $missing }개는 찾지 못했습니다.

zotseek-export-statusReasons = 건너뛴 항목: { $reasons }.

zotseek-indexing-collectionReadFailed = ‘{ $name }’ 컬렉션을 읽을 수 없습니다. 나중에 다시 시도하세요.

zotseek-indexing-collectionsReadFailed = 선택한 컬렉션 { $count }개를 읽을 수 없습니다. 나중에 다시 시도하세요.

zotseek-indexing-scopeCollection = ‘{ $name }’ 컬렉션

zotseek-indexing-configChangeChunkReason = · 청크 수 제한이 높아졌습니다

zotseek-indexing-configChangeReason = · 색인 설정이 변경되었습니다

zotseek-indexing-configChangeMixed = { $scope }에서 항목 { $rebuild }개를 다시 처리해야 하며 { $reuse }개는 기존 색인을 사용할 수 있습니다.

zotseek-indexing-configChangeReprocess = { $scope }에서 항목 { $rebuild }개를 다시 처리해야 합니다.

zotseek-indexing-configChangeReuse = { $scope }에서 항목 { $reuse }개는 다시 처리할 필요 없이 기존 색인을 사용할 수 있습니다.

zotseek-indexing-configChangeFollowup = ‘색인 확인 및 업데이트’를 누르면 새 항목을 색인하고 삭제되거나 제외된 항목의 색인 기록도 제거합니다.

zotseek-indexing-strategyUpdateSelected = 선택한 항목 중 { $count }개가 이전 분할 방식을 사용하며 업데이트할 수 있습니다.

zotseek-indexing-strategyUpdatePreserve = ZotSeek는 항목을 하나씩 처리하고 성공한 뒤에만 이전 색인을 바꿉니다. 그전까지 기존 색인에서 검색할 수 있습니다. PDF 텍스트가 없으면 이전 색인을 유지합니다.

zotseek-indexing-resultChecked = 항목 { $count }개 확인

zotseek-indexing-resultNew = 새로 색인: { $count }개

zotseek-indexing-resultUpdated = 기존 색인 업데이트: { $count }개

zotseek-indexing-resultRemoved = 색인 기록 제거: { $count }개

zotseek-indexing-resultFailed = 처리 실패: { $count }개

zotseek-indexing-resultExcludedBooks = 현재 설정에 따라 도서 { $count }권이 제외되었습니다.

zotseek-indexing-truncationAdvice = 더 많은 내용을 포함하려면 청크 수 제한을 높이고 색인을 업데이트하세요.

zotseek-indexing-incompleteTitle = 항목 { $count }개의 색인이 미완료 상태입니다

zotseek-indexing-reasonSeparator = { ", " }

zotseek-indexing-failureCount = { $reason }: { $count }개

zotseek-indexing-failure-no-text = 사용할 수 있는 텍스트 없음

zotseek-indexing-failure-embedding = 벡터 계산 실패

zotseek-indexing-failure-storage = 색인 저장 실패

zotseek-indexing-failure-preserved = 이전 색인 유지

zotseek-indexing-failure-other = 색인 미완료

zotseek-pref-indexActivity =
    .label = 활동 기록

zotseek-indexing-activityTitle = ZotSeek · 활동 기록

zotseek-indexing-activityOpenTask = 기록 보기

zotseek-indexing-activityEmpty = 최근 색인 작업이 없습니다.

zotseek-indexing-activityReadError = 활동 기록을 열 수 없습니다.

zotseek-indexing-activitySaved = 색인 저장 또는 업데이트

zotseek-indexing-activityPartialHistory = 일부 기록을 읽을 수 없습니다.
zotseek-indexing-activityStatusCompleted = 완료
zotseek-indexing-activityStatusIssues = 종료 · 미완료 { $count }개
zotseek-indexing-activityStatusPaused = 일시 중지
zotseek-indexing-activityStatusInterrupted = 중단됨
zotseek-indexing-activityStatusUnchanged = 변경 없음
zotseek-indexing-activityCountChecked = 확인
zotseek-indexing-activityCountNew = 신규
zotseek-indexing-activityCountUpdated = 업데이트
zotseek-indexing-activityCountUnchanged = 변경 없음
zotseek-indexing-activityCountFailed = 미완료
zotseek-indexing-activityCountRemoved = 삭제된 색인
zotseek-indexing-activityItemNew = 색인 생성됨
zotseek-indexing-activityItemUpdated = 색인 업데이트됨

zotseek-indexing-activityInterrupted = 색인 작업이 중단되었습니다.

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = 확인 { $checked }개, 저장 또는 업데이트 { $saved }개, 실패 { $failed }개, 제거 { $removed }개.

zotseek-indexing-activityKind-update = 색인 업데이트

zotseek-indexing-activityKind-rebuild = 색인 재구축

zotseek-indexing-activityKind-startup = 시작 시 색인 확인

zotseek-indexing-activityKind-strategy = 색인 분할 방식 업데이트
zotseek-indexing-activityScopeUser = 내 라이브러리
zotseek-indexing-activityScopeAll = 모든 라이브러리 (개인 및 그룹)
zotseek-indexing-activityScopeLibrary = 라이브러리
zotseek-indexing-activityScopeItems = 선택한 항목
zotseek-indexing-activityScopeCollection = 컬렉션
zotseek-indexing-activityScopeNamedCollection = 컬렉션 ‘{ $name }’
zotseek-indexing-activityScopeCollections = 선택한 컬렉션 { $count }개

zotseek-indexing-removeConfirmTitle = ZotSeek 색인 제거

zotseek-indexing-removeConfirmButton = 색인 제거

zotseek-indexing-removeConfirmMessage = 선택한 항목 { $selected }개 중 { $indexed }개가 색인되어 있습니다. 해당 { $indexed }개 항목의 ZotSeek 색인을 모든 모델에서 제거합니다.

zotseek-indexing-removeResult = 색인 제거: { $count }개

zotseek-indexing-removeNotIndexed = 기존 색인 없음: { $count }개

zotseek-pref-purgeOrphansTitle = 고아 색인 정리

zotseek-pref-purgeOrphansConfirm = 정리

zotseek-pref-purgeOrphansMessage = 연결된 문헌을 찾을 수 없는 ZotSeek 색인 기록 { $count }개를 영구 삭제합니다.

zotseek-pref-purgeOrphansResult = 고아 색인 기록 { $count }개를 정리했습니다.

zotseek-pref-purgeOrphansError = 고아 색인 기록을 정리할 수 없습니다.

zotseek-pref-compactionError = 데이터베이스를 압축할 수 없습니다. 나중에 다시 시도하세요.

zotseek-pref-compactionResult = { $before } MB에서 { $after } MB로 압축하여 { $saved } MB를 확보했습니다.

zotseek-pref-modelBuildCloudTitle = ZotSeek · 클라우드 모델 색인 만들기

zotseek-pref-modelBuildLocalTitle = ZotSeek · 로컬 모델 색인 만들기

zotseek-pref-modelFillCloudTitle = ZotSeek · 클라우드 모델 색인 채우기

zotseek-pref-modelFillLocalTitle = ZotSeek · 로컬 모델 색인 채우기

zotseek-pref-modelBuildCloud = 클라우드로 색인 만들기

zotseek-pref-modelBuildLocal = 색인 만들기

zotseek-pref-modelFillCloud = 클라우드로 색인 채우기

zotseek-pref-modelFillLocal = 색인 채우기

zotseek-pref-modelBuildLater = 지금 만들지 않음

zotseek-pref-modelFillLater = 지금 채우지 않음

zotseek-pref-modelCoveragePreserve = 새 모델로 전환했습니다. 이전 모델의 색인은 유지됩니다.

zotseek-pref-modelCoverageEmpty = 색인된 문헌 { $total }편 중 새 모델로 색인된 문헌이 없습니다.

zotseek-pref-modelCoveragePartial = 색인된 문헌 { $total }편 중 { $missing }편에 새 모델의 색인이 없습니다.

zotseek-pref-modelCoverageBuild = ZotSeek가 설정에 맞는 문헌의 색인을 백그라운드에서 만듭니다.

zotseek-pref-modelCoverageFill = ZotSeek가 설정에 맞는 문헌의 누락된 색인을 백그라운드에서 채웁니다.

zotseek-pref-modelCoverageCloud = 필요한 색인 텍스트를 백그라운드에서 { $provider }에 전송합니다. 요금이 발생할 수 있습니다.

zotseek-pref-modelCoverageStartError = 색인을 시작할 수 없습니다. ZotSeek 설정을 다시 열고 시도하세요.

zotseek-pref-removeModel = 모델 제거

zotseek-pref-removeModelMessage =
    { $model } 모델을 제거하면 다음 항목이 삭제됩니다.

    · 다운로드된 모델 파일
    · 모든 라이브러리에서 이 모델로 만든 ZotSeek 색인

zotseek-indexing-similarUnindexedTitle = ZotSeek · 색인되지 않은 항목

zotseek-indexing-similarUnindexedMessage =
    ‘{ $title }’은 현재 모델로 색인되지 않았습니다.

    이 문헌을 색인한 뒤 유사한 문헌을 찾습니다.

zotseek-indexing-similarIndexNow = 지금 색인

zotseek-indexing-similarCloud = 벡터 계산에 필요한 텍스트를 { $provider }에 전송합니다. 요금이 발생할 수 있습니다.

zotseek-brief-existing-note-continue = 계속

zotseek-brief-generation-confirm-count = 문헌 { $count }편의 브리프를 생성합니다.

zotseek-brief-generation-confirm-with-notes = 문헌 { $count }편의 브리프를 생성합니다. 이 중 { $notes }편에는 일반 독서 노트가 있습니다.

zotseek-brief-generation-confirm-details =
    제목, 초록, PDF 페이지 텍스트를 { $provider }(모델: { $model })에 전송합니다. 예상 입력 약 { $inputTokens } 토큰, 요청당 최대 출력 { $outputTokens } 토큰, 예상 요청 최소 { $requests }회입니다.

    개인 API 계정에 요금이 발생할 수 있습니다. 실제 요금은 제공업체 청구서를 확인하세요.

zotseek-pref-brief-test-confirm = 테스트 시작

zotseek-pref-brief-reset-confirm = 내장 프롬프트 복원

zotseek-brief-summary-with-cancelled = 생성 { $success }편, 실패 { $failed }편, 건너뜀 { $skipped }편, 취소 { $cancelled }편.

zotseek-brief-usage-detail-line = { $details }.

zotseek-brief-usage-none = 제공업체가 토큰 사용량을 반환하지 않았습니다. 비용은 제공업체 청구서를 확인하세요.

zotseek-brief-cannot-start-title = ZotSeek · 문헌 브리프 생성

zotseek-pref-cloudApiKeyAccept = 확인

zotseek-pref-cloudEndpointApprovalRequired = 먼저 ZotSeek 설정에서 현재 클라우드 서비스 URL을 확인하세요.
