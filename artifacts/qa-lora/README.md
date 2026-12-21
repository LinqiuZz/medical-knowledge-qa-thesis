# 心电科普引用 LoRA

本项目在 Qwen2.5-0.5B-Instruct 上使用 159 条教学样本进行监督微调。适配器依据问题和给定资料选择引文、复制来源摘要或报告无法回答。固定的 12 题对照和模型原始输出见 evaluation.json。本目录含增量权重，加载时使用 adapter_config.json 指定版本的基座。基座及许可见 [Qwen 官方模型卡](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) 和 LICENSE。
