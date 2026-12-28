# #25 主线集成验收 · 2026-12-22

基线 `81c8de4140ba60a8a4d08fbad5d51cff195d544d`，受测代码 `f402e1b10acc52079a31e53c22e4761a16a215ef`。使用 Windows、Python 3.12.7 的干净分离检出，回执在后续提交中补入。复跑时检出受测代码，输出目录放在仓库外。此轮显式指定合入前的 main，保留脚本默认的历史对照基线。

```powershell
python -m benchmarks.r3_acceptance --baseline 81c8de4140ba60a8a4d08fbad5d51cff195d544d --skip-history --out ../public.json
python -m benchmarks.r3_acceptance --baseline 81c8de4140ba60a8a4d08fbad5d51cff195d544d --runtime-root $env:CONTROLLED_RUNTIME --out ../history.json
python -m pytest -q -rs --tb=short
node --test tests/browser/request-lifecycle.test.mjs tests/browser/request-lifecycle-browser.test.cjs
```

- [公开离线](public.json)通过 368/368。[含受控历史](history.json)通过 404/404，包含公开检查。两份摘要仅去除 workdir。历史回放需另备受控输入，耗时不参与一致性判定。
- 全量 pytest 1436 通过、26 跳过。22 项需要 Neo4j，1 项需要 ONNX，3 项需要额外本地评测材料。请求生命周期测试在安装前端依赖并配置 Playwright、Chrome 和项目 Python 后通过 23/23。
- 保留 #49 的历史路由汇总、#50 的统一结算和 #44 的发布恢复。#69 的原始对象跨度与大小写回归迁移到 test_qualification_shadow.py。旧响应缺少影子规划目标时使用子问契约视图恢复目标。
- 未验证真实图数据库的 compare 成功路径或云端模型。预算探针使用模拟传输。
