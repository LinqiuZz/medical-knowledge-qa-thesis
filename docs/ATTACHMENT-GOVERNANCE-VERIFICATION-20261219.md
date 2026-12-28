# 教学附件治理复验

> 推送后记（2026-12-20）：本页 §1 ～ 修复阶段快照中的“未 push / 无新远端 CI”均指写作当时；该修复分支随后已由 lead 快进推送，当前 head、CI 与合并状态以 GitHub PR #45 页面及仓库 Actions 记录为准。

2026-12-20，PR #45 第三轮修复代码提交 `fd8f372095b6f5220ce82ffffbf331224c1d2f1a`（基于 `0557261c`，本地分支 `r3-fix-45`，未 push，因此没有该提交的远端 CI 结果）。Windows、Python 3.12.7、临时 SQLite 与附件目录。关闭 Neo4j 和外部模型调用。

| 核验 | 命令 | 结果 |
|---|---|---|
| 附件、HTTP 与账号 | `python -m pytest -q -rs --tb=short tests/test_attachment_governance.py tests/test_http_boundaries.py tests/test_accounts.py` | 49 通过，50.10 秒 |
| 附件治理（含新增 PDF 阻塞回归） | `python -m pytest -q -rs tests/test_attachment_governance.py` | 26 通过，23.08 秒 |
| 全量 | `python -m pytest -q -rs --tb=short` | 983 通过、25 跳过、0 失败，453.14 秒 |
| PDF 硬中断探针 | `python runtime/tmp-r3/pr-45/pdf_interrupt_probe.py`（真实慢速单页 PDF，800/1000 个 `Tj` 长字符串） | 修复前 0.3 s 超时→5.047 s 才 408；修复后 0.344 s 返回 408，0.6 s 时槽/配额/临时目录均空；真实 TCP 断开 0.8 s 后已释放（修复前 5.906 s），后续上传 200 |
| 浏览器 | `node --test tests/browser/attachments.test.cjs` | 本轮未复跑：worktree 无 Playwright/node_modules；沿用 `53ccd7a` 记录的 Chromium 2 通过，截图未改 |
| 远端 | [GitHub Actions 50494162669](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/runs/50494162669) | 上一代码 head `0557261c` 的 `tests` 与 `secret-scan` 成功；本轮修复提交未 push，无新 CI |

全量跳过为 21 项需要独立 Neo4j、1 项缺 ONNX、1 项缺本机 E2.1-R2 产物、2 项缺私有冻结 v3 题集或本机知识库。

PDF 文字提取现于独立子进程执行：超时或客户端断开时父进程终止并回收子进程，再释放解析槽位、`_INFLIGHT` 配额和临时目录；DOCX、文本与图片在分块或阶段边界协作检查超时与取消。此前 `1664c4a6` 的复验记录（专项 45、全量 979 通过 25 跳过、CI 50445379519）保留在 git 历史中。

问答页使用匿名访客和仓库公开种子数据。修复前使用主线 `80c3faf`，修复后展开附件限制。两种宽度下页面的滚动宽度均等于视口宽度。以下截图为 `53ccd7a` 入仓的前后对照，界面在本轮未改动。

| 视口 | 主线 | 当前实现 |
|---|---|---|
| 1280 × 960 | [问答页](verification/pr45/before-desktop.jpg) | [附件限制](verification/pr45/after-desktop.jpg) |
| 390 × 844 | [问答页](verification/pr45/before-mobile.jpg) | [附件限制](verification/pr45/after-mobile.jpg) |
