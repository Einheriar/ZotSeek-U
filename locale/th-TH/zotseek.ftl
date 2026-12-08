# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.


## Cloud embedding and Local Server naming

zotseek-pref-localServerReady = เซิร์ฟเวอร์ในเครื่อง ({ $model })
zotseek-pref-localServerState = เซิร์ฟเวอร์ในเครื่อง ({ $state })
zotseek-pref-cloudSlotReady = คลาวด์ ({ $model })
zotseek-pref-cloudSlotSetup = คลาวด์ (ต้องตั้งค่า)
zotseek-pref-cloudTitle = โมเดลบนคลาวด์
zotseek-pref-cloudDesc = กำหนดค่าบริการ Cloud Embedding แบบ BYOK เนื้อหาที่จัดทำดัชนีและคำค้นหาเชิงความหมายจะถูกส่งไปยังผู้ให้บริการคลาวด์ โดย ZotSeek-U ไม่เรียกเก็บค่าบริการหรือรับส่วนแบ่งค่าบริการ การจัดทำดัชนีและการค้นหาต้องเชื่อมต่ออินเทอร์เน็ตและใช้โควตา API ของผู้ให้บริการ ซึ่งอาจมีค่าใช้จ่าย โปรดดูรายละเอียดจากเอกสารอัตราค่าบริการของผู้ให้บริการคลาวด์
zotseek-pref-cloudProvider = ผู้ให้บริการ
zotseek-pref-cloudProviderChoiceTitle = เลือกผู้ให้บริการคลาวด์
zotseek-pref-cloudProviderChoiceMessage = เลือกผู้ให้บริการสำหรับการฝังเวกเตอร์บนคลาวด์ จากนั้น ZotSeek จะแจ้งว่าจะส่งข้อมูลใดไปยังผู้ให้บริการนั้น
zotseek-pref-cloudProviderCustomOption = กำหนดเอง (รองรับ OpenAI)
zotseek-pref-cloudSetupCustom = ระบุ URL ของเซิร์ฟเวอร์ โมเดล มิติของเวกเตอร์ และจำนวนโทเค็นอินพุตสูงสุด จากนั้นเลือก Cloud อีกครั้ง
zotseek-pref-cloudBaseUrl = URL ฐาน
zotseek-pref-cloudModel = โมเดล
zotseek-pref-cloudDimensions = จำนวนมิติ
zotseek-pref-cloudAdvanced = พารามิเตอร์ขั้นสูงของโมเดล
zotseek-pref-cloudMaxInputTokens = จำนวนโทเค็นอินพุตสูงสุด
zotseek-pref-cloudRecommendedChunkTokens = จำนวนโทเค็นที่แนะนำต่อส่วนข้อความ
zotseek-pref-cloudQueryParameter = พารามิเตอร์การค้นหาขั้นสูง (ไม่บังคับ)
zotseek-pref-cloudIndexParameter = พารามิเตอร์การจัดทำดัชนีขั้นสูง (ไม่บังคับ)
zotseek-pref-cloudBatchSize = จำนวนอินพุตสูงสุดต่อชุด
zotseek-pref-cloudResetSettings = คืนค่าการตั้งค่าเริ่มต้น
zotseek-pref-cloudApiKey = คีย์ API
zotseek-pref-cloudApiKeyMissing = ยังไม่ได้ตั้งค่า
zotseek-pref-cloudSetApiKey =
    .label = ตั้งค่าหรือเปลี่ยน
zotseek-pref-cloudRemoveApiKey =
    .label = นำออก
zotseek-pref-cloudTest =
    .label = ทดสอบการเชื่อมต่อ
zotseek-pref-cloudAutoIndex =
    .label = อนุญาตให้ Zotero ดูแลดัชนีอัตโนมัติเมื่อเริ่มต้นขณะใช้โมเดล Cloud
zotseek-pref-cloudAutoIndexDesc = ปิดไว้ตามค่าเริ่มต้น และต้องเปิดการบำรุงรักษาอัตโนมัติในการตั้งค่าหลักด้วย
zotseek-pref-cloudConnectionVerified = ยืนยันการเชื่อมต่อแล้ว
zotseek-pref-cloudConnectionNotVerified = ยังไม่ได้ยืนยันการเชื่อมต่อ โปรดตั้งค่าคีย์ API และทดสอบการเชื่อมต่อก่อนเลือกคลาวด์
zotseek-pref-cloudTesting = กำลังทดสอบด้วยข้อความที่กำหนดไว้… ผู้ให้บริการอาจคิดค่าบริการเล็กน้อยสำหรับคำขอนี้
zotseek-pref-cloudTestFailed = ทดสอบการเชื่อมต่อไม่สำเร็จ: { $error }
zotseek-pref-cloudInvalidConfig = การตั้งค่าคลาวด์ไม่ถูกต้อง: { $error }
zotseek-pref-cloudSecureStorageError = บันทึกข้อมูลรับรองอย่างปลอดภัยไม่สำเร็จ: { $error }
zotseek-pref-cloudApiKeyPromptTitle = ตั้งค่าคีย์ API สำหรับคลาวด์
zotseek-pref-cloudApiKeyPromptMessage = วางคีย์ API ของ { $provider } ระบบจะเข้ารหัสคีย์ไว้ในที่เก็บข้อมูลรับรองแบบปลอดภัยของ Zotero และจะไม่เขียนคีย์ลงในการตั้งค่า ไฟล์กำหนดค่า หรือบันทึกกิจกรรม
zotseek-pref-cloudRemoveApiKeyTitle = ZotSeek · ลบคีย์ Cloud API
zotseek-pref-cloudRemoveApiKeyMessage =
    ระบบจะลบคีย์ Cloud API ที่บันทึกไว้ในเครื่องนี้

    หากกำลังใช้โมเดลคลาวด์ ZotSeek จะกลับไปใช้โมเดล E5 ในตัว ดัชนีคลาวด์ที่สร้างไว้จะยังคงอยู่

    งานสร้างสรุปวรรณกรรมที่กำลังทำอยู่จะถูกยกเลิก
zotseek-pref-cloudConsentTitle = ZotSeek · เปิดใช้โมเดลคลาวด์
zotseek-pref-cloudConsentMessage =
    ZotSeek จะส่งข้อความสำหรับทำดัชนีและคำค้นหาเชิงความหมายหรือแบบผสมไปยัง { $provider }

    ต้องใช้คีย์ API ของคุณเอง { $provider } อาจเรียกเก็บเงิน ส่วน ZotSeek ไม่เรียกเก็บเงิน การทดสอบการเชื่อมต่อส่งเพียงข้อความที่กำหนดไว้และอาจมีค่าใช้จ่ายเล็กน้อย
zotseek-pref-cloudConsentCustomMessage =
    ZotSeek จะส่งคีย์ API ข้อความสำหรับทำดัชนี และคำค้นหาเชิงความหมายหรือแบบผสมไปยังที่อยู่นี้:

    { $endpoint }

    ZotSeek ไม่สามารถตรวจสอบวิธีจัดการข้อมูลของบริการนี้ได้ การทดสอบการเชื่อมต่อใช้เพียงข้อความที่กำหนดไว้ ผู้ให้บริการอาจเรียกเก็บเงิน
zotseek-pref-cloudRegion = ภูมิภาคของ Bailian
zotseek-pref-cloudRegionCn = จีนแผ่นดินใหญ่
zotseek-pref-cloudRegionIntl = ต่างประเทศ
zotseek-pref-cloudCustomWarning = คุณเป็นผู้รับผิดชอบปลายทาง โมเดล และจำนวนมิติที่ระบุไว้ที่นี่ ZotSeek จะส่งคีย์ API และเนื้อหาที่จะจัดทำดัชนีไปยังที่อยู่นี้
zotseek-pref-cloudUnconfigured = ยังไม่ได้ตั้งค่าโมเดลบนคลาวด์ โปรดเลือกโมเดลจากรายการ
zotseek-pref-cloudRebuildTitle = จะจัดทำดัชนีเอกสารที่เหลือด้วยโมเดลบนคลาวด์หรือไม่?
zotseek-pref-cloudRebuildMessage = ระบบจะส่งเนื้อหาของเอกสารที่เข้าเงื่อนไข { $count } รายการไปยังผู้ให้บริการคลาวด์ที่ตั้งค่าไว้ ซึ่งอาจคิดค่าบริการ ต้องการดำเนินการต่อหรือไม่?
zotseek-pref-modelBackfillTitle = สร้างดัชนีรายการที่เหลือด้วยโมเดลปัจจุบันหรือไม่?
zotseek-pref-modelBackfillMessage = โมเดลนี้ครอบคลุม { $covered } จาก { $total } รายการ ต้องการสร้างดัชนีอีก { $missing } รายการในเบื้องหลังตอนนี้หรือไม่? คุณยังสามารถใช้ Zotero ต่อได้ระหว่างดำเนินการ
## Context menu items

zotseek-menu-findSimilar = ค้นหาเอกสารที่คล้ายกัน
zotseek-menu-openZotSeek = เปิด ZotSeek…
zotseek-menu-indexSelected = ตรวจสอบและอัปเดตรายการที่เลือก
zotseek-menu-indexCollection = ตรวจสอบและอัปเดตคอลเลกชันปัจจุบัน
zotseek-menu-updateLibrary = ตรวจสอบและอัปเดตดัชนี
zotseek-menu-removeFromIndex = ลบออกจากดัชนี ZotSeek
zotseek-menu-findRelated = ค้นหาเอกสารที่เกี่ยวข้อง

## Toolbar

zotseek-toolbar-openZotSeek = เปิด ZotSeek-U
zotseek-toolbar-findSimilar = ค้นหาเอกสารที่คล้ายกัน

## Preference pane

zotseek-pref-title = ZotSeek-U
zotseek-pref-indexStatistics = สถิติดัชนี
zotseek-pref-papersIndexed = จำนวนเอกสารในดัชนี
zotseek-pref-totalChunks = จำนวนชิ้นข้อมูลทั้งหมด
zotseek-pref-storageUsed = พื้นที่จัดเก็บที่ใช้
zotseek-pref-model = โมเดล:
zotseek-pref-avg = เฉลี่ย:
zotseek-pref-chunksPerPaper = ชิ้นข้อมูล/เอกสาร
zotseek-pref-lastIndexed = จัดทำดัชนีล่าสุด:
zotseek-pref-refreshStats =
    .label = รีเฟรชสถิติ
zotseek-pref-compactDatabase =
    .label = บีบอัดฐานข้อมูล
zotseek-pref-autoCompact =
    .label = บีบอัดโดยอัตโนมัติเมื่อ Zotero ไม่ทำงาน
zotseek-pref-autoCompactDesc = ต้องใช้ Zotero 10 ขึ้นไป จะทำงานเมื่อมีพื้นที่ที่เรียกคืนได้อย่างมีนัยสำคัญและไม่มีการจัดทำดัชนีอยู่
zotseek-pref-indexModeMismatch = โหมดดัชนีไม่ตรงกัน
zotseek-pref-indexModeMismatchDesc = ดัชนีเดิมสร้างด้วยโหมด “{ $indexedMode }” ส่วนการตั้งค่าปัจจุบันเป็นโหมด “{ $currentMode }”
zotseek-pref-indexModeMismatchAction = คลิก “ตรวจสอบและอัปเดตดัชนี” ด้านล่างเพื่ออัปเดตดัชนีเดิมด้วยโหมด { $currentMode }
zotseek-pref-indexingMode = โหมดการจัดทำดัชนี
zotseek-pref-abstractOnly = เฉพาะบทคัดย่อ
zotseek-pref-abstractOnlyMenu =
    .label = เฉพาะบทคัดย่อ (เร็วกว่า)
