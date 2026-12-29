# 发布一致性独立复验（2026-12-29）

[工单 #36](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/36) 在 [PR #44](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/44) 合入时缺少独立图数据库。此次在主线 `b566cccb619d96aaf530bd7de4acb8fcccd571b5` 上复验。历史报告保持原样。

## 结果

| 验收范围 | 通过 | 失败 | 跳过 |
| --- | ---: | ---: | ---: |
| 来源合同、发布一致性、问答审计、后端四个测试文件 | 145 | 0 | 0 |
| Chromium 真实两路和三路对照 | 2 | 0 | 0 |

四个文件覆盖原先依赖 Bolt 的 22 项（问答审计 20、后端 1、批量发布 1）。这 22 项已包含在 145 项内。浏览器另查图谱健康状态、分路子答、引用、耗时及三路对照的混合链路。全量回归 2988 通过、0 失败、5 跳过，耗时 248.06 秒。跳过项为 Torch、ONNX 缺失各一项，以及本地 JEV、v3 评测材料缺失三项。专项结果不与全量相加。CI 见 [PR #130](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/pull/130)。

## 复测步骤

Windows，Python 3.12.7，Neo4j Community 5.26.12，OpenJDK 21.0.11。使用空数据目录、回环地址、独立 Bolt 端口和临时账号口令。未复制原库数据。测试自行创建临时 SQLite 和图谱命名空间。

1. 准备项目依赖和独立 Neo4j 实例。仅在测试进程中指定 ECG_TEST_BOLT、NEO4J_USER 和 NEO4J_PASSWORD。清除继承的 NEO4J_URI、云模型配置和正式库路径。检查测试用户可连接临时实例。
2. 为浏览器指定 HEARTQA_PYTHON、NODE_PATH（包含 Playwright）及 HEARTQA_CHROMIUM。在仓库根目录执行下列命令，检查跳过数和退出码。
3. 全部测试完成后停止临时实例。复测应重新使用空数据目录，避免上次运行的图谱数据影响结果。

```powershell
python -m pytest -q -rs tests/test_source_contract.py tests/test_publication_consistency.py tests/test_audit_qa.py tests/test_backend.py
node --test --test-name-pattern="live Neo4j|three-way comparison" tests/browser/editor-and-evidence.test.cjs
python -m pytest -q -rs
```

## 版本与恢复边界

- [真实发布测试](../tests/test_publication_consistency.py#L1876) 先同步已发布文章，审批并批量发布一个合成来源。新建数为 1，Neo4j 状态为 ready，expected 与 synced 相等，missing 为空。[可用性计算](../app/publication.py#L353) 从 SQLite 当前发布集取版本 ID，[图谱查询](../app/graph.py#L150) 按命名空间和这些 ID 读取实际版本，再求集合差。该结果只证明当前版本齐备，不能据此推断历史节点已物理删除。
- [故障注入](../tests/test_publication_consistency.py#L632) 使用模拟图谱和合成向量。备份、图同步、图版本核验或 SQLite 提交失败时检查旧版本可读。向量刷新失败时新版本已提交，向量状态为 partial 或 stale，重建后恢复 ready。未在真实图数据库制造宕机，也未调用付费向量服务。
- [管理员接口测试](../tests/test_publication_consistency.py#L1530) 检查单篇与批量发布、重放幂等、并发读写及撤回后引用失效。上述结果仅覆盖测试夹具，不代表正式库已迁移或完成生产恢复演练。
