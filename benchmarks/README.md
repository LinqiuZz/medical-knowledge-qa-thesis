# 心电科普检索与路由评测

[#40 检索快照双臂复测（计入响应 JSON 解码）](results/retrieval-snapshot-20261219-json-timing/report.md) · [对照结果](results/retrieval-snapshot-20261219-json-timing/comparison.json)。
[#40 分阶段账与强制业务重试（2026-12-20 补充）](results/retrieval-snapshot-20261220-stages-retry/report.md) · [对照结果](results/retrieval-snapshot-20261220-stages-retry/stages-comparison.json) · [重试对照](results/retrieval-snapshot-20261220-stages-retry/retry-comparison.json)。

[100 题冻结集、BM25 基线与可选混合检索实验](retrieval100.md)

默认评测见[新 48 题与 13 道旧题修复](results/bridge/report.md)。独立首测用 538c0b3，当前问答使用修复后的解析逻辑。

默认种子 `textbooks` 含 2,073 个来源、2,207 段问答证据、2,421 个实体和 2,506 条关系。6 本开放教材的 98 个章节另有 13,575 段英文原文。以下是上一版 zhmix 的实验。[跨来源 48 题和来源核验](results/mixed/report.md) · [中文页面目录](results/mixed/SOURCES.md) · [本机看板](http://127.0.0.1:8791/ui/eval.html?set=mixed)。

复现上一版使用 ECG_SEED_PROFILE=extended。参阅[扩展库的两批首测与工程复测](results/hpo/report.md)，可在[本机看板](http://127.0.0.1:8791/ui/eval.html?set=hpo)切换四份记录。历史实验均需独立空库、独立图命名空间和对应版本的种子配置。原 53 来源评测设置 ECG_SEED_PROFILE=full。

[SAG2 本地段落评分、36 道新题和 Langfuse 导出](results/passages/report.md) · [前轮 40 道新来源题](results/cardio/report.md)

[独立多跳四方案对照（2026-12-16）](results/independent/report.md) · [管理员评测看板](http://127.0.0.1:8791/#admin-eval)

[#39 链式关系跨度与显式步数审计](results/multihop-plan-39-20261218/report.md)（首次） · [Round 4 修复后正式复测（2026-12-20，受测 `9bf5f20`）](results/multihop-plan-39-20261220-rerun/report.md)（新增复测完整记录，不替代首次） · Round 3 验证 [verification-defdcf2.md](results/multihop-plan-39-20261218/verification-defdcf2.md)（历史：[ae13d0a 复审 head 基线](results/multihop-plan-39-20261218/verification-ae13d0ab.md)、[bb30035 实现提交](results/multihop-plan-39-20261218/verification-bb30035.md)）

[JEV 按需调用 Qwen 的三组对照（2026-12-16）](results/adaptive/report.md)。关闭、全量与按需的完整率为 22/24、23/24、23/24；唯一改善与关系补查缺陷混淆，修复后的本地复测在无 Qwen 时 24/24。

## 评测流量与管理员凭据

自 PR #74 起，`X-HeartQA-Benchmark` 只对管理员生效：只有已登录管理员且标记格式合法（`[A-Za-z0-9_.-]{1,64}`）的请求会把 Langfuse 根 metadata 记为 `source=benchmark` 并排除在在线统计之外；访客或普通用户即使带标头也记为 `source=online`，无法伪造 benchmark 流量。因此内置评测脚本不再匿名发送标记，而是先通过 `/api/auth/login` 登录管理员。凭据只从环境变量读取，不写入仓库、命令行参数、题集、报告或标准输出：

~~~powershell
$env:HEARTQA_EVAL_ADMIN_USER = "eval-admin"
$env:HEARTQA_EVAL_ADMIN_PASSWORD = Read-Host "评测管理员密码（至少 12 字符）"
.\.venv\Scripts\python.exe -m benchmarks.followup
Remove-Item Env:HEARTQA_EVAL_ADMIN_PASSWORD
~~~

- 针对正在运行的服务或独立评测库（`architecture`、`atlas`、`cardio`、`compound`、`dsh` 的 `compare`/`timeout`、`independent_eval`、`passage_eval`、`run`、`textbook_eval`、`train_router`，以及经 `passage_eval.trial` 间接发送的 `hpo_eval`、`mixed_eval`、`bridge_eval`、`textbook_paths`、`confirm_hpo` 和经 `dsh.check` 的 `acceptance`）：先用目标库创建管理员（`.\.venv\Scripts\python.exe manage.py eval-admin`；独立评测库需让 `ECG_DB` 指向同一文件，服务进程也使用该库），或使用已有管理员账号。
- 使用独立 SQLite 的 `adaptive_eval`、`distractor_eval`：用同一 `ECG_DB` 运行 `manage.py` 创建管理员后再运行脚本与评测服务。
- `followup`、`scale` 每次使用临时库：脚本按环境变量中的账号密码在临时库创建一次性管理员后再登录，不需要也不会触碰正式库。
- 缺少 `HEARTQA_EVAL_ADMIN_USER` / `HEARTQA_EVAL_ADMIN_PASSWORD`、密码错误或账号不是 `admin` 时，脚本以非零状态退出，不会降级为匿名 online 流量。
- 管理员仅携带合法 `X-HeartQA-Benchmark` 时可保存并继续自己的私有评测历史（供 `followup` 的 `reply_to` 检查）；不带标头时仍不能追问（403），普通用户/访客伪造标头也不获得该能力。
- 14 个直接发送标记的脚本：`adaptive_eval`、`architecture`、`atlas`、`cardio`、`compound`、`distractor_eval`、`dsh`、`followup`、`independent_eval`、`passage_eval`、`run`、`scale`、`textbook_eval`、`train_router`。
- 6 个间接调用入口：`acceptance`（经 `dsh.check`），`hpo_eval`、`mixed_eval`、`bridge_eval`、`textbook_paths`、`confirm_hpo`（经 `passage_eval.trial`）；命令行入口同样先签名管理员，缺少凭据时在发送问答请求前退出。

[78 道心电科普题、五组召回与候选限制实验](results/atlas/report.md) · [资料关系索引](../docs/ECG_SOURCES.md)。保留首次结果和修复后回归。下方早期实验数据沿用各自的原始语料。

[#38 实验可信度审计、训练/留出交集与纠偏报告（2026-12-18）](results/eval-integrity-20261218/report.md) · [评测清单与分组留出预注册](manifests/eval_manifests.json)。该目录是 provenance（commit、环境、执行人、源码补丁）机制引入前的首次留档，只读保留、不原地改写；其早期口径的结论以带 provenance 的[修复后复测（2026-12-19）](results/eval-integrity-20261219-retest/report.md)与[训练证据复测（2026-12-19）](results/eval-integrity-20261219-coverage/report.md)为准。报告给出各任务训练与评测交集、未核验项及历史分数的适用边界。

[#38 修复后复测（2026-12-19）](results/eval-integrity-20261219-retest/report.md) 记录审计基线、补丁、执行时间、环境和数据清单。JEV 本机错题开发子集使用非金标题面与本机当前 SQLite 发布目录恢复了 74/74 条运行文本，运行文本哈希全部匹配。原库文件已经缺失，未核实数据库文件一致性。这是修复回放入口时的验证，未验证原始模型请求逐字节一致性。该 74/74 是本机私有材料上的一次性观察，未写入随仓 `audit.json`/`report.md` 或 CI 用例（公开检出时真实数据用例跳过），不能作为可复核验收结论。仍禁止用该子集声称全量净收益或切换默认策略。只有获准使用私有输入的维护者可运行 `benchmarks.jev_calibration_e2`，传入 `--questions`、`--questions-key` 与 `--runtime-db`，评分进程另取 `--gold` 和 `--gold-key`。

## 工作台验收

[毕业设计干净 Windows 环境基线验收（#42）](results/delivery-acceptance-42/README.md) · [脱敏运行清单与回执](results/delivery-acceptance-42/clean-main-80c3faf.json) · [受测基线 `80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901)。覆盖七模块离线回环与独立服务启动，最终集成验收另行复跑。

[Round 3 修复复验说明（受测 `93332f0`，本机现有 Windows 11 环境，非全新安装）](results/delivery-acceptance-42/round3-head-93332f0.md) · [verify-live 回执（11/11，含 §9.2 provenance）](results/delivery-acceptance-42/round3-head-93332f0-verify-live.json) · [audit 回执](results/delivery-acceptance-42/round3-head-93332f0-audit.json)。本轮复用既有 `.venv`，不替代 `80c3faf` 的全新环境历史实测。

[12 月 14 日七模块验收、逐题记录及复跑方法](results/seven-modules/report.md)。用 `--audit` 选择审查回归，用 `--modules` 选择模块补充回归，用 `--challenge` 选择修复完成后新编的十题。三者互斥，省略时使用原十四题。评分会检查可见正文、逐子问状态、直接出处以及复合回答是否遗漏子项。缺失子问按整题不通过计，无法对齐的缺证项另记 unscored_gaps。

使用新的完整 30 来源教学库，在根目录运行 python -m benchmarks.acceptance。图服务就绪时加 --sag。单独运行 python -m benchmarks.scale 测试临时合成语料。[14 题逐题结果、浏览器与性能记录](results/acceptance/report.md)。下文历史实验以各自的语料和版本为准。

## 逐子问证据复核

[#25 R3 当前受测提交 a73f7ad 公开离线回执](results/r3-acceptance-20261220-a73f7ad/README.md)（368/368） · [机器可读回执](results/r3-acceptance-20261220-a73f7ad/summary.json) · [含私有历史回执（单列，404/404）](results/r3-acceptance-20261220-a73f7ad-private-history/README.md) · [上一轮 1702b48 公开离线回执（368/368，保留）](results/r3-acceptance-20261219-1702b48/README.md) · [上一轮 1702b48 私有历史（404/404，保留）](results/r3-acceptance-20261219-1702b48-private-history/README.md) · [旧 398f4a5 回执（322/322，保留）](results/r3-acceptance-20261219-398f4a5/README.md) · [公开冻结夹具](fixtures/r3-acceptance-20261218.json)。真实 Neo4j compare 正常回答路径仍环境阻塞；回执中的 answered 503 与预算 mock 不计作真实图谱验收。

使用[冻结的 11 题](dsh_cases.json)和[评分记录](results/dsh-review/report.md)。先按仓库 README 配好本机 Ollama、可选 SDK 和真实 Neo4j。准备独立 ECG_DB 和 ECG_GRAPH_SCOPE，当前脚本校验完整 30 来源，历史记录使用当时的九来源。以下命令在仓库根目录、同一 Python 环境中运行。

1. 执行 python -m benchmarks.dsh probe，通过预热、空工具检查及正反例后再继续。
2. 启动 API。在第二个终端执行 python -m benchmarks.dsh compare > runtime/dsh-compare.json。默认端口 8791，可用 --port 覆盖。检查退出码。程序在各组间核对语料、版本、逐项引用和生成器，分开报告固定 RAG、固定 SAG 各自的默认组及 DSH 组。输出包含每题的直接出处、耗时、SDK 状态和分数。复核失败、工具状态不明、未覆盖或复核组未达到预期时返回非零退出码。
3. 另启隔离测试服务，将服务进程的 ECG_DSH_TIMEOUT 设为 0.05，端口设为 8792。执行 python -m benchmarks.dsh timeout --port 8792。应返回 insufficient、timeout 且无直接引文。不要将超时实验混入正常组。

第 2、3 步会发送评测标记，需先按[评测流量与管理员凭据](#评测流量与管理员凭据)设置管理员凭据；第 1 步 probe 不访问问答接口，不需要管理员。

已有 11 题在开发中公开，只适合回归。独立措辞的[21 道留出题](dsh_holdout.json)用于衡量复核增益与误拒代价，运行方式为 `python -m benchmarks.dsh compare --port 8791 --suite holdout > runtime/dsh-holdout.json`。留出题组的 `scores` 额外报告 `answerable_answered`、`false_rejects`、`gap_misanswered`、`gap_reviewed`、`gap_unreviewed` 等子问级计数；只豁免可答子问的模型误拒，其他失败仍使命令非零退出。无候选的缺口不会调用 reviewer，复核覆盖检查只要求实际有候选的非边界子问完成复核，`review_skipped` 记录跳过数量。

本机无 Ollama 时，用 `python -m benchmarks.dsh offline --suite holdout --output benchmarks/results/dsh-holdout/<new-run>.json` 生成仅 RAG、关闭复核的离线基线；复跑请写新文件，不要覆盖已保留的首测 `baseline-rag-none.json`。协议及 2026-12-18 合并 main 后的 [holdout](results/dsh-holdout/baseline-rag-none-20261218.json)、[frozen](results/dsh-holdout/frozen-rag-none-20261218.json) 复跑见 [留出题实验结果](results/dsh-holdout/report.md)。

## LangGraph 版本验收

基线 e3a6f17 已支持分项回答。新后端 cde03b1 引入 LangGraph，并修订术语识别、指代和依赖已引关系的追问。配对评测使用相同五来源、同一批已发布版本、真实 Neo4j、相同直接引用上限与抽取式生成器。每题依次请求四组，轮换起始组。已用于定位缺陷的复合题集计为回归，18 道可完整回答题的 RAG 从 16/18 至 18/18，SAG 从 15/18 至 18/18。[复合题逐题结果](results/langgraph/compound-v2/report.md)

新增 12 道题在 edd3210 固定，随后进行口语识别修订并运行评测。6 道可完整回答题、2 道混合题、2 道边界题和 2 道单问在新旧两版的两路均通过。另以正式服务的完整九来源运行 30 道既有工程题，固定 RAG、固定 SAG 和本地自动各跑 6 轮。三路均覆盖 24/24 道可答题的全部标注证据，并通过 6/6 道边界题。已知工程题参与过开发，小题集成绩仅用于描述这些场景。[新题对照](results/langgraph/workflow-v3/report.md) · [完整语料、旧题回归](results/langgraph/full-corpus/report.md)

复现两版本时，分别启动基线和新版本，指定同一个独立的测试 SQLite 和图命名空间。在新服务进程设置 ECG_SEED_PROFILE=core 后运行下节的配对命令，可通过 --suite benchmarks/workflow-v3.json 切换题集。常规服务保留默认完整语料，使用 python -m benchmarks.run --corpus full --output benchmarks/results/my-full 验证。

## 复合问题的配对实验

2026-12-12 在改动问答逻辑前以 a1ad6dd 冻结 compound-v2.json。旧后端为 5968598，新后端为 2fbd7d8。题目覆盖显式子问、并列术语、指代、单问对照和证据缺口。出题者了解这 5 份来源，评分用预标段落和内容词，适用范围限于这批心电科普资料。题目级输入含所给的 context_entity。修正评测请求遗漏上下文后，两版本均按相同完整输入重跑。缺少上下文的请求另有拒绝猜测的回归测试。

在两个端口启动对应版本，令二者使用相同的测试 SQLite 数据库、Neo4j 实例和独立的实验图谱命名空间。以下命令从新版仓库根目录执行。

~~~sh
python -m benchmarks.compound --before http://127.0.0.1:18794 --after http://127.0.0.1:18795 --out benchmarks/results/my-compound-run
~~~

26 道新题分别提交给两版的固定 RAG 和固定 SAG，共 104 次计分请求。脚本预热四组、轮换调用顺序，并逐段验证证据地址。每个版本每题每路计时一次，延迟用于描述此次本地运行。完整回答需满足状态、结论内容和逐项直接引用；新版结构化子问还须与标注顺序一致。详见[逐题结果](results/compound-v2/report.md)和[回答与证据明细](results/compound-v2/outcomes.jsonl)。


## 首轮检索与路由评测

首轮题集考察两条路径的证据覆盖、响应耗时和自动选路。医学内容的临床正确率和开放域泛化需要另外验证。

## 2026-12-12 实测

[逐题原文、必需段落、返回段落与耗时](results/2026-12-12/report.md) · [实际回答、直接引文与图路径](results/2026-12-12/outcomes.jsonl) · [全部计时样本](results/2026-12-12/timings.jsonl) · [汇总、语料指纹与版本映射](results/2026-12-12/summary.json)

题单在提交 `e85b784` 固定，随后在运行 `7d66ad9` 的 FastAPI 服务上测量。题目是为本次实验另外编写的公开科普问法；应用规则和已有六道回归题先于该题单，知道语料与系统设计的人编题。没有外部盲标、独立医学审稿或新来源切分。此题集现已公开给开发者，后续针对这些失分改代码时，应再留一批新题作最终验证。

- 30 题中有 24 道可答题和 6 道边界题。12 题预标文档优先、8 题预标图谱优先、4 题两者均可；边界题不评路由。文档优先指单段查事实或步骤，图谱优先指问题要求沿实体关系组织多个知识点。预期路由是一种设计偏好，两路都可能交付同样的证据。
- RAG 的 10/24 题、SAG 的 11/24 题给全了必需段落，6 道边界题的状态和空引用两路均正确。10 题两路均完整，1 题仅 SAG 完整，13 题两路都不完整。按本批实测逐题选较好的路径，上限为 11/24。
- **E02** 问 P 波和 QRS 波群有何不同。RAG 返回资料不足，SAG 直接引用 MedlinePlus 的 P wave 和 QRS complex 两段。**S05** 同时问心电图测什么及哪段波形反映心室活动，两路都只引用总述段。**S08** 同时问 LVOLT 与 QRS，两路都只解释了 LVOLT。
- 两路各有 4 道可答题返回了答案但证据不全。固定路径使用同样的语料、候选预算 16、返回上限 4 和抽取式生成器。下一轮可先检验“多子问分别取证再核对覆盖”能否减少漏答；把当前失分样例纳入开发回归后，需要新的留出题验证。
- 本地自动路由的预标匹配为 15/20；错配 R07、R11、S04、S05、S07。该数只衡量路由标签匹配。自动路由的完整证据为 11/24。
- 当前无 TypeSafe 密钥。显式请求 Jev 的 30 题中，26 题返回 `jev_key_missing`，4 题在路由前分流。真实 Jev 选择样本为 0，准确率无分母。单元测试的模拟返回不会进入真实 Jev 分数。

## 证据与耗时口径

`source:序号` 直接定位 `data/knowledge.json` 中该来源下从 1 开始的段落。每道题先按段落去重，再累计“题–段落”对。同一段在不同问题中分别评分。同一原文中的不同段落保留各自身份。只有回答文本中每条 claim 的直接引用用于完整覆盖评分；额外的图路径证据可在 all_evidence 和 paths 中核对。6 道边界题要求正确的响应状态及空引用。完整覆盖只证明所需段落已被引用，不能证明每句话的医学含义均经核验。

在同一 Windows 主机上对 SQLite FTS5、Neo4j Community 5.26.12 和 FastAPI 回环接口串行发起请求。三种本地策略各预热一次，再跑 6 轮。每题的三种策略遍历全部 6 种执行顺序，各轮题序按固定种子打乱。每一策略有 24 × 6 = 144 个可答题 HTTP 耗时样本；边界题单列，不混入延迟分位。HTTP 时间包含请求、后端处理、接收和 JSON 解析。服务器内部时间另在 server_ms。旧版服务未单独计时数据库候选检索阶段，retrieval_ms 为空；本次提交增加了该字段，更新后的服务可以单独采集。不据此估算生成模型、云端 Jev 或真实用户并发时延。

## 子问并行实验

默认编排逐个处理子问。设置环境变量 `ECG_PARALLEL_SUBQUESTIONS=1`（只接受值 `1`）后，`app/workflow.py` 会把彼此独立、无指代的连续子问放到同一阶段并发检索，有依赖的子问仍单独成阶段按顺序执行；共享预算先按串行首问的限额并发探测，再按前序实际用量调整、必要时重跑，并由汇总阶段复核，`reviewer=dsh` 时禁用并行。运行 `python -m benchmarks.parallel --output benchmarks/results/parallel/run.json --rounds 3` 会先做串行/并行预热，再按固定种子打乱题序并轮换串并行顺序；2026-12-18 合并 main 后按 3 轮、90 个多子问样本复跑：38 道既有复合题输出一致，22 道实际分阶段，串行/并行 P50 为 19.55/23.10 ms，未显示加速。2026-12-16 的旧结果为 21 道、13.46/16.00 ms，仅作历史，详见[子问并行实验](results/parallel/report.md)。

## 复现

在仓库根目录启动已连接 Neo4j 的后端，用未修改的内置语料运行：以下评测命令均需先按[评测流量与管理员凭据](#评测流量与管理员凭据)设置管理员凭据；未设置时脚本以非零状态退出。

~~~sh
python benchmarks/run.py --output benchmarks/results/my-run
~~~

如需评估真实 Jev，在服务进程中配置 `JEV_API_KEY`（Moark；`JEV_API_URL`、`JEV_MODEL` 可覆盖，默认文本模型为 `AutoTrust-JEV-27B-v1.1`）或旧的 `TYPESAFE_API_KEY` 并重启，然后运行以下命令。文本问答应使用文本 JEV 模型；`qwen-audio-3.1-jev` 需要 `audios`。额外的 Jev 组每题只提交一次，共 30 题，一部分会被本地前置规则分流。

~~~sh
python benchmarks/run.py --jev --output benchmarks/results/my-jev-run
~~~

脚本在执行前后核对当前段落与版本。手动 SAG 故障会中止评测。结果分别保存最终用到的路径、提供方、模型返回的选择（新版服务）、可用的模型名和置信度、回退原因、直接证据、路径和计时。Jev 接通后，应再同时报告收到有效模型选择的覆盖率、在有效选择中的路由正确率和最终直接证据覆盖；低置信回退不能当作模型成功选中本地路径。

每题在 outcomes.jsonl 的 `routing_units` 按原顺序保存每个单问或子问的路由决定、实际检索路径、回退和重试。summary.json 的 `unit_routing` 按首次运行统计。模型返回覆盖率的分子是实际收到有效选择的次数（包括低置信回退），分母是需要选路的次数；前置分流单列。采用次数指提供方为 Jev 的决策。冻结题只有整题偏好，所以模型匹配率只在有单一路径标注、未拆分且有有效返回的题目上计算。复合题的子问可逐次查阅，不计入这项匹配率。无可评分样本时报告保留空分母。

[训练证据与历史接触修复后复测](results/eval-integrity-20261219-coverage/report.md) 使用全部 159 条 LoRA 训练记录中实际展示的证据，并检查留出样本与历史数据的五维重叠。未采集新的独立留出样本。

## 聚合响应结构契约（#26）

`benchmarks/aggregate_contract.py` 是独立于生产组装函数的纯结构校验。v1.0 校验聚合正文与子问正文的顺序/归属、顶层 claims 与子问展平 claims、citation 绑定和合法状态形态。`benchmarks.dsh.check` 已接入；结构失败成为前置硬门禁，因此评分口径较 `80c3faf` 收严（对结构合法响应的评分步骤不变）。[版本差异、合并依赖与 #51 离线配对验收接入点](../docs/AGGREGATE-RESPONSE-CONTRACT.md)。

离线配对复测入口 [`benchmarks.aggregate_contract_retest`](aggregate_contract_retest.py) 用同一批真实离线响应成对运行旧（`80c3faf`）/新 `dsh.check` 并统一调用 `validate_aggregate`；[报告与逐样本结果](results/aggregate-contract-20261220/report.md)（12 条原始响应 + 31 条变异：旧 16/31 通过、11 次异常 → 新 0/31 通过、0 异常）。这是离线结构复测，不是真实模型/Neo4j 正式基准。复跑：`python -m benchmarks.aggregate_contract_retest`（默认写入独立时间戳目录，禁止静默覆盖已有归档）。

## 请求级发布快照复用（#40）

- 2026-12-18 首测（离线、临时 SQLite）：[首测报告](results/retrieval-snapshot-20261218/report.md) · [baseline.json](results/retrieval-snapshot-20261218/baseline.json) · [after.json](results/retrieval-snapshot-20261218/after.json) · [comparison.json](results/retrieval-snapshot-20261218/comparison.json)。协议与判据在测量前冻结：[docs/RETRIEVAL-SNAPSHOT.md](../docs/RETRIEVAL-SNAPSHOT.md)。首测主切片 P95 84.31→31.76 ms（−62.33%）、读库连接 16.75→1.00（−94.03%）、38/38 质量等价；shadow 额外 P95 +22.36% 未达 ≤20% 目标。
- 2026-12-19 修复后复测（同冻结输入与口径，保留首测不覆盖）：[修复后复测报告](results/retrieval-snapshot-20261219/report.md) · [after.json](results/retrieval-snapshot-20261219/after.json) · [vs 基线 comparison.json](results/retrieval-snapshot-20261219/comparison.json) · [vs 首测 comparison-vs-first-after.json](results/retrieval-snapshot-20261219/comparison-vs-first-after.json)。主切片 P95 84.31→32.30 ms（−61.69%）、读库连接 16.75→1.00（−94.03%）、shadow 额外 P95 降至 **+7.21%**（≤20% 达标，全部 16 对 shadow 细分单元均 ≤20%）、38/38 质量对照 digest 与六个 facet 全部相等。
- 2026-12-20 Spec 复核补充（独立手臂，不重算主矩阵）：[分阶段账与强制业务重试报告](results/retrieval-snapshot-20261220-stages-retry/report.md) · [stages 对照](results/retrieval-snapshot-20261220-stages-retry/stages-comparison.json) · [retry 对照](results/retrieval-snapshot-20261220-stages-retry/retry-comparison.json)。每臂 96 条 stages 样本补 plan/prepare/retrieve/recall/qualification/assemble 的读库、epoch、扫描量与峰值；每臂 30 条真实 rag→sag 重试样本（60/60 条 attempts 断言）补 retry 子树与跨子问增量；qualification 读库连接 3.75→0、峰值 3780→1955 B，单问 retry 子树连接 2→0。离线无 Neo4j（sag=unavailable）。