zotseek-pref-abstractSpeed = เร็ว · ประมาณ 1 ชิ้นข้อมูลต่อเอกสาร
zotseek-pref-abstractDesc = จัดทำดัชนีชื่อเรื่อง บทคัดย่อ และแท็กที่ไม่ขึ้นต้นด้วย #
zotseek-pref-notes = ข้อมูลเมทาดาทา + โน้ต
zotseek-pref-notesMenu =
    .label = ข้อมูลเมทาดาทา + โน้ต (ไม่ประมวลผล PDF)
zotseek-pref-notesSpeed = เน้นเฉพาะสาระ · ไม่ประมวลผล PDF
zotseek-pref-notesDesc = จัดทำดัชนีเมตาดาต้าเดียวกันและโน้ตลูก
zotseek-pref-fullPaper = เอกสารฉบับเต็ม
zotseek-pref-fullPaperMenu =
    .label = เอกสารฉบับเต็ม (ละเอียดกว่า)
zotseek-pref-fullSpeed = ละเอียด · บทคัดย่อ + โน้ต + PDF
zotseek-pref-fullDesc = จัดทำดัชนีเมตาดาต้าเดียวกัน โน้ตลูก และเนื้อหา PDF ฉบับเต็มพร้อมเลขหน้า
zotseek-pref-mcpServer = การเข้าถึงโดย AI Agent
zotseek-pref-mcpServerLabel =
    .label = อนุญาตให้ AI agent อ่านคลังเอกสารและดูแลดัชนีของรายการ (เซิร์ฟเวอร์ MCP ภายในเครื่อง)
zotseek-pref-mcpServerDesc = อนุญาตให้ไคลเอนต์ในเครื่องอ่านข้อมูลเมตา โน้ต และ PDF อัปเดตดัชนี ZotSeek สำหรับรายการที่ระบุ และบันทึกไฟล์แนบสำรอง OCR ผ่าน REST การสร้าง embedding บนคลาวด์จะส่งข้อความไปยังผู้ให้บริการที่ตั้งค่าไว้
zotseek-pref-mcpServerUrl = เชื่อมต่อด้วย:
zotseek-pref-mcpServerWarning = เซิร์ฟเวอร์ HTTP ภายในเครื่องของ Zotero ถูกปิดใช้งาน เปิด “อนุญาตให้แอปพลิเคชันอื่นบนคอมพิวเตอร์เครื่องนี้สื่อสารกับ Zotero” ใน การตั้งค่า → ขั้นสูง
zotseek-pref-autoIndexing = การบำรุงรักษาอัตโนมัติ
zotseek-pref-autoIndexLabel =
    .label = ตรวจสอบและอัปเดตดัชนีเมื่อ Zotero เริ่มทำงาน
zotseek-pref-autoIndexDesc = ตรวจสอบขอบเขตไลบรารีที่เลือกเมื่อเริ่มต้น อัปเดตรายการที่เพิ่มหรือเปลี่ยนแปลง ลบระเบียนของรายการที่ลบจาก Zotero หรือถูกยกเว้นตามกฎการจัดทำดัชนี และแสดงความคืบหน้าที่มุมขวาล่าง
zotseek-pref-checkNowResult = ตรวจสอบแล้ว { $checked } รายการ; อัปเดตแล้ว { $changed } รายการ; ลบระเบียนดัชนีแล้ว { $removed } รายการ
zotseek-indexing-noteUpdate = กำลังอัปเดตโน้ตสำหรับ { $count } รายการ…
zotseek-indexing-noteUpdateComplete = อัปเดตโน้ตสำหรับ { $count } รายการแล้ว
zotseek-pref-indexScope = ขอบเขตดัชนี
zotseek-pref-indexScopeUser =
    .label = ไลบรารีของฉัน
zotseek-pref-indexScopeAll =
    .label = ไลบรารีทั้งหมด
zotseek-pref-indexScopeDesc = ขอบเขตนี้ใช้กับการดำเนินการ “ตรวจสอบและอัปเดตดัชนี” ด้วยตนเองและการบำรุงรักษาอัตโนมัติเมื่อเริ่มต้น
zotseek-pref-searchSettings = การตั้งค่าการค้นหา
zotseek-pref-resultsToShow = จำนวนผลลัพธ์ที่แสดง
zotseek-pref-resultsToShowDesc = จำนวนรายการที่ตรงกันที่จะแสดง (5–100)
zotseek-pref-minSimilarity = ความคล้ายคลึงขั้นต่ำ
zotseek-pref-minSimilarityDesc = % — กรองรายการที่ตรงกันคุณภาพต่ำออก (0–100)
zotseek-pref-defaultSearchMode = โหมดการค้นหาเริ่มต้น
zotseek-pref-defaultSearchModeDesc = เปลี่ยนโหมดการค้นหาเริ่มต้น
zotseek-pref-advancedSettings = การตั้งค่าขั้นสูง
zotseek-pref-modelInputSettings = การแบ่งส่วนและอินพุตโมเดล
zotseek-pref-modelOptionalHint = (ตั้งค่าเมื่อเลือก)
zotseek-pref-maxTokens = โทเค็นสูงสุดต่อชิ้นข้อมูล
zotseek-pref-maxTokensDesc = ค่าที่ผู้ใช้กำหนดเอง (ไม่บังคับ); นโยบายของโมเดลที่ใช้งานจะกำหนดขีดจำกัดสุดท้าย
zotseek-pref-modelInputPolicy = จำกัด: { $limit } · แนะนำ: { $recommended }
zotseek-pref-modelInputUnknown = เซิร์ฟเวอร์จัดการ
zotseek-pref-modelInputPrefixRequired = จำเป็น
zotseek-pref-modelInputPrefixNone = ไม่มี
zotseek-pref-modelStatusBundled = ในตัว
zotseek-pref-modelStatusInstalled = ติดตั้งแล้ว
zotseek-pref-modelStatusDownload = ต้องดาวน์โหลด · ประมาณ { $size } MB
zotseek-pref-modelMultilingual = หลายภาษา
zotseek-modelDownloadChoiceTitle = ZotSeek · ติดตั้งโมเดลในเครื่อง
zotseek-modelDownloadChoiceMessage =
    ยังไม่ได้ติดตั้ง { $model } การดาวน์โหลดอัตโนมัติจะบันทึกไฟล์โมเดลจาก Hugging Face ขนาดประมาณ { $size } MB ลงในเครื่องนี้

    จะไม่มีการส่งเนื้อหาจากคลัง Zotero ระหว่างดาวน์โหลด
zotseek-modelDownloadAutomatic = ดาวน์โหลดอัตโนมัติ (แนะนำ)
zotseek-modelDownloadManual = ดาวน์โหลดด้วยตนเอง
zotseek-modelDownloadCancel = ยกเลิก
zotseek-modelDownloadManualTitle = ดาวน์โหลดโมเดลด้วยตนเอง
zotseek-modelDownloadManualMessage = ดาวน์โหลดไฟล์ที่จำเป็นจากหน้าโมเดลอย่างเป็นทางการและบันทึกไว้ในตำแหน่งติดตั้ง โดยคงโครงสร้างโฟลเดอร์ย่อยตามรายการไว้

    โมเดล: { $model }
    หน้าอย่างเป็นทางการ: { $page }

    ไฟล์ที่จำเป็น:
    { $files }

    ตำแหน่งติดตั้ง:
    { $path }
zotseek-modelDownloadOpenPage = เปิดหน้าโมเดล
zotseek-modelDownloadOpenLocation = เปิดตำแหน่งติดตั้ง
zotseek-modelDownloadClose = ปิด
zotseek-modelDownloadStarting = กำลังดาวน์โหลด { $model }…
zotseek-modelDownloadProgress = กำลังดาวน์โหลด { $model }: ไฟล์ที่ { $done } จาก { $total }
zotseek-modelDownloadFailed = การทำงานกับโมเดลล้มเหลว: { $error }
zotseek-modelDownloadRevealFailedTitle = เปิดตำแหน่งติดตั้งไม่ได้
zotseek-modelDownloadRevealFailedMessage = ZotSeek เปิดตำแหน่งติดตั้งโมเดลไม่ได้ คุณสามารถคัดลอกเส้นทางนี้แล้วเปิดด้วยตนเอง:

    { $path }
zotseek-pref-resetMaxTokens =
    .label = ใช้ค่าที่แนะนำ
zotseek-pref-serverConfigTitle = โมเดล Local Server
zotseek-pref-serverConfigDesc = กำหนดค่าโมเดล Local Server แบบคงที่ในเทมเพลต JSON ของโปรไฟล์ ZotSeek จะตรวจสอบเมื่อเริ่มต้น แก้ไขไฟล์แล้วเริ่ม Zotero ใหม่เพื่อใช้การเปลี่ยนแปลง
zotseek-pref-serverConfigPath = เทมเพลต:
zotseek-pref-serverConfigNotLoaded = ยังไม่ได้โหลดเทมเพลต เริ่ม Zotero ใหม่
zotseek-pref-serverConfigLoaded = กำหนดค่า Local Server ({ $model }) แล้ว แก้ไขไฟล์แล้วเริ่ม Zotero ใหม่เพื่อใช้การเปลี่ยนแปลง
zotseek-pref-serverConfigNone = Local Server (NONE): ไม่ได้กำหนดค่าโมเดล Local Server เลือก Local Server ในเมนูโมเดลเพื่อดูคำแนะนำการตั้งค่า
zotseek-pref-serverConfigErrors = Local Server (UNKNOWN): พบข้อผิดพลาดในการกำหนดค่า { $errors } รายการ ตรวจสอบ ID โมเดล URL บริการ loopback ขนาดเวกเตอร์ งบประมาณโทเค็น และคำนำหน้าคิวรี/เอกสารในเทมเพลต
zotseek-pref-serverModelIncomplete = ข้อมูลโมเดล Local Server ไม่ครบถ้วน กำหนดค่าเทมเพลต JSON แล้วเริ่ม Zotero ใหม่
zotseek-serverConfigRequiredTitle = ตั้งค่า Local Server
zotseek-serverConfigRequiredMessage =
    เลือก Local Server แล้ว ระบบจะเริ่มทำดัชนีและค้นหาเชิงความหมายได้เมื่อตั้งค่าเสร็จ การค้นหาคำสำคัญยังใช้งานได้

    { $guidance }

    ไฟล์การตั้งค่า: { $path }
zotseek-serverConfigMissingEntry = กรอกช่อง model ในไฟล์การตั้งค่า บันทึก แล้วเริ่ม Zotero ใหม่
zotseek-serverConfigInvalidEntry = เทมเพลตมีข้อผิดพลาดในการกำหนดค่า { $errors } รายการ ใช้ตัวอย่างในเทมเพลตเพื่อกรอก ID โมเดล URL บริการ loopback ขนาดเวกเตอร์ งบประมาณโทเค็น และคำนำหน้าคิวรี/เอกสารให้ครบ
zotseek-serverConfigOpenLocation = เปิดตำแหน่งไฟล์
    .label = เปิดตำแหน่งไฟล์
zotseek-serverConfigClose = ปิด
zotseek-serverConfigRevealFailedTitle = เปิดตำแหน่งไฟล์ไม่ได้
zotseek-serverConfigRevealFailedMessage = ZotSeek เปิดตำแหน่งไฟล์การกำหนดค่าไม่ได้ คุณสามารถคัดลอกเส้นทางนี้แล้วเปิดด้วยตนเอง:

    { $path }
zotseek-pref-maxChunks = ชิ้นข้อมูลสูงสุดต่อเอกสาร
zotseek-pref-maxChunksDesc = จำกัดสำหรับเอกสารยาว (1–200)
zotseek-pref-excludeBooks =
    .label = ยกเว้นหนังสือจากการจัดทำดัชนี
