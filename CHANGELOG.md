# 更新日志

## 未发布
- `@deepseek-ai/dsh-tools` peer 范围改为 `>=0.2.0-rc.1 <0.4.0-0`，放行 DSH 0.3.x，0.2.x 老宿主照旧可用。宿主入口在 0.2.0-rc.1、0.2.2-rc.5、0.3.0-rc.2 上均能加载并注册同样 14 个工具。功能代码没有变化。

## 0.3.1

- 移除安装期代码执行（回应社区目录 awesome-dsh-plugin 的能力红线「runs code at install time (postinstall)」，pnpm 10 默认拦截安装期脚本）：删除 `postinstall` 与 `scripts/prepare-native.mjs`，发布包不再携带任何安装期脚本。macOS `node-pty` `spawn-helper` 的执行位修复改在插件首次使用本地终端前于运行时自动完成（新增 `src/core/prepareNativePty.ts`，逻辑与原脚本一致：同样两个候选路径、符号链接与越界路径防护；修复失败仅输出 `[dsh-zterm]` 前缀警告，不影响插件其余功能）。`node-pty`、`ssh2` 等依赖自身的构建脚本仍由包管理器按其策略批准，与安装本包无关。

## 0.2.3

- 修复独立壳模式下面板空白（[guhanfei-ai/dsh-zterm#4](https://github.com/guhanfei-ai/dsh-zterm/issues/4)，对齐 [guhanfei-ai/dsh-mindmap#5](https://github.com/guhanfei-ai/dsh-mindmap/issues/5) 的 0.18.8 方案）：standalone 面板宿主层改为经 `react-dom` `createPortal` 挂到 `document.body`，逃出宿主壳 0.2.2-rc 线会话头部祖先链的 `overflow: clip` 裁剪；`document` 不可用（SSR/测试）时退回原位渲染。`zt-standalone-error` 提示条保持头部槽位原位；class、内联宽度、拖宽、`--dsh-zterm-width` 变量、`dsh:panel-layout` 事件与互斥监听（共享契约 v1）、Better Sidebar Tab 模式均不变；关闭即卸载，portal 随卸载移除，不残留 `document.body` 子节点。

## 0.2.1

- 修复独立面板与 dsh-mindmap 布局样式冲突（[guhanfei-ai/dsh-mindmap#6](https://github.com/guhanfei-ai/dsh-mindmap/issues/6)，共享契约 v1）：独立面板改为注入同时计入 `--dsh-mindmap-width`、`--dsh-zterm-width`、`--dsh-sidebar-width` 的唯一 `#root` 布局规则，且不含 `transition`；删除 MutationObserver + `getComputedStyle` 轮询，改监听 `dsh:panel-layout` 布局事件，脑图展开时收起独立面板并提示；打开、拖宽、关闭后派发自身面板宽度事件，卸载时清理样式、宽度变量与监听。互斥提示、Better Sidebar Tab 模式与既有行为不变。
