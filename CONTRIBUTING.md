# 参与贡献

本仓库的仓库治理规则统一见 **[仓库管理规范](docs/REPOSITORY_MANAGEMENT.md)**。本文件只是入口；两者不一致时以规范原文为准。

提交改动前，至少确认：

- 从最新 `main` 创建短期分支，通过 PR 合入，不直接推 `main`。
- PR 标题和提交信息使用 `<type>(<scope>): <summary>` 格式，说明为什么改、如何验证。
- 运行相关测试与完整 `pytest -q`，在 PR 中记录命令、通过数、跳过数及原因。
- 不提交密钥、个人数据、`runtime/`、虚拟环境或缓存；前端改动须重新构建并提交 `app/web/` 产物。
- 评测、数据和论文数字遵守“先冻结、后评测、结果不覆盖”的原则。

遇到安全漏洞或凭据泄露，不要公开提 Issue；请通过 GitHub 的私下安全渠道或直接联系仓库管理员。

详细要求（角色、分支、提交、PR 评审、质量门禁、Issue、评测、安全、发布）见 [docs/REPOSITORY_MANAGEMENT.md](docs/REPOSITORY_MANAGEMENT.md)。
