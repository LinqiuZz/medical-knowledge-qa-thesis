# Open RN 教材语料

2026-12-15 从美国国家医学图书馆 [NLM LitArch 开放档案](https://www.ncbi.nlm.nih.gov/sites/books/NBK554846/) 获取。著者为 Open Resources for Nursing (Open RN)，主编 Kimberly Ernstmeyer、Elizabeth Christman，出版方 Chippewa Valley Technical College。六本教材采用 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)，每个入库章节均在 BITS XML 核对书号、章号及许可。以下链接可直达 [Open RN 系列](https://www.ncbi.nlm.nih.gov/books/NBK590025/) 的对应版本。原始档案 URL 和每章 XML 的 SHA-256 见 [index.json](index.json)。

| 书名与原版 | 年份 | 章 | 可检索原段 | 中文知识点 | 关系 |
|---|---:|---:|---:|---:|---:|
| 进阶护理技能 · [Nursing Advanced Skills](https://www.ncbi.nlm.nih.gov/books/NBK594492/) | 2023 | 7 | 614 | 17 | 28 |
| 护理技能 · [Nursing Skills, 2nd ed.](https://www.ncbi.nlm.nih.gov/books/NBK596735/) | 2023 | 23 | 1,722 | 7 | 12 |
| 医学术语 · [Medical Terminology, 2nd ed.](https://www.ncbi.nlm.nih.gov/books/NBK607454/) | 2024 | 17 | 1,747 | 11 | 15 |
| 健康问题与疾病护理 · [Health Alterations](https://www.ncbi.nlm.nih.gov/books/NBK613078/) | 2024 | 12 | 4,104 | 14 | 21 |
| 基础护理 · [Nursing Fundamentals, 2nd ed.](https://www.ncbi.nlm.nih.gov/books/NBK610815/) | 2024 | 19 | 1,633 | 9 | 12 |
| 健康促进护理 · [Nursing Health Promotion](https://www.ncbi.nlm.nih.gov/books/NBK615319/) | 2025 | 20 | 3,755 | 9 | 11 |
| 合计 | | 98 | 13,575 | 67 | 99 |

## 加工说明

- 从 BITS 正文和列表提取英文段落，统一空白，按归一化文字跨书去重。保留章节、标题、节号、锚点及筛选时生成的本地段号。段号可能不连续，不能当作出版页码或出版社提供的段号。图表、附件、答案册、部分练习、过短或过长的段落、图片许可文字不在这份节选内。原文中的图号、脚注序号可能保留，核对时以在线原书为准。
- 医学术语第九章在肺循环含氧状态的表述上存在冲突。本版隔离该章本地候选段 13、16，未纳入检索、中文摘要或图谱。参见[原章](https://www.ncbi.nlm.nih.gov/books/NBK607442/)与 [NHLBI 血流说明](https://www.nhlbi.nih.gov/health/heart/blood-flow)。其余原文也未经逐段临床审校。
- 中文书名、章节标题、术语检索词、知识点摘要与关系为本项目整理，未获出版方背书。问答引用限已发布的教学条目。教材库提供更广的本地阅读范围，不将所有原文直接作为诊疗回答或训练数据。使用或分发节选时请一并保留本文件、出版信息、许可、来源和修改说明。

## 文件与复核

- `body.jsonl.gz` 以只读文本存储。每行依次为书号、章号、本地段号、节号、小节标题、锚点及正文。`index.json` 记录解压后文本的 SHA-256。
- `titles.json` 为中文目录，`terms.json` 为中英文词项对照，`points.json` 保存新增实体和 67 个知识点的出处、中文摘要和有向关系。原文由程序按书号、章号、本地段号读取。现有实体沿用图谱 ID。
- 使用 `python -m benchmarks.textbook_corpus` 校验本地包。若需逐章重建，按 `index.json` 的 archive 下载对应档案，将每本书的 .nxml 文件置于同一输入目录下以书号命名的子目录。执行 `python -m benchmarks.textbook_corpus --inputs <输入目录>`，校对原始 XML、章数、许可和正文。仅在有意生成新快照时追加 `--build`，更新语料后必须重新核对知识点和段号，不要用新文件覆盖已发布的版本。
- 默认配置为 `ECG_SEED_PROFILE=textbooks`。教材检索以对应来源的首版发布记录为准。下架或发布替代版本后，旧的整书索引不再向用户返回，重启不会自动复活旧版。替换原书需重新固定完整版本和出处。