zotseek-pref-excludeBooksDesc = จะไม่จัดทำดัชนีหนังสือ ดัชนี ZotSeek-U ที่มีอยู่สำหรับหนังสือจะถูกลบในการตรวจสอบดัชนีครั้งถัดไป
zotseek-pref-excludeTag = แท็กที่ยกเว้น
zotseek-pref-excludeTagDesc = รายการที่มีแท็กนี้จะไม่ถูกจัดทำดัชนี ดัชนี ZotSeek-U ที่มีอยู่สำหรับรายการที่ตรงกันจะถูกลบในการตรวจสอบดัชนีครั้งถัดไป เว้นว่างเพื่อปิดใช้งาน
zotseek-pref-actions = การดำเนินการ
zotseek-pref-maintenanceRepair = การบำรุงรักษาและซ่อมแซม
zotseek-pref-updateIndex =
    .label = ตรวจสอบและอัปเดตดัชนี
zotseek-pref-recommended = ✓ แนะนำ
zotseek-pref-updateIndexDesc = เพิ่มรายการที่ขาดหาย อัปเดตรายการที่เมทาดาทา โน้ต หรือการตั้งค่าการจัดทำดัชนีเปลี่ยนแปลง ข้ามรายการที่ไม่เปลี่ยนแปลง และลบระเบียนของรายการที่ลบจาก Zotero หรือถูกยกเว้นตามกฎการจัดทำดัชนี การเปลี่ยนการตั้งค่าการจัดทำดัชนีอาจคำนวณรายการเดิมใหม่
zotseek-pref-rebuildIndex =
    .label = สร้างดัชนีใหม่
zotseek-pref-rebuildIndexDesc = สร้างดัชนีของโมเดลปัจจุบันใหม่ หน้าต่างยืนยันจะแสดงขอบเขตการล้างและสร้างใหม่ รวมถึงผลกระทบต่อข้อความ OCR ที่เพิ่มเอง
zotseek-pref-clearIndex =
    .label = ล้างดัชนี
zotseek-pref-dangerZone = พื้นที่อันตราย
zotseek-pref-destructive = ⚠ ทำลายข้อมูล
zotseek-pref-clearIndexDesc = ลบ embedding ทั้งหมดออกจากฐานข้อมูล คุณจะต้องจัดทำดัชนีใหม่ภายหลัง
zotseek-pref-about = เกี่ยวกับ
zotseek-pref-version = เวอร์ชัน:
zotseek-pref-githubRepo =
    .value = ที่เก็บ GitHub
zotseek-pref-modelLine = โมเดล: { $model }
zotseek-pref-avgLine = เฉลี่ย: { $avg } ชิ้นข้อมูล/เอกสาร
zotseek-pref-lastIndexedLine = จัดทำดัชนีล่าสุด: { $date }
zotseek-pref-compacted = บีบอัดฐานข้อมูลแล้ว
zotseek-pref-compactionFailed = บีบอัดฐานข้อมูลล้มเหลว
zotseek-pref-healthHeader = สุขภาพฐานข้อมูล
zotseek-pref-healthOrphans = embedding ที่ไม่พบรายการต้นทาง: { $count }
zotseek-pref-healthOrphansDesc = embedding ที่ไม่พบรายการต้นทางในไลบรารีปัจจุบัน การกวาดล้างจะคืนพื้นที่ แต่ไม่สามารถยกเลิกได้
zotseek-pref-healthPurgeOrphans =
    .label = กวาดล้างรายการกำพร้า
zotseek-pref-healthPurgeConfirmTitle = กวาดล้าง embedding ที่ไม่พบรายการต้นทาง
zotseek-pref-healthPurgeConfirmMsg = การดำเนินการนี้จะลบ embedding ของรายการที่ไม่พบในไลบรารี Zotero ปัจจุบันอย่างถาวร ดำเนินการต่อหรือไม่?
zotseek-pref-healthPurgeDoneTitle = กวาดล้างรายการกำพร้าแล้ว
zotseek-pref-healthPurgeDoneMsg = ลบรายการที่ไม่พบรายการต้นทางแล้ว { $count } รายการ
zotseek-pref-healthPurgeFailedTitle = กวาดล้างล้มเหลว
zotseek-pref-modelCoverageNoItems = ยังไม่มีรายการที่จัดทำดัชนี
zotseek-pref-modelCoverage = ค้นหาด้วยโมเดลที่ใช้งานอยู่ได้ { $covered } จาก { $total } รายการ
zotseek-pref-modelServerEntry = เซิร์ฟเวอร์ในเครื่อง ({ $model }) · { $dimensions } มิติ · { $url }
zotseek-pref-modelIndexStats = { $items } รายการ · { $chunks } ส่วนข้อความ · { $size }
zotseek-pref-modelNotIndexed = ยังไม่ได้จัดทำดัชนี
zotseek-pref-modelConfiguredInJson = ตั้งค่าใน JSON
zotseek-pref-modelServerEditHint = แก้ไขเทมเพลตโมเดลเซิร์ฟเวอร์แล้วเปิด Zotero ใหม่เพื่อเปลี่ยนรายการนี้
zotseek-pref-modelBundledRemovalHint = โมเดลนี้มาพร้อมกับ ZotSeek และไม่สามารถนำออกได้
zotseek-pref-modelActiveRemovalHint = สลับไปใช้โมเดลอื่นก่อนนำโมเดลที่ใช้งานอยู่ออก
zotseek-pref-modelTemplate = เทมเพลต
zotseek-pref-modelActive = ใช้งานอยู่
zotseek-pref-manageModelsNote = ปุ่ม «นำออก» จะลบโมเดลในเครื่องที่ติดตั้งไว้และเวกเตอร์ของโมเดลนั้น จัดการโมเดลเซิร์ฟเวอร์ในเครื่องได้จากเทมเพลต JSON ส่วนโมเดลบนคลาวด์ตั้งค่าได้ในส่วนด้านล่าง
zotseek-pref-modelSwitchIndexing = รอให้การจัดทำดัชนีเสร็จสิ้นหรือยกเลิกงานปัจจุบันก่อนสลับโมเดล
zotseek-pref-compactDatabaseReclaim =
    .label = บีบอัดฐานข้อมูล (คืนพื้นที่ { $size })
zotseek-pref-excludeTagPlaceholder =
    .placeholder = ป้อนชื่อแท็ก

## Search dialog

zotseek-search-search =
    .value = ค้นหา:
zotseek-search-placeholder =
    .placeholder = ป้อนคำค้นหา (ค้นหาอัตโนมัติขณะพิมพ์)… | ตัวอย่าง: งานวิจัยที่เชื่อมโยงความเครียดในการเลี้ยงดูที่สูงขึ้นกับการประสานสมองระหว่างพ่อแม่และลูกที่ลดลง
zotseek-search-addQuery =
    .label = +
    .tooltiptext = เพิ่มคำค้นหาเพื่อรวมแบบ AND/OR
zotseek-search-searchBtn =
    .label = ค้นหา
zotseek-search-and =
    .label = AND
zotseek-search-or =
    .label = OR
zotseek-search-using =
    .value = โดยใช้
zotseek-search-minimum =
    .label = ขั้นต่ำ
zotseek-search-product =
    .label = ผลคูณ
zotseek-search-average =
    .label = ค่าเฉลี่ย
zotseek-search-andDesc =
    .value = — ผลลัพธ์ต้องตรงกับทั้งสองคำค้นหา
zotseek-search-query2 =
    .value = คำค้นหา 2:
zotseek-search-query3 =
    .value = คำค้นหา 3:
zotseek-search-query4 =
    .value = คำค้นหา 4:
zotseek-search-enterQuery = ป้อนคำค้นหา { $n }…
zotseek-search-removeQuery =
    .label = ✕
    .tooltiptext = ลบคำค้นหานี้
zotseek-search-mode =
    .value = โหมด:
zotseek-search-modeHybrid =
    .label = 🔗 ไฮบริด (แนะนำ)
zotseek-search-modeSemantic =
    .label = 🧠 เชิงความหมายเท่านั้น
zotseek-search-modeKeyword =
    .label = 🔤 คำสำคัญเท่านั้น
zotseek-search-modeDesc =
    .value = ประเภทการจับคู่: 🔗 การค้นหาทั้งสองแบบ · 🧠 จับคู่ด้วย AI · 🔤 จับคู่ด้วยคำสำคัญ
zotseek-search-results =
    .value = ผลลัพธ์:
zotseek-search-bySection = ตามส่วน
zotseek-search-byLocation = ตามตำแหน่ง (หน้าที่แน่นอนและย่อหน้า)
zotseek-search-settings =
    .label = ⚙ การตั้งค่า
    .tooltiptext = เปิดการตั้งค่า ZotSeek
zotseek-search-openSelected =
    .label = เปิดรายการที่เลือก
zotseek-search-close =
    .label = ปิด
zotseek-search-initializing = กำลังเริ่มต้นการค้นหา…
zotseek-search-hybrid = ไฮบริด
zotseek-search-semantic = เชิงความหมาย
zotseek-search-keyword = คำสำคัญ
zotseek-search-loadingModel = กำลังโหลดโมเดล AI (ครั้งแรกอาจใช้เวลาสักครู่)…
zotseek-search-finding = การค้นหาแบบ { $mode }: กำลังค้นหารายการ…
zotseek-search-findingMulti = การค้นหาแบบ { $mode } ({ $op }): กำลังค้นหารายการ…
zotseek-search-noItemsFound = ไม่พบรายการ
zotseek-search-showInLibrary = แสดงในไลบรารี
zotseek-search-showItemsInLibrary = แสดง { $count } รายการในไลบรารี
zotseek-search-addToCollection = เพิ่มไปยังคอลเลกชัน
zotseek-search-noCollections = ไม่มีคอลเลกชัน
zotseek-search-moreCollections = … และอีก { $count } คอลเลกชัน
zotseek-search-foundItems = พบ { $count } รายการ
zotseek-search-foundItemsFromMatches = พบ { $count } รายการ (จาก { $matches } รายการที่ตรงกัน)
zotseek-search-foundItemsQuery = พบ { $count } รายการ ({ $query })
zotseek-search-searching = กำลังค้นหา…
zotseek-search-searchLabel = ค้นหา
zotseek-search-searchingMoment = กำลังค้นหาในอีกสักครู่…
zotseek-search-queryTooShort = ป้อนอักขระ CJK อย่างน้อย 2 ตัว หรืออักขระอื่นอย่างน้อย 3 ตัว
zotseek-search-failed = ค้นหาล้มเหลว: { $error }
zotseek-search-noItemsMatchingAll = ไม่พบรายการที่ตรงกับคำค้นหาทั้งหมด
zotseek-search-matchBoth = — ผลลัพธ์ต้องตรงกับทั้งสองคำค้นหา
zotseek-search-matchAll = — ผลลัพธ์ต้องตรงกับคำค้นหาทั้งหมด
zotseek-search-matchAny = — ผลลัพธ์อาจตรงกับคำค้นหาใดก็ได้

## Results table columns

zotseek-column-match = ความตรงกัน
zotseek-column-title = ชื่อเรื่อง
zotseek-column-authors = ผู้เขียน
zotseek-column-year = ปี
zotseek-column-location = ตำแหน่ง
zotseek-column-section = ส่วน

## Source labels

zotseek-source-abstract = บทคัดย่อ
zotseek-source-fulltext = ข้อความฉบับเต็ม
zotseek-source-title = ชื่อเรื่อง
zotseek-source-methods = วิธีการ
zotseek-source-results = ผลลัพธ์
zotseek-source-content = เนื้อหา
zotseek-source-note = โน้ต
zotseek-search-hybrid-menuitem =
    .label = 🔗 ไฮบริด (แนะนำ)
zotseek-search-semantic-menuitem =
    .label = 🧠 เชิงความหมายเท่านั้น
zotseek-search-keyword-menuitem =
    .label = 🔤 คำสำคัญเท่านั้น

