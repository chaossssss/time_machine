import axios from 'axios'
import { defineStore } from 'pinia'
import { toRaw } from 'vue'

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

function isSamePlain(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

function toDateMs(iso) {
  const ms = new Date(iso).getTime()
  return Number.isFinite(ms) ? ms : 0
}

export const useDemoStore = defineStore('demo', {
  state: () => ({
    allItems: [],
    loading: false,
    error: '',
    draftFilters: {
      keyword: '',
      status: 'all',
      tags: [],
      dateRange: [],
    },
    appliedFilters: {
      keyword: '',
      status: 'all',
      tags: [],
      dateRange: [],
    },
    pagination: {
      page: 1,
      pageSize: 10,
    },
    modal: {
      open: false,
      selectedId: '',
    },
    timeMachineOpen: true,
  }),
  getters: {
    tagsOptions(state) {
      const set = new Set()
      for (const item of state.allItems) {
        for (const t of item.tags || []) {
          set.add(t)
        }
      }
      return Array.from(set).sort((a, b) => a.localeCompare(b))
    },
    isFilterDirty(state) {
      return !isSamePlain(state.draftFilters, state.appliedFilters)
    },
    filteredItems(state) {
      const keyword = (state.appliedFilters.keyword || '').trim().toLowerCase()
      const status = state.appliedFilters.status
      const tags = state.appliedFilters.tags || []
      const [from, to] = state.appliedFilters.dateRange || []
      const fromMs = from ? toDateMs(from) : 0
      const toMs = to ? toDateMs(to) + 24 * 60 * 60 * 1000 - 1 : 0

      return state.allItems.filter((item) => {
        if (status !== 'all' && item.status !== status) {
          return false
        }

        if (keyword) {
          const hay = `${item.title || ''} ${item.owner || ''}`.toLowerCase()
          if (!hay.includes(keyword)) {
            return false
          }
        }

        if (tags.length > 0) {
          const itemTags = new Set(item.tags || [])
          let hit = false
          for (const t of tags) {
            if (itemTags.has(t)) {
              hit = true
              break
            }
          }
          if (!hit) {
            return false
          }
        }

        if (fromMs || toMs) {
          const createdMs = toDateMs(item.createdAt)
          if (fromMs && createdMs < fromMs) {
            return false
          }
          if (toMs && createdMs > toMs) {
            return false
          }
        }

        return true
      })
    },
    total() {
      return this.filteredItems.length
    },
    pagedItems(state) {
      const list = this.filteredItems
      const page = state.pagination.page
      const pageSize = state.pagination.pageSize
      const start = (page - 1) * pageSize
      return list.slice(start, start + pageSize)
    },
    selectedItem(state) {
      if (!state.modal.selectedId) {
        return null
      }
      return state.allItems.find((it) => it.id === state.modal.selectedId) || null
    },
  },
  actions: {
    async loadItems() {
      if (this.loading) {
        return
      }
      this.loading = true
      this.error = ''
      try {
        const res = await axios.get('/mock/items.json', { params: { v: 1 } })
        const list = Array.isArray(res.data) ? res.data : []
        this.allItems = list
        this.syncAfterStateChange()
      } catch (e) {
        this.error = e instanceof Error ? e.message : '加载失败'
        this.allItems = []
      } finally {
        this.loading = false
      }
    },
    applyFilters() {
      this.appliedFilters = clonePlain(this.draftFilters)
      this.pagination.page = 1
      this.syncAfterStateChange()
    },
    resetFilters() {
      const next = {
        keyword: '',
        status: 'all',
        tags: [],
        dateRange: [],
      }
      this.draftFilters = clonePlain(next)
      this.appliedFilters = clonePlain(next)
      this.pagination.page = 1
      this.syncAfterStateChange()
    },
    setPage(page) {
      this.pagination.page = page
      this.syncAfterStateChange()
    },
    setPageSize(size) {
      this.pagination.pageSize = size
      this.pagination.page = 1
      this.syncAfterStateChange()
    },
    openModal(id) {
      this.modal.open = true
      this.modal.selectedId = id
    },
    closeModal() {
      this.modal.open = false
    },
    navModal(delta) {
      const list = this.filteredItems
      if (!this.modal.selectedId || list.length === 0) {
        return
      }
      const idx = list.findIndex((it) => it.id === this.modal.selectedId)
      if (idx < 0) {
        return
      }
      const next = list[idx + delta]
      if (!next) {
        return
      }
      this.modal.selectedId = next.id
    },
    toggleTimeMachine() {
      this.timeMachineOpen = !this.timeMachineOpen
    },
    syncAfterStateChange() {
      const total = this.total
      const pageSize = this.pagination.pageSize
      const maxPage = Math.max(1, Math.ceil(total / pageSize))
      if (this.pagination.page > maxPage) {
        this.pagination.page = maxPage
      }

      if (this.modal.open && this.modal.selectedId) {
        const existInFiltered = this.filteredItems.some((it) => it.id === this.modal.selectedId)
        if (!existInFiltered) {
          this.modal.open = false
        }
      }
    },
  },
})
