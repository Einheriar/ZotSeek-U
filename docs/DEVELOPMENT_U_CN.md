# ZotSeek-U 开发文档（DEVELOPMENT_U）

> **本文档定位：** 记录 **ZotSeek-U** 相对上游 [ZotSeek](https://github.com/introfini/ZotSeek) 的全部新增功能、架构设计与开发流程，是本 fork 的第一手开发文档，随仓库持续维护。文档基准：`0.1.0`（2026-09-06）。
>
> 配套阅读：上游原版开发日志（Nomic 单模型时代口径，已冻结存档，不再维护）见 [DEVELOPMENT.md](DEVELOPMENT.md)；搜索、分块与索引模式的运行时行为细节见 [SEARCH_ARCHITECTURE_CN.md](SEARCH_ARCHITECTURE_CN.md)；MCP/REST 接口使用见 [MCP.md](MCP.md)。
>
> 状态标记约定：**[已上线]** = 已进入生产代码并通过验收；**[进行中]** = 已批准、部分实现或尚待实机验收。更细粒度的实验数据与逐项验收记录保存在维护者本地工作区，不随本仓库分发。

## Plan 71：PDF 批次边界修复

共享 `readPdfAttachment` 在 PDFWorker 分段数不匹配时，串行逐页重读该批次。Zotero 对拼接文本整体 `trim()` 会删除批次首尾无文本页的分页符，不能靠补空段恢复页码。逐页结果按请求的物理页定位，保留空文本和页内分页字符；失败或不一致结果仍报错。MCP/REST 的 20 页批次、100 页/约 300,000 字符返回上限和续读字段不变；Brief 内部整篇读取也复用此恢复逻辑，不新增服务器限额。索引提取链不变。

## Plan 62：BM25 快照（已验收）

设置页“存储占用”统计 `zotseek.sqlite` 与已保存 BM25 JSON 快照的文件大小合计，点击“刷新统计”重新读取；无快照时快照部分为 0，过期或损坏但仍存在的文件按实际大小计入。不包含临时替换文件、SQLite 日志、模型文件或 Zotero 附件。原始 JS API / MCP 的 `storageUsedBytes` 仍表示数据库文件大小。

2026-09-09：已实现独立 JSON 快照、事务内语料修订号、分批构建、启动末尾准备和现有手动更新入口。普通写入保留会话内 BM25；清空、模型删除、关闭和重连仍使内存失效。快照匹配数据库身份、修订号、模型和算法合同，另校验 SHA-256；软件版本变化本身不使其失效。准备期间搜索等待共享任务，无双版本服务；缺失条目返回 item_not_found，中文 UI 显示“条目不存在”，MCP/REST 不返回其链接或实时元数据，十种语言包同步。format 3 保留单文件 JSON，通过分段编解码和验证让出主线程，数值列直接恢复为 typed arrays。468 项 Node 测试通过；隔离 Zotero 9.0.6 已验证冷启动、快照复用、会话内容滞后、刷新生效和修订失效。58,105 chunks 的快照约 198 MB，最终命中加载实测约 6.85 秒，最大事件循环间隔约 0.52 秒；原整份 JSON 加载约 3.94 秒、间隔约 3.27 秒。改善响应性有总耗时取舍，不能承诺无卡顿或固定秒数。隔离 Zotero 的真实设置页存储合计、刷新统计、手动更新入口和缺失条目显示/打开反馈已验收；大库构建期间能操作菜单与设置。手动完成流程使用无需 Embedding 的受控场景，修改后刷新收录由此前大库实测覆盖。

2026-12-03：启动维护与 BM25 查询解耦。启动核对等待用户决定时，查询可基于已提交语料加载快照或合建一个冷缓存。核对结束后按语料修订号刷新。取消索引更新时仍可复用这份索引。

## 目录

1. [与上游的关系](#1-与上游的关系)
2. [索引模式体系](#2-索引模式体系)
3. [Child Notes 结构化分块](#3-child-notes-结构化分块)
4. [PDF 正文索引链路](#4-pdf-正文索引链路)
5. [R1 语义面包屑](#5-r1-语义面包屑)
6. [搜索架构改动](#6-搜索架构改动)
7. [Embedding 与模型](#7-embedding-与模型)
8. [索引维护体系](#8-索引维护体系)
9. [数据库与稳定身份](#9-数据库与稳定身份)
10. [MCP/REST 扩展](#10-mcprest-扩展)
11. [多语言](#11-多语言)
12. [设置页与 UI](#12-设置页与-ui)
13. [LLM 文献简报](#13-llm-文献简报)
14. [工程化与开发流程](#14-工程化与开发流程)
15. [发布与版本策略](#15-发布与版本策略)
16. [文档维护约定](#16-文档维护约定)

---

## 1. 与上游的关系

ZotSeek-U 基于 upstream v1.19.x fork，目标是让 Zotero 成为文献管理 AI 时代的基础设施，重点维护中文/多语言语义检索、Embedding、hybrid 混合搜索、Metadata + Notes 索引和本地 MCP 接口。2026-08-24 已整合上游 v1.20.0（Zotero 10 数据库钩子、多合集索引、Worker 线程修复、数据库重连重挂载、空闲压缩、模型资源自修复），兼容范围为 Zotero 9.0 – 10.0.*。

**保留自上游的能力**（fork 基本未动，仅做扩展）：

- MCP/REST 底座：`search` / `find_similar` / `index_status` 及定向索引/逐篇状态工具、Streamable HTTP JSON-RPC、localhost-only Origin 校验、`/zotseek/open` 深链接启动器。
- 本地推理链：Transformers.js v3 + ChromeWorker + CPU/WASM Q8 量化、模型 `modelId` 分区隔离、60 秒超时与重试语义。
- 搜索框架：semantic / keyword / hybrid 三模式与 RRF 融合、papers/passages 两种结果粒度。
- SQLite 基础：`zotseek.sqlite` ATTACH 到 Zotero 主连接、重连重挂载、空闲时 `VACUUM INTO` 压缩。

**有意保持不变的技术身份**：插件 ID、`zotseek.*` 偏好前缀、`zotseek.sqlite`、`chrome://zotseek/` 命名空间、`Zotero.ZotSeek` 全局对象。`bootstrap.js` 会在启动后禁用本 fork 的后台自动更新，防止被上游版本覆盖。

## 2. 索引模式体系 [已上线]

### 2.1 三种模式的内容定义

| 模式（机器值） | 界面名称 | 索引内容 |
|---|---|---|
| `abstract` | 仅摘要 | 标题 + 摘要 + 非 `#` Tags |
| `notes` | 元数据 + 笔记 | 标题 + 摘要 + 非 `#` Tags + Child Notes |
| `full` | 全文 | 标题 + 摘要 + 非 `#` Tags + Child Notes + PDF |

三模式共用统一 `IndexedMetadataSnapshot` 提取逻辑：Metadata/Summary 部分固定为"标题 + ≥50 字符摘要 + 过滤 `#` 前缀后的 Tags"，`#` 开头的工作流标签不进入任何模式的 Embedding 文本，纯 `#` 标签变化不触发 Summary 重算。

### 2.2 默认模式与机器值边界

- 新安装与偏好缺失时的默认索引模式统一为机器值 `notes`（`src/utils/indexing-mode.ts` 的 `DEFAULT_INDEXING_MODE`）；非空未知值安全回退 `abstract`，用户显式选择保留。
- `abstract` / `notes` / `full` 是稳定机器值，用于偏好、数据库、业务逻辑和跨模块 API；任何语言的显示文字不得参与索引模式判断（详见 [16 文档维护约定](#16-文档维护约定)）。

### 2.3 Full 模式来源优先级

Full 模式在每篇 `maxChunksPerPaper` 统一上限内按严格顺序分配：Metadata/Summary 最优先 → Notes（每篇最多 30 chunks）→ PDF 使用剩余名额（`combineFullModeChunks()`）。该 30-chunk Notes 上限只约束 Full 模式。

获准索引的 Zotero 图书 `book` 和独立图书章节 `bookSection` 各自使用固定的内部总上限 500 chunks。文章等其他条目使用通用 `maxChunksPerPaper` 设置。提取、Note 增量替换和逐条新鲜度指纹使用同一配额。图书或章节因旧配额被截断时，下次获准写入的核对会重新提取。完整索引通过常规新鲜度检查后只更新配置指纹。

### 2.4 模式增量切换与旧向量复用

模式切换不必然全量重算（`src/core/index-mode-transition.ts`）：仅当逐条版本化配置指纹证明除 mode 外其余配置（索引契约、maxChunks、分块策略版本、模型输入策略、模型 ID）全部一致时，目标 chunk 与旧来源 + `chunk_text` + `sectionPaths` 精确匹配即可复用旧 embedding，只计算缺失块；无法证明或同时变化时整组重算，替换始终按 `replaceItemModelChunks()` 原子进行。启动时检测到配置变化，会提供「检查并更新」与「稍后」。

## 3. Child Notes 结构化分块 [已上线]

Metadata + Notes 与 Full 模式将 Zotero Child Notes 纳入索引。fork 把笔记分为两类处理：

- **结构化笔记**（有可靠标题层级）：解析 Note HTML 中的 `h1`–`h6` 构建章节树，过滤"基本信息"章节和参考文献子树；参考文献识别采用组合式标题分类（编号/标点/双语外壳归一化 + 参考对象词 + 列表意图词），按"宁可漏检、不错杀"设计。同一 `h2` 内相邻小节按推荐 token 值 `1/4` 软下限贪心装箱，禁止跨 `h2` 合并。
- **普通笔记**（无可靠层级）：沿用段落 → 句子 → Unicode 字符的回退拆分，不强行猜测结构。

关键数据契约：每个 Note chunk 保存三个层面——忠实证据文本 `text`、仅作 Embedding 输入的 `embedText`、持久化章节路径 `sectionPaths: string[][]`（schema v11 `section_paths` 列）。章节位置只进入语义输入，不得污染用户看到的原文；四条索引路径统一按 `embedText ?? text` 取用。

Note 专用分块策略版本 `NOTE_CHUNK_STRATEGY_VERSION` 经历 2 → 3 → 4（组合式参考文献过滤）；与通用策略合并后当前生产值为 `CHUNK_STRATEGY_VERSION = 10`（`src/utils/chunker.ts`）。发现当前模型中有可确认使用旧策略的条目时，插件提供「更新索引」与「稍后」。确认后，在设置的索引范围内逐条完成替换，旧索引在替换前仍可搜索。

另外，关键词搜索命中 Child Note 时，兜底 `matchedChunk` 以查询词为中心、最多 1200 个 Unicode 字符，而不是只返回整条笔记的开头。

## 4. PDF 正文索引链路 [已上线]

Full 模式的 PDF 正文由生产策略 **`zotseek-pdf-main-text-indexing-v1`**（策略版本 6 起）处理，主链为：

1. **主附件选择**：每篇文献选定 first-text-bearing 的主 PDF 附件，避免把补充材料混入正文。
2. **PDFWorker direct 逐物理页提取**：直接使用 Zotero 内置 PDF.js 管线取逐页文本，空白页保留占位以维持页码真实性。
3. **References v2 过滤**：识别 reference region 并过滤参考文献列表，显著减少无效 chunks 并改善聚合检索。
4. **重复页眉页脚过滤（F v1）**：默认开启、可显式关闭的内部函数开关（不设设置页选项）；接受 1 条已知的正文标题误隐藏风险。
5. **同页短段落装箱**：同一物理页内相邻短段落贪心装箱到推荐 token 预算（E5 为 420 exact tokens），不跨页、不加重叠、不跨过滤边界；显著降低 chunk 数量与向量成本。

设计边界：PDF chunk 必须保留真实物理页码和来源；不确定来源时宁缺毋滥。经对比实验，结构化文档文本（SDT）主路线和 8 个外部 PDF 解析包（pdftext、PyMuPDF4LLM 等，无 OCR profile）均未取代 PDFWorker direct 主链。

**Chunk 文本保真（策略 10）**：句子 span 直接取自原串（保留英文句间空白、`.NET` 等开头标点、未结束尾句）；所有硬字符切分按 Unicode code point 边界（保护代理对/emoji）；Summary 保存完整标题不再 300 字符截断；token 与字符限制合并到同一最终输入检查。

## 5. R1 语义面包屑 [已上线]

Note chunk 的正文先按推荐预算（E5 420 tokens）完成切分、固定边界，然后**仅在 `embedText`** 添加确定性前缀：

```
文献：<父文献标题>
章节：<章节路径>
```

- 面包屑不写入忠实 `chunk_text`、不进入 BM25 词法索引、不挤占正文装箱额度；超长标题只在模型硬上限前截断。
- 动机：同一术语在 Introduction/Methods/Results/Discussion 中语义不同，确定性面包屑以零幻觉成本向 Embedding 提供文档内位置信息；离线配对实验显示前排质量（R@1、MRR、nDCG）改善且 512 硬上限下零截断。
- 结构上下文同理只用于 `embedText`；用户展示与引用仍保留忠实 `displayText`。

## 6. 搜索架构改动 [已上线]

fork 在上游"语义检索 + Zotero quick search RRF 融合"的基础上重构了词法通道与结果组织。运行时细节见 [SEARCH_ARCHITECTURE_CN.md](SEARCH_ARCHITECTURE_CN.md)。

### 6.1 身份导航（identity prepass）

查询先经过只读 Zotero metadata 的身份层：精确 DOI、完整标题、唯一且足够长的标题片段（连续 Latin ≥3 词或 12 字符、CJK ≥6 字符）直接导航到文献；作者名返回作者文献集合而不挑选单篇；短于 5 字符的 Latin 姓氏保持沉默。显式选择 semantic 或 keyword 模式时严格绕过默认策略。

### 6.2 T0 BM25 词法通道

上游的启发式关键词重排被替换为零第三方依赖的 BM25（`src/core/lexical-search.ts`）：`Intl.Segmenter('zh-Hans')` 自然词 + CJK bigram 双通道，`k1=1.2 / b=0.75`，自然词与 bigram 取最大 TF，RRF `k=60` 融合。它替代了旧的 `LOWER(chunk_text) LIKE` 包含式扫描，使 Notes/PDF 正文的精确词项命中随语料规模可控。分词器选型经四分词器消融后冻结为零依赖方案（jieba-wasm 等未进生产）；全库关键词词典 patch 冻结为不启用。

Plan 60 兼容修补将词法契约更新为 v2：对实际合并的韩英片段补充英文词项并正确累计词频，限定保留被 Gecko 错标为非 word-like 的泰文片段；其他脚本继续原过滤规则。无需全局取消 isWordLike 或自动语言识别。升级后重启即可在首次搜索自动重建内存 BM25 缓存，复用已存文本和 semantic 向量，不需要用户手动重建索引。

### 6.3 三模式默认搜索策略

| 索引模式 | 默认策略 |
|---|---|
| `abstract` | 身份导航后，摘要范围 S50 ∪ K50 有界加分 |
| `notes` | 身份导航后，Metadata + Notes 范围 S50 ∪ K50 有界加分 |
| `full` | 身份导航后，全范围 S50 ∪ K50 有界加分，不设来源配额 |

2026-09-10 的 Plan 66P 实现（已合入 main 并推送，`211b22e`）将文献级 UI / MCP / REST 统一为 `S + 0.05*11/(10+rankK50)`。S 为全范围独立扫描留下的真实 MaxSim；K50 为 Quick/BM25 两路等权、k=10 的 RRF。资格在 TopK 前检查，语义分数表不受候选阈值截断，K-only 最佳语义片段按需补齐。旧权重配置不影响该公式。显式 Keyword/Semantic、多查询组合与 passages 兼容路径不在本轮重设计；真正缺失向量的零基值兼容行为不属于已验证的离线质量结论。详细公式、字段含义和边界见搜索架构文档。

首次向量缓存增加按约 8 ms 预算让出事件循环的解码调度，保留原归一化数值与并发发布检查；不增加 schema、依赖或磁盘文件。生产公式重放 1,080 个冻结单元一致，180 个 Q/L 单元的 K50 一致。隔离 57,523 块缓存组件的最长计时器间隔由 1.725 s 降到 0.763 s，而总加载由 5.808 s 变为 6.344 s；不据此宣称完整 UI 延迟下降。

2026-09-10 补充真实窗口验收：开发代理加载上述构建，在现有 Notes 索引及真实云查询 Embedding 下，三种搜索模式切换、英文短词、中文研究关系问句、完整标题导航、摘要/笔记悬停预览、打开选中项和空结果状态均完成检查，未发现阻断问题。该轮不覆盖 Full PDF 页码跳转、HTTP 传输层或完整冷启动性能；源码策略保持不变。

### 6.4 查询与缓存

- 两字中文查询合法（`src/utils/query-validation.ts`）；一字中文与过短非中文查询仍拒绝。
- 搜索缓存一致性：vector / lexical 缓存共享单调 mutation generation，独立 keyed single-flight 防重复冷构建，发布前复核 generation / 活动模型 / store 生命周期；索引持续写入时允许搜索暂时安全降级，不发布已知过期或混杂的缓存。
- 限定 `library_key` 的语义搜索复用预归一化向量缓存后按库过滤，不重复解码。

### 6.5 性能优化

活动模型窄投影向量缓存（base64 直接解码 `Float32Array` 并原地归一化）、相同模型相同查询共享在途 query embedding、`metadata-identity-cache.ts` 紧凑身份快照（稳定身份 + 标题 + DOI + 年份 + creator，不持有 `Zotero.Item`，32 MiB 上限，Notifier 保守整份失效）。文献级 Full Hybrid 现为一次全范围语义扫描（不再拆分 Notes/PDF specialist）；`searchPartitions()` 的来源 specialist 与共享向量遍历仍服务于 `passages` 兼容路径。当前真实 150 篇 Full 语料的热查询中位数从约 3.05s 降至约 1.33s；冷构建与内存的已知成本记录见架构文档。

## 7. Embedding 与模型 [已上线]

### 7.1 模型注册表

- 默认内置模型 `multilingual-e5-base`（Q8 量化、768 维、512-token 输入上限、`query:` / `passage:` 前缀），fork 初期即从上游 Nomic 默认切换，以获得多语言语义能力。
- 注册表三模型制：`nomic-embed-text-v1.5`（可选下载）、`multilingual-e5-base`（默认）、`bge-m3`（可选下载）；上游的 MiniLM 已从注册表与设置菜单移除。
- 模型下载交互：选择缺失模型时提供"自动下载（推荐）/ 手动下载 / 取消"三选一，`.part` 临时文件原子写入，下载成功前不切换活动模型；各模型向量按 `model_id` 分区隔离，切换或失败不删除、不混用现有向量。
- ChromeWorker 崩溃恢复采用 single-flight：并发失败的调用共享一个替代 Worker；旧实例迟到事件按身份丢弃，reset / destroy 可取消未完成初始化，不能复活已结束生命周期。

### 7.2 模型输入契约与精确分块

`src/core/model-input-config.ts` 与 `src/core/model-input-policy.ts` 集中管理每个模型的输入契约：E5 推荐 420 / 硬上限 512 tokens；Nomic 与 BGE-M3 推荐 2000 / 硬上限 8192。E5 与 BGE-M3 使用各自真实 tokenizer 对 Summary、Notes、逐页 PDF 和查询做精确计数（含前缀与特殊 token），中文不再被空白估算低估；旧的推理前 8000 字符删尾已移除，超长内容在分块阶段无损拆分。策略版本（`POLICY_VERSION`）进入索引配置指纹，契约变化通过指纹触发旧索引核对。每个注册模型携带 `chunkProfile`，推荐 chunk 粒度由 `min(4000, floor(maxInputTokens × 0.85))` 派生，软下限 25%。

### 7.3 Local Server 槽位

自建推理服务经固定单槽位接入：配置文件 `<Zotero profile>/zotseek-server-models.json`（含 `schemaVersion` / `models` / `example` 模板，字段 `id`（`server:` 前缀）、`baseUrl`（仅允许 loopback）、`serverModelName`、`dimensions`、`maxInputTokens`、`recommendedChunkTokens`、`queryPrefix`、`docPrefix` 等）。模型菜单以稳定值 `server-slot` 呈现 NONE / UNKNOWN / ready 三态；不完整配置可保留但不执行语义操作；ready 时启动校验 `GET /v1/models` 与维度探测。每个正常 embedding 响应还会重新校验 index 完整唯一、逐向量数组/维度/有限数/非零，异常响应不会进入数据库。

### 7.4 Cloud Embedding 与 BYOK

云 Embedding 以自带密钥（BYOK）方式接入，当前支持四个 provider：

| Provider | 模型 | 维度 | 批量 |
|---|---|---|---|
| 阿里云百炼（DashScope 原生） | `qwen3.7-text-embedding` | 1024 | 20 |
| OpenAI | `text-embedding-3-small` / `-3-large` | 1536 / 3072 | 10 |
| Google Gemini API | `gemini-embedding-001` | 768 | 10 |
| Custom (OpenAI-compatible) | 自定义 | 自报 | 1 |

要点：

- 三个适配器 `dashscope-embedding-adapter.ts`、`openai-embedding-adapter.ts`、`gemini-embedding-adapter.ts` 由泛化的 `cloud-embedding-client.ts` 驱动；百炼走原生 dense 输出与 `parameters.text_type`，Gemini 走 `batchEmbedContents` + `RETRIEVAL_QUERY` / `RETRIEVAL_DOCUMENT` taskType。
- **凭据安全**：API Key 存 Zotero Login Manager + OSKeyStore（`cloud-credential-store.ts`），失败时拒绝明文降级，UI 仅显示首尾五字符遮罩；HTTPS 域名白名单、禁重定向、有界 429/5xx 重试。
- **Zotero 9/10 凭据兼容**：读取按已保存的密文格式分流，兼容 ZotSeek 的 `zotseek-oskeystore-v1:` 和 Zotero 的 `oskv1:`；写入优先使用公开 OSKeyStore，无公开封装时仍使用内置模块。原始模块的 UTF-8 二进制字符串只解码一次，未知/空密文不作为 API Key。读取不自动迁移或重写凭据；更换和删除适配 Login Manager 的同步或异步接口，即使旧密文无法解密，也可显式重新输入并替换。若系统密钥丢失或密文损坏，不能保证找回旧值，不退回普通偏好或明文文件。`task-45-cloud` 包含独立 realm 的合成凭据生命周期检查，不发云请求、不修改真实 provider Key。
- **升级后的历史系统仓库**：Zotero 9 的系统秘密使用 `Firefox Encrypted Storage`，Zotero 10 改为 `Zotero Encrypted Storage`。仅对旧 ZotSeek 密文、且当前模块采用 Zotero 仓库名时，读取已有当前秘密，失败后只读尝试已有 Firefox 秘密；不存在的秘密不创建，解锁取消不继续回退。该兼容不修改共享模块的仓库名、不移动或删除系统秘密、不重写已保存的 Key，也不针对新格式猜测历史仓库。
- **首次选择 Cloud**：在外发授权前先确认服务商，全新配置预选百炼。取消服务商选择会保留原来的配置。确认只保存服务商，仍需同意该服务商的外发说明；已有密钥可复用，配置不完整的自定义服务会打开现有 Cloud 设置并等待填写。已有 Cloud 配置或授权按原来的检查继续。
- **版本化同意**：费用披露与 consent 版本按 provider 分槽保存；连接验证使用 document + query 双探针，错误输出固定脱敏。
- **云端检索授权状态**：MCP 和 REST 通过同一搜索适配层传出 `CLOUD_DISCLOSURE_REQUIRED`。纯语义路径返回错误，有关键词通道的混合路径保留关键词结果并带上提示。关键词检索仍可独立运行。
- **query/document API role**：高级设置可编辑两角色（默认 `query` / `document`，可恢复百炼默认）；角色变化使连接验证失效并进入索引指纹（连同 adapter 版本、输出契约）。
- 百炼区域端点 `zotseek.cloud.bailianRegion`（`cn` / `intl`）；`cloudAutoIndex` 默认关闭。
- Cloud 专用保守多语言 token 估算（英文词 ×1.3、CJK 字符 ×2）仅用于 Cloud 分块预算，估算器版本进入 Cloud 策略指纹。
- Custom 的 `model_id` 额外包含规范化 endpoint 的短指纹；不把原始 URL 写入数据库，并隔离同名同维度但来自不同服务的向量。

## 8. 索引维护体系 [已上线]

在全文模式下，自动索引若未能为仍挂在条目上的原 PDF 提取正文，会保留活动模型已有的 PDF 索引，将该条目留给后续核对重试。条目首次索引、原附件已移除和本次有明确分块配额截断时，沿用对应的正常流程。

自动空闲压缩会避开进行中的搜索。压缩已预约时，新查询在数据库重新挂载后运行。点击有页码的搜索结果时，先等待 Zotero 选中文库条目，再打开精确 PDF 页码，避免文库标签随后盖住阅读器。

### 8.1 索引新鲜度与状态列

`src/core/index-freshness.ts` 为每个父文献维护四类指纹（配置 / 元数据 / Note 结构 / Note 内容），持久化于 `startup_fingerprints` 表（schema v10）；Zotero Notifier 事件只把受影响父条目标脏（300ms 兜底核对），不直接触发 Embedding。条目树状态列（`src/ui/item-tree-column.ts`）按优先级显示：`⊘` 排除 → 空白未索引 → `↻` 过期 → `◐` 截断 → `✓` 最新。Child Note 增删改会把父文献从 `✓` 翻为 `↻`。

### 8.2 统一索引操作入口

设置页收敛为三个按钮，语义与文案严格对齐实际行为：

- **检查并更新索引**（日常主操作）：添加缺失条目、替换内容或配置已变化的条目、跳过未变化条目，并清理已从 Zotero 消失的索引身份；支持失败重试与断点继续。
- **重建索引**：在设置的「维护与修复」中主动发起。确认框分别说明清理范围和重建范围。本地模型、本地推理服务器，以及在旧分块策略下主动发起的云端全量重建，会先清除当前模型在全部文库的索引，再按选定范围重建。常规云端重建逐条成功后替换旧索引。确认框说明可能的云端费用，以及此前通过 OCR 缓存手动导入的文字可能失去可检索性。
- **清除索引**（危险）：只删除不重建。

启动发现配置变化时显示原因、范围、需重新处理数和可沿用数，只提供「检查并更新索引」和「稍后」。需更新的旧索引在成功替换前仍可搜索，条目列表可同时显示待更新和已截断。普通增量检查还处理新增、内容变化和符合清理条件的索引。启动提示的「稍后」或关窗跳过本轮核对。

设置中本地模型直接开始检查，云端模型先确认本次向量计算费用。旧分块策略按可确认的条目逐条更新。右键入口只检查所选范围。暂停按钮和进度窗关闭控件使用同一安全边界，保留已保存索引和原范围，下次启动可继续；恢复提示的「稍后」或关窗保留恢复记录。全量重建仍是设置中的独立操作。

完成通知按检查、新建、更新、移除和失败计数。分块截断和未完成原因单独显示；提高普通分块上限确实可以补收内容时才给出建议。设置里的「活动日志」显示最近 20 次任务，「查看日志」直接展开对应任务。任务详情列出分项计数和实际受影响的条目，标题显示为纯文本。手动检查无变化也保留一条记录，启动检查无变化时跳过。

活动日志归档位于 Zotero 数据目录的 `zotseek-activity/YYYY-MM.json`，按任务结束时间的 UTC 月份保存。归档按月追加任务，窗口读取到 20 次即可停止。已有的 `zotseek-index-activity.json` 按任务 ID 迁移去重并原样保留作迁移备份。归档保留已写入的历史，遇到损坏月份保留原件并继续显示可读记录。日志写入错误独立于索引结果。

新日志以稳定的类型记录索引范围，并在打开窗口时按当前界面语言显示。单个合集记录任务执行时的原名，多个合集继续显示数量。已有日志的范围文字可以明确识别时，窗口按当前语言显示，含义不明确时保留原文。范围的显示转换不回写历史归档。

所有会写入或删除索引的显式操作与启动/后台核对共用同一份操作租约：任一侧运行时，另一侧在读取候选或清空分区之前即退出并提示忙碌。重建从覆盖率发现到最后一批写入期间持续持有租约，避免后台核对在“清空后、重建完成前”观察并推进半成品分区。

Full 模式的完整提取与 Note 增量替换使用同一 Summary → 最多 30 个 Notes → PDF 剩余名额分配器。已截断的 Full 条目发生 Note 变化时强制整条目重建并重新提取 PDF，使配额、页数覆盖和 `wasTruncated` 能重新收敛。

### 8.3 索引任务暂停与恢复

长时间索引进度窗提供本地化的"暂停索引"按钮（经 `ItemProgress` 内部结构反查原生窗口注入），状态机 `running → pausing → paused`。暂停保留原始 pending 范围（个人库 / 合集 / 所选条目，按 `libraryKey + itemKey`），未完成文献不做部分替换；下次启动询问是否继续。取消与暂停都可从协调层短路。

### 8.4 排除规则与索引清理

Plan 84 的 [REST 批量索引](MCP.md#batch-index-jobs) 根据明确列出的同库条目检查和更新索引。任务协调器等待既有互斥锁，再通过无界面批量流程调用同一套全文与 Note 增量更新和逐条原子替换。任务状态按已确认的条目结果推进，关键词索引在批次有已提交的变更时刷新一次。后台任务有独立的进程内记录。出队时和每个安全写入点核对接单时的设置，已提交的条目可继续搜索。普通桌面任务沿用现有进度和暂停恢复记录。

`excludeTag` / `excludeBooks` 命中的**已有**索引身份会在下次检查时按明确范围事务性清理（该条目全部模型分区的 chunks、`item_models` 与启动指纹）；单项失败保留完整旧索引并计入待重试。取消排除后，条目作为缺失条目重新建立索引。状态列对两类排除均显示 `⊘`。

REST 批量任务将排除项记为 `skipped`，保留已有索引供常规维护路径处理。

### 8.5 配置指纹与选择性重算

`config_fingerprint` 为版本化结构化 JSON 快照（指纹格式版本 / 索引契约版本 / 模式 / maxChunksPerPaper / 分块策略版本 / 模型输入策略指纹），不再是不可逆 hash。提高 `maxChunksPerPaper` 时，仅当能证明唯一变化是该上限上调，才对原先 `was_truncated=1` 的文献整组重算，其余文献只推进指纹；降低上限仍按新配额完整重算。

## 9. 数据库与稳定身份 [已上线]

- 索引存放在**独立的 `zotseek.sqlite`**（非 Zotero 主库），经 ATTACH 挂载并随 Zotero 重连重挂载。
- **稳定文献身份是 `libraryKey + itemKey`**，贯穿删除清理、指纹、增量核对、MCP 读取与深链接；本地 Zotero item ID 不作为跨库稳定身份。user / group / orphan 记录分别处理。
- fork 引入的 schema 节点：**v10** `startup_fingerprints`（新鲜度指纹）、**v11** `section_paths`（Note 章节路径）、**v12** `chunks.pdf_attachment_key`（Full 模式精确 PDF 来源，nullable，旧数据不伪造来源）。
- 每篇一个模型分区（`chunks.model_id` 复合主键 + `item_models`），模型切换与失败不混用向量。
- 增量新鲜度按活动模型读取 `item_models.content_hash`；`items.content_hash` 只保留为旧 schema/迁移兼容字段，不能代表其他模型分区是否最新。
- 启动时会核对 schema 元数据与真实表结构。若历史版本曾把带 `embeddings` 的 v3 布局或缺少 `library_key` 的 pre-v8 `items` 表误标为高版本，会把迁移起点回退到已确认的 v3/v6/v7 并重放已有幂等迁移；v8/v9 仍在破坏性迁移前备份数据库。当前布局不会被该恢复逻辑降级。
- 设置页"存储占用"显示数据库文件物理大小：`DELETE` 后空间进入 freelist 而非立即归还磁盘，执行"压缩数据库"（`VACUUM INTO`）后才真正缩小文件，这是设计行为而非残留。

## 10. MCP/REST 扩展 [已上线]

Plan 85 的 [旧模型索引清理](MCP.md#model-index-cleanup) 通过两个本地 REST 入口列出模型分区，并在用户确认预览后清理单个旧模型。进程内的一次性凭证绑定模型配置与 SQLite 语料版本。删除前取得索引锁，模型配置提交与删除事务互斥，并在写事务内复核活动模型与预览快照。保留模型文件、当前模型和其他分区的索引。设置界面与 MCP 工具清单沿用现状。

构建把 [MCP 与 REST 命令参考](MCP.md) 放入 `content/docs/MCP.md`，发布脚本将随 `build/` 收录。启用 AI 智能体访问后，客户端可以按握手提示，通过 `resources/list` 发现文档并用 `resources/read` 按需读取。HTTP 客户端可在 Zotero 当前本地端口请求 `GET /zotseek/docs`，获得同一份随包说明。

MCP `search` 的可选布尔参数 `exclude_books` 为 `true` 时，在候选截断前排除整书、独立书章和两类条目的 Child Notes 命中。显式传 `false` 时允许两类条目参与；省略参数时，整书按 ZotSeek 设置处理，独立书章仍可命中。该参数只在 MCP 入口公开，检索复用现有索引和 BM25 语料统计。

MCP 工具说明补充通用证据判断提醒：判断结果时保留用户的研究对象、关系与关键限制；优先核实支撑关键论断的段落，再考虑近似查询；区分原文直接主张、综述转述研究与 Agent 自身推断；不猜补缺失或冲突的书目信息。这些提醒不增加参数，也不在工具内部执行自动研究流程。

独立 Keyword 后续接入 REPORT66 选中的 K50：Quick 与 BM25 分别取前 50，以等权 RRF（k=10）排序，BM25 按索引模式限制来源并在 TopK 前过滤资格；不调用语义模型。UI 与 MCP/REST 共用该路径，接口 `score` 为原始 Q/L RRF，UI 百分比为本查询第一名归一化后的相对匹配分。文献级 Hybrid 的公式不变。

2026-09-10 MCP 参数文档对齐：`search` 默认 `hybrid` / `papers` / 10 条，最多 100 条；MCP 固定语义候选门槛为 0，schema 不暴露 `min_similarity`，旧客户端发送该字段时忽略。UI 保持现有相似度偏好；REST 继续保留独立的 `minSimilarity` 参数和偏好默认。MCP/REST 结果保留最终 `score`，并提供原始 `semanticScore` 与未归一化 `bm25Score`，无对应计算或命中时为 `null`；Keyword 不为补字段运行语义检索。`get_item` 的 PDF 返回解析纯文本，可能有希腊字符、数学符号、上下标、分栏和表格错误，指导语要求 Agent 对关键证据核验。详见 MCP.md。重启 Zotero 加载新构建后，客户端需刷新工具定义。

2026-09-11 Plan 73：MCP/REST 的 `search`、`find_similar` 与 `get_item` 可从已加载 Zotero Style 的现成期刊缓存增加可选 `journalMetrics`，其中 `impactFactor` 对应 `sciif`，`sciQuartile` 仅接受 JCR SCI `Q1`–`Q4`。Style 6.x 适配按期刊名只读数据目录中的 `zoterostyle.json` / `rank`，并为旧版保留内存缓存 fallback；扩展隔离导致运行时全局不可见时，使用 Zotero Add-on Manager 只读确认 Style 是否 active，一次请求中的多条结果共享短时读取快照。适配器不读取密钥、不调用 EasyScholar、不调用可能安排联网更新的 Style 列数据提供器；插件、缓存或有效值缺失时省略字段，第三方结构或文件读取异常不影响原调用。指标不进入 metadata、索引、筛选或排序。

2026-09-13 Plan 74：MCP/REST `search` 可用稳定 `library_key + collection_key` 在候选 TopK 前限制实时 collection 成员，MCP 默认包含全部后代、可选择仅直接成员；新增只读 `get_library_map` 与 `GET /zotseek/library-map` 返回完整普通 collection 树。结构化 year/journal/author 过滤移到有界候选排序之后、最终 `max_results` 之前，并增加完整、NFC 规范化且区分大小写的实时 `tag` 条件。它仍不是全库字段查询：Hybrid/Semantic/Keyword 分别只检查既有 S50∪K50、S50、K50，passages 保持兼容候选策略；过滤不重排。collection 解析或树完整性失败会明确报错，不会退化成全库或返回误导性部分树。未修改数据库 schema、索引策略、Embedding、chunk 或 XPI/manifest。

2026-09-30：修复 `get_library_map` / REST `/zotseek/library-map` 遗漏子分类的问题。Zotero 的 `Collections.getByLibrary` 默认只枚举顶层分类，共用服务层现显式启用递归，再由原有树构建函数恢复父子层级。回归测试模拟默认仅返回顶层的 API 行为，覆盖个人库、群组库、多层及空分类和 MCP/REST 输出一致性；Zotero `mcp-server` self-test 改为核对完整递归列表及每个节点的实时名称、父分类关系。

在上游 `search` / `find_similar` / `index_status` 基础上新增（完整用法见 [MCP.md](MCP.md)）：

- **`get_library_map` 工具**：按稳定 `library_key` 返回实时完整普通 collection 树，每个节点只有 `collectionKey`、`name` 和 `children`；包括空 collection，不返回 saved search、条目列表、标签或索引覆盖率。REST 对应 `GET /zotseek/library-map`。
- **`get_item` 工具**：按 `library_key + item_key` 读取规范化书目、tags、collections、relatedItems 与附件清单；`include_notes: true` 返回全部 Child Notes 的完整未过滤文本（不应用索引侧的"基本信息"/References 排除规则）及实时 `sections` / `sectionPaths`；`include_pdf: "pages" | "full" | "references"` 支持指定附件，显式范围每次 ≤20 连续页，`full` 以 ≤20 页批次返回最多 100 页或约 300,000 字符的开头前缀。`references` 从文末按同样的批次、页数与近似字符上限反向探测，复用生产 References v2，只返回检测区域及真实物理页码；完整扫描未检测到时为 `not_found`，扫描上限内无法确认时为 `partial`，并以 `referenceDetection` 公开策略版本与扫描区间。它不把引用强行拆成结构化字段，也不承诺同比例降低 PDFWorker 工作量。MCP/REST 合同一致；PDF 读取优先 Zotero 全文缓存、缺页时批量 `PDFWorker` 兜底，不虚假承诺底层队列可取消；不暴露本机文件路径。REST 对应 `GET /zotseek/item`。
- **`search` 范围与结构化过滤**：可选 `collection_key` 在 live collection 身份集合内执行候选检索；可选 `filter`（`year_from` / `year_to` / `journal` / `author` / `tag` + `exact`）作用于既有有界候选、先于最终 `max_results`，不改变排序也不扩张候选深度。REST 使用对应 camelCase 参数。
- **精确 PDF 回链**：`matchedChunk.pdfAttachmentKey` 端到端透传，深链接打开产生命中的确切附件，而非启发式选择。
- **`index_item` / `/zotseek/index-item`**：按 `library_key + item_key` 同步检查或索引单个父条目，返回稳定 outcome、原因及 PDF 诊断；`force` 请求本次重新提取，`pdf_attachment_key` 只覆盖本次 Full 提取，不形成长期默认。可额外传入 `pdf_text_source: "pdfworker" | "zotero-fulltext-cache"`，仅在同时指定 PDF key 且为 Full 模式时生效，默认仍为 `pdfworker`。缓存来源要求完整页槽位，并用 PDFWorker 核实物理页数和分页符一致；允许个别空白页，但整份缓存不能全空。只使用整份缓存文本，不与 PDFWorker 文本混合；缺失、无效或不完整均失败并保留旧索引。此选择不改变自动 PDF 选择、批量索引或之后的重建；需要时后续全量重建要再次传入。显式 PDF 提取后若正文被过滤、过短或受共用 chunk 配额限制而没有生成正文 chunks，本次失败并保留旧索引；自动选 PDF 时则可仅凭可用 Metadata/Notes 成功，并将 PDF 诊断标为带原因的 `partial`。不新增 OCR、自动重建或 UI。写入仅影响 ZotSeek 索引，不编辑 Zotero 条目；忙碌时明确返回，不排队。
- **OCR 备份 HTML 外部协作格式与内置按需恢复（Plan 80，阶段 2）**：[OCR_BACKUP_FORMAT.md](OCR_BACKUP_FORMAT.md) 定义了供外部 OCR 工具使用的同条目 `text/html` 持久化真本格式（按源 PDF `attachmentKey` 唯一、保留分页结构与 `pages.join('\f')` 的 SHA-256 校验，且不修改原 PDF）。内置按需恢复通过 `restore_ocr_backup`（MCP）、`POST /zotseek/restore-ocr-backup`（REST）与 `api.restoreOcrBackup()`（JS API）提供（不增加设置页 UI 或语言包）；支持单条目（含可选 `pdf_attachment_key`）、合集（默认递归子合集）与全库范围，默认 `dry_run: true` 只读预览。显式 `dry_run: false` 时仅在 `full` 模式下执行，先完成模型与 Cloud 完整前置门控（配置、同意、连接验证与已存 API key）并占领互斥锁（忙碌返回 `busy` / HTTP 409），再在写缓存前严格校验 HTML 哈希、父条目绑定、`PDFWorker` 物理页数与可选源 PDF 字节哈希；仅当 `.zotero-ft-cache` 与 `lastPdfAttempt.pdfDiagnostic.textSha256` 均与 `zotseek-ft-sha256` 匹配时才跳过为 `already_current`；通过 Zotero 官方内部 `Fulltext.setItemContent(libraryID, key, data, version)` 与 `indexSyncedContent(itemID)` 安全回灌并回读校验，再复用单篇 `zotero-fulltext-cache` 路径入库。写缓存前校验失败会原样保留旧缓存与旧索引；缓存回灌成功后若索引失败，旧 ZotSeek 索引仍保留，新缓存不回滚并在返回中标明 `cacheAction: "restored"`。平时默认批量索引、启动自动检查与主 PDF 选择器仍完全忽略该 HTML 附件，普通网页快照即使正文提及字段名也不会被计为备份。
- **外部 OCR 备份创建（Plan 83）**：外部 OCR 提供逐页文本，`POST /zotseek/create-ocr-backup` 校验当前源 PDF 和页数，保存并回读同父条目下的 v1 HTML 备份。默认预览，只有显式 `dryRun: false` 才保存。同内容重试复用备份，修订通过旧附件 key 和摘要确认，验证新附件后才把旧附件移入回收站。创建阶段保留源 PDF 的全文缓存和 ZotSeek 索引。需要使正文可检索时，另行调用现有 REST 恢复接口。现有 MCP 恢复工具仍可按需使用。[REST 合同](MCP.md#create-an-ocr-backup)
- **`get_item_index_status` / `/zotseek/item-index-status`**：读取当前模型覆盖、索引状态 `state`（`not-indexed` / `indexed` / `partial` / `outdated` / `excluded`）、实际来源、精确 PDF key、最近一次 API 调用 `lastAttempt`，以及最近一次 Full 提取的 `lastPdfAttempt`；其 PDF 诊断含 `textSource`（失败时为请求来源，成功时为实际来源）。原全局 `index_status` 保持兼容。Server 模型配置不完整或无效时会返回 `configurationError`，此时 `indexed: false` 不代表数据库中一定没有索引，只表示无法按可用模型确认覆盖；读取状态不需要加载本地 Worker。`lastPdfAttempt` 只保留一条有界的最新 PDF 提取诊断，普通未提取 PDF 的调用不会覆盖它；它可能对应旧附件，不代表当前 PDF 已核验。PDF 文件替换仍不触发现有自动新鲜度检测，状态字段标记 `pdfFreshness: "not_checked"`。
- **`audit_library`（Plan 82）** 要求显式指定库和合集，默认只读直接成员，按稳定 key 分页。一个 SQLite SELECT 读取本页已存索引、全文诊断和 Zotero 附件关系。索引审计查询绕开会初始化或重新附加数据库的常规 store 入口。结果按页报告截断、低 PDF 页数覆盖、多候选弃权、失效 PDF 来源和证据缺口。PDF 内容状态是 `not_checked`。[MCP 契约](MCP.md#audit_library)
- JS API 增加 `api.indexItem()` 与 `api.getItemIndexStatus()`；无进度窗口或弹窗。最近 API 调用及最近一次 Full PDF 提取诊断按稳定身份和模型保存在 SQLite `metadata` 键值表中，不升级 schema；没有自动索引重试，失败后由调用 Agent 或用户显式重试。
- MCP 授权文案更新为允许本地 AI Agent 搜索、读取并按稳定身份维护 ZotSeek 单篇索引，改为准确描述新增的有限写入范围。

## 11. 多语言 [已上线]

- 正式注册 **10 个 locale**：`en-US`、`zh-CN`、`zh-TW`、`ja-JP`、`ko-KR`、`de`、`fr-FR`、`es-ES`、`ru-RU`、`th-TH`。每套包含主 Fluent、菜单 Fluent 与 DTD 资源。
- 插件跟随 Zotero 应用界面语言，不维护独立语言偏好；`en-US` 是 canonical 资源与最终回退。
- `npm run check:locales`（`scripts/check-locales.js`）校验每个注册 locale 的必需文件、Fluent message / attribute / `$variable` 占位符、DTD entity 与 bootstrap 注册一致性，并接入构建 fail-fast——缺失 key 或参数漂移在构建期失败，而不是等到真实界面显示 message ID。
- 本地化边界：语言包只负责展示层翻译；数据库、偏好、业务逻辑和跨模块 API 只使用 `abstract`、`notes`、`full`、`ok`、`partial` 等稳定机器值，显示文字永不参与业务判断。

## 12. 设置页与 UI [已上线]

- 设置页视觉与信息层级整理：Embedding / token / chunk 设置不再归属 Search 区域；"每分块最大令牌数 / 每篇文献最大分块数"迁入模型分组末尾的"分块与模型输入"；模型输入策略提示只保留"硬上限 / 推荐值"；统计、操作、维护区间距统一收紧；全部文案同步 10 个语言包。
- 数字设置在提交时拒绝空值、非整数和越界值，并由浏览器原生校验给出可见反馈。`maxChunksPerPaper` 的通用设置范围为 1–200（默认 100），搜索结果数为 5–100（默认 20），相似度百分比为 0–100（默认 70）。非法 `maxTokens` 回退活动模型推荐值。核心读取同样规范化外部或历史偏好。
- 搜索设置新增"默认搜索模式"下拉（Semantic / Keyword / Hybrid，默认 `hybrid`，复用既有偏好键）；下拉列宽调整避免中文截断。
- 已打开的 VTable 搜索窗口会通过控制器接收新的初始查询和 `excludeItemId`，不再依赖错误的静态输入框 ID；因此“查找相关文献”复用窗口时仍会更新查询并排除源条目。
- 关于页显示 bootstrap 传入的运行时插件版本，并链接本 fork 仓库 `https://github.com/Einheriar/ZotSeek-U`；版本不在 XHTML 或语言包中写死。
- 分块策略更新提示提供「更新索引」和「稍后」。
- ZotSeek 的索引、笔记、设置维护、简报进度和简短结果共用一套独立的右下角通知。Gecko alert 窗口在后台准备，切换应用或最小化 Zotero 时，通知可在原来的前台应用上方显示且不抢焦点。Windows 上在首次显示前取消自绘标题栏，保留系统细边。同一工作区先来的通知排在下方，后来的排在上方。空间不够时按顺序等候，关闭或缩小窗口后补位。等候中的窗口仍接收进度和结果，自动关闭只计算可见时间。
- 如果索引已保存但有部分内容因分块上限未收录，完成窗口显示黄色警告卡。数字只统计本轮成功保存且发生截断的条目，已收录的内容仍可搜索。

## 13. LLM 文献简报

### 13.1 已实现的核心模块 [已上线（模块级）]

简报功能的服务端核心、设置/条目入口以及 Plan 57 P7 引导闭环均已进入源码，默认关闭；真实 Zotero 端到端与各 provider 付费生成验收尚未完成：

- provider 跟随设置页最后保存的 Cloud provider，并复用该 provider 的安全凭据和 endpoint；即使当前 Embedding 使用本地或 loopback server，简报仍使用最后保存的 Cloud provider。
- v0.2.5 继续使用百炼现有按地区选择的共享域名，不新增业务空间专属域名配置入口。
- 生成模型独立于 Embedding 模型，并按 provider 分别保存。设置页只提供一个自由输入框，通过当前 provider 的模型发现接口给出联想候选；Bailian/Gemini 候选带能力元数据，OpenAI/Custom 候选标记为需要连接测试确认。
- 百炼候选以接口返回的 `model` 为 API ID，`name` / `display_name` 只作显示；旧响应缺少 `model` 时依次兼容 `id`、`name`，不统一改写模型 ID 的大小写。原生联想控件的 value、label 和 finalCompleteValue 均使用精确 ID，展示名及“需要测试”提示放在候选项的次行，防止鼠标或键盘选择时将显示文字写入模型配置。设置页和向导保留当前窗口、当前配置对应的连接测试结果：失败以红色持续显示，配置或凭据变化后重新验证；测试期间禁用重复测试和模型参数编辑。向导的模型列表加载反馈使用独立状态行，不覆盖连接测试结果。失败反馈仅存于窗口内存，不新增持久偏好。
- Bailian 与 Custom 使用 Chat Completions，OpenAI 使用 Responses API，Gemini 使用原生 `generateContent`；连接测试、验证指纹和凭据 revision 均按 provider 隔离。论文外发不再复用持久 consent，而是每次生成操作重新确认。
- 自定义云端 Embedding 授权绑定实际请求的完整网址。改址后需重新确认，即使只是测试连接。更换 Cloud API Key 只有在不同的新密钥成功保存后才停止仍在运行的简报。合集简报按 ZotSeek 来源标记去重，普通子笔记不占名额。结果先报处理篇数，再按服务商完整、部分或无回报分别显示 Token 用量。
- 标题/摘要迫选分类器区分 `review` / `standard` 两类文献（稳定机器值，模糊样本默认 `standard`），分类调用独立预算。
- 调度器：单篇手动任务 FIFO 并发 1；合集任务三篇一批、批内并行；两模式互斥。
- 提示词存储：随包内置"标准论文"与"综述"双模板（`prompts/standard-article-brief.md`、`prompts/review-article-brief.md`），支持 profile 目录原子覆盖导入（UTF-8 / 256KiB 校验）。
- 简报 Note 携带 HTML 注释形式的来源 provenance；写入内容使用 Zotero 富文本笔记的 `data-schema-version="9"` 内层根节点，外层 `zotero-note znv*` 存储包装仍由 Zotero 添加。安全 Markdown 渲染器将每个顶层块分别换行输出，以符合 Better Notes 按 HTML 行识别 H1–H6 的目录解析方式，使自动生成的标题能被逐级识别。

### 13.2 进行中的闭环设计 [进行中]

单篇真实验收补充：百炼已成功生成并保存一个中文简报，H1、分节及来源注释可读。Plan 70A 已修复 Markdown 渲染器把科学文本中小于号与后续大于号之间内容误当 HTML 删除的问题；渲染器现在只移除语法上可识别的原始 HTML 标签，并在正文和 inline code 中保留、转义比较符号。离线回归已覆盖，真实生成内容保真仍需在 Zotero 中复验。

简报设置更新先完成纯校验，再取消排队中或正在运行的生成任务；无效输入只报错且保留既有任务，成功提交才按新设置取消旧任务并使相应验证失效。

生成入口现在实行事务级知情确认：单篇操作每次确认一次，合集批次汇总确认一次，内部分类、分层、合并和重试不重复弹窗。确认前只在本地提取 PDF，使用既有字符数 / 3 估算器展示约计输入 token、单次输出上限和预计最少请求数，不创建 provider 客户端或发出模型请求；准备结果绑定 provider、配置、凭据 revision、endpoint 和双提示词 hash，排队期间任一绑定变化都会在外发前失败并要求重新确认。设置页连接测试与引导页 checkbox 只授权固定测试文本/模板定制的窄用途外发，不再写完整论文 consent；experimental 公共写入口 `recordBriefConsent()` 已移除，`getBriefStatus().consentCurrent` 仅作 deprecated 兼容状态且不能跳过生成确认。

每个实际 HTTP 尝试均写入内存 usage 台账。分类、正文直发、分段总结、合并、最终生成及重试返回的 provider `usage` 会在单篇或合集最终报告中汇总输入、输出、推理和总 token；推理量只单列，不重复相加。成功响应缺少 usage，或超时/拒绝/断线没有返回可用总量时，报告保留已知总量并给出未报告请求数与“不完整、非最终账单”提示；失败、取消和模型判定乱码也不会丢失此前已产生的可报告用量。

2026-09-11 连接复验：任务级取消信号现在与请求客户端共用构造器解析，在插件全局缺少 `AbortController` 时取 Zotero 主窗口构造器；启用开关按同一绝对偏好路径读写。真实只读自测 4/4，百炼固定文本连接测试成功；重启后验证状态保留、单篇菜单及内置模板分支可用。尚未发送论文或生成 Note，端到端验收不能据此标为完成。

2026-09-11 实机修复：向导标题由控制器设置，XUL 状态使用单一属性、checkbox 使用 `.label`，按钮更新 label 时保留原生内部元素。网页 `<datalist>` 所需的 AutoComplete actor 不匹配 Zotero chrome 窗口，现由共享 `brief-model-autocomplete.ts` 接入原生 `autocomplete-input` 与独立搜索注册；关闭窗口时注销，候选显示名不改变实际模型 ID，自由输入失焦与候选确认均触发保存。清缓存重启后，设置页和向导均显示百炼候选；设置页鼠标选择及手动输入保存通过，向导按钮和状态文案恢复。完整引导、跨 provider 与付费生成验收仍未完成。

以下完整生成闭环已实现，端到端闭环的真实 Zotero 与付费生成验收尚未完成：

- 设置页"搜索"后新增"简报"折叠栏目与总开关（`zotseek.brief.enabled`，默认关闭）。
- 总开关由关闭变为开启时立即打开分步引导；关闭弹窗不会发起请求，也不算完成设置，下一次实际使用简报入口时会再次打开。用户可以明确使用针对心理学、发展心理学和认知神经科学的内置双模板，或回答“领域、输出语言、特殊关注”三个问题，让 LLM 仅在内置模板基础上受约束地改写；引导不展示完整提示词，也不读取文库。
- 只有明确选择内置模板，或完成个人双模板生成/导入，设置状态才可用。引导中选择内置模板时，会先以非覆盖文件名把随包双模板保存到默认下载目录，两份都成功后才切换为内置来源；下载失败不会改变当前模板或把引导标为完成。高级导入一次替换一个槽位并保留另一槽；个性化生成结果同样先下载，再以受控 profile 成对启用。
- 非法 setup 版本/选择或损坏的活动提示词会显示为需要修复，不会静默冒充 ready；用户可明确恢复内置双模板或重新生成一对模板完成修复。
- 生成入口：单篇 / 直接 PDF / 合集；生成始终新建 Child Note。程序注入一级标题“简报”，模型正文被提示只使用二至四级标题，但程序不另做标题层级校验。
- PDF 清理后至少 100 个非空白 Unicode 字符才会发送，不足按 `insufficient_text` 跳过；超过门槛但严重乱码时，模型可以返回严格的 `source_unusable/garbled_text` 结构化结果，runner 随即退出且不写 Note。合集内已有 Child Note 的条目仍会跳过。
- 全生命周期取消上下文、连接验证失效修复（凭据 revision）、协议错误与畸形响应处理、错误脱敏。

2026-09-11（Plan 72）：向导窗口完成视觉美化并新增介绍页。窗口接入独立样式表 `content/briefPromptWizard.css`（参照 `searchDialog.css` 挂载模式）：顶部灰蓝渐变 banner（内联 SVG 背景图，无新增图片资源）、圆点式步骤指示器（替代原"第 X / 4 步"文本）、卡片式页面容器与完整 `prefers-color-scheme` 暗色配色。新增介绍页作为向导第一页，向首次使用者说明简报的设计定位（高密度且人类可读的阅读辅助、进入笔记索引的检索入口、隐私安全边界），无表单、无请求；页面流转变为 介绍 → 服务 → 模板 → 问题 → 确认 → 结果。业务逻辑（连接测试、模板选择、生成、取消语义）未变。新文案覆盖 zh-CN 与 en-US，其余 8 个语言包暂用英文占位（标 `TODO(translation)`）。实机修复移除与页面争用高度的空 spacer，仅中间页面伸缩滚动，banner/状态/按钮栏保持自身高度；不再按页自动 resize，保留用户窗口尺寸，换页回到内容顶部。介绍页下一步显式进入服务页，不校验后续表单。543/543 测试、类型基线、版本与构建通过；真实 Zotero 9.0.6 的 10 次导航和 72 组尺寸/页面/明暗/文案布局检查通过。英文为静态文案样本，结果页仅验证展示；完整英文 UI、动态结果路径及真实生成验收仍未完成，本轮没有模型请求或 Note 写入。

## 14. 工程化与开发流程

### 14.1 测试与验证

- `npm test`：Node 内建 test runner，`test/` 下 50+ 个测试文件，通过 `helpers/zotero-stub.ts` 模拟 Zotero API；覆盖 chunker、模型注册表 / 输入契约 / 输入策略、Worker 输入准备、collection 解析、索引模式切换复用、Cloud 契约等纯逻辑模块。
- 文献级 Hybrid 的融合合同（候选并集、资格前置、K50 名次、有界加分、稳定身份、缺失向量、片段定位与缓存并发失效）已有 Node 单元测试覆盖（`hybrid-bounded-runtime.test.ts`、`hybrid-search-policy.test.ts`、`search-policy.test.ts`、`lexical-search.test.ts`、`mcp-search-contract.test.ts`）；但 mock 嵌入与条目无法判断检索质量，检索质量仍归 eval 框架管（该框架尚不在仓库内，是已知缺口）。
- `npm run typecheck`：基于 `tsconfig.test.json` 同时检查 `src/` 与 `test/`，配合 `scripts/typecheck-baseline.json` 已知基线防回退。
- `npm run check:versions` 校验 `package.json` / `manifest.json` / `update.json` 版本一致性，也是 CI 的一项检查。
- GitHub CI 通过 `ONNXRUNTIME_NODE_INSTALL_CUDA=skip` 跳过 Node 版 ONNX 的可选 CUDA 下载。Zotero 运行包使用 WebGPU 和 WASM。
- `src/dev/suites/` 是需要真实 Zotero 的 self-test harness（MCP 34 场景、模型加载、数据库完整性等），不能用 Node mock 替代。

### 14.2 真实 Zotero 开发代理

日常开发不制作 XPI，用 extension proxy 直接加载 `ZotSeek/build/`：

1. 完全退出 Zotero → `npm run build`；
2. 用 `ZOTERO_PROFILE` 指定真实 profile 后运行 `npm run dev:install`（首次或切换 profile 时；它会删除同 ID 的已安装 XPI 与可再生启动缓存）；
3. `npm run dev:status` 确认 `Dev mode active`。

之后的每轮循环只需：修改源码 → `npm run build` → 完全退出 Zotero → 以 `-purgecaches -ZoteroDebugText -jsconsole` 启动，**不重复** `dev:install`。Windows 启动命令为 `& 'C:\Program Files\Zotero\zotero.exe' -purgecaches -ZoteroDebugText -jsconsole`（`package.json` 的 `start:zotero` 是 macOS 命令，Windows 不用）。启动日志出现 `Loaded from unpackaged directory (dev proxy file)` 即代理生效；若 Zotero 把 ZotSeek 标记为 disabled，只需重新启用它。

### 14.3 评测资产（本地工作区，不随仓库分发）

- 固定测试语料为真实 Zotero 的 `10_Hyperscanning` collection（150 篇），配套 Metadata + Notes 与 Full Text 两套 50 题基准；开发前基线与恢复说明存放在工作区 `output/` 下。
- Cloud chunk 粒度消融等实验有可复用 runner（`tokenizer/eval/plan54/`，含 dry-run、usage 台账与确定性 replay 约束）；中文分词研究资产（pkuseg-js 修复与性能优化、jieba-wasm 评测）位于独立的 `tokenizer/` 目录，未进入插件——生产 BM25 只用零依赖 T0。

## 15. 发布与版本策略

- fork 使用独立版本号序列：自 2026-09-06 品牌化为 ZotSeek-U 起重置为 `0.1.0`，与上游 `1.19.x` / `1.20.x` 明确区分；`package.json` / `manifest.json` / `update.json` 三处版本一致性由 `check:versions` 守护。
- Embedding 模型权重不入 Git（E5 ONNX 约 266MB 已在 `.gitignore`）；GitHub Release 的 XPI 必须内含默认模型权重；日常开发一律走 dev proxy，XPI 仅用于测试打包行为或发布。
- 不默认承诺与上游同步；上游整合按需评估、逐案执行（最近一次为 v1.20.0）。
- `bootstrap.js` 禁用后台自动更新是 fork 的自我保护，无明确理由不得移除。

## 16. 文档维护约定

- 本文档（`DEVELOPMENT_U_CN.md`，中文母本）与英文对照版（`DEVELOPMENT_U_EN.md`）共同记录 fork 的新增功能、设计与开发流程：功能进入生产后写入对应章节并标注 [已上线]；已批准未完成的设计放入"进行中"小节并标注状态；实验性研究线（未进生产）不在此展开。两份文件必须同步修改，不允许只改其中一份。
- 搜索、分块、索引模式的**运行时行为细节**以 [SEARCH_ARCHITECTURE_CN.md](SEARCH_ARCHITECTURE_CN.md) 为准；MCP/REST 用法以 [MCP.md](MCP.md) 为准；上游历史见已冻结的 [DEVELOPMENT.md](DEVELOPMENT.md)。三份文档冲突时，以代码与测试为准并回改文档。
- 修改索引、搜索、模型、维护或 UI 行为时，按工作区协作规则同步检查对应模块与测试，并更新本文相应章节。
- 涉及模式、状态或枚举的改动必须保持稳定机器值边界：机器值进数据库 / 偏好 / 逻辑，语言包只做展示层翻译；同 API 需要两种值时分别返回机器值与 `*Label` 字段。