## Similar documents dialog

zotseek-similar-title =
    .title = ค้นหาเอกสารที่คล้ายกัน
zotseek-similar-similarTo = คล้ายกับ:{ " " }
zotseek-similar-loading = กำลังโหลด…
zotseek-similar-openSelected =
    .label = เปิดรายการที่เลือก
zotseek-similar-close =
    .label = ปิด
zotseek-similar-initFailed = เริ่มต้นไม่สำเร็จ: { $error }
zotseek-similar-noSource = ไม่ได้เลือกเอกสารต้นทาง
zotseek-similar-itemNotInLocalLibrary = ไม่พบรายการนี้ในคลัง Zotero ในเครื่อง
zotseek-similar-finding = กำลังค้นหาเอกสารที่คล้ายกัน…
zotseek-similar-loadingModel = กำลังโหลดโมเดล AI…
zotseek-similar-searching = กำลังค้นหา…
zotseek-similar-noResults = ไม่พบเอกสารที่คล้ายกัน
zotseek-similar-found = พบเอกสารที่คล้ายกัน { $count } รายการ
zotseek-similar-searchFailed = ค้นหาล้มเหลว: { $error }

## Indexing progress

zotseek-indexing-title = การจัดทำดัชนี ZotSeek
zotseek-indexing-clearTitle = กำลังล้างดัชนี ZotSeek
zotseek-indexing-clearConfirmTitle = ล้างดัชนี ZotSeek
zotseek-indexing-clearConfirmMsg =
    · การดำเนินการนี้จะล้างดัชนี ZotSeek ของทุกคลังและทุกโมเดล
    ต้องทำดัชนีคลังใหม่เพื่อใช้การค้นหาของ ZotSeek อีกครั้ง

    เอกสาร PDF โน้ต และแคช OCR ใน Zotero จะยังคงอยู่
zotseek-indexing-clearConfirmButton = ล้างดัชนี
zotseek-indexing-initStorage = กำลังเริ่มต้นพื้นที่จัดเก็บ…
zotseek-indexing-deletingAll = กำลังลบ embedding ทั้งหมด…
zotseek-indexing-clearedSuccess = ล้างดัชนีเรียบร้อยแล้ว!
zotseek-indexing-clearedMsg = ล้างดัชนีเรียบร้อยแล้ว

    ตอนนี้คุณสามารถจัดทำดัชนีไลบรารีใหม่ได้
zotseek-indexing-rebuildTitle = สร้างดัชนี ZotSeek ใหม่
zotseek-indexing-rebuildConfirmTitle = สร้างดัชนี ZotSeek ใหม่
zotseek-indexing-rebuildConfirmMsg = ระบบจะล้างดัชนีของโมเดลปัจจุบันในคลังส่วนตัวและคลังกลุ่มทั้งหมดก่อน แล้วสร้างดัชนีใหม่ให้ประมาณ { $count } รายการใน { $scope } ดัชนีของโมเดลอื่นจะยังคงอยู่
zotseek-indexing-rebuildOcrNotice = การสร้างดัชนีเนื้อหาเต็มใหม่จะอ่านข้อความจากไฟล์ PDF ตามค่าเริ่มต้น ข้อความจากแคช OCR ที่เพิ่มเองอาจหายไปจากผลค้นหาของ ZotSeek แม้แคชและไฟล์สำรองจะยังอยู่
zotseek-indexing-rebuildConfirmButton = สร้างดัชนีใหม่
zotseek-indexing-strategyUpdateTitle = ZotSeek · อัปเดตวิธีแบ่งข้อความสำหรับดัชนีแล้ว
zotseek-indexing-strategyUpdateMessage = ใน { $scope } มี { $count } รายการที่ใช้วิธีแบ่งข้อความเดิมและอัปเดตได้
zotseek-indexing-strategyUpdateButton = อัปเดตดัชนี
zotseek-indexing-strategyUpdateCloud = ZotSeek จะส่งข้อความที่เกี่ยวข้องไปยัง { $provider } ผู้ให้บริการอาจเรียกเก็บเงิน
zotseek-indexing-strategyUpdateResult = ประมวลผล { $processed } รายการ อัปเดตดัชนี { $updated } รายการ และเก็บดัชนีเดิม { $kept } รายการ
zotseek-indexing-strategyUpdateUnavailable = ไม่พบดัชนีเดิมที่อัปเดตได้ในขอบเขตปัจจุบัน
zotseek-indexing-strategyUpdateBlocked =
    · พบดัชนีเดิมที่ยังไม่ได้ประมวลผล
    กำลังทำดัชนีอยู่ โปรดลองใหม่ภายหลัง
zotseek-indexing-rebuildingTitle = กำลังสร้างดัชนี ZotSeek ใหม่
zotseek-indexing-clearingExisting = กำลังล้างดัชนีที่มีอยู่…
zotseek-indexing-existingCleared = ✓ ล้างดัชนีของโมเดลปัจจุบันแล้ว
zotseek-indexing-loading = กำลังโหลด…
zotseek-indexing-alreadyInProgress = กำลังทำดัชนีอยู่ โปรดรอให้งานปัจจุบันเสร็จแล้วลองใหม่
zotseek-indexing-selectItems = โปรดเลือกรายการที่จะจัดทำดัชนี
zotseek-indexing-selectCollection = โปรดเลือกคอลเลกชันก่อน

    (คลิกคอลเลกชันในแถบด้านซ้าย)
zotseek-indexing-emptyCollection = คอลเลกชัน “{ $name }” ไม่มีเอกสาร
zotseek-indexing-emptyCollections = คอลเลกชันที่เลือกทั้ง { $count } แห่งไม่มีเอกสาร
zotseek-indexing-updateTitle = ZotSeek - ตรวจสอบและอัปเดตดัชนี
zotseek-indexing-updateConfirmMsg = ตรวจสอบและอัปเดตดัชนีสำหรับ { $scope } หรือไม่? ZotSeek จะเพิ่มรายการที่ขาดหาย อัปเดตรายการที่เมทาดาทา โน้ต หรือการตั้งค่าการจัดทำดัชนีเปลี่ยนแปลง ข้ามรายการที่ไม่เปลี่ยนแปลง และลบระเบียนของรายการที่ลบจาก Zotero หรือถูกยกเว้นตามกฎการจัดทำดัชนี การเปลี่ยนการตั้งค่าการจัดทำดัชนีอาจคำนวณรายการเดิมใหม่ด้วยการตั้งค่าปัจจุบัน
zotseek-indexing-updateConfirmButton = ตรวจสอบและอัปเดตดัชนี
zotseek-indexing-confirmCancel = ยกเลิก
zotseek-indexing-scopeUser = ไลบรารีส่วนตัวของคุณ
zotseek-indexing-scopeAll = ไลบรารีทั้งหมดของคุณ (ส่วนตัว + กลุ่ม)

zotseek-indexing-configChangeTitle = ZotSeek · การตั้งค่าดัชนีเปลี่ยนไป
zotseek-indexing-configChangeMessage =
    ต้องอัปเดตบันทึกการตั้งค่าของรายการที่มีดัชนีแล้ว { $affected } รายการใน { $scope }
    { $rebuildRequired ->
        [0] การเปลี่ยนการตั้งค่านี้ไม่ต้องคำนวณเวกเตอร์ใหม่
       *[other] การเปลี่ยนการตั้งค่านี้ต้องประมวลผลรายการเดิม { $rebuildRequired } รายการและอาจต้องคำนวณเวกเตอร์ใหม่
    }
    การตรวจสอบจะจัดการรายการใหม่ เนื้อหาที่เปลี่ยนแปลง และระเบียนที่ต้องนำออกจากดัชนีด้วย
zotseek-indexing-configChangeLater = ภายหลัง

# Auto-resume prompt shown at startup when a previous bulk-index run was interrupted.
zotseek-resume-title = ZotSeek · ทำดัชนีต่อ
zotseek-resume-message =
    · การทำดัชนีครั้งก่อนหยุดกลางคัน

    เมื่อคลิก “ทำดัชนีต่อ” ZotSeek จะตรวจสอบ { $count } รายการใน { $scope } แล้วประมวลผลเฉพาะรายการที่ยังไม่เสร็จหรือต้องอัปเดต

    หากคลิก “ภายหลัง” หรือปิดหน้าต่าง ZotSeek จะถามอีกครั้งเมื่อเปิด Zotero ครั้งถัดไป
zotseek-resume-confirm = ทำดัชนีต่อ
zotseek-resume-scopeLibrary = ไลบรารีของคุณ
zotseek-resume-scopeUserLibrary = ไลบรารีส่วนตัวของคุณ
zotseek-resume-scopeCollection = คอลเลกชัน “{ $name }”
zotseek-resume-scopeCollections = คอลเลกชันที่เลือก { $count } คอลเลกชัน
zotseek-resume-scopeItems = ขอบเขตรายการที่เลือก
zotseek-indexing-noItemsSelected = ไม่ได้เลือกรายการ
zotseek-indexing-removedItems = ลบรายการ { $count } รายการออกจากดัชนีแล้ว
zotseek-indexing-notInIndex = รายการที่เลือกไม่มีอยู่ในดัชนี
zotseek-indexing-removeFailed = ลบออกจากดัชนีไม่สำเร็จ
zotseek-indexing-mode = โหมดการจัดทำดัชนี: { $mode }
zotseek-indexing-checking = กำลังตรวจสอบรายการที่มีอยู่ในดัชนี…
zotseek-indexing-skippedExcluded = ✓ ข้ามรายการที่ยกเว้น { $count } รายการ
zotseek-indexing-skippedIndexed = ✓ ข้ามรายการที่มีอยู่ในดัชนีแล้ว { $count } รายการ
zotseek-indexing-allIndexed = รายการทั้งหมดอยู่ในดัชนีแล้ว!
zotseek-indexing-allInIndex = ✓ มีรายการ { $count } รายการอยู่ในดัชนีแล้ว
zotseek-indexing-nothingToIndex = ไม่มีรายการให้จัดทำดัชนี — รายการทั้งหมดเป็นปัจจุบันแล้ว!
zotseek-indexing-loadingModel = กำลังโหลดโมเดล AI (Transformers.js)…
zotseek-indexing-modelLoaded = ✓ โหลดโมเดล AI แล้ว
zotseek-indexing-batchExtracting = ชุดที่ { $current }/{ $total }: กำลังแยกข้อความ…
zotseek-indexing-batchEmbedding = ชุดที่ { $current }/{ $total }: กำลังสร้าง embedding…
zotseek-indexing-batchEmbeddingChunks = ชุดที่ { $current }/{ $total }: กำลังสร้าง embedding ให้ชิ้นข้อมูล
zotseek-indexing-chunksFailed = ⚠ ข้ามชิ้นข้อมูล { $count } ชิ้นใน: { $items }
zotseek-indexing-batchSaving = ชุดที่ { $current }/{ $total }: กำลังบันทึกจุดตรวจ…
zotseek-indexing-checkpoint = ✓ จุดตรวจ { $current }/{ $total }: บันทึกแล้ว { $items } รายการ, { $chunks } ชิ้นข้อมูล
zotseek-indexing-complete = จัดทำดัชนีเสร็จสมบูรณ์!
zotseek-indexing-completeMode = ✓ โหมด: { $mode }
zotseek-indexing-completePrevious = ✓ จัดทำดัชนีไว้ก่อนหน้า: { $count } รายการ
zotseek-indexing-completeNew = ✓ จัดทำดัชนีใหม่: { $count } รายการ
zotseek-indexing-completeChunks = ✓ จำนวนชิ้นข้อมูลทั้งหมด: { $count }
zotseek-indexing-completeAvg = ✓ ชิ้นข้อมูล/รายการโดยเฉลี่ย: { $avg }
zotseek-indexing-completeDuration = ✓ ระยะเวลา: { $duration }
zotseek-indexing-completeNoContent = ⚠ ไม่มีเนื้อหา: { $count } รายการ
zotseek-indexing-truncationTitle = เนื้อหาบางส่วนยังไม่ได้จัดทำดัชนี
zotseek-indexing-truncationDetail = มี { $count } รายการที่เกินขีดจำกัดจำนวนชิ้นข้อมูล เนื้อหาที่จัดทำดัชนีแล้วจะยังค้นหาได้
zotseek-indexing-completeSuccess = จัดทำดัชนีเสร็จเรียบร้อยแล้ว!
zotseek-indexing-cancelled = ยกเลิกการจัดทำดัชนีแล้ว
zotseek-indexing-pauseAction = หยุดพักการจัดทำดัชนี
zotseek-indexing-pausingAction = กำลังหยุดพัก…
zotseek-indexing-pauseTooltip = หยุดหลังจุดตรวจที่ปลอดภัยปัจจุบัน และดำเนินการต่อครั้งถัดไปที่ Zotero เริ่มทำงาน
zotseek-indexing-paused = หยุดพักการจัดทำดัชนีแล้ว ZotSeek จะเสนอให้ดำเนินการต่อในขอบเขตเดิมทุกประการเมื่อ Zotero เริ่มทำงานครั้งถัดไป
zotseek-indexing-failed = จัดทำดัชนีล้มเหลว: { $error }
zotseek-indexing-clearFailed = ล้างดัชนีไม่สำเร็จ: { $error }
zotseek-indexing-rebuildFailed = สร้างดัชนีใหม่ไม่สำเร็จ: { $error }
zotseek-indexing-batchExtractingItem = ชุดที่ { $current }/{ $total }: { $title }
zotseek-indexing-progressItems = กำลังจัดทำดัชนี { $count } รายการ…
zotseek-indexing-progressCount = ประมวลผลแล้ว { $current }/{ $total } รายการ
zotseek-indexing-progressEta =
    { $minutes ->
        [0] เวลาที่คาดว่าเหลือ: { $seconds } วินาที
       *[other] เวลาที่คาดว่าเหลือ: { $minutes } นาที { $seconds } วินาที
    }
