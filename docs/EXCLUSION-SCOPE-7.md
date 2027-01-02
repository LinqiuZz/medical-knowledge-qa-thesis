# 排除问法的主体与引用复测

2027-01-02，基线 `7173cb3`，规划修复 `67f7d69`。使用[开发探针](../benchmarks/exclusion_probe.py)的 12 种句式，把 P 波和 QRS 波群的正向、排除角色各交换一次。题面用于调试，两个实体只覆盖定义问题。原 E2 排除组的[历史汇总](../benchmarks/results/e2-directed-20270101/metrics.json)仍为 7/16，本次没有密封输入，不能推断那 8 道规划、切分或提及失败的恢复数。

| 24 道配对开发题 | 基线 | 修复 |
| --- | ---: | ---: |
| 只产生一个本地子问 | 10 | 24 |
| 单问且本地目标和实际检索目标都正确 | 0 | 24 |
| 单问且所需段落合格 | 6 | 24 |
| 单问、已回答、原文及版本有效、直接引用恰好符合预期 | 6 | 24 |
| 引用越界或校验失败 | 6 | 0 |

基线把 14 道拆成两问，8 道部分回答，6 道多引被排除对象。另有 4 道连写句被澄清。6 道原通过题的本地目标有多余实体，检索时已纠正。修复后新增通过 18 道，原通过退步 0。使用 retrieval100 冻结库、E2 的 SAG2 本地抽取参数、双补查、每子问 K4、全题最多 4 段引用，未调用云模型。未调整证据规则。跨句撤销、隐含纠正和多轮改口仍需验证。

## 排除范围与证据

“不问甲，只问乙”限制回答主体。“请解释为什么是甲而非乙”仍需保留两侧。属性排除单独记录，同一实体可在后文就另一属性被明确提问。完整父级列表若包含被排除的父级，[离线列表核验](../tests/test_parent_qualification.py)不得用截短的正向问句授权整张列表。用合成目录验证时，原问可引证，增加前置或后置排除后，目标和候选段落仍在，结果均为依据不足、零引用。

这里不保证引用段落完全不提其他实体。例如询问子类的普通定义时，现有检索可以引用同时列出父级的定义段。不能把“无需解释某对象”直接推广成“凡提到该词的段落均不可用”。未更改[证据筛选](EVIDENCE_FILTERING.md)和 [#168 的证据资格规则](E2-ATTRIBUTES-168.md)。

## 复算

在修复分支根目录运行，使用同一 Python 3.12 环境。探针先执行所有问题再计分，按题面顺序输出提及、候选、资格与直接引用。基线使用同一探针加载旧版应用。

```bash
out=$(mktemp -d)
python -m benchmarks.exclusion_probe > "$out/after.json"
git worktree add --detach "$out/base" 7173cb3
script="$PWD/benchmarks/exclusion_probe.py"
(cd "$out/base" && PYTHONPATH=. python "$script") > "$out/before.json"
git worktree remove "$out/base"
python -m pytest -q tests/test_exclusion_scope.py tests/test_uie_probe.py tests/test_parent_qualification.py
```

在持有原 E2 材料的环境中，分别检出 `db205de` 与本分支，在同一私有运行目录上执行下列命令，分开保存输出。核对排除组各阶段失败数、原通过题退步、引用及安全分流。两版的检索目标和有序候选可能不同。历史提案与新分句不对应时沿用本地回退。[受控实验](E2-RESPONSE-173.md)的人工输入组不能计作本地规划成绩。含逐题诊断的输出只留本地。

```bash
python -m benchmarks.context_replay --runtime "$E2_RUNTIME" --qualification-audit
python -m benchmarks.response_replay --runtime "$E2_RUNTIME"
```

## 同题 UIE 对照

按[隔离环境说明](UIE-PLANNING-PROBE.md)准备模型。沿用九个主体提示，原文坐标去重，起止概率各大于 0.5。nano、mini、medical-base 分别有 1、0、0 题包含正确主体且唯一，另有 2、2、1 题唯一误选，21、22、23 题未输出。三者均未输出否定词，起止概率乘积达到 0.80 的主体跨度均为零。只计抽取，未将提案送入问答。结果不代表其他实体或提示下的表现。

```bash
export HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for name in uie-nano uie-mini uie-medical-base; do
  ../uie-env/bin/python -m benchmarks.exclusion_probe --model "../$name" > "$out/$name.json" || exit 1
done
python -m benchmarks.exclusion_probe --reports "$out"/uie-*.json
```
