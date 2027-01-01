# 非 HPO 来源审核清单

对应 #13。执行 python -m benchmarks.source_review_inventory 在临时数据库加载 textbooks 种子库。输出只用于本地复核。rows 中的 source、revision、ordinal 联合定位已发布段落，digest 绑定文章内容，edges 按原顺序保留主语、谓词和宾语。审核者通过原始登记流程核对授权、版本、位置和责任记录。清单不授予发布权限。

基线 e7911d8。与 python -m benchmarks.source_coverage 的库摘要一致，非 HPO 115 个来源、249 段、327 条段内关系记录。摘录含汉字 88 段，其中 85 段来源以 zh_ 开头，其余来自 xmu、nhsa、btch。另有 161 段仅摘要含汉字。只检测汉字出现，不推断作者、语言、专业性、版权或审阅状态。

249 段均为 no_contract，按精确版本审核通过的独立原文单元和独立关系单元均为 0。不能把缺登记当作已批准或已拒绝。只有通过预检且能回溯原位置的段落才按 unit_key 去重，关系按原位置和有向三元组去重。cross_source_edges 仅报告通过审核且来自至少两个来源的同向关系。未改变线上门禁、索引或种子数据。