zotseek-indexing-progressTitle = ZotSeek
zotseek-indexing-progressItem = กำลังจัดทำดัชนี: { $title }
zotseek-indexing-progressLoadingModel = กำลังโหลดโมเดล…
zotseek-indexing-allExcluded = รายการทั้งหมดถูกยกเว้นจากการจัดทำดัชนี
zotseek-indexing-extracting = กำลังแยกข้อมูล…
zotseek-indexing-noContent = ✗ ไม่พบเนื้อหา
zotseek-indexing-embedding = กำลังสร้าง embedding { $current }/{ $total }…
zotseek-indexing-saving = กำลังบันทึก…
zotseek-indexing-chunksIndexed = ✓ จัดทำดัชนีแล้ว { $count } ชิ้นข้อมูล
zotseek-indexing-chunksIndexedWithFailed = ✓ จัดทำดัชนีแล้ว { $count } ชิ้นข้อมูล (ล้มเหลว { $failed } รายการ)

## Export to Collection (issue #28)

# Keys referenced via data-l10n-id on XUL elements use the .attr = value form
# so Fluent sets the named attribute instead of wiping the element's children.
# Keys consumed via formatValueSync / getString() from JS stay as plain key = text.

zotseek-export-saveAsCollection =
    .label = บันทึกผลลัพธ์เป็นคอลเลกชัน
zotseek-export-addToCollectionNew =
    .label = คอลเลกชันใหม่…
zotseek-export-dialogTitle =
    .title = บันทึกผลลัพธ์เป็นคอลเลกชัน
zotseek-export-nameLabel =
    .value = ชื่อคอลเลกชัน:
zotseek-export-libraryLabel =
    .value = ไลบรารี:
zotseek-export-ok =
    .label = บันทึก
zotseek-export-cancel =
    .label = ยกเลิก
zotseek-export-itemcountSimple = { $count } รายการ → { $destination }
zotseek-export-itemcountFiltered = จะบันทึก { $kept } จาก { $total } รายการลงใน “{ $destination }” ข้ามรายการเนื่องจาก: { $reasons }
zotseek-export-reasonOtherLibrary = { $count } รายการอยู่ในไลบรารีอื่น
zotseek-export-reasonDeleted = ลบแล้ว { $count } รายการ
zotseek-export-itemcountEmpty = ไม่มีรายการให้เพิ่ม
zotseek-export-statusExported = เพิ่ม { $count } รายการไปยัง “{ $name }” แล้ว
zotseek-export-statusExportedSkipped = เพิ่ม { $count } รายการไปยัง “{ $name }” แล้ว ข้าม { $skipped } รายการ
zotseek-export-statusFailed = บันทึกผลลัพธ์เป็นคอลเลกชันไม่สำเร็จ

## Preference group headers

zotseek-prefs-group-status = สถานะ
zotseek-prefs-group-models = โมเดล
zotseek-prefs-group-indexing = การจัดทำดัชนี
zotseek-prefs-group-search = การค้นหา
zotseek-prefs-group-maintenance = การผสานรวมและการบำรุงรักษา
zotseek-prefs-exclusions = การยกเว้น

## Model section headers (fallbacks existed in XHTML only; adds the missing ftl entries)

zotseek-pref-embeddingModelTitle = โมเดล Embedding
zotseek-pref-manageModelsTitle = จัดการโมเดลที่ติดตั้ง
zotseek-indexing-cloudRebuildConfirmTitle = สร้างดัชนีคลาวด์ใหม่หรือไม่?
zotseek-indexing-cloudRebuildConfirmMsg = ระบบจะสร้างดัชนีใหม่ให้ประมาณ { $count } รายการใน { $scope } โดยจะแทนที่ดัชนีเดิมเมื่อประมวลผลแต่ละรายการสำเร็จ ระบบจะส่งข้อความไปยังผู้ให้บริการคลาวด์ที่ตั้งไว้และอาจมีค่าบริการ
zotseek-indexing-cloudStrategyRebuildConfirmMsg = ดัชนีคลาวด์ใช้วิธีแบ่งข้อความรุ่นเก่า ระบบจะล้างดัชนีของโมเดลปัจจุบันในคลังส่วนตัวและคลังกลุ่มทั้งหมด แล้วสร้างดัชนีใหม่ให้ประมาณ { $count } รายการใน { $scope } ระบบจะส่งข้อความไปยังผู้ให้บริการคลาวด์ที่ตั้งไว้และอาจมีค่าบริการ ดัชนีของโมเดลอื่นจะยังคงอยู่

## การตั้งค่าบทสรุปวรรณกรรม

zotseek-prefs-group-brief = บทสรุปวรรณกรรม (ทดลอง)
zotseek-pref-brief-title = บทสรุปวรรณกรรม
zotseek-pref-brief-enabled =
    .label = เปิดใช้บทสรุปวรรณกรรม
zotseek-pref-brief-enabled-desc = สร้างบทสรุปวรรณกรรมแบบทดลองจาก PDF ของบทความเมื่อร้องขอ
zotseek-pref-brief-provider = ผู้ให้บริการที่ใช้ร่วมกัน
zotseek-pref-brief-open-cloud-settings = ตั้งค่าข้อมูลรับรอง
zotseek-pref-brief-model = โมเดลสำหรับสร้างเนื้อหา
zotseek-pref-brief-test = ทดสอบการเชื่อมต่อ
zotseek-pref-brief-create-prompts = สร้างพรอมต์บทสรุปของฉัน…
zotseek-pref-brief-create-prompts-desc = สร้างพรอมต์เป็นคู่สำหรับบทความทั่วไปและบทความทบทวนหรือทฤษฎี
zotseek-pref-brief-standard-prompt = พรอมต์สำหรับบทความทั่วไป
zotseek-pref-brief-review-prompt = พรอมต์สำหรับบทความทบทวน/ทฤษฎี
zotseek-pref-brief-advanced = ขั้นสูง
zotseek-pref-brief-import-standard = นำเข้าพรอมต์มาตรฐาน…
zotseek-pref-brief-import-review = นำเข้าพรอมต์บทความทบทวน…
zotseek-pref-brief-reset-prompts = เรียกคืนพรอมต์ในตัว
zotseek-pref-brief-max-input = โทเค็นอินพุตสูงสุด
zotseek-pref-brief-max-input-desc = งบประมาณอินพุตของโมเดลสำหรับสร้างเนื้อหา
zotseek-pref-brief-max-output = โทเค็นเอาต์พุตสูงสุด
zotseek-pref-brief-max-output-desc = งบประมาณเอาต์พุตที่สงวนไว้สำหรับการสร้างเนื้อหา
zotseek-pref-brief-thinking-enabled =
    .label = เปิดใช้การให้เหตุผลแบบขยาย

## ตัวช่วยสร้างพรอมต์บทสรุปวรรณกรรม

zotseek-brief-prompt-wizard-title = ปรับแต่งพรอมต์บทสรุปวรรณกรรม
zotseek-brief-prompt-wizard-domain-label = หัวข้อหรือสาขาวิจัย
zotseek-brief-prompt-wizard-language-label = ภาษาผลลัพธ์
zotseek-brief-prompt-wizard-habits-label = ความต้องการด้านการอ่านและการวิเคราะห์
zotseek-brief-prompt-wizard-location-label = ตำแหน่งพรอมต์
zotseek-brief-prompt-wizard-open-location = เปิดโฟลเดอร์พรอมต์
zotseek-brief-prompt-wizard-cancel = ยกเลิก

## สถานะและการยินยอมสำหรับบทสรุปวรรณกรรม

zotseek-pref-brief-prompt-bundled = ในตัว ({ $file })
zotseek-pref-brief-prompt-time-unknown = ไม่ทราบเวลาที่อัปเดต
zotseek-pref-brief-prompt-custom = กำหนดเอง ({ $file }) อัปเดตเมื่อ { $updated }
zotseek-pref-brief-provider-summary = ผู้ให้บริการ: { $provider } · ข้อมูลรับรอง: { $credential }
zotseek-pref-brief-key-configured = กำหนดค่า API key แล้ว
zotseek-pref-brief-key-missing = ยังไม่ได้กำหนดค่า API key
zotseek-pref-brief-unsupported-provider = ขณะนี้บทสรุปวรรณกรรมรองรับเฉพาะ Alibaba Bailian
zotseek-pref-brief-key-required = กำหนดค่า Alibaba Bailian API key ก่อนใช้บทสรุปวรรณกรรม
zotseek-pref-brief-connection-verified = ยืนยันการเชื่อมต่อแล้ว
zotseek-pref-brief-connection-not-verified = ยังไม่ได้ยืนยันการเชื่อมต่อ
zotseek-pref-brief-invalid-settings = การตั้งค่าบทสรุปไม่ถูกต้อง: { $error }
zotseek-pref-brief-status-failed = สร้างบทสรุปไม่สำเร็จ: { $error }
zotseek-pref-brief-settings-saved = บันทึกการตั้งค่าบทสรุปแล้ว
zotseek-pref-brief-cancelling = กำลังยกเลิกการสร้างบทสรุป…
zotseek-pref-brief-consent-title = อนุญาตให้สร้างบทสรุปวรรณกรรมหรือไม่
zotseek-pref-brief-test-consent-title = ZotSeek · ทดสอบการเชื่อมต่อสำหรับสรุปวรรณกรรม
zotseek-pref-brief-test-consent-message = ZotSeek จะส่งเพียงข้อความทดสอบที่กำหนดไว้ไปยัง { $provider } อาจมีค่าบริการ API เล็กน้อย
zotseek-pref-brief-consent-message = เพื่อสร้างบทสรุป ZotSeek จะส่งชื่อเรื่อง บทคัดย่อ และข้อความจากหน้า PDF ของบทความไปยัง { $provider } เมื่อสร้างเทมเพลตพรอมต์ ระบบจะส่งเทมเพลตสองชุดและคำตอบจากแบบฟอร์มของคุณ บัญชี BYOK ของคุณอาจมีค่าใช้จ่าย และการทดสอบการเชื่อมต่อก็อาจมีค่าใช้จ่ายเล็กน้อย ดำเนินการต่อหรือไม่
zotseek-pref-brief-testing = กำลังทดสอบการเชื่อมต่อ…
zotseek-pref-brief-test-failed = ทดสอบการเชื่อมต่อไม่สำเร็จ: { $error }
zotseek-pref-brief-connection-required = ยืนยันการเชื่อมต่อก่อนสร้างบทสรุป
zotseek-pref-brief-import-failed = นำเข้าพรอมต์ไม่สำเร็จ: { $error }
zotseek-pref-brief-reset-title = ZotSeek · คืนค่าพรอมต์ในตัว
zotseek-pref-brief-reset-message =
    พรอมต์สำหรับบทความทั่วไปและสำหรับบทความทบทวนหรือทฤษฎีจะกลับไปใช้ฉบับในตัวทั้งสองชุด

    ไฟล์ต้นฉบับที่นำเข้าและไฟล์ที่ดาวน์โหลดไว้จะยังคงอยู่
