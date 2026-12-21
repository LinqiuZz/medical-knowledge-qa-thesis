# Issue #13 来源治理报告（profile=zhmix）

- 发布摘要：`0919d902ff1f6fc08f29dc6072d9bc1333139ac478fb7c4c5b25844b478abe80`
- 来源数：2067；原始段落 2140 → 有效独立段落 2140；原始关系 2407 → 有效关系 2407
- 有完整出处与已审核契约的有效段落：0；缺证关系：2407；冲突记录：0

## 来源类型分布

| 类型 | 来源 | 有效独立段落 | 可溯源段落 | 有效关系 | 缺证关系 |
| --- | ---: | ---: | ---: | ---: | ---: |
| unregistered | 2067 | 2140 | 0 | 2407 | 2407 |

## 非 HPO 中文资料覆盖（单列）

- 来源 109，有效独立段落 182，其中契约可溯源 0，有效关系 228，缺证关系 228。
- HPO 投影另计：来源 1958，有效段落 1958，有效关系 2179。

## 跨来源示例

非 HPO 中文相关：
- `ECG`（心电图）跨 21 个来源：aha_arr、borders、lit_t、med_elect、med_exercise、med_nuclear、med_stress、med_stress_echo、medline、nhs_ecg、ptbxl、xmu、zh_avb、zh_ecg、zh_flutter、zh_palp、zh_psvt、zh_spect、zh_sss、zh_tread、zh_vt
- `ARR`（心律失常）跨 14 个来源：aha_af、aha_arr、hpo_0001649、hpo_0001662、hpo_0001962、hpo_0005115、hpo_0011675、hpo_0011702、hpo_0031860、ishne_hrs、med_eps、nhlbi_ectopic、zh_atrial、zh_ilr
- `ATRIA`（心房）跨 11 个来源：aha_af、aha_pac、lit_p、med_tr、medline、nhlbi_beat、nhlbi_chambers、nhlbi_flow、zh_chambers、zh_flutter、zh_septal
- `VENT`（心室）跨 11 个来源：aha_arr、aha_fast、aha_pac、lit_t、medline、msd_ecg、nhlbi_beat、nhlbi_chambers、nhlbi_flow、zh_cycle、zh_septal
- `BP`（血压）跨 9 个来源：med_exercise、med_nuclear、med_stress_echo、nhlbi_bp、zh_abpm、zh_htn、zh_pressure、zh_spect、zh_tread

整体前 3：
- `HP_0001028`（血管瘤）跨 23 个来源
- `HP_0031983`（肺胸部影像学异常）跨 23 个来源
- `ECG`（心电图）跨 21 个来源

## 重复导入与门禁一致性（合成样片）

- 首次导入创建 4；重复导入创建 0、跳过 4；有效段落/关系不变=True/True；发布摘要稳定=True。
- 门禁 `synth13_unreviewed`：rejected={'synth13_unreviewed': ('unreviewed',)}，source_published=False，answerable=False。
- 门禁 `synth13_noright`：rejected={'synth13_noright': ('no_publication_right',)}，source_published=False，answerable=False。
- 门禁 `synth13_missing`：rejected={'synth13_missing': ('missing_provenance',)}，source_published=False，answerable=False。
- 门禁 `synth13_conflict`：rejected={'synth13_conflict': ('version_conflict',)}，source_published=True，answerable=False。
