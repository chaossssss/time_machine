import { defineStore } from 'pinia'
import { toRaw } from 'vue'
import { useDemoStore } from './demoStore'

function now() {
  return Date.now()
}

function createId() {
  if (typeof crypto !== 'undefined' && crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${now()}-${Math.random().toString(16).slice(2)}`
}

function clonePlain(value) {
  const raw = value && typeof value === 'object' ? toRaw(value) : value
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(raw)
    } catch {
      return JSON.parse(JSON.stringify(raw))
    }
  }
  return JSON.parse(JSON.stringify(raw))
}

function equalPlain(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function formatTime(ts) {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

function triggerLabel(trigger) {
  const map = {
    init: '初始化',
    filter_apply: '应用筛选',
    filter_reset: '重置筛选',
    page_change: '翻页',
    page_size_change: '每页条数',
    modal_open: '打开弹窗',
    modal_close: '关闭弹窗',
    modal_nav: '弹窗切换',
    manual_mark: '手动打点',
  }
  return map[trigger] || trigger
}

function summarize(prevState, nextState) {
  if (!prevState) {
    return { changedKeys: ['all'], text: '首次快照' }
  }

  const changedKeys = []
  if (!equalPlain(prevState.appliedFilters, nextState.appliedFilters)) {
    changedKeys.push('filters')
  }
  if (!equalPlain(prevState.pagination, nextState.pagination)) {
    changedKeys.push('pagination')
  }
  if (!equalPlain(prevState.modal, nextState.modal)) {
    changedKeys.push('modal')
  }

  const parts = []
  if (changedKeys.includes('filters')) {
    const kw = nextState.appliedFilters.keyword ? `kw=${nextState.appliedFilters.keyword}` : ''
    const st = nextState.appliedFilters.status && nextState.appliedFilters.status !== 'all' ? `status=${nextState.appliedFilters.status}` : ''
    const tags = (nextState.appliedFilters.tags || []).length > 0 ? `tags=${nextState.appliedFilters.tags.length}` : ''
    const picked = [kw, st, tags].filter(Boolean).join(', ')
    parts.push(picked ? `筛选(${picked})` : '筛选变更')
  }
  if (changedKeys.includes('pagination')) {
    parts.push(`分页(p=${nextState.pagination.page}, s=${nextState.pagination.pageSize})`)
  }
  if (changedKeys.includes('modal')) {
    parts.push(nextState.modal.open ? `弹窗(open:${nextState.modal.selectedId || '-'})` : '弹窗(close)')
  }

  return {
    changedKeys,
    text: parts.length > 0 ? parts.join(' · ') : '无状态变化',
  }
}

const STORAGE_KEY = 'time_machine_demo_v1'

let replayTimer = null

export const useTimeMachineStore = defineStore('timeMachine', {
  state: () => ({
    snapshots: [],
    cursor: -1,
    selectedIndex: -1,
    maxSnapshots: 30,
    replay: {
      playing: false,
      speed: 1,
    },
  }),
  getters: {
    canUndo: (state) => state.cursor > 0,
    canRedo: (state) => state.cursor >= 0 && state.cursor < state.snapshots.length - 1,
    current: (state) => (state.cursor >= 0 ? state.snapshots[state.cursor] : null),
  },
  actions: {
    hydrate() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY)
        if (!raw) {
          return
        }
        const parsed = JSON.parse(raw)
        if (!parsed || !Array.isArray(parsed.snapshots)) {
          return
        }
        this.snapshots = parsed.snapshots
        this.cursor = typeof parsed.cursor === 'number' ? parsed.cursor : this.snapshots.length - 1
        this.selectedIndex = this.cursor
      } catch {
        this.snapshots = []
        this.cursor = -1
        this.selectedIndex = -1
      }
    },
    persist() {
      const payload = {
        snapshots: this.snapshots,
        cursor: this.cursor,
      }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    },
    getViewState() {
      const demo = useDemoStore()
      return {
        draftFilters: clonePlain(demo.draftFilters),
        appliedFilters: clonePlain(demo.appliedFilters),
        pagination: clonePlain(demo.pagination),
        modal: clonePlain(demo.modal),
      }
    },
    applyViewState(state) {
      const demo = useDemoStore()
      demo.draftFilters = clonePlain(state.draftFilters)
      demo.appliedFilters = clonePlain(state.appliedFilters)
      demo.pagination = clonePlain(state.pagination)
      demo.modal = clonePlain(state.modal)
      demo.syncAfterStateChange()
    },
    record(trigger, opts = {}) {
      const baseState = this.getViewState()
      const prev = this.cursor >= 0 ? this.snapshots[this.cursor] : null
      const summary = summarize(prev ? prev.state : null, baseState)
      const snap = {
        meta: {
          id: createId(),
          ts: now(),
          trigger,
          label: opts.label || '',
          note: opts.note || '',
        },
        state: baseState,
        summary,
      }

      const head = this.snapshots.slice(0, this.cursor + 1)
      head.push(snap)
      this.snapshots = head.slice(-this.maxSnapshots)
      this.cursor = this.snapshots.length - 1
      this.selectedIndex = this.cursor
      this.persist()
    },
    select(index) {
      this.selectedIndex = index
    },
    restoreTo(index, opts = {}) {
      const snap = this.snapshots[index]
      if (!snap) {
        return
      }

      const shouldPause = opts && Object.prototype.hasOwnProperty.call(opts, 'pause') ? opts.pause : true
      const shouldPersist = opts && Object.prototype.hasOwnProperty.call(opts, 'persist') ? opts.persist : true
      if (shouldPause) {
        this.pauseReplay()
      }
      this.applyViewState(snap.state)
      this.cursor = index
      this.selectedIndex = index
      if (shouldPersist) {
        this.persist()
      }
    },
    undo() {
      if (!this.canUndo) {
        return
      }
      this.restoreTo(this.cursor - 1)
    },
    redo() {
      if (!this.canRedo) {
        return
      }
      this.restoreTo(this.cursor + 1)
    },
    setSpeed(speed) {
      const s = Number(speed)
      if (!Number.isFinite(s) || s <= 0) {
        return
      }
      this.replay.speed = s
    },
    startReplay(fromIndex) {
      if (this.snapshots.length === 0) {
        return
      }
      const start = Math.max(0, fromIndex)
      this.pauseReplay()
      this.replay.playing = true

      let idx = start
      const step = () => {
        if (!this.replay.playing) {
          return
        }
        this.restoreTo(idx, { pause: false, persist: false })
        idx += 1
        if (idx >= this.snapshots.length) {
          this.replay.playing = false
          return
        }
        const delay = Math.max(120, Math.floor(600 / this.replay.speed))
        replayTimer = window.setTimeout(step, delay)
      }

      step()
    },
    pauseReplay() {
      this.replay.playing = false
      if (replayTimer) {
        window.clearTimeout(replayTimer)
        replayTimer = null
      }

      this.persist()
    },
    formatSnapshotTitle(snap) {
      const t = formatTime(snap.meta.ts)
      const trig = triggerLabel(snap.meta.trigger)
      const label = snap.meta.label ? ` · ${snap.meta.label}` : ''
      return `${t} · ${trig}${label}`
    },
  },
})
