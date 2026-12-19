# WebGPU 页面复验

2026-12-19，PR #63 实现提交 `c8be05256ff036b1e4b405fdeb36e411989bdb56`。主线对照为 `80c3faf`。Windows、Python 3.12.7、Node 25.6.0、Playwright Chromium 151.0.7922.34。测试服务使用临时 SQLite、临时附件目录与公开教材种子，关闭外部模型调用。

| 核验 | 命令 | 结果 |
|---|---|---|
| 全量 | `python -m pytest -q -rs --tb=short` | 957 通过、25 跳过、0 失败，108.66 秒 |
| 浏览器 | `node --test tests/browser/liquid-glass.test.mjs tests/browser/attachments.test.cjs tests/browser/editor-and-evidence.test.cjs` | 27 通过、3 跳过、0 失败，40.01 秒 |
| 远端 | [GitHub Actions 50461204449](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/actions/runs/50461204449) | 当前实现提交的 CI 成功 |

Python 跳过 21 项需要 Neo4j、1 项缺 ONNX、1 项缺本机 E2.1-R2 产物、2 项缺私有冻结 v3 题集或本机知识库。浏览器跳过 2 项需要真实 Neo4j 的对照与 1 项依赖本机教材的原文浏览。

用本机 NVIDIA 适配器检查问答页和登录页。两个视口中，每页均有一个进入就绪状态的渲染画布，页面滚动宽度等于视口宽度，未观察到页面脚本异常。模拟 WebGPU 回退的浏览器测试确认问答页不残留指针、主题或动效监听。

| 页面与视口 | 主线 | 当前实现 |
|---|---|---|
| 问答 1280 × 960 | [截图](verification/pr63/before-ask-1280.jpg) | [截图](verification/pr63/after-ask-1280.jpg) |
| 问答 390 × 844 | [截图](verification/pr63/before-ask-390.jpg) | [截图](verification/pr63/after-ask-390.jpg) |
| 登录 1280 × 960 | [截图](verification/pr63/before-login-1280.jpg) | [截图](verification/pr63/after-login-1280.jpg) |
| 登录 390 × 844 | [截图](verification/pr63/before-login-390.jpg) | [截图](verification/pr63/after-login-390.jpg) |
