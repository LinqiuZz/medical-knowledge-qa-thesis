# 前端组件库采用记录（2026-12-25）

基线：`main` / `11d9d79`；跟踪 Issue：[#90](https://github.com/LinqiuZz/medical-knowledge-qa-thesis/issues/90)。本次用 Vue 组件库替换已有交互的底层实现，不改变页面信息架构、路由或后端接口；唯一新增交互是管理评测两张表支持点击表头升降序（默认顺序与原实现一致）。

## 采用情况

| 场景 | 采用 | 入口与落点 |
| --- | --- | --- |
| Toast | `vue-sonner` 2.1.0 | `service.js` 的 `notice`/`fail` 调用 `toast`；`App.vue` 挂载 `Toaster`；样式跟随现有明暗主题 |
| 邮箱验证码 | `vue-input-otp` 0.4.0 | `Login.vue` 的六格 OTP，`REGEXP_ONLY_DIGITS` + `slots` 渲染已有方框样式 |
| 图标按钮提示 | `reka-ui` 2.12.0 | 新增 `Tip.vue`（Tooltip + Portal + Arrow），`App.vue` 提供 `TooltipProvider`；定位由 Reka UI 内置的 `@floating-ui/vue` 完成 |
| 拖入附件 | `@vueuse/core` 14.4.0 | `Ask.vue` 用 `useDropZone` 替代手写的 `dragover`/`drop`；只接受 `DataTransferItem.kind === 'file'` |
| 管理评测表格 | `@tanstack/vue-table` 8.21.3 | `AdminEvaluation.vue` 的“最近问答”和“LangGraph 节点耗时”两表支持点击表头排序 |
| 数字变化 | `@number-flow/vue` 0.5.2 | 侧栏本地知识库三个计数使用 `NumberFlow`，"减少动画效果"时关闭动画 |

上述库都已写入 `frontend/package.json` 与 `frontend/package-lock.json`。`vue-input-otp` 的 `@vueuse/core` 依赖通过 lockfile override 与顶层 14.4.0 去重，避免重复安装同一 VueUse 版本。

六个包的确定版本及 integrity 由 `package-lock.json` 固定；其 `package.json` 均声明 MIT 许可，源码仓库分别为 [xiaoluoboding/vue-sonner](https://github.com/xiaoluoboding/vue-sonner)、[wobsoriano/vue-input-otp](https://github.com/wobsoriano/vue-input-otp)、[unovue/reka-ui](https://github.com/unovue/reka-ui)、[vueuse/vueuse](https://github.com/vueuse/vueuse)、[barvian/number-flow](https://github.com/barvian/number-flow)、[TanStack/table](https://github.com/TanStack/table)。

## 未采用的调研项

| 库 | 原因 |
| --- | --- |
| `cmdk` | 当前没有命令面板或全局搜索面板；现有搜索输入是普通表单控件，没有可替换组件。 |
| `embla-carousel` | 没有轮播或滑动卡片；登录前短片是原生 `<video>`，不是可替换的轮播。 |
| `dnd-kit` | 没有可拖拽排序的列表或看板；附件拖入由 VueUse 的 `useDropZone` 更直接覆盖。 |
| `react-day-picker` | 没有日期选择器；页面只显示时间戳。该库面向 React，也没有对应的 Vue 组件可引入。 |

这些库均保持未安装状态，避免只增加依赖而没有真实使用场景。

## 实现要点

- **Toast**：删除 `service.js` 中单条消息状态与定时器，以及 `#notice` 的旧 CSS 和模板；以文字作 `id` 合并重复通知。`Toaster` 位于登录分支之外，登录/注册页也能提示；关闭按钮文案为“关闭通知”。
- **OTP**：保留 `#email-otp` 作为内部 input 的 id，原有浏览器测试的 `fill` 路径不变；发送验证码后仍聚焦第一格。组件 root 为多根节点，网格样式用 `:deep(.otp-grid)` 才能命中组件内部容器。
- **Tooltip**：替换侧栏开关、主题切换、使用说明、登录页主题、问答附件移除/上传、问答设置、复制回答等图标按钮的 `title`，`aria-label` 和可访问名保持原样；文件长文件名上的原生 `title` 保留。
- **拖入附件**：仍保留隐藏的 `#attachment-input` 作为点击选择/测试入口；拖入时给 composer 增加 `.drop-active` 和“松开鼠标，添加为附件”的 `role=status` 提示，拖入文本不会误判成文件。
- **表格**：两表使用 `getSortedRowModel`；表头是带图标的 `<button>`，并通过 `aria-sort` 暴露升/降序；数字列沿用 `meta.num` 右对齐。
- **NumberFlow**：三个计数以 `aria-label` 暴露格式化后的数值（例如“88”），并以 `:animated="!quiet"` 与现有“减少动画效果”开关联动。
- **构建产物**：Reka UI 的 TooltipContent 内部使用异步组件，Vite 8 默认会拆出额外 chunk。`vite.config.js` 用 `rolldownOptions.output.codeSplitting = false` 保持原约定的 `app/web/app.js` + `app/web/style.css` 两个离线文件；没有手工修改构建产物。

## 体积（同一 Vite 8.3.8 构建）

| 文件 | 基线 | 之后 | 增量 |
| --- | ---: | ---: | ---: |
| `app/web/app.js` | 410.6 kB（gzip 127.6） | 644.5 kB（gzip 190.4） | +57.0% |
| `app/web/style.css` | 76.2 kB（gzip 17.3） | 93.0 kB（gzip 20.4） | +22.1% |

仍为本地单文件和离线运行；JS 增加 62.8 kB gzip，CSS 增加 3.1 kB gzip（基线 gzip 为按同一压缩工具对文件计算，非构建日志四舍五入值）。

## 回归覆盖

`tests/browser/ui-components.test.cjs` 新增 5 条浏览器用例：vue-sonner 通知可关闭、Reka tooltip 可聚焦打开并用 Escape 关闭、VueUse 拖入文件与文本边界、NumberFlow 侧栏计数和无横向溢出、TanStack 两表升降序。`tests/browser/README.md` 已列出命令。

## 验证结果（2026-12-25，本地）

- `cd frontend; npm ci` 后 `npm run build` 成功；产物仍是 `../app/web/style.css`（93.04 kB）与 `../app/web/app.js`（644.49 kB）。构建日志：`app.js gzip 191.93 kB`、`style.css gzip 20.52 kB`。
- `node --test tests/browser/ui-components.test.cjs`：5 通过、0 失败。
- 全部 12 个 `tests/browser` 文件：113 项、110 通过、3 跳过、0 失败。跳过的 3 项是缺 `NEO4J_URI` 的实时图谱用例（2）和 `ECG_SEED_PROFILE` 不是 `textbooks` 时的双语教材用例（1）。
- 完整 `pytest -q`：1757 passed、27 skipped、0 failed（175.31s）。27 项跳过来自：需要 Neo4j（21 项）、需要 `ECG_TEST_BOLT`（1 项）、未安装可选 `torch`（1）、`onnx`（1）、本地 E2.1-R2 工件缺失（1）、非公开的 v3 开发集（2）。
- `git diff --check` 无输出。环境：Node 25.6.0、npm 11.8.0、Python 3.12.7，浏览器用例使用 Playwright 1.62.1 的 Chromium。

## 界面截图

截图用隔离的临时库和随机测试账号生成（1440×960 桌面、390×844 窄屏，`prefers-reduced-motion: reduce`）。管理评测截图使用测试夹具合成的在线评测数据，不是真实用户数据。

| 画面 | 改动前 | 改动后 |
| --- | --- | --- |
| 问答页 · 桌面 1440 | ![问答页桌面改动前](frontend-component-libraries-20261225/ask-desktop-before.png) | ![问答页桌面改动后](frontend-component-libraries-20261225/ask-desktop-after.png) |
| 问答页 · 窄屏 390 | ![问答页窄屏改动前](frontend-component-libraries-20261225/ask-mobile-before.png) | ![问答页窄屏改动后](frontend-component-libraries-20261225/ask-mobile-after.png) |
| 邮箱注册 OTP · 桌面 1440 | ![邮箱注册 OTP 改动前](frontend-component-libraries-20261225/login-otp-desktop-before.png) | ![邮箱注册 OTP 改动后](frontend-component-libraries-20261225/login-otp-desktop-after.png) |

- [Reka UI tooltip 聚焦后](frontend-component-libraries-20261225/ask-tooltip-desktop-after.png)
- [vue-sonner 空问题提示](frontend-component-libraries-20261225/ask-toast-desktop-after.png)
- [TanStack 最近问答按耗时降序（夹具数据）](frontend-component-libraries-20261225/admin-eval-after.png)
