# WebGPU 页面复验

> 推送后记（2026-12-20）：本页 §1 ～ 修复阶段快照中的“未 push / 无新远端 CI”均指写作当时；该修复分支随后已由 lead 快进推送，当前 head、CI 与合并状态以 GitHub PR #63 页面及仓库 Actions 记录为准。

本页记录 PR #63 的 WebGPU 验证证据、修复前后复测与限制。2026-12-20 由本地修复分支 `r3-fix-63` 更新；**新增自动化测试都使用进程内 mock WebGPU，不是真实 GPU 适配器验收。**

## 受测提交

- 受测代码提交：`2d22c5929c3f5292e01e7083ff8339e4c552cb61`（`fix(frontend): 补齐液态玻璃生命周期测试并收紧失败回退`）；父提交为第二轮复审 head `9ce3ed5a7d31c6ae8a34f3e784ae846d549149e5`，主线对照为 `80c3faf`。
- 该提交只存在本地分支 `r3-fix-63`，未 push；其后的 docs 提交只改本页与 `tests/browser/README.md`。除特别说明外，下列命令与计数均在 `2d22c59` 且工作树干净（`git status --short` 为空）时执行。
- 修复前基线为 `9ce3ed5`。旧 CI run [50494052072](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/runs/50494052072) 属于 `9ce3ed5`，不是本页新提交的 CI 结果。

## 自动化复测（2026-12-20，本地）

环境：Windows 11、Python 3.12.7、Node.js v25.6.0、Playwright 1.62.1（仅浏览器回归）。测试服务使用临时 SQLite、临时附件目录与公开教材种子，关闭外部模型调用。

| 核验 | 命令 | 结果 |
|---|---|---|
| Node mock-GPU | `node --test tests/browser/liquid-glass.test.mjs` | **18 通过、0 失败、0 跳过**，约 0.07 秒 |
| 全量 Python | `python -m pytest -q -rs --tb=short -p no:cacheprovider` | **957 通过、25 跳过、0 失败**，125.66 秒 |
| 浏览器回归（手动） | `node --test tests/browser/liquid-glass.test.mjs tests/browser/editor-and-evidence.test.cjs tests/browser/attachments.test.cjs` | **42 项：39 通过、3 跳过、0 失败**，39.40 秒 |

Python 跳过 21 项需要 Neo4j、1 项缺 ONNX、1 项缺本机 E2.1-R2 产物、2 项缺私有冻结 v3 题集或本机知识库。浏览器跳过 2 项需要真实 Neo4j 的对照与 1 项依赖本机教材的原文浏览。

### 本次新增与修复的自动化覆盖

`tests/browser/liquid-glass.test.mjs` 的 18 项测试全部使用进程内 mock WebGPU 设备：`navigator.gpu` 由测试注入，`pushErrorScope`/`popErrorScope` 返回的校验错误也由测试注入，不连接真实适配器。覆盖：

- 着色器编译信息含 `error` 时静默 noop：不排帧、不调用 `onReady`/`onFallback`、销毁 device；只有 `warning` 时正常挂载。
- `setPaused(true/false)`、`document.hidden`/`visibilitychange`、`IntersectionObserver` 离屏/回屏：取消与恢复单帧，不重复排帧。
- `device.lost`（既有）与 submit 失败：取消待执行帧、释放 buffer/device 各一次、`onFallback` 仅一次。
- 管线校验：`createBuffer`/`createRenderPipeline`/`createBindGroup` 包在 `pushErrorScope('validation')`/`popErrorScope()` 中；返回 `GPUValidationError` 或同步抛错时释放资源并静默 noop（不调用 `onReady`、不排帧），成功路径作用域平衡。
- `render()` 与 `ResizeObserver` 回调中的 `configureSurface()` 抛错不再逃逸：触发 `teardown(true)`、`onFallback` 一次并停止排帧。

修复前复现：同一份 18 项测试在旧实现 `9ce3ed5` 上为 **13 通过、5 失败**（成功路径 error scope 断言 1 项、管线校验回退与同步创建失败 2 项、render 时 configure 逃逸 1 项、ResizeObserver 逃逸 1 项）；旧 8 项测试在故意破坏编译错误、`setPaused`、`visibilitychange`、IntersectionObserver 四个分支的临时副本上仍 **8/8 通过**，而新增测试可分别捕获。修复后 **18/18 通过**；独立 mock-GPU 复测（临时脚本，未入库）8/8 通过。

### 限制

- 无头 Chromium 中 `navigator.gpu` 仍为 `undefined`。本轮没有在真实 NVIDIA 或其他适配器上运行新代码，也没有新的 adapter info 或控制台日志；**不能把 mock 结果当作真实 GPU 验收**。真实驱动下 `GPUValidationError` 的 error scope 行为、设备丢失与 resize 竞态、最终渲染效果仍需作者在真实适配器环境补验并保留日志。
- `liquid-glass.test.mjs` 不依赖浏览器或 Playwright，已在 `.github/workflows/ci.yml` 的 Node 22 步骤运行；浏览器回归仍是本机手动执行（CI 未安装 Chromium）。
- 本地分支未 push，故没有本提交的远端 CI run。
- 本轮规则禁止改 PR 标题/正文/评论；PR 描述可能仍保留旧 head 与旧计数，以本页和修复记录为准。
- Standards P2-2（PR 无关联 Issue）仍待作者处理；旧提交 `db07338..9ce3ed5` 缺少正文属历史，不在本次重写范围。

## 真实 GPU 截图记录（前轮，本轮未复验）

以下截图与前轮观察来自 `80079a0`/`9ce3ed5` 的历史记录，本轮修复提交未重新采集，也没有随附可复核的 adapter info 或控制台日志；只能作为观感对照，不能作为本提交的真实 GPU 验收证据。前轮记录称，用本机 NVIDIA 适配器检查问答页和登录页：两个视口中，每页均有一个进入就绪状态的渲染画布，页面滚动宽度等于视口宽度，未观察到页面脚本异常。

| 页面与视口 | 主线 | 前轮实现 |
|---|---|---|
| 问答 1280 × 960 | [截图](verification/pr63/before-ask-1280.jpg) | [截图](verification/pr63/after-ask-1280.jpg) |
| 问答 390 × 844 | [截图](verification/pr63/before-ask-390.jpg) | [截图](verification/pr63/after-ask-390.jpg) |
| 登录 1280 × 960 | [截图](verification/pr63/before-login-1280.jpg) | [截图](verification/pr63/after-login-1280.jpg) |
| 登录 390 × 844 | [截图](verification/pr63/before-login-390.jpg) | [截图](verification/pr63/after-login-390.jpg) |

本轮浏览器回归仍确认：模拟 WebGPU 回退时问答页不残留指针、主题或动效监听。
