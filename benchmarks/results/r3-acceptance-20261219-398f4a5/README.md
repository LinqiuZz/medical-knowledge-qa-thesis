# #25 R3 最终集成候选验收（修复后复测）

2026-12-19 07:47:51 UTC，Codex 在干净 Windows 检出完成复测。基线为 [`80c3faf`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/80c3faf802d1dba7988464b2a1b796968ef6d901)，候选和执行提交均为 [`398f4a5`](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/commit/398f4a55f1cac68f000b68fdaefe20bb1af9b18b)。环境为 Windows 11、Python 3.12.7、SQLite 3.45.3，完整依赖版本和开关记录于 `freeze`。

**322/322 项检查通过，失败 0 项。** 五个公开固定案例核对了正式输出、契约、单次与流式入口以及 shadow 开关。预算探针通过，基线与候选各臂的外部请求尝试均为 0。私有历史回放因未提供 `--runtime-root` 标为未核验。

- [机器可读验收回执](summary.json) SHA-256 为 `f3bd8f6c3c06e5f826c3eca6b9ae1e678f95ef95d7eb95d906b6c0982f55fce1`。归档时移除临时工作目录字段。
- [公开冻结夹具](../../fixtures/r3-acceptance-20261218.json) 与 [验收脚本](../../r3_acceptance.py)。夹具、语料、种子库与脚本摘要记录在回执中。
- [历史 #21 回执](../r3-acceptance-20261218/summary.json) 对应另一组基线和候选，保留供历史追溯。

在候选提交的干净检出运行。缺省候选取执行时的 HEAD。

```powershell
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
python -m benchmarks.r3_acceptance --out runtime/r3-acceptance-398f4a5-recheck.json
```
