# Issue #34 / PR #45 复验记录（2026-12-21）

仅使用本地工作树与本地快照，未调用远端 GitHub API/gh CLI，也未执行 fetch/pull/push。

- 基线：本地 `pr/45` 快照 `d6fa445a85855bb68f94d4f130252b02c1b8941a`（对应 PR #45 声称的 head `401aced310d4cf599bbcf518f48ed938f765b680`，叠加于本地 main 快照 `ab22a1b` / `6bd2798`）
- 环境：Windows、Python 3.14.6、Node v24.19.0、npm 11.17.0；无 Neo4j、无云密钥，测试仅使用临时 SQLite/附件目录与合成文件
- 说明：环境最初缺少 `requirements.txt` 声明的 `pypdf`，专项测试前安装了 `pypdf==7.4.0`；未使用真实模型或外部供应商

## 复验发现与最小修复

1. `app/attachments.py::save` 在未支持扩展名、上传频率拒绝、初始存储配额拒绝等提前返回路径上没有关闭 `UploadFile`（跨过内部 `try/finally`），可能遗留 multipart 临时文件句柄。
   修复：将 `save` 主体纳入最外层 `try/finally`，所有退出路径均 `await upload.close()`。
2. `app/attachments.py::_env_float` 接受 `nan/inf/-inf`。`HEARTQA_ATTACHMENT_CLEANUP_INTERVAL=inf` 会让后台 `AttachmentCleaner` 线程在 `Event.wait` 抛出 `OverflowError` 后退出；`nan` 会被夹到最小值而非回退默认值。
   修复：非有限数回退默认值。

新增回归测试：`tests/test_attachment_gap_regressions.py`（4 项），覆盖提前拒绝关闭句柄、非有限配置回退及后台清理存活、跨账号/处理中/过期附件不能进入 meta/file/QA/stream/compare、原始字节与每用户文件数精确边界及重复清理幂等。

## 命令结果

| 项目 | 命令 | 结果 |
|---|---|---|
| 专项（PR 测试 + 新增回归） | `python -m pytest -q tests/test_attachment_governance.py tests/test_http_boundaries.py tests/test_accounts.py tests/test_attachment_gap_regressions.py` | 53 通过 |
| 全量 | `python -m pytest -q -rs` | 987 通过，25 跳过，0 失败（363.29 s） |
| 浏览器（本机 Chrome 作为 `HEARTQA_CHROMIUM`） | `node --test tests/browser/attachments.test.cjs` | 2 通过 |
| 独立探针 | 临时目录合成上传 + TestClient 并发探针（脱敏摘要见下） | 全部断言通过 |

全量 25 项跳过：21 项需要独立 Neo4j；1 项缺本机 E2.1-R2 产物；2 项缺私有冻结 v3 题集或本机知识库；1 项缺 `onnx` 模块。

## 独立探针脱敏摘要（峰值资源与处理耗时）

- 并发上限与隔离（alice 2×60B、bob 60B、guest 2×60B；单用户/访客池 100B、服务总量 180B）：5 请求并发，3 接受 / 2 拒绝（413），落盘 `alice 60B / bob 60B / guest 60B`，总量 180B，inflight 账本清空。
- 账号隔离：Alice 附件对 Bob/访客的 meta/file/QA/stream/compare 均为 404；删除返回 404。
- 处理中/过期阻断：处理中附件对本人/他账号/访客的 file 与 QA 均 404，本人删除 409、他账号 404；过期后 QA/file 404 且目录已删除。
- 清理与上传/问答并行：24 个过期目录分批清理耗时 1376.4 ms（测试中人为每次删除延迟 40 ms）；同时 4 轮“上传+本地 RAG 问答”全部 200，单轮最大 637.6 ms（含首轮初始化），其余约 85–90 ms；`tracemalloc` 峰值 2,659,960 B（约 2.5 MiB）。
- 失败释放：损坏 PNG 返回 415；inflight 账本为空、解析槽位可立即获取、后续上传 200。