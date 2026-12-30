# 可选 HNSW 检索实验

默认 VECTOR_BACKEND=flat。Windows Python 3.12 可在独立虚拟环境安装 requirements-hnsw.txt，避免与同名导入的上游 hnswlib 同时安装。仅允许读取受信任的本地索引目录，摘要检查用于识别损坏，不用于认证外来二进制文件。

设置 VECTOR_BACKEND=hnsw，HNSW_M=32、HNSW_EF_CONSTRUCTION=200、HNSW_EF_SEARCH=64 为默认值。向量构建结束后生成与 SQLite 同目录的 .hnsw 和 .hnsw.json。在已有向量上可调用 app.vector_index.prepare_hnsw(reading=False) 或传入 reading=True，不请求远端编码。返回 rebuilt、extended、unchanged 或 empty。更改编码器后须重新生成相应向量，改变 M 或构建 ef 后也要重建图。修改搜索 ef 无需重建。

只在完整有序前缀的矩阵字节及 ID、模型配置、库版本和建图参数匹配时追加节点。删除、换序、覆盖时重建。缺图、过期、范围不符、参数错误、校验失败或缺依赖时走精确检索。查询阶段不会建图。仍保留原发布状态复核。禁用时改回 flat，不需改 SQLite。目录需可写以暂存校验过的索引，首次加载会读完整图。图和精确矩阵同时占用内存。仅做单进程离线验证，尚未验证并发发布与吞吐。

用 pytest -q tests/test_flat_index.py tests/test_hnsw_index.py 检查追加、重载、模型变更、撤回、同大小改写、异常回退与精确排序。未安装可选包时，依赖原生库的用例会跳过。

## 两库单独配置

以下 PowerShell 示例保留问答精确检索，在教材全库启用 HNSW。启动应用前设置。切换后重启相应进程，已有向量可直接建图。

```powershell
python -m pip install -r requirements-hnsw.txt
$env:QA_VECTOR_BACKEND = "flat"
$env:READING_VECTOR_BACKEND = "hnsw"
$env:READING_HNSW_EF_SEARCH = "128"
python -c "from app.vector_index import prepare_hnsw; print(prepare_hnsw(reading=True))"
```

问答可独立设置 QA_VECTOR_BACKEND=hnsw 和 QA_HNSW_EF_SEARCH，并调用 prepare_hnsw(reading=False)。两库开关各自优先于 VECTOR_BACKEND，未配置时继承全局值，未知后端回退 Flat。搜索 ef 依次取本库、全局 HNSW_EF_SEARCH、64。开关只影响已有语义检索请求，不会强制调用模型。HNSW 请求的向量元数据 backend 为 hnsw 或 flat_fallback，默认 Flat 保持原响应。章节或书籍子集与整图不匹配时在当前范围精确查询。

仅在可信、可写、本机私有目录使用原生索引。图文件与 SQLite 同样需要保护，清理或备份时一并处理。构建和加载期间有额外磁盘与内存占用，侧文件失配时采用精确检索。回滚时将两库都显式改为 flat。