zotseek-pref-brief-reset-done = เรียกคืนพรอมต์ในตัวแล้ว

## Literature brief menu and runtime status

zotseek-menu-generateBrief = สร้างบทสรุปวรรณกรรม
zotseek-brief-disabled = ปิดใช้บทสรุปวรรณกรรมแล้ว
zotseek-brief-busy = งานสร้างสรุปวรรณกรรมกำลังดำเนินอยู่ โปรดรอให้งานเสร็จแล้วลองใหม่
zotseek-brief-connection-required = ยืนยันการเชื่อมต่อบทสรุปวรรณกรรมก่อนสร้าง
zotseek-brief-start-failed = เริ่มสร้างบทสรุปวรรณกรรมไม่สำเร็จ: { $error }
zotseek-brief-cancelling = กำลังยกเลิกการสร้างบทสรุปวรรณกรรม…
zotseek-brief-cancel-task = ยกเลิกงาน
zotseek-brief-cancel-tooltip = ยกเลิกงานบทสรุปวรรณกรรมนี้
zotseek-brief-progress-title = กำลังสร้างบทสรุปวรรณกรรม
zotseek-brief-progress-summary = เสร็จสิ้น { $completed } จาก { $total } · สำเร็จ: { $success } · ล้มเหลว: { $failed } · ข้าม: { $skipped } · ยกเลิก: { $cancelled }
zotseek-brief-progress-active = กำลังประมวลผล: { $title }
zotseek-brief-progress-latest = { $title }: { $status }
zotseek-brief-progress-latest-with-reason = { $title }: { $status } ({ $reason })
zotseek-brief-progress-complete = งานบทสรุปวรรณกรรมเสร็จสิ้น
zotseek-brief-summary-title = ZotSeek · ผลการสร้างสรุปวรรณกรรม
zotseek-brief-summary-message = สร้างสำเร็จ { $success } ฉบับ ไม่สำเร็จ { $failed } ฉบับ ข้าม { $skipped } ฉบับ
zotseek-brief-usage-heading = การใช้ Token ที่ผู้ให้บริการรายงาน:
zotseek-brief-usage-input = อินพุต { $tokens }
zotseek-brief-usage-output = เอาต์พุต { $tokens }
zotseek-brief-usage-reasoning = การให้เหตุผล { $tokens } (แยกรายการ)
zotseek-brief-usage-total = ผู้ให้บริการรายงานการใช้ทั้งหมด { $tokens } โทเค็น
zotseek-brief-usage-total-unavailable = รวม: ผู้ให้บริการไม่ส่งค่าที่ใช้งานได้
zotseek-brief-usage-requests = ได้รับข้อมูลการใช้: { $reported } จาก { $total } คำขอ
zotseek-brief-usage-incomplete = สถิตินี้ครอบคลุมเฉพาะ { $reported } จาก { $total } คำขอที่ผู้ให้บริการรายงานการใช้งาน
zotseek-brief-status-success = สำเร็จ
zotseek-brief-status-failed = ล้มเหลว
zotseek-brief-status-skipped = ข้าม
zotseek-brief-status-cancelled = ยกเลิก
zotseek-brief-skip-reason-insufficient-text = ไม่มีข้อความ PDF ที่แยกได้
zotseek-brief-skip-reason-existing-note = มีสรุปจาก ZotSeek อยู่แล้ว
zotseek-brief-skip-reason-no-main-pdf = ไม่มี PDF หลัก
zotseek-brief-select-one = เลือกบทความทั่วไปหรือไฟล์แนบ PDF หนึ่งรายการ
zotseek-brief-invalid-selection = รายการที่เลือกไม่ใช่บทความหรือไฟล์แนบ PDF ที่ใช้ได้
zotseek-brief-existing-note-title = มีโน้ตย่อยอยู่แล้ว
zotseek-brief-existing-note-message = เอกสารนี้มีโน้ตอยู่แล้ว ต้องการสร้างโน้ตสรุปวรรณกรรมแยกอีกหนึ่งรายการหรือไม่
zotseek-brief-select-collection = เลือกคอลเลกชันก่อน
zotseek-brief-no-eligible = คอลเลกชันที่เลือกไม่มีเอกสารที่สร้างสรุปได้ โปรดเพิ่มเอกสารหรือเลือกคอลเลกชันอื่น
zotseek-brief-preparation-changed = ผู้ให้บริการ โมเดล หรือขีดจำกัดเอาต์พุตเปลี่ยนระหว่างการเตรียม โปรดเริ่มสร้างใหม่และยืนยันอีกครั้ง
zotseek-brief-generation-confirm-title = ยืนยันการส่งและสร้างบทสรุปวรรณกรรมหรือไม่
zotseek-brief-generation-confirm-message = สร้างบทสรุปสำหรับ { $count } บทความและส่งชื่อเรื่อง บทคัดย่อ และข้อความหน้า PDF ไปยัง { $provider } (โมเดล: { $model }) อินพุตโดยประมาณ { $inputTokens } tokens; ขีดจำกัดเอาต์พุตต่อคำขอ { $outputTokens } tokens; คาดว่าอย่างน้อย { $requests } คำขอ ค่านี้เป็นเพียงการประมาณ บัญชี BYOK อาจมีค่าใช้จ่าย และการใช้จริงกับการเรียกเก็บเงินขึ้นอยู่กับผู้ให้บริการ ดำเนินการต่อหรือไม่

## Literature brief prompt wizard runtime status

zotseek-brief-wizard-unavailable = เริ่มไม่ได้: บริการบทสรุปวรรณกรรมไม่พร้อมใช้งาน
zotseek-brief-wizard-generating = กำลังสร้างไฟล์พรอมต์แบบคู่…
zotseek-brief-wizard-required = ระบุสาขาวิจัยและภาษาผลลัพธ์
zotseek-brief-wizard-invalid-result = บริการบทสรุปวรรณกรรมไม่ส่งผลลัพธ์ที่ใช้ได้กลับมา
zotseek-brief-wizard-success = สร้างไฟล์พรอมต์สำเร็จ
zotseek-brief-wizard-success-no-path = สร้างไฟล์พรอมต์สำเร็จ แต่ไม่ได้รับตำแหน่งผลลัพธ์
zotseek-brief-wizard-downloaded-not-enabled = ดาวน์โหลดไฟล์พรอมต์แล้ว แต่ไม่สามารถเปิดใช้คู่ที่จัดการไว้ได้ โปรดลองอีกครั้งหรือนำเข้าไฟล์ด้วยตนเอง
zotseek-brief-wizard-canceled = ยกเลิกการสร้างแล้ว
zotseek-brief-wizard-canceling = กำลังยกเลิกการสร้าง…
zotseek-brief-wizard-failed = สร้างไม่สำเร็จ ไม่มีการเปิดใช้ไฟล์พรอมต์
zotseek-brief-wizard-open-failed = เปิดตำแหน่งไฟล์พรอมต์ไม่สำเร็จ
zotseek-brief-wizard-init-failed = เริ่มตัวช่วยสร้างพรอมต์บทสรุปวรรณกรรมไม่สำเร็จ
zotseek-search-itemNotFound = ไม่พบรายการ
zotseek-search-extraQueryPlaceholder =
    .placeholder = ป้อนคำค้นที่ { $number }…
zotseek-search-initFailed = เปิดใช้งานหน้าต่างค้นหาไม่สำเร็จ: { $error }
zotseek-search-openItemFailed = เปิดรายการใน Zotero ไม่สำเร็จ
zotseek-search-addedToCollection = เพิ่ม { $count } รายการลงใน “{ $name }” แล้ว
zotseek-search-addToCollectionFailed = เพิ่มรายการลงในคอลเลกชันไม่สำเร็จ
zotseek-search-untitled = ไม่มีชื่อ
zotseek-search-itemNotSynced = [ยังไม่ได้ซิงก์] { $title }
zotseek-pref-brief-refresh-models = รีเฟรชรายการโมเดล
zotseek-pref-brief-models-loading = กำลังโหลดโมเดลที่ผู้ให้บริการปัจจุบันมีให้ใช้งาน…
zotseek-pref-brief-models-loaded = โหลดโมเดลที่เป็นตัวเลือกแล้ว { $count } รายการ ยังต้องทดสอบการเชื่อมต่อ
zotseek-pref-brief-models-empty = ไม่พบโมเดลที่เป็นตัวเลือก คุณยังกรอกรหัสโมเดลด้วยตนเองได้
zotseek-pref-brief-models-failed = โหลดโมเดลไม่สำเร็จ: { $error } คุณยังกรอกและทดสอบโมเดลด้วยตนเองได้
zotseek-brief-wizard-service-title = เชื่อมต่อโมเดลสำหรับสร้างบทสรุปวรรณกรรม
zotseek-brief-wizard-service-desc = บทสรุปวรรณกรรมใช้ผู้ให้บริการและคีย์ API จากการตั้งค่าคลาวด์ ในขั้นตอนนี้ให้เลือกและทดสอบเฉพาะโมเดลที่ใช้สร้างสรุป
zotseek-brief-wizard-consent =
    .label = ฉันยินยอมให้ส่งคำขอทดสอบการเชื่อมต่อและปรับแต่งพรอมต์ไปยังผู้ให้บริการคลาวด์ปัจจุบัน
