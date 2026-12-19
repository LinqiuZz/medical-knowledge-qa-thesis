# 教学附件治理复验

2026-12-19，PR #45 实现提交 `1664c4a6e903e6a9c09a72f47ff7cee9827db3da`。Windows、Python 3.12.7、临时 SQLite 与附件目录。关闭 Neo4j 和外部模型调用。

| 核验 | 命令 | 结果 |
|---|---|---|
| 附件、HTTP 与账号 | `python -m pytest -q -rs --tb=short tests/test_attachment_governance.py tests/test_http_boundaries.py tests/test_accounts.py` | 45 通过 |
| 全量 | `python -m pytest -q -rs --tb=short` | 979 通过、25 跳过、0 失败，111.21 秒 |
| 浏览器 | `node --test tests/browser/attachments.test.cjs` | Chromium 2 通过，覆盖上传、附件参考、提交清空、限制与到期展示、损坏文件提示及窄屏布局 |
| 远端 | [GitHub Actions 50445379519](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/runs/50445379519) | 实现提交的 `tests` 与 `secret-scan` 均成功 |

全量跳过为 21 项需要独立 Neo4j、1 项缺 ONNX、1 项缺本机 E2.1-R2 产物、2 项缺私有冻结 v3 题集或本机知识库。

问答页使用匿名访客和仓库公开种子数据。修复前使用主线 `80c3faf`，修复后展开附件限制。两种宽度下页面的滚动宽度均等于视口宽度。

| 视口 | 主线 | 当前实现 |
|---|---|---|
| 1280 × 960 | [问答页](verification/pr45/before-desktop.jpg) | [附件限制](verification/pr45/after-desktop.jpg) |
| 390 × 844 | [问答页](verification/pr45/before-mobile.jpg) | [附件限制](verification/pr45/after-mobile.jpg) |
