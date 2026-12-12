# 公开心电样例

现提供 00001、00009、06251 三条公开记录。00001 属于官方第 3 折，作为训练折示例。00009 和 06251 属于第 10 折，按元数据顺序分别选取首条带 NORM 和首条带 LVOLT 且无 NORM 的记录。选择依据为数据集标签。三条样例的完整 SCP 标注、折号、原始相对路径和文件 SHA-256 均见 [samples.json](samples.json)。同一数据版本及许可覆盖三个样例。原始标注和本地模型预测在 API 中分开提供。

原始 12 导联波形和头文件来自 [PhysioNet PTB-XL v1.0.3](https://physionet.org/content/ptb-xl/1.0.3/)，记录号 00001，100 Hz，1000 个采样点。原始文件按原样附带，API 将有符号整数幅度换算为 mV、转置为按导联排列的数组。三个标注及数值逐项取自 ptbxl_database.csv 的 scp_codes，作为原始标注展示，数值不要当成模型概率。

Wagner P, Strodthoff N, Bousseljot R, Samek W, Schaeffter T. PTB-XL, a large publicly available electrocardiography dataset (v1.0.3). PhysioNet, 2022. [版本 DOI](https://doi.org/10.13026/kfzx-aw45)。Wagner P et al. PTB-XL, a large publicly available electrocardiography dataset. Scientific Data, 2020. [论文 DOI](https://doi.org/10.1038/s41597-020-0495-6)。Goldberger AL et al. PhysioBank, PhysioToolkit, and PhysioNet. Circulation, 2000. [论文 DOI](https://doi.org/10.1161/01.CIR.101.23.e215)。

许可为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，见同目录 ptbxl-LICENSE.txt。原始数据 [头文件](https://physionet.org/files/ptb-xl/1.0.3/records100/00000/00001_lr.hea) 和 [波形](https://physionet.org/files/ptb-xl/1.0.3/records100/00000/00001_lr.dat)。波形 SHA-256 为 308012fb657e1eea29a86902a8576e2e173594bd16f11ec1f45c7445cec97572。

