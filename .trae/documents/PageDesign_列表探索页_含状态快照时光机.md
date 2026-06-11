# 列表探索页（列表 + 筛选 + 分页 + 弹窗 + 状态快照时光机）页面设计

## 1) Layout（桌面优先）
- 栅格：CSS Grid 为主（12 列）；整体采用三段式：顶部导航 + 主内容区 + 右侧时光机抽屉（可收起）。
- 主内容区：Grid 两列
  - 左列：筛选面板（固定宽 280px，可折叠为图标栏）
  - 右列：列表与分页（自适应）
- 响应式：
  - >= 1280px：保持左筛选 + 右列表 + 右侧时光机抽屉（抽屉宽 360px）。
  - 768–1279px：时光机抽屉默认收起为按钮；左筛选可折叠。
  - < 768px（如需要）：筛选与时光机均以全屏 Drawer 呈现；列表单列。

## 2) Meta Information
- Title：列表探索页｜状态快照时光机演示
- Description：演示列表筛选、分页、详情弹窗，并支持状态快照记录与一键恢复/回放。
- Open Graph：
  - og:title 同 Title
  - og:description 同 Description
  - og:type website

## 3) Global Styles（设计令牌建议）
- 背景色：#0B1220（深色演示风格）或 #F7F8FA（浅色演示风格，二选一）
- 主色（accent）：#3B82F6
- 危险色：#EF4444
- 字体：系统字体 + 14/16 基准；标题 20/24
- 圆角：8px；卡片阴影：轻量（hover 稍增强）
- 按钮：
  - Primary：accent 背景，hover 加深
  - Secondary：描边 + 透明底
  - Disabled：降低不透明度并禁用交互
- 链接：accent 色；hover 下划线

## 4) Page Structure（信息架构）
1. Top Nav（固定）
2. Content Area（左筛选 + 右列表）
3. Time Machine Drawer（右侧抽屉，可收起）
4. Detail Modal（居中弹窗，遮罩层）

## 5) Sections & Components

### 5.1 Top Nav
- 左侧：页面标题「列表探索页」+ 小副标题「状态快照时光机 Demo」
- 右侧：
  - 「手动打点」按钮（打开小表单：label/note）
  - 「回放控制」：播放/暂停、步进(←/→)、倍速(0.5x/1x/2x)
  - 「时光机」开关按钮（控制右侧抽屉展开/收起）

### 5.2 筛选面板（左列 Card）
- 字段（示例）：
  - Keyword 输入框（不直接记录快照；仅应用时记录）
  - Status 下拉（all/open/closed）
  - Tags 多选
  - Date Range（from/to）
- 操作区：
  - Primary：应用筛选（点击后：page=1，记录快照 trigger=filter_apply）
  - Secondary：重置（记录 trigger=filter_reset）
- 状态反馈：
  - 若与“当前快照状态”不一致，显示「未应用更改」提示（避免用户以为已被记录）

### 5.3 列表区（右列）
- 工具条：
  - 当前结果统计（总数、当前页范围）
  - 可选排序（如有；变更时记录到 sort 或合并到筛选应用）
- 列表：表格或卡片列表（二选一）
  - 行点击：打开详情弹窗（记录 trigger=modal_open，写入 selectedId）
  - 行 hover：高亮；行选中：保持选中样式

### 5.4 分页区
- 组件：页码、上一页/下一页、每页条数 pageSize
- 交互：
  - 变更页码：记录 trigger=page_change
  - 变更 pageSize：记录 trigger=page_size_change 且 page=1

### 5.5 详情弹窗（Modal）
- 结构：
  - Header：标题（条目名称）+ 关闭按钮
  - Body：关键字段详情
  - Footer：上一条 / 下一条 / 关闭
- 交互：
  - 打开：记录 modal_open
  - 关闭：记录 modal_close（open=false，保留/清空 selectedId 按你的实现，但需与快照一致）
  - 上一条/下一条：记录 modal_nav（仅 selectedId 变化）

### 5.6 时光机抽屉（Time Machine Drawer）
- 顶部：
  - 标题「时光机」
  - 筛选：按 trigger/标签过滤快照（仅影响列表展示，不改变 ViewState）
- 主体：快照时间线列表（按 ts 倒序或正序，可切换）
  - 每条展示：时间、trigger、label、summary.text
  - 选中态：高亮；右侧展示差异摘要（changedKeys）
- 底部操作：
  - 「恢复到此快照」按钮：执行 Restore
  - 「从此处开始回放」按钮：执行 Replay
  - 「删除此快照」：仅删除记录，不影响当前 ViewState

## 6) Snapshot Structure（页面内的可视化约定）
- 时间线条目文案格式：`HH:mm:ss · trigger · label(可选) · 变化摘要`
- 变化摘要示例：
  - Filters：`status: all → open, tags +2`
  - Pagination：`page: 1 → 3`
  - Modal：`open: false → true (id=xxx)`

## 7) Demonstration Script（可直接照读）
1. 进入页面：说明“初始快照已创建（init）”。
2. 在关键词输入框输入内容但不点击应用：说明“输入过程不打点，避免快照爆炸”。
3. 点击「应用筛选」：指向时间线新增快照（filter_apply），并说明“page 自动回到 1”。
4. 点击分页到第 3 页：指向新增快照（page_change）。
5. 点击某行打开详情弹窗：指向新增快照（modal_open）。
6. 在弹窗点「下一条」两次：展示连续 modal_nav 快照。
7. 打开时光机抽屉，选中第 3 步的快照，点「恢复」：页面回到“已筛选 + 第 1 页 + 弹窗关闭”。
8. 选中第 3 步快照，点「从此处开始回放」：自动播放到“第 3 页、打开弹窗、切换下一条”。
9. 点击「手动打点」填写 label=“演示结束态”：时间线出现 manual_mark，说明“可用于固定关键讲解节点”。

## 8) 恢复一致性规则（避免 Demo 翻车）
- 恢复只覆盖 ViewState（filters/pagination/modal/sort），列表数据始终由 ViewState 推导/刷新。
- 恢复后统一走同一条数据刷新路径（与用户正常操作一致），保证结果可复现。
- 回放期间若用户尝试编辑筛选：自动暂停回放并提示“已暂停，避免状态竞争”。