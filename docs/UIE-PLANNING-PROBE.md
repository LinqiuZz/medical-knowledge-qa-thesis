# UIE 中文语义规划离线探针

本实验只验证 #156 的第一阶段。固定 [PaddleNLP 2.8.1 UIE 资源清单](https://github.com/PaddlePaddle/PaddleNLP/blob/v2.8.1/paddlenlp/taskflow/information_extraction.py)，用动态图 UIE 和 ErnieTokenizer 做 CPU 推理。未拟合参数、未修改应用入口，不接收外部问题或患者资料。模型输出仅供开发集分析。

## 复现

在仓库根目录使用独立的 Python 3.12 环境，避免覆盖应用的 NumPy。以下为 Linux 示例。原生 Paddle 推理无须 ONNX 导出组件。三个模型目录放在仓库外，避免把权重或缓存提交到 Git。

~~~bash
uv venv --python 3.12 ../uie-env
printf 'paddle2onnx\nonnxoptimizer\n' > ../uie-skip.txt
uv pip install --python ../uie-env/bin/python --excludes ../uie-skip.txt \
  paddlepaddle==3.2.2 paddlenlp==2.8.1 aistudio-sdk==0.1.3 'setuptools<81' \
  'pip<26' numpy==1.26.4 huggingface-hub==0.25.2 datasets==2.21.0 pyarrow==17.0.0
~~~

从官方清单下载。资源前缀为 https://bj.bcebos.com/paddlenlp/taskflow/information_extraction/ ，下表列出子目录。每个模型还需复制 uie_base 下的 vocab.txt、tokenizer_config.json 和 special_tokens_map.json。只加载通过内置 SHA-256 校验的五个文件，不使用其他目录中的配置。

|本地目录|model_state.pdparams 所在目录|config.json 所在目录|
|---|---|---|
|uie-nano|uie_nano_v1.1|uie_nano|
|uie-mini|uie_mini_v1.1|uie_mini|
|uie-medical-base|uie_medical_base_v0.2|uie_base|

~~~bash
export HF_HUB_OFFLINE=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
out=$(mktemp -d)
for name in uie-nano uie-mini uie-medical-base; do
  ../uie-env/bin/python benchmarks/uie_probe.py "../$name" > "$out/$name.json" || exit 1
done
# 下面两条使用原项目 Python 环境
python -m benchmarks.uie_binding "$out"/*.json
python -m pytest -q tests/test_uie_probe.py tests/test_plan_contract.py tests/test_qualification_shadow.py tests/test_path_shortlist.py
~~~

## 计分边界

- 20 道自编题与已有 12 道口语题分开报告。20 题中“主体”指检索起点，反向问法用显式对象作起点。属性、否定词和指代词以登记文本匹配。分类只接受提示中完整的选项。关系仅统计是否输出。控制句单列检查人名和时间。
- 每个问题批量处理各字段。起止概率均大于 0.5 才配对。扩展主体合并九种提示的原文跨度，同跨度去重。contains 允许多个提及，single_exact 要求只有一个正确结果。提示在开发中调整过，数据没有独立性。
- 本地基线只考察 entity_roles.scope 的唯一目标。绑定实验固定本地主体，只有多个本地目标时才尝试用唯一的高置信 UIE 交集选取一个。要求原文区间、角色、实体与本地一致，排除项不参与，歧义仍回退。0.80 用于起止概率乘积，未经校准。模型和问题身份字段用于防止错配，不构成外部报告真实性证明。
- 口语实验另比较 path_shortlist 的首提及基线和图谱约束。图谱约束只用于已知多跳问题，要求候选与首个锚点一致且菜单中存在至少两跳的正向路径。它不验证具体关系的语义。输出仅为离线候选建议，不能用来丢弃比较、并列等真实多目标问题的其他主体。
- 模型未给出字段不表示不存在否定、回指或额外约束。禁止据此放行证据。主体命中不等同于完整规划或问答通过。跨句先行词绑定、云端对照、方向判别、独立留出和生产性能仍需单独核验。
