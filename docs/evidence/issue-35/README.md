# Issue #35 附件授权界面证据

截图均来自同一份合成附件 `ZLZQ 记录.txt`（53 B），使用独立临时数据库与随机生成的本机账号，不含真实病历、个人资料或真实供应商请求。

| 阶段 | 视口 | 文件 |
|---|---|---|
| 改动前（main `80c3faf`） | 1280 × 960 | `fix35-consent-before-desktop.png` |
| 改动前（main `80c3faf`） | 390 × 844 | `fix35-consent-before-mobile-390.png` |
| 改动后（本 PR） | 1280 × 960 | `fix35-consent-desktop.png` |
| 改动后（本 PR），已滚动到授权面板 | 390 × 844 | `fix35-consent-mobile-390.png` |

改动前上传附件后没有授权范围入口。改动后：默认保持本地处理；「查看授权范围」展开后可分别查看附件向量化和附件多模态教学解读的用途、数据范围、目标服务与模型；可选择「继续本地处理」或「取消授权/撤销」。

改动后截图由 [tests/browser/attachments.test.cjs](../../../tests/browser/attachments.test.cjs) 中的浏览器回归生成（设置 `HEARTQA_SCREENSHOT_DIR` 时写出）：

```powershell
$env:HEARTQA_PYTHON = (Resolve-Path '.venv/Scripts/python.exe').Path
node --test tests/browser/attachments.test.cjs
```

该回归在 1280 × 960 与 390 × 844 两个视口验证：查看授权范围、取消授权、继续本地处理、提交后 `trace.attachments.ranking == local-text` 且 `consent.status == local`、页面无横向溢出；2 passed、0 failed。改动前截图由 main `80c3faf` 的独立 detached 临时检出在禁用云密钥、仅上传合成文本后拍摄。前端改动使用 `cd frontend; npm run build` 重建 `app/web/app.js` 与 `app/web/style.css`。
