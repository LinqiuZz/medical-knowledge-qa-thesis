# Issue #79 交付报告

## 基线与分支
- Issue: #79（P1，Vue 工作台：百科目录请求失败时仍能翻阅教材和查看独立评测报告）
- 分支: `backend1/79-workbench-fallback`
- 基线: 上游 main `6bd2798f09393f0ab9379b277ae5c68731e1a9e6` 的本地快照 `ab22a1b4cb43377fb83f8b5ddd25a3599b6ba3d3`
- 未修改 `app/*.py` 后端，未修改既有浏览器测试断言。

## 改动文件与要点
- `frontend/src/service.js`
  - `refresh()` 只请求 `/health`，不再把 `/api/wiki` 放入全局初始化 `Promise.all`。
  - 新增 `catalogLoading` / `catalogLoaded` / `catalogError` 与 `loadCatalog(force)` / `ensureCatalog()` / `refreshCatalog()`，百科目录改为按需加载，保留 ticket 防旧响应覆盖与 401 语义。
  - `catalog` / `terms` / `name` 导出及现有消费者保持兼容。
- `frontend/src/App.vue`
  - 依赖百科目录的页面（ask / wiki / network / ecg / history）在挂载时调用 `ensureCatalog()`；books/eval 静态页初始化不请求 `/api/wiki`。
  - 百科目录加载中显示局部提示；失败时在页面内显示明确提示（`#catalog-error`）与重试按钮（`#retry-catalog`），页面组件仍挂载，不显示全局连接错误或白屏。
  - `/health` 失败仍保留原有全局“重新连接”提示与重试；hash 路由、前进后退、静态页挂载路径保持。
- `frontend/src/Admin.vue`
  - 发布、下架、同步后除 `refresh()` 外调用 `refreshCatalog()`，保持管理端操作后的百科目录刷新。
- `frontend/src/Books.vue`
  - 教材/检索失败时清空旧 `data`（并显示准确错误 + 重试按钮 `#retry-books` + 回到目录），保留 URL 查询参数、返回、翻页与常用主题链接。
- `frontend/src/evaluation.js`
  - 切换题集或导入前清空旧渲染结果；内置报告请求失败显示准确错误（含后端 detail 或 HTTP 状态），不再保留上一次报告。
  - 保留 `loadNo` 过期响应保护，并校验 `res.ok`；本机文件导入失败仍显示原有格式错误。
- 未修改 `frontend/src/Ask.vue`、后端及既有浏览器测试文件。
- `app/web/app.js`、`app/web/style.css` 由 `frontend: npm ci && npm run build` 重新生成。
- 新增独立浏览器测试 `tests/browser/wiki-fallback.test.cjs`。

## 逐条验收与结果
1. 仅精确路径 `/api/wiki` 返回 503 时：
   - `/ui/books.html` 点击“心电图”，翻页到 `offset=8`、`offset=16` 仍正常渲染结果、`#next` 存在（桌面 1440×900 + 窄屏 390×844）。
   - `/ui/eval.html?set=bridge` 仍渲染 48 题报告、`#download` 指向 `/api/evaluation/bridge`。
   - 解除拦截后 `/ui#wiki`（及 `/ui#ask`）显示 `#catalog-error` 与 `#retry-catalog`，点击重试后 `/api/wiki` 200 并恢复词条列表。
2. 请求记录（`docs/evidence/issue-79/requests-wiki503.json`）：
   - books 路径仅出现 `/ui/books.html`、`/ui/app.js`、`/ui/style.css`、`/api/auth/me`、`/health`、`/api/textbooks`、`/api/textbooks/search`，无 `/api/wiki`。
   - eval 路径仅出现 `/ui/eval.html`、`/ui/app.js`、`/ui/style.css`、`/api/auth/me`、`/health`、`/api/evaluation/bridge`，无 `/api/wiki`。
   - `/health` 响应均为 200。
3. 自身失败、旧结果与 401：
   - `/api/textbooks` 503 与 `/api/textbooks/search` 503 分别显示准确 detail，不显示目录/结果，URL 查询参数保留，解除后可重试。
   - `/api/evaluation/bridge-terminal` 503 显示“无法读取内置评测报告：评测报告暂不可用”，隐藏且清空旧报告，切换回 `bridge` 可恢复。
   - `/api/evaluation/mixed` 慢响应晚于切换到 `hpo` 返回时，不覆盖当前 60 题报告与下载链接。
   - 登录会话失效（`/api/textbooks` 401 + 后续 `/api/auth/me` 401）仍跳转到 `/#login`。
4. 横向溢出：桌面 1440×900 与窄屏 390×844 的 books、eval、wiki 提示页均通过 `scrollWidth <= innerWidth`；截图见下。

## 命令与结果
- `cd frontend; npm ci; npm run build`：成功，生成 `app/web/app.js`、`app/web/style.css`。
- `node --test tests/browser/wiki-fallback.test.cjs`：4 passed / 0 failed（桌面、390px、自身失败与过期响应、401）。
- `node --test tests/browser/attachments.test.cjs`：1 passed / 0 failed。
- `node --test tests/browser/editor-and-evidence.test.cjs`：19 passed / 0 failed / 3 skipped（2 项需 Neo4j，1 项需 `HEARTQA_TEST_PROFILE=textbooks`；本次环境未提供 HEARTQA_TEST_PROFILE，使用脚本默认 `full`）。
- `python -m pytest -q tests/test_textbooks.py`：7 passed。
- `python -m pytest -q -rs`：995 passed / 25 skipped / 0 failed（379.63s）。跳过原因为 Neo4j 相关 21 项、本地私有运行产物 3 项、未安装 onnx 1 项。

## 浏览器环境说明
- `npm install --prefix %TEMP%\heartqa-browser-deps --no-package-lock playwright@1.62.1` 成功。
- `node .../playwright/cli.js install chromium` 下载 151.0.7922.34 超时（600s 时约 20%），未完成安装。
- 浏览器用例通过测试支持的 `HEARTQA_CHROMIUM` 指向本机已安装的 `C:\Program Files\Google\Chrome\Application\chrome.exe` 运行；均使用 Playwright 驱动真实 Chromium 内核浏览器。
- 未验证项：Playwright 自带 Chromium 二进制下的同一测试运行（受下载网络限制）。

## 截图与证据
- `docs/evidence/issue-79/desktop-books-wiki503.png`
- `docs/evidence/issue-79/desktop-books-page8.png`
- `docs/evidence/issue-79/desktop-eval-wiki503.png`
- `docs/evidence/issue-79/desktop-ask-wiki503.png`
- `docs/evidence/issue-79/desktop-wiki-wiki503.png`
- `docs/evidence/issue-79/desktop-wiki-recovered.png`
- `docs/evidence/issue-79/desktop-books-shelf-error.png`
- `docs/evidence/issue-79/desktop-eval-report-error.png`
- `docs/evidence/issue-79/narrow-books-wiki503.png`
- `docs/evidence/issue-79/narrow-eval-wiki503.png`
- `docs/evidence/issue-79/narrow-wiki-wiki503.png`
- `docs/evidence/issue-79/requests-wiki503.json`