# HeartQA 本地观测

本机使用 Windows 11、WSL2 的独立发行版 `HeartQA-Langfuse`、Ubuntu 24.04、Docker Engine 29.1.3、Compose 2.40.3 和 Langfuse 4.99.0。只发布 127.0.0.1 的 3000 端口。PostgreSQL、ClickHouse、Redis、MinIO 和 Worker 在独立的 Compose 网络内。已关闭注册和 Langfuse 遥测，未部署额外的 AI 网关。追踪服务独立于问答系统的模型服务。

## 本机操作

从项目根目录打开 PowerShell。当前已部署，重启电脑后先启动观测，再启动问答。

```powershell
.\langfuse.ps1 start
.\start.ps1
```

启动脚本在后台维持该 WSL 实例。不会添加 Windows 开机任务。已运行的问答服务在下次启动时加载配置。单独运行 run.bat 不读取 config.local.ps1。若启动问答时 Langfuse 不可达，问答仍可使用，恢复观测需要先启动 Langfuse 再重启问答进程。

进入[追踪列表](http://127.0.0.1:3000/project/heartqa/traces)，本机账号为 `admin@heartqa.local`。执行下列命令把初始密码复制到剪贴板，不会在终端打印密码。粘贴登录后清空剪贴板及其历史。若已改过密码，应使用新密码。

```powershell
.\langfuse.ps1 password
```

在另一个 PowerShell 窗口检查六个容器，再提交一道不保存历史的本地样题，按返回的 ID 核对服务端记录。每次检查会新增一条真实的本机问答追踪。

```powershell
.\langfuse.ps1 status
. .\deploy\langfuse\connect.ps1
.\.venv\Scripts\python.exe .\deploy\langfuse\check.py
```

如需释放内存，先停止问答，再执行 `.\langfuse.ps1 stop`。它会停止该项目的容器并终止专用 WSL 实例，保留数据卷。

## 阅读数据

- 在 Environment 筛选 `heartqa`，查看 `heartqa.qa`。打开记录的 Metadata，可查看 `parts` 中的决策来源、检索路线、耗时、向量状态、生成方式和回退标记。总耗时读 `elapsed_ms`。每条问答另有真实的 LangGraph 节点子 span（`node.screen`、`node.plan`、`node.prepare`、`node.retrieve`、`node.retry`、`node.collect`、`node.assemble`）；`check.py` 会核对父 observation、耗时和无内容边界。这些子 span 不是回放数据。
- `status` 表示知识库证据情况。自本次更新起，`material_status` 单独报告附件解读结果，`answer_status` 报告有据生成结果。图片解读成功时可能同时存在 `observed` 与 `insufficient`。
- 在 Environment 筛选 `offline-eval`，查看 `heartqa.passage-replay`。已导入 bridge 题集的 48 道题，每题含两组结果。查看[评分](http://127.0.0.1:3000/project/heartqa/scores)中的 chain_complete、passage_ap、request_p50_ms、retrieval_p50_ms。回放使用已保存的评测记录，未重新跑题。重复导入会增加记录。
- 同一离线环境也包含独立多跳对照的 `heartqa.independent-eval`：每个题-方案一条 trace，共 36 题 × 4 方案 × 2 轮，最终一次正式运行写入 144 条 trace、720 个评分。评分名为 `independent_complete`、`independent_evidence_recall`、`independent_citation_precision`、`independent_request_p50_ms`、`independent_retrieval_p50_ms`。评分按题-方案聚合；不要把该环境的记录当成在线问答。
- 在线观测只发送技术指标。SDK 另外记录项目公钥标识、服务实例与 SDK 版本等属性。离线回放包含题号、候选段落 ID、排序、缺失证据 ID 和评分。不得在指标中加入患者资料、原始问题、回答或附件。问答的云端模型仍按各自配置工作。

## 配置、迁移与维护

专用发行版的虚拟硬盘位于 E:\HeartQA-WSL。部署目录为 Linux 的 `/opt/heartqa-lf`，其中的 `.env` 权限为 600，包含项目、数据库与登录密钥。请保护 Windows 登录账号及虚拟硬盘。不要上传该文件或直接输出完整的 Docker 配置。密钥和数据卷需一起备份。独立迁移时可先停止服务，再使用 WSL 的 export 功能做受控备份。

新设备需先提供同名 Ubuntu 24.04 WSL2 实例和 Docker Compose v2，启用 systemd，安装 Python 3。根目录执行 `.\langfuse.ps1 setup` 会安装本项目的 Compose 配置，生成缺失的随机凭据，按摘要拉取 Linux amd64 镜像并启动。镜像固定于本轮验收的版本，首次下载需要访问 Docker Hub 和 cgr.dev。新建环境应安装 `requirements-langfuse.txt`，在本机 config.local.ps1 中添加下列一行。

```powershell
. (Join-Path $PSScriptRoot 'deploy/langfuse/connect.ps1')
```

本机 Worker 的空闲 BullMQ 连接曾反复触发 30 秒 Redis 套接字超时。仅对 Worker 配置 `REDIS_SOCKET_TIMEOUT_MS=0`，Web 保留默认值。此设置取消了 Worker 依靠该计时器检测连接卡住的能力。若容器健康但追踪缺失，使用上述 check.py 验证实际入库，必要时检查 Worker 日志或重启专用实例。

部署参考 [Langfuse Docker Compose](https://langfuse.com/self-hosting/deployment/docker-compose) 和 [Headless Initialization](https://langfuse.com/self-hosting/administration/headless-initialization)。
