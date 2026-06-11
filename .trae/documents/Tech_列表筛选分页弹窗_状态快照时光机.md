## 1.Architecture design

```mermaid
graph TD
  A["User Browser"] --> B["React Frontend Application"]
  B --> C["State Store (UI + Query + TimeMachine)"]
  C --> D["Snapshot Engine (record/restore/replay)"]
  D --> E["Persistence (localStorage)"]

  subgraph "Frontend Layer"
    B
    C
    D
    E
  end
```

## 2.Technology Description

- Frontend: vue3 + js + vite + element plus + axios
- State: pinia
- UI: element plus
- Backend: None（使用本地 mock 数据或前端请求静态 JSON）

## 3.Route definitions

| Route | Purpose                     |
| ----- | --------------------------- |
| /     | 列表探索页：列表/筛选/分页/详情弹窗 + 时光机面板 |

## 4.API definitions (If it includes backend services)

不包含后端服务；无 API 定义。

## 6.Data model(if applicable)

不使用数据库；快照数据仅存在于前端内存与 localStorage。

### 快照核心 TypeScript 类型（前端共享）

```ts
type FilterState = {
  keyword: string;
  status: 'all' | 'open' | 'closed';
  tags: string[];
  dateFrom?: string; // ISO
  dateTo?: string;   // ISO
};

type PaginationState = {
  page: number;
  pageSize: number;
};

type ModalState = {
  open: boolean;
  selectedId?: string;
};

type ViewState = {
  filters: FilterState;
  pagination: PaginationState;
  modal: ModalState;
  sort?: { key: string; order: 'asc' | 'desc' };
};

type SnapshotMeta = {
  id: string;            // uuid
  ts: number;            // epoch ms
  label?: string;        // 手动打点标签
  note?: string;         // 备注
  trigger: 'init' | 'filter_apply' | 'filter_reset' | 'page_change' | 'page_size_change' | 'modal_open' | 'modal_close' | 'modal_nav' | 'manual_mark';
};

type Snapshot = {
  meta: SnapshotMeta;
  state: ViewState;
  // 可选：用于快速预览的摘要，避免实时 diff
  summary?: {
    changedKeys: Array<'filters' | 'pagination' | 'modal' | 'sort'>;
    text: string;
  };
};
```

### 记录点（Record Points）建议

- 初始化完成后：trigger=init
- 点击“应用筛选”：trigger=filter\_apply（记录应用后的 filters + pagination.page=1）
- 点击“重置筛选”：trigger=filter\_reset
- 页码变化：trigger=page\_change
- 每页条数变化：trigger=page\_size\_change（通常伴随 page=1）
- 打开/关闭弹窗：trigger=modal\_open / modal\_close
- 弹窗内上一条/下一条：trigger=modal\_nav（仅改变 selectedId）
- 手动打点：trigger=manual\_mark（允许写入 label/note）

### 恢复逻辑（Restore）与回放逻辑（Replay）

- Restore：用选中 Snapshot.state 覆盖当前 ViewState；随后触发一次“基于 state 的数据刷新”即可（例如重新计算过滤结果/重新请求）。
- Replay：
  1. 选择起点快照 index=i，将其 Restore；
  2. 按时间线顺序对 i+1..n 逐个执行 Restore；
  3. 每步之间用定时器控制节奏（支持暂停/倍速）；
  4. 回放中禁止用户直接编辑筛选（或编辑即自动暂停回放）。

### 去抖与去重（避免快照爆炸）

- 对连续输入（keyword）仅在“应用筛选”时记录；或者对输入过程做 500ms debounce 且与上一次快照 state 深比较后再入库。
- 深比较策略：仅比较 ViewState（不比较列表数据），保证快照体积小且恢复可复现。

