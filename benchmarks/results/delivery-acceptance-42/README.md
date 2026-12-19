# Issue #42 干净 Windows 环境实测脱敏证据索引

本目录保存 Issue #42 第二阶段对 [`origin/main` 基线 `80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901) 执行的独立干净 Windows 环境复现与验收。

## 文件清单

- [clean-main-80c3faf.json](clean-main-80c3faf.json) 是 2026-12-19 的脱敏运行清单和回执，记录受测提交、环境、七模块回环、单元及浏览器测试与未实测项。Git 中原文件的 SHA-256 为 `2bf3d241550a2b593981546179b7032b757ebee2ccf9be276a1a9f39e08a434f`。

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
