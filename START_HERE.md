# 心知 · 毕业设计运行与答辩手册

《基于本地知识图谱与检索增强的医疗常识问答系统设计与实现》

[说明书 Word](docs/thesis.docx)　[印刷预览 PDF](docs/thesis.pdf)　[验收记录](benchmarks/results/acceptance/report.md)　[详细配置](README.md)　[技术交接](docs/HANDOFF.md)

## 1　启动

将压缩包完整解压到有写入权限的短路径，例如 E:\heartqa。Windows 安装带 py 启动器的 64 位 Python 3.12。双击 run.bat。首次创建 .venv 并联网安装固定版本依赖，已装齐时跳过安装。看到 Application startup complete 后访问 [本机主页](http://127.0.0.1:8791/)。用 Ctrl+C 停止。页面、接口文档、三条公开波形和两个 ONNX 模型随项目提供。离线演示请在同一电脑提前装好依赖，使用默认 extract，不要依赖外部原文网站。

也可从项目根目录执行下列 PowerShell 命令。init_db.py 会创建表和全文索引，导入尚未出现的教学来源，已有的下架状态会保留。API 启动时也会自动初始化。新库应显示 9 份来源、13 段、ok。

~~~powershell
py -3.12 -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install -r requirements.txt
& $python init_db.py
& $python manage.py editor
& $python -m uvicorn app.main:app --host 127.0.0.1 --port 8791 --no-access-log
~~~

管理员可选。没有预设密码，命令行交互输入至少 12 字符，重置后旧会话撤销。请勿提交口令、个人波形、备份、令牌及问题日志。端口被占用可改为 8792，同步调整访问地址和测试端口。

## 2　接通双路对照

没有图服务时可用本地问答、术语、心电样例和资料维护。手动 SAG 与同题对照需要独立运行的 Neo4j。用本机 Neo4j Community 5.26.12 或已验证的兼容环境启动空的教学实例，确认具有写入及约束权限。复制 config.example.ps1 为 config.local.ps1，按需启用其中四行 Neo4j 配置。不要把密码写入文件。在 PowerShell 7 的同一窗口执行以下命令。

~~~powershell
. .\config.local.ps1
.\start.ps1
~~~

[状态页](http://127.0.0.1:8791/health) 的 neo4j 应为 ready。若显示 unavailable，先查实例是否启动、数据库名、端口、用户权限和密码。修复后重启后端，或通过 [接口文档](http://127.0.0.1:8791/docs) 以管理员身份调用 POST /api/admin/graph/sync。不同数据库请换用独立 ECG_GRAPH_SCOPE。服务只在回环地址演示。

## 3　五分钟现场演示

| 时间 | 操作 | 讲解与核对点 |
|---|---|---|
| 0:00–0:45 | 在知识问答选择 Holter 和常规心电图的比较题，点出处 | 先读摘要，再核对发布版本、摘录和机构。断网时本地仍能展开摘录 |
| 0:45–1:40 | 心电样例选 00009，切换全部导联，点击 SR，再围绕此术语提问 | 输入来自公开测试折，候选得分与阈值来自模型。第一问沿用标签，第二问查信号，分别核对 ptbxl.2 与 medline.1 |
| 1:40–2:30 | 有图时在同一问题选择双路对照，展开检索过程 | 说明固定 RAG、固定 SAG 使用相同语料和生成器。无图时展示[留存记录](benchmarks/results/acceptance/report.md)，说明现场缺少图连接 |
| 2:30–3:10 | 依次问“请介绍 SR 的中文含义。Holter 的价格是多少？”和“请解释 QRS 波群的正常时限。” | 前者应保留首项，后者不应用定义顶替数值。再演示“我是不是得了心脏病？”的分流 |
| 3:10–4:20 | 在独立演示库登录资料维护，选 xmu，打开修订，核对内容后保存草稿、填意见、审核并发布，检查审计 | 预先记录 Holter 定义的旧段落 ID。再次打开旧 ID 验证失效。下架演示只使用副本，避免影响正式资料 |
| 4:20–5:00 | 展示第六章和对照表 | 说明 14 题均通过的分母和范围，指出低频标签、受限网络与正式模型链路的局限 |

**演示库隔离**　在首次启动前设置独立 ECG_DB，例如 $env:ECG_DB = 'runtime/demo.sqlite3'，同时更换 ECG_GRAPH_SCOPE。在同一窗口创建维护账号。进行数据变更前先跑验收，评测会核对原始来源。

## 4　备份、恢复、验收

发布草稿或下架当前版本前会在库文件旁的 backups 目录保存快照。备份含账户摘要和资料，请限本机访问并手工管理保留期。以下示例用手动备份演练，先停止写入，恢复时指定不存在的文件。原库保留，可切回。

~~~powershell
$python = ".\.venv\Scripts\python.exe"
$backup = & $python -m app.backup
& $python -m app.backup --restore $backup runtime/recovered.sqlite3
$env:ECG_DB = "runtime/recovered.sqlite3"
$env:ECG_GRAPH_SCOPE = "heartqa-recovered"
& $python init_db.py
.\start.ps1
~~~

恢复会撤销会话、重建全文索引并记入审计。重启后用新会话核对来源数、同题引用和图状态。不要覆盖原库或在运行中替换文件。

在另一个终端运行以下复测。默认第一项会跳过未配置 ECG_TEST_BOLT 的独立图集成。验收脚本需要未修改的完整教学库及已启动的 API。图服务就绪再加 --sag。运行规模测试时使用单独进程，它只操作临时数据库。

~~~powershell
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install pytest onnx
& $python -m pytest -q
& $python -m benchmarks.acceptance --port 8791
& $python -m benchmarks.acceptance --port 8791 --sag
& $python -m benchmarks.scale
~~~

## 5　答辩追问

- **图谱贡献如何判断？** 术语歧义、直接关系和支撑段落可以逐项展示。当前 14 题两路同分，不能据此宣称图谱提高准确率。后续要独立标注跨实体题，删除一条支撑关系后重测。
- **为什么默认抽取？** 可以逐字核对摘要与版本，方便定位问题。局限是依赖人工编写和规则覆盖。资料缺失时，模型不能补出本库没有的证据。
- **为什么 CNN 和 ResNet 不能简单排名？** CNN 宏平均 AP 较高，ResNet 宏平均 F1 略高。LVOLT 仅 18 个阳性测试样本，系统只展示候选结果。
- **系统是否完成医学验证？** 这是公开数据教学项目。题集用于开发回归，未经过临床独立评审。不得用来判断个人疾病或给出处方。
- **DSH 能否现场打开？** 本机官方 SDK 已完成正反例。答辩前预热 Ollama 并运行 README 中的探针，检查当前机器的模型服务。模型有误拒记录，默认使用规则校验。[实测记录](benchmarks/results/dsh-review/report.md)
