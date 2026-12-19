# #40 检索快照复测（含响应 JSON 解码）

预注册的[计量协议](../../../docs/RETRIEVAL-SNAPSHOT.md#3-冻结的计量口径)要求从调用 `client.post()` 前计到 `response.json()` 返回。2026-12-18 首测和 2026-12-19 shadow 优化复测实际在解码前停表。两次旧测量均保留；本次重新采集两个实验版本，阈值与样本矩阵保持原协议。

| 主切片 | 基线 | 优化后 | 判据 |
|---|---:|---:|---|
| warm + serial + shadow off，P95 | 89.973 ms | 24.896 ms | 下降 72.33%，通过 |
| 同切片，每请求读库连接 | 16.75 | 1.00 | 下降 94.03%，通过 |
| 优化后 warm + serial，shadow 额外 P95 | off 24.896 ms | on 28.063 ms | 增加 12.72%，通过 |

质量对照摘要 38/38 相同。六个维度的差异明细见[比较结果](comparison.json)。每个版本有 768 条原始计时样本，其中主切片各 96 条。

Codex 在 Windows 本地顺序执行两组 FastAPI TestClient 离线采样。环境、时间戳、语料、题集、脚本摘要及发布状态见 [baseline.json](baseline.json) 和 [after.json](after.json) 的 `manifest`。基线用 [3d701807](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/3d7018073fdaf7deaaad359adc12b4ca27105707) 加[计时修补](timing-only.patch)，只有 benchmark 脚本有未提交改动。优化组用干净的 [d736d35](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/d736d35ade2122c28e92cccf6bcb6a972e5484a5)。两组脚本 SHA-256 一致，协议全文摘要因后补历史说明不同，冻结测量条款相同。

仓库 JSON 保留全部计时、计数、阶段记录和各质量维度摘要，省略质量响应正文与内部合成标识映射的摘要。已用随仓 JSON 重算，并逐字段核对与[比较结果](comparison.json)一致。该矩阵沿用原先的 cold 清理范围，未专门触发业务重试。生产网络和外部模型未参与。

分别从指定基线和优化版本的检出运行 `python -m benchmarks.retrieval_snapshot run --rounds 24 --warmup 3 --seed 30703 --request-snapshot <0 或 1> --output <结果文件>`。使用 `python -m benchmarks.retrieval_snapshot compare --before <基线结果> --after <优化结果> --output <对照文件>` 复算。
