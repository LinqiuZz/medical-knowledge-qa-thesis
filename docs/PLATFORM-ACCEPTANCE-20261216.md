# 模型网关、后台任务与评测分批验收

2026-12-16 · Windows · Python 3.12 · 分支 `codex/backend-api-lifecycle` · 基点 [53415d2](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/53415d267442868e1ed20e58b808f6e22480ea25)。本轮在含并行检索改动的本地工作区验证。沿用 [FastAPI 分层入口](API-ACCEPTANCE-20261216.md)，未更改 JEV 路由选择、重排开关或冻结题集。

## 管理员操作

打开 [资料维护](http://127.0.0.1:8791/#admin)，展开“后台任务与模型用量”。执行中每两秒更新。普通账号访问接口返回 403，未登录返回 401。OpenAPI 当前共 51 个路径、57 项操作。

| 接口 | 功能 |
|---|---|
| `POST /api/admin/jobs` | 返回 202 与任务 ID。提交成功只表示任务已入队 |
| `GET /api/admin/jobs` | 查看运行、排队及最近 100 条已结束任务 |
| `GET /api/admin/jobs/{jid}` | 查询状态、结果或错误分类。找不到记录时返回 404 |
| `GET /api/admin/models/usage` | 进程内四个提供方的传输计数、用量和估算。无问题正文、密钥或响应正文 |

- 点击“同步 Neo4j”创建 `{"kind":"graph"}`，读取已发布快照后释放数据库再同步。原有同步接口保留。图服务未配置时新任务返回 503。
- 点击“构建向量”创建 `{"kind":"vectors"}`，依次处理已发布知识和开放教材。配置 WeMM 后会向提供方发送待编码材料，可能产生费用。已排队的重复刷新合并。若刷新过程中有新发布，保留一次追加构建。
- 在页面提交 **UTF-8 JSON 数组**。每项格式同 `POST /api/revisions`，含完整 `article` 和 `base_revision`。新增来源填 null，修订填当前发布版本 ID。直接调用任务接口时将该数组作为 `{"kind":"import","drafts":[...]}` 的 drafts 值。每批 1 至 20 个不同来源。冲突时整批草稿和审计记录一起回滚。成功后在修订队列审核，未发布内容不能进入问答。
- 任务状态依次为 `queued`、`running`、`succeeded` 或 `failed`。每实例一名工作线程，手工任务在活动任务达到 16 个时返回 429。正常关闭会等待任务结束再释放图连接。异常退出会丢失内存队列，重启后导入前先查修订与审计，防止重复。已提交的数据保留。向量索引可增量续建。

## 发布与并发

[发布流程](../app/publication.py)先校验草稿、审核和实体一致性。在 SQLite 事务外执行备份及图同步。取得写锁后重新核对已发布版本集合、草稿内容、来源基线和审核结果，再更新全文索引、版本和审计。下架同样在写事务外备份。写入仍在本机 SQLite 完成。

[并发回归](../tests/test_operations.py)在备份及图同步回调中用第二条连接、0.1 秒等待执行 `BEGIN IMMEDIATE`，均可取得写锁。图同步期间通过另一连接驳回草稿，最终发布返回 409，原版本可读。图同步失败返回 503，重复发布不会再次备份和同步。复核失败时可能保留未发布的图投影，检索按 SQLite 已发布版本 ID 过滤。备份与最终提交之间可能发生无关账号或历史记录写入，备份代表实际快照时点。

## 网关与访问限额

[网关](../app/gateway.py)只管理外部请求。JEV 和 Qwen 默认不重试。Lingshu 在未输出首个内容片段时可对指定连接错误、429 和 502 至 504 重试一次。WeMM 后台索引最多额外重试四次，保留超大批次拆分。未收到用量或缺少价格时单独计数，不按免费处理。传输成功不保证返回内容通过业务校验。

| 环境变量 | 默认值和口径 |
|---|---|
| `HEARTQA_MODEL_CONCURRENCY` | 进程共用 6 个并发槽，可设 1 至 64。等待超过 1 秒进入原有超时处理 |
| `HEARTQA_{模型}_TIMEOUT` | HTTP 超时秒数，可设整数 1 至 300。JEV 8、QWEN 12、LINGSHU 40、WEMM 短文本 8 及批量 60。设置 WEMM 覆盖值后两类共用该值 |
| `HEARTQA_{模型}_INPUT_CNY_PER_MILLION` 和 `HEARTQA_{模型}_OUTPUT_CNY_PER_MILLION` | 每百万输入或输出 token 的人民币单价，按实际合同配置。模型用上行大写名替换。估算只覆盖有用量且单价齐全的请求 |
| `HEARTQA_LOGIN_PER_MINUTE`、`HEARTQA_REGISTER_PER_MINUTE` | 单 IP 固定 60 秒窗口，默认登录 20 次、注册 8 次，包含格式错误请求 |
| `HEARTQA_GUEST_PER_MINUTE` | 未登录访客单 IP 默认每分钟 60 次外部请求，包含重试。单个问题可能消耗多次。纯本地路径不消耗 |

以 ASGI 客户端地址计数，应用不自行解析转发头。反向代理须正确配置可信来源。正常 HTTP 超额返回 429 和 Retry-After，SSE 已开始时通过 error 事件返回 429 与 retry_after。评测标记不豁免匿名限额。批量实验应使用隔离进程并按预算设定配额。任务、配额与费用均用于本地单进程部署，多个进程不会共享计数。

## 离线评分和复测

[独立评测](../benchmarks/independent_eval.py)和[历史报告回放](../benchmarks/export_langfuse.py)在 trace 和评分记录中写入 run_id、dataset_digest、arm。回放使用固定报告摘要。读取评分时显式请求 details，核对写回的标识和分值。缺少检索耗时的题不写该项评分。[看板](http://127.0.0.1:8791/#admin-eval)按批次和摘要筛选，再按方案和指标分行。旧记录单列，不能用于单次实验对照。读取上限 5000 条，截断时显示提示。

- 将已有 `runtime/chain-v2/deps` 加入 PYTHONPATH 后执行 `python -m pytest -q -rs`，333 通过、21 项 Neo4j 跳过。额外依赖为 onnx 1.17.0。
- 设置本机 ECG_TEST_BOLT 和图凭据，运行 test_audit_qa、test_backend 的双问及版本生命周期、test_onnx、test_operations 和 test_admin_eval，共 57 通过，覆盖上面跳过的 21 项。其余测试有重叠。两轮合计覆盖 354 个不同测试。另用临时管理员提交真实图同步任务，202 入队后成功，结果与 5 个已发布版本一致。
- `python -m benchmarks.check_langfuse` 真实 SDK 回环验证 144 个 trace、378 个 span、576 个评分及批次元数据。独立评测导出与读取用模拟客户端核对不同批次、题集、方案、旧评分和缺失耗时。未连接正式 Langfuse 写入。
- Vue 构建、Ruff 检查和 Node 服务层 4 项通过。浏览器共 25 项通过。默认库通过 21 项，另用真实 Neo4j 补跑 2 项、教材库补跑 1 项，附件套件另通过 1 项。浏览器使用独立临时库，管理员登录、导入后待审核、评分切换和 CSV 下载已验证。看板使用模拟评分，浏览器图谱对照连接本地 Neo4j。
- 云端模型使用模拟 HTTP 验证，未发起计费调用，未跑检索质量对照。本轮未部署或推送。
