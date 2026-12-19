# Issue #42 干净 Windows 环境实测脱敏证据索引

本目录存放 Issue #42 第二阶段在独立干净 Windows 环境下对 `origin/main`（`80c3faf802d1dba7988464b2a1b796968ef6d901`）执行复现与验收的脱敏机器可读结果。仅新增文件，不覆盖任何历史报告。

## 文件清单

- [clean-main-80c3faf.json](clean-main-80c3faf.json)：2026-12-19 实测汇总（含静态交付体检、独立服务 PS 5.1 启动、T01–T07 离线回环端到端实测、全量 `pytest` 通过/跳过分类、浏览器回归、离线评测复跑与未实测后端列表；已去除本机用户名、绝对私有路径、临时口令与令牌）。

## 关联文档与复现命令

- 主交付手册：[docs/DELIVERY-ACCEPTANCE-42.md](../../../docs/DELIVERY-ACCEPTANCE-42.md)
- 论文图表与实验证据对齐：[docs/THESIS-EVIDENCE-ALIGNMENT-42.md](../../../docs/THESIS-EVIDENCE-ALIGNMENT-42.md)
- 实测回执与最终集成复验清单：[docs/CLEAN-ENV-VERIFICATION-42.md](../../../docs/CLEAN-ENV-VERIFICATION-42.md)
- 自动化复现脚本：[benchmarks/repro_acceptance.py](../../repro_acceptance.py)

```powershell
# 在从固定提交导出的干净目录中执行（需 Python 3.12 与 requirements.txt）
.\.venv\Scripts\python.exe benchmarks/repro_acceptance.py audit --root .
.\.venv\Scripts\python.exe benchmarks/repro_acceptance.py verify-live --workdir . --python .\.venv\Scripts\python.exe
.\.venv\Scripts\python.exe -m pytest -q -rs
```