zotseek-brief-wizard-consent-desc = การทดสอบจะส่งเฉพาะข้อความที่กำหนดไว้ การปรับแต่งจะส่งเทมเพลตทั้งสองแบบและคำตอบของคุณ ระบบจะไม่ส่งเอกสาร โน้ต หรือพาธของไฟล์
zotseek-brief-wizard-provider-summary = { $provider } · { $credential }
zotseek-brief-wizard-model-required = ระบุโมเดลสำหรับสร้างบทสรุปวรรณกรรม
zotseek-brief-wizard-consent-required = ยืนยันการส่งข้อมูลตามที่ระบุก่อนทดสอบการเชื่อมต่อหรือปรับแต่งพรอมต์
zotseek-brief-wizard-test-required = โปรดทดสอบการเชื่อมต่อสำหรับโมเดลนี้แยกต่างหากก่อน
zotseek-brief-wizard-template-title = เลือกเทมเพลตเริ่มต้นสำหรับพรอมต์
zotseek-brief-wizard-template-desc = เลือกปรับแต่งเทมเพลตที่มาพร้อมปลั๊กอินทั้งสองแบบ หรือใช้ตามเดิม
zotseek-brief-wizard-template-personalized-title = สร้างพรอมต์ของฉัน
zotseek-brief-wizard-template-personalized-desc = ตอบคำถามสั้น ๆ สามข้อเพื่อให้โมเดลปรับเทมเพลตเดิมทั้งสองแบบเฉพาะส่วนที่จำเป็น
zotseek-brief-wizard-template-bundled-title = ข้ามคำแนะนำและใช้เทมเพลตที่มีให้
zotseek-brief-wizard-template-bundled-desc = เทมเพลตออกแบบมาสำหรับจิตวิทยา จิตวิทยาพัฒนาการ และประสาทวิทยาศาสตร์การรู้คิด โดยใช้ภาษาจีนเป็นค่าเริ่มต้น เมื่อเลือกตัวเลือกนี้ ทั้งสองไฟล์จะถูกบันทึกไว้ในโฟลเดอร์ดาวน์โหลดเริ่มต้น
zotseek-brief-wizard-bundled-failed = ดาวน์โหลดหรือเปิดใช้พรอมต์ที่มีให้ไม่สำเร็จ การตั้งค่าพรอมต์ปัจจุบันยังคงเดิม
zotseek-brief-wizard-questions-title = บอกเราว่าคุณอ่านเอกสารอย่างไร
zotseek-brief-wizard-questions-desc = ระบบใช้คำตอบของคุณปรับเทมเพลตเดิมทั้งสองแบบ โดยให้โมเดลใช้ข้อความเดิมเป็นต้นแบบ
zotseek-brief-wizard-domain-example = ตัวอย่าง: สังคมศาสตร์เชิงคำนวณ ภูมิคุ้มกันวิทยามะเร็ง หรือเทคโนโลยีการศึกษา
zotseek-brief-wizard-focus-example = ไม่บังคับ ตัวอย่างเช่น เน้นวิธีการและตัวเลขสำคัญ พร้อมเก็บคำนิยามและข้อมูลที่ช่วยตามหาแหล่งอ้างอิงต้นฉบับ
zotseek-brief-wizard-confirm-title = ยืนยันการตั้งค่าการสร้างพรอมต์
zotseek-brief-wizard-confirm-desc = ตรวจสอบสรุปการตั้งค่าของคุณ ระบบจะไม่อ่านเอกสารหรือโน้ตในขั้นตอนสร้างพรอมต์
zotseek-brief-wizard-confirm-disclosure = โมเดลจะเขียนเทมเพลตทั้งสองแบบใหม่ และต้องส่งคืนพรอมต์สองแบบเท่านั้น ได้แก่ แบบสำหรับบทความวิจัยและแบบสำหรับบทความปริทัศน์
zotseek-brief-wizard-summary = ผู้ให้บริการ: { $provider } | โมเดล: { $model } | สาขา: { $domain } | ภาษา: { $language } | สิ่งที่เน้น: { $focus }
zotseek-brief-wizard-summary-none = ไม่ระบุ
zotseek-brief-wizard-result-title = ตั้งค่าการสร้างบทสรุปวรรณกรรมเสร็จแล้ว
zotseek-brief-wizard-bundled-success = เปิดใช้พรอมต์ที่มีให้ทั้งสองแบบแล้ว และบันทึกทั้งสองไฟล์ไว้ในโฟลเดอร์ดาวน์โหลดเริ่มต้น คุณสามารถเปิดคำแนะนำอีกครั้งหรือนำเข้าพรอมต์ของคุณเองในภายหลัง
zotseek-brief-wizard-progress = ขั้นตอนที่ { $current } จาก { $total }
# TODO(translation): Plan 72 intro page and step names; English placeholder.
zotseek-brief-wizard-step-intro = บทนำ
zotseek-brief-wizard-step-service = บริการ
zotseek-brief-wizard-step-template = เทมเพลต
zotseek-brief-wizard-step-questions = ความต้องการ
zotseek-brief-wizard-step-confirm = ยืนยัน
zotseek-brief-wizard-intro-title = บทสรุปวรรณกรรมคืออะไร?
zotseek-brief-wizard-intro-lead = โมเดลภาษาขนาดใหญ่อ่านไฟล์ PDF แล้วเขียนสรุปเชิงวิชาการที่กระชับ แม่นยำ และตรวจสอบกลับได้ เนื้อหาช่วยให้เข้าใจบทความที่มีศัพท์เฉพาะและข้อมูลจำนวนมาก โดยบันทึกเป็นโน้ตย่อยของรายการเอกสาร
zotseek-brief-wizard-intro-readable-title = ข้อมูลครบและอ่านง่าย
zotseek-brief-wizard-intro-readable-desc = การแบ่งเป็นคำถามวิจัย วิธีการ ผลลัพธ์ และอภิปราย ช่วยเก็บลำดับเหตุผล ตัวเลขสำคัญ และข้อมูลที่พาไปยังแหล่งอ้างอิงต้นฉบับไว้ คุณจึงเข้าใจบทความได้ในเวลาไม่นาน
zotseek-brief-wizard-intro-search-title = อ่านง่ายและค้นเจอได้ดีขึ้น
zotseek-brief-wizard-intro-search-desc = ZotSeek รวมโน้ตสรุปไว้ในดัชนีโน้ต โครงสร้างที่ชัดเจนและศัพท์สองภาษาช่วยให้การค้นหาเชิงความหมายและแบบผสมค้นเจอวิธีการและผลการศึกษาได้โดยตรง
zotseek-brief-wizard-intro-privacy-title = คุณควบคุมความเป็นส่วนตัวและความปลอดภัยได้
zotseek-brief-wizard-intro-privacy-desc = ฟีเจอร์นี้ปิดไว้ตามค่าเริ่มต้น ระบบจะขอให้ยืนยันและแสดงจำนวนโทเค็นโดยประมาณก่อนส่งคำขอทุกครั้ง ระบบจะไม่อ่านหรืออัปโหลดโน้ตการอ่านและคำอธิบายประกอบของคุณ
zotseek-brief-wizard-back = ย้อนกลับ
zotseek-brief-wizard-next = ถัดไป
zotseek-brief-wizard-generate = สร้างและเปิดใช้งาน
zotseek-brief-wizard-finish = เสร็จสิ้น
zotseek-brief-skip-reason-garbled-text = ข้อความใน PDF เพี้ยนมากจนไม่สามารถตีความได้อย่างน่าเชื่อถือ
zotseek-pref-brief-model-needs-test = ต้องทดสอบการเชื่อมต่อ
zotseek-brief-wizard-service-restored = ผู้ให้บริการและโมเดลปัจจุบันผ่านการทดสอบแล้ว พรอมต์เดิมยังใช้งานอยู่และพร้อมสร้างบทสรุปวรรณกรรม
zotseek-brief-wizard-setup-damaged = ต้องแก้ไขการตั้งค่าพรอมต์เดิม เลือกพรอมต์ที่มีให้หรือสร้างใหม่ทั้งสองแบบเพื่อดำเนินการต่อ

zotseek-pref-cloudRemoveApiKeyButton = ลบคีย์ API

zotseek-pref-cloudReplaceApiKeyTitle = ZotSeek · เปลี่ยนคีย์ Cloud API

zotseek-pref-cloudReplaceApiKeyMessage = วางคีย์ API ใหม่สำหรับ { $provider } คีย์จะถูกเข้ารหัสในที่เก็บข้อมูลรับรองของ Zotero

zotseek-pref-cloudReplaceApiKeyStopsBrief = เมื่อบันทึกคีย์ใหม่สำเร็จ งานสร้างสรุปที่กำลังทำอยู่จะหยุดลง

zotseek-pref-cloudConsentCustomTitle = ZotSeek · เปิดใช้โมเดลคลาวด์แบบกำหนดเอง

zotseek-pref-cloudConsentNewEndpointTitle = ZotSeek · ยืนยันที่อยู่คลาวด์ใหม่

zotseek-pref-cloudConsentNewEndpointMessage =
    ที่อยู่บริการเปลี่ยนไปแล้ว หากดำเนินการต่อ ZotSeek จะส่งคีย์ API ข้อความสำหรับทำดัชนี และคำค้นหาเชิงความหมายหรือแบบผสมไปยังที่อยู่ใหม่:

    { $endpoint }

    ZotSeek ไม่สามารถตรวจสอบวิธีจัดการข้อมูลของบริการนี้ได้ การทดสอบการเชื่อมต่อใช้เพียงข้อความที่กำหนดไว้ ผู้ให้บริการอาจเรียกเก็บเงิน

zotseek-pref-cloudConsentContinue = ยอมรับและดำเนินการต่อ

zotseek-indexing-cloudCostTitle = ZotSeek · ค่าใช้จ่ายในการทำดัชนีบนคลาวด์

zotseek-indexing-cloudCostMessage = หากการอัปเดตต้องคำนวณเวกเตอร์ใหม่ ZotSeek จะส่งข้อความที่เกี่ยวข้องไปยัง { $provider } ผู้ให้บริการอาจเรียกเก็บเงิน

zotseek-indexing-cloudCostContinue = อัปเดตต่อ

zotseek-search-serverNeedsConfiguration = ยังไม่ได้ตั้งค่า Local Server โปรดตั้งค่าที่ “การตั้งค่า → โมเดล” หรือเปลี่ยนเป็นค้นหาด้วยคำสำคัญเท่านั้น

zotseek-search-cloudUnavailable = ค้นหาไม่สำเร็จ บริการคลาวด์ไม่พร้อมใช้งานชั่วคราว โปรดลองใหม่ภายหลัง

zotseek-search-cloudCredentialError = ค้นหาไม่สำเร็จ โปรดตรวจสอบคีย์ Cloud API และสิทธิ์ในหน้าการตั้งค่า ZotSeek

zotseek-search-failedTryAgain = ค้นหาไม่สำเร็จ โปรดลองอีกครั้ง

zotseek-search-located = พบ { $found } รายการในคลัง

zotseek-search-locatedWithMissing = พบ { $found } รายการในคลัง และไม่พบอีก { $missing } รายการ

zotseek-export-statusReasons = ข้ามรายการเนื่องจาก: { $reasons }

zotseek-indexing-collectionReadFailed = อ่านคอลเลกชัน “{ $name }” ไม่ได้ โปรดลองใหม่ภายหลัง

zotseek-indexing-collectionsReadFailed = อ่านคอลเลกชันที่เลือก { $count } แห่งไม่ได้ โปรดลองใหม่ภายหลัง

zotseek-indexing-scopeCollection = คอลเลกชัน “{ $name }”

zotseek-indexing-configChangeChunkReason = · เพิ่มขีดจำกัดจำนวนส่วนข้อความแล้ว

zotseek-indexing-configChangeReason = · การตั้งค่าดัชนีเปลี่ยนไป

zotseek-indexing-configChangeMixed = ใน { $scope } ต้องประมวลผลใหม่ { $rebuild } รายการ และอีก { $reuse } รายการใช้ดัชนีเดิมต่อได้

zotseek-indexing-configChangeReprocess = ใน { $scope } ต้องประมวลผลใหม่ { $rebuild } รายการ

zotseek-indexing-configChangeReuse = ใน { $scope } มี { $reuse } รายการที่ใช้ดัชนีเดิมต่อได้โดยไม่ต้องประมวลผลใหม่

zotseek-indexing-configChangeFollowup = เมื่อคลิก “ตรวจสอบและอัปเดตดัชนี” ZotSeek จะทำดัชนีรายการใหม่ และลบบันทึกดัชนีของรายการที่ถูกลบหรือยกเว้นด้วย

zotseek-indexing-strategyUpdateSelected = รายการที่เลือก { $count } รายการใช้วิธีแบ่งข้อความเดิมและอัปเดตได้

