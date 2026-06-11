# 状态快照时光机 Demo

技术栈：Vue 3 + Vite + Element Plus + Axios + Pinia（后端：无，使用本地静态 JSON）。

## 本地运行（Windows / macOS / Linux）

1. 安装 Node.js（建议 Node 18+ 或 20+）。
2. 在项目根目录安装依赖：

```bash
npm install
```

3. 启动开发服务：

```bash
npm run dev
```

4. 打开浏览器访问：

- http://localhost:5173/

## 演示脚本（照着做即可）

页面形态：列表 + 筛选 + 分页 + 详情弹窗 + 右侧“时光机”抽屉。

1. 进入页面：自动生成 `init` 快照。
2. 修改筛选条件（关键词/状态/标签/日期），先不要点“应用筛选”：会提示“未应用更改”，不会生成快照。
3. 点击“应用筛选”：生成 `filter_apply` 快照，并自动回到第 1 页。
4. 翻到第 3 页：生成 `page_change` 快照。
5. 点表格任意行打开详情弹窗：生成 `modal_open` 快照。
6. 在弹窗里点“下一条 / 上一条”：生成 `modal_nav` 快照。
7. 打开右侧“时光机”抽屉，点任意快照 → “恢复到此快照”：筛选/分页/弹窗状态立即回到当时。
8. 点“从此处回放”：从选中快照开始自动按时间线逐步恢复（可调速、可暂停）。
9. 点顶部“手动打点”：输入 label/note，会生成 `manual_mark` 快照（用于讲解节点）。

## 常见问题排查

- 浏览器打不开 `http://localhost:5173/`
  - 确认命令行看到 `VITE ready` 且提示了 `Local: http://localhost:5173/`。
  - 端口被占用时会启动失败（本项目配置为固定 5173 且不自动换端口），关闭占用端口的进程或修改 `vite.config.ts` 里的 `server.port`。
- 安装依赖报错
  - 删除 `node_modules` 与 `package-lock.json` 后重装：`npm install`。
  - 确认 Node 版本：`node -v`（建议 18+）。
