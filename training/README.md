# 心电分类与中文问答模型

## 心电信号模型

输入是 100 Hz、10 秒、单位为 mV 的十二导联原始波形。默认模型是四层一维 CNN，另有带短接分支的 1D ResNet 对照。二者使用相同输入、官方患者划分、三个输出标签、训练轮数和验证方法。ONNX Runtime 在 CPU 上运行，API 不依赖训练 GPU。

使用 PTB-XL 1.0.3 的全部 21,799 条记录和 18,869 名患者。折 1–8 共 17,418 条用于训练，折 9 共 2,183 条用于选轮次和阈值，折 10 共 2,198 条用于测试。代码逐患者检查各折互斥，并逐条校验采样率、导联顺序、单位和增益。NORM、SR、LVOLT 采用 SCP 代码是否出现的多标签口径，包括标注字典内数值为 0 的代码。这是三个预选标签上的教学任务。[PhysioNet 数据、原论文及许可](https://physionet.org/content/ptb-xl/1.0.3/)

各模型训练 10 轮，以验证集宏平均 AP 选择权重，再分别以验证集 F1 选择各标签阈值。最终比较导出的 ONNX Runtime 输出与 CPU PyTorch 输出，测试成绩直接来自 ONNX Runtime。AP 采用 average_precision_score 计算。

| 模型 | 测试宏平均 AP | 测试宏平均 AUROC | 测试宏平均 F1 |
|---|---:|---:|---:|
| 1D CNN，接口默认 | 0.692 | 0.917 | 0.648 |
| 1D ResNet，可切换 | 0.660 | 0.917 | 0.652 |

| CNN 标签 | 测试正例 | AP | F1 |
|---|---:|---:|---:|
| NORM | 963 | 0.905 | 0.840 |
| SR | 1,674 | 0.945 | 0.913 |
| LVOLT | 18 | 0.225 | 0.192 |

LVOLT 的测试正例少，按已选阈值识别这一标签的效果有限。公开样例用于展示调用链，性能以留出测试折为准。详细结果包含标签阈值、逐类 AUROC 和权重指纹。[CNN 结果](../artifacts/ecg/evaluation.json) · [ResNet 结果](../artifacts/ecg-resnet/evaluation.json)

## 中文带出处问答

基座为 Qwen2.5-0.5B-Instruct，版本 7ae557604adf67be50417f59c2c2f167def9a775。使用 PEFT 训练秩为 8 的 LoRA，目标层为 q_proj 和 v_proj，训练 3 轮。输入包含中文问题和带编号的候选段落，损失只计算助手回答。159 条模板和组合样本覆盖按问题取证、多条引用、无关段落、资料缺失、指代不明以及个人诊疗和紧急求助。训练代码中可查看每个模板和打乱种子。[官方基座](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct)

给微调前后模型相同的 12 道留出问题和相同段落，固定贪心解码。通过要求直接引用的编号和顺序正确、文字与对应摘要逐字相符，或者正确返回预标的缺口和分流状态。未经回退的基座通过 1/12，LoRA 通过 9/12。适配器仍错在一道双引用题、一道歧义题和一道个人用药题。这个小样本衡量的是证据使用和输出格式。在线接口另有整题边界分流、逐子问检索与来源核验。LoRA 输出不合规会回到检索摘要，并记录实际生成器。[逐题原始输出与期望](../artifacts/qa-lora/evaluation.json)

## 运行与复现

仓库附带两个 ONNX 模型和 LoRA 增量权重。仅运行 CNN、ResNet、抽取式问答时，根目录 requirements.txt 已包含所需依赖。需要运行 LoRA 或重训时，在仓库根目录的 Python 3.12 环境执行以下命令。实测在 RTX 3070 Ti 上以 CUDA 训练，PyTorch 的 CUDA 构建按本机驱动选用。

~~~powershell
.\.venv\Scripts\python.exe -m pip install -r training/requirements.txt
~~~

准备与版本匹配的本地 Hugging Face 基座。以下命令把基座文件放入 runtime，下次以本地文件加载。服务进程读取同一 ECG_QA_BASE。

~~~powershell
.\.venv\Scripts\python.exe -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen2.5-0.5B-Instruct',revision='7ae557604adf67be50417f59c2c2f167def9a775',local_dir='runtime/qwen-base',allow_patterns=['config.json','model.safetensors','tokenizer.json','tokenizer_config.json','merges.txt','vocab.json','LICENSE'])"
$env:ECG_QA_BASE = (Resolve-Path runtime/qwen-base).Path
.\start.ps1
~~~

向 POST /api/qa 指定 generator=lora 即可检验 trace.generator。lora_verified 表示原始模型输出通过引用核对。缺基座或运行依赖时返回 HTTP 503。ECG_QA_ADAPTER 可指向其他相同协议的适配器。

如需重训，在仓库根目录运行以下命令。第一个参数是官方发布 ZIP 的路径，也可使用保留相同目录结构的 100 Hz 记录与元数据子集 ZIP。另选输出目录可保留随仓库提供的验收权重。

~~~powershell
.\.venv\Scripts\python.exe training/train_ecg.py D:\datasets\ptb-xl-1.0.3.zip --out runtime/training/cnn
.\.venv\Scripts\python.exe training/train_ecg.py D:\datasets\ptb-xl-1.0.3.zip --architecture resnet --out runtime/training/resnet
.\.venv\Scripts\python.exe -m training.train_qa --base $env:ECG_QA_BASE --out runtime/training/qa-lora
~~~

