# FastAPI 分层改造与验收

2026-12-16 · Windows · Python 3.12 · 分支 `codex/backend-api-lifecycle` · 基点 [53415d2](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/53415d267442868e1ed20e58b808f6e22480ea25)

## 应用入口

生产和本机启动方式保持 `app.main:app`。测试可调用 `app.main.create_app(graph_factory=...)` 注入图服务。每个实例启动时打开独立图连接，在关闭时释放。图同步在读取已发布快照的 SQLite 事务结束后进行。数据库和向量索引仍使用进程级配置，测试库隔离需要独立进程或独立环境配置。

| 入口 | 职责 |
|---|---|
| [main.py](../app/main.py) | 组装应用、注册路由、管理图服务生命周期和静态文件 |
| [middleware.py](../app/api/middleware.py)、[errors.py](../app/api/errors.py) | 请求大小、缓存控制、参数和图服务错误处理 |
| [questions.py](../app/api/questions.py)、[files.py](../app/api/files.py) | 同步问答、流式问答、对照、附件归属和上传 |
| [knowledge.py](../app/api/knowledge.py)、[waveforms.py](../app/api/waveforms.py) | 教材、Wiki、证据、图谱与心电样例 |
| [maintenance.py](../app/api/maintenance.py)、[evaluation.py](../app/api/evaluation.py) | 资料管理、公开的冻结评测和受管理员权限保护的看板及导出 |
| [system.py](../app/api/system.py) | 首页、文档与健康检查 |

已有账号和个人历史继续使用各自的路由。同步和流式问答共享事件生成器，问答对照复用同一个附件权限和会话上下文检查入口。检索算法及冻结题集由另一项任务维护。

## 行为变化

- 附件请求体在进入 multipart 解析器前按实际字节数累计。文件上限为 50 MiB，请求另留 2 MiB 表单开销。声明长度过大时直接返回 413，未声明或低报时在实际越界的那一块停止，保留文件自身的大小检查。
- 显式删除先移除文件和索引，再移除归属信息。源文件被占用时返回 409，关闭预览后同一用户可重试。不支持的 DOCX 解压返回 415。
- 登录与注册统一使用 SQLite NOCASE 处理英文大小写，保留原始用户名和历史归属。已有仅大小写不同的旧账号必须精确匹配。管理员设置不能与普通用户重名。密码散列计算移出写事务，写入时复核凭据和会话。
- 管理看板只统计明确标记为 online 的记录。仅管理员会话携带合法 `X-HeartQA-Benchmark`（1–64 位字母、数字、下划线、点或连字符）的请求记为 benchmark；访客、普通用户携带同一标头、空值、缺省或非法值均按 online 记录，不能伪造评测流量。benchmark、无标记、未知来源独立计数；旧记录不回填，在线数量可能下降。14 个直接发送标记的内置脚本（另加 6 个间接调用入口：`acceptance` 经 `dsh.check`，`hpo_eval`、`mixed_eval`、`bridge_eval`、`textbook_paths`、`confirm_hpo` 经 `passage_eval.trial`）不再匿名请求：统一从环境变量 `HEARTQA_EVAL_ADMIN_USER` / `HEARTQA_EVAL_ADMIN_PASSWORD` 登录管理员后发送标记，缺失、错误或非管理员凭据会在发送评测请求前退出；`followup`、`scale` 的临时库按该凭据创建一次性管理员，`followup` 不再注册普通用户。管理员带合法标记时可保存并继续自己的私有评测历史（仅供评测脚本），不带标记时仍 403。该标记用于流量分类，不能证明请求来自真实用户。离线评分仍跨批次汇总，读取上限和截断状态在页面可见。配置步骤与脚本清单见 [benchmarks/README.md](../benchmarks/README.md#评测流量与管理员凭据)。离线评分仍跨批次汇总，读取上限和截断状态在页面可见。
- 流式 401、普通 HTTP 401 与下载失效使用同一会话处理方式，旧请求的延迟错误不会清除新账号。Wiki 结构化错误保留提示和候选 ID。

## 复测结果

改造前新增 7 个测试均失败。超限请求缺少或低报长度时返回 200，声明超限时错误响应缺少禁止缓存头，删除失败返回 200，两类 DOCX 解析异常未处理，账号变更英文大小写后登录返回 401。改造后原 7 项及相邻回归通过。

| 检查 | 结果 |
|---|---|
| OpenAPI 全量 JSON 比较 | 48 个路径、53 个操作及模型定义与基点相同 |
| 仅架构改造的隔离副本 | pytest 324 通过，22 跳过 |
| 含同时开发中检索改动的工作区 | 验收时 pytest 324 通过，22 跳过 |
| BM25 配对回放 | 隔离副本 49/100 通过。全部 100 题的状态、引用 ID 与通过标记均与 [基点记录](../benchmarks/results/retrieval100/diagnosis/paired.csv) 一致 |
| Vue 与前端会话 | 构建成功，4 项 Node 模拟响应测试通过 |
| Chromium | 22 项通过，2 项需 Neo4j。包含教材库单独补跑、临时管理员登录和真实 CSV 下载。看板中仅 Langfuse 指标使用模拟响应 |

后端跳过项为 21 项需要专用 Neo4j 连接，1 项缺少生成测试模型用的 onnx 包。没有改正式账号、部署或进行真实付费模型测试。未处理登录限流与匿名调用配额、离线评分分批隔离、资料发布时备份与图同步占用写事务等问题。

## 复跑

在项目根目录使用已安装依赖的环境执行。浏览器依赖与临时库说明见[浏览器回归](../tests/browser/README.md)。教材用例还需在单独运行时将 `HEARTQA_TEST_PROFILE` 设为 `textbooks`。

```sh
python -m pytest -q -rs
python -m benchmarks.retrieval
npm --prefix frontend run build
node --test tests/browser/service.test.mjs
node --test tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs
```