zotseek-indexing-strategyUpdatePreserve = ZotSeek จะประมวลผลทีละรายการและแทนที่ดัชนีเดิมเมื่อทำสำเร็จ ดัชนีเดิมยังค้นหาได้จนกว่าจะอัปเดต หากไม่มีข้อความจาก PDF จะเก็บดัชนีเดิมไว้

zotseek-indexing-resultChecked = ตรวจสอบแล้ว { $count } รายการ

zotseek-indexing-resultNew = ทำดัชนีใหม่: { $count } รายการ

zotseek-indexing-resultUpdated = อัปเดตดัชนีเดิม: { $count } รายการ

zotseek-indexing-resultRemoved = ลบบันทึกดัชนี: { $count } รายการ

zotseek-indexing-resultFailed = ประมวลผลไม่สำเร็จ: { $count } รายการ

zotseek-indexing-resultExcludedBooks = ข้ามหนังสือ { $count } เล่มตามการตั้งค่าปัจจุบัน

zotseek-indexing-truncationAdvice = หากต้องการทำดัชนีเนื้อหาเพิ่ม ให้เพิ่มขีดจำกัดจำนวนส่วนข้อความแล้วอัปเดตดัชนีอีกครั้ง

zotseek-indexing-incompleteTitle = มี { $count } รายการที่ทำดัชนีไม่เสร็จ

zotseek-indexing-reasonSeparator = { " · " }

zotseek-indexing-failureCount = { $reason }: { $count } รายการ

zotseek-indexing-failure-no-text = ไม่มีข้อความที่ใช้ได้

zotseek-indexing-failure-embedding = คำนวณเวกเตอร์ไม่สำเร็จ

zotseek-indexing-failure-storage = บันทึกดัชนีไม่สำเร็จ

zotseek-indexing-failure-preserved = เก็บดัชนีเดิมไว้

zotseek-indexing-failure-other = ทำดัชนีไม่เสร็จ

zotseek-pref-indexActivity =
    .label = บันทึกกิจกรรม

zotseek-indexing-activityTitle = ZotSeek · บันทึกกิจกรรม

zotseek-indexing-activityOpenTask = ดูบันทึก

zotseek-indexing-activityEmpty = ไม่มีงานทำดัชนีล่าสุด

zotseek-indexing-activityReadError = เปิดบันทึกกิจกรรมไม่ได้

zotseek-indexing-activitySaved = บันทึกหรืออัปเดตดัชนีแล้ว

zotseek-indexing-activityPartialHistory = ไม่สามารถอ่านประวัติบางรายการได้
zotseek-indexing-activityStatusCompleted = เสร็จสิ้น
zotseek-indexing-activityStatusIssues = จบงาน · ไม่เสร็จ { $count } รายการ
zotseek-indexing-activityStatusPaused = หยุดชั่วคราว
zotseek-indexing-activityStatusInterrupted = ถูกขัดจังหวะ
zotseek-indexing-activityStatusUnchanged = ไม่มีการเปลี่ยนแปลง
zotseek-indexing-activityCountChecked = ตรวจสอบแล้ว
zotseek-indexing-activityCountNew = สร้างใหม่
zotseek-indexing-activityCountUpdated = อัปเดต
zotseek-indexing-activityCountUnchanged = ไม่เปลี่ยนแปลง
zotseek-indexing-activityCountFailed = ไม่เสร็จ
zotseek-indexing-activityCountRemoved = ดัชนีที่ลบ
zotseek-indexing-activityItemNew = สร้างดัชนีแล้ว
zotseek-indexing-activityItemUpdated = อัปเดตดัชนีแล้ว

zotseek-indexing-activityInterrupted = การทำดัชนีหยุดกลางคัน

zotseek-indexing-activityTask = { $date } · { $type } · { $scope }

zotseek-indexing-activityCounts = ตรวจสอบ { $checked } รายการ บันทึกหรืออัปเดต { $saved } รายการ ไม่สำเร็จ { $failed } รายการ ลบ { $removed } รายการ

zotseek-indexing-activityKind-update = อัปเดตดัชนี

zotseek-indexing-activityKind-rebuild = สร้างดัชนีใหม่

zotseek-indexing-activityKind-startup = ตรวจสอบดัชนีเมื่อเริ่มโปรแกรม

zotseek-indexing-activityKind-strategy = อัปเดตวิธีแบ่งข้อความ
zotseek-indexing-activityScopeUser = คลังของฉัน
zotseek-indexing-activityScopeAll = คลังทั้งหมด (ส่วนตัวและกลุ่ม)
zotseek-indexing-activityScopeLibrary = คลัง
zotseek-indexing-activityScopeItems = รายการที่เลือก
zotseek-indexing-activityScopeCollection = คอลเลกชัน
zotseek-indexing-activityScopeNamedCollection = คอลเลกชัน “{ $name }”
zotseek-indexing-activityScopeCollections = คอลเลกชันที่เลือก { $count } รายการ

zotseek-indexing-removeConfirmTitle = นำดัชนี ZotSeek ออก

zotseek-indexing-removeConfirmButton = นำดัชนีออก

zotseek-indexing-removeConfirmMessage = จากที่เลือก { $selected } รายการ มี { $indexed } รายการที่ทำดัชนีแล้ว ระบบจะนำดัชนี ZotSeek ของ { $indexed } รายการนี้ออกจากทุกโมเดล

zotseek-indexing-removeResult = นำดัชนีออกแล้ว: { $count } รายการ

zotseek-indexing-removeNotIndexed = ไม่มีดัชนีอยู่แล้ว: { $count } รายการ

zotseek-pref-purgeOrphansTitle = ล้างดัชนีที่ไม่มีเอกสารต้นทาง

zotseek-pref-purgeOrphansConfirm = ล้าง

zotseek-pref-purgeOrphansMessage = ระบบจะลบบันทึกดัชนี ZotSeek ที่ไม่พบเอกสารต้นทาง { $count } รายการอย่างถาวร

zotseek-pref-purgeOrphansResult = ล้างบันทึกดัชนีที่ไม่มีเอกสารต้นทาง { $count } รายการแล้ว

zotseek-pref-purgeOrphansError = ล้างดัชนีที่ไม่มีเอกสารต้นทางไม่สำเร็จ

zotseek-pref-compactionError = บีบอัดฐานข้อมูลไม่ได้ โปรดลองใหม่ภายหลัง

zotseek-pref-compactionResult = บีบอัดจาก { $before } MB เหลือ { $after } MB ได้พื้นที่คืน { $saved } MB

zotseek-pref-modelBuildCloudTitle = ZotSeek · สร้างดัชนีสำหรับโมเดลคลาวด์

zotseek-pref-modelBuildLocalTitle = ZotSeek · สร้างดัชนีสำหรับโมเดลในเครื่อง

zotseek-pref-modelFillCloudTitle = ZotSeek · เติมดัชนีโมเดลคลาวด์

zotseek-pref-modelFillLocalTitle = ZotSeek · เติมดัชนีโมเดลในเครื่อง

zotseek-pref-modelBuildCloud = สร้างด้วยโมเดลคลาวด์

zotseek-pref-modelBuildLocal = สร้างดัชนี

zotseek-pref-modelFillCloud = เติมด้วยโมเดลคลาวด์

zotseek-pref-modelFillLocal = เติมดัชนี

zotseek-pref-modelBuildLater = ยังไม่สร้าง

zotseek-pref-modelFillLater = ยังไม่เติม

zotseek-pref-modelCoveragePreserve = เปลี่ยนเป็นโมเดลใหม่แล้ว ดัชนีของโมเดลเดิมจะยังคงอยู่

zotseek-pref-modelCoverageEmpty = เอกสารที่ทำดัชนีแล้วทั้ง { $total } ฉบับยังไม่มีดัชนีสำหรับโมเดลใหม่

zotseek-pref-modelCoveragePartial = จากเอกสารที่ทำดัชนีแล้ว { $total } ฉบับ ยังไม่มีดัชนีสำหรับโมเดลใหม่ { $missing } ฉบับ

zotseek-pref-modelCoverageBuild = ZotSeek จะทำดัชนีเอกสารที่เข้าเงื่อนไขในเบื้องหลัง

zotseek-pref-modelCoverageFill = ZotSeek จะเติมดัชนีของเอกสารที่เข้าเงื่อนไขในเบื้องหลัง

zotseek-pref-modelCoverageCloud = ZotSeek จะส่งข้อความที่จำเป็นไปยัง { $provider } ในเบื้องหลัง ผู้ให้บริการอาจเรียกเก็บเงิน

zotseek-pref-modelCoverageStartError = เริ่มทำดัชนีไม่ได้ โปรดเปิดการตั้งค่า ZotSeek ใหม่แล้วลองอีกครั้ง

zotseek-pref-removeModel = นำโมเดลออก

zotseek-pref-removeModelMessage =
    เมื่อนำ { $model } ออก ระบบจะลบทั้งสองรายการต่อไปนี้:

    · ไฟล์โมเดลที่ดาวน์โหลดไว้
    · ดัชนี ZotSeek ที่โมเดลนี้สร้างไว้ในทุกคลัง

zotseek-indexing-similarUnindexedTitle = ZotSeek · รายการยังไม่มีดัชนี

zotseek-indexing-similarUnindexedMessage =
    “{ $title }” ยังไม่มีดัชนีสำหรับโมเดลปัจจุบัน

    ZotSeek จะค้นหาเอกสารที่คล้ายกันหลังจากทำดัชนีรายการนี้แล้ว

zotseek-indexing-similarIndexNow = ทำดัชนีตอนนี้

zotseek-indexing-similarCloud = ZotSeek จะส่งข้อความที่ใช้คำนวณเวกเตอร์ไปยัง { $provider } ผู้ให้บริการอาจเรียกเก็บเงิน

zotseek-brief-existing-note-continue = ดำเนินการต่อ

zotseek-brief-generation-confirm-count = ZotSeek จะสร้างสรุปสำหรับเอกสาร { $count } ฉบับ

zotseek-brief-generation-confirm-with-notes = ZotSeek จะสร้างสรุปสำหรับเอกสาร { $count } ฉบับ ในจำนวนนี้มี { $notes } ฉบับที่มีโน้ตการอ่านอยู่แล้ว

zotseek-brief-generation-confirm-details =
    ZotSeek จะส่งชื่อเรื่อง บทคัดย่อ และข้อความแต่ละหน้าของ PDF ไปยัง { $provider } (โมเดล: { $model }) คาดว่าใช้อินพุตประมาณ { $inputTokens } โทเค็น เอาต์พุตสูงสุด { $outputTokens } โทเค็นต่อคำขอ และอย่างน้อย { $requests } คำขอ

    บัญชีของคุณอาจถูกเรียกเก็บเงิน โปรดตรวจสอบค่าใช้จ่ายจากใบเรียกเก็บเงินของผู้ให้บริการ

zotseek-pref-brief-test-confirm = เริ่มทดสอบ

zotseek-pref-brief-reset-confirm = คืนค่าพรอมต์ในตัว

zotseek-brief-summary-with-cancelled = สร้างสำเร็จ { $success } ฉบับ ไม่สำเร็จ { $failed } ฉบับ ข้าม { $skipped } ฉบับ ยกเลิก { $cancelled } ฉบับ

zotseek-brief-usage-detail-line = { $details }

zotseek-brief-usage-none = ผู้ให้บริการไม่รายงานการใช้โทเค็น โปรดดูค่าใช้จ่ายในใบเรียกเก็บเงินของผู้ให้บริการ

zotseek-brief-cannot-start-title = ZotSeek · สร้างสรุปวรรณกรรม

zotseek-pref-cloudApiKeyAccept = ตกลง

zotseek-pref-cloudEndpointApprovalRequired = โปรดยืนยัน URL ปัจจุบันของบริการคลาวด์ในการตั้งค่า ZotSeek ก่อน
