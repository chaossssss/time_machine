<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useDemoStore } from '@/stores/demoStore'
import { useTimeMachineStore } from '@/stores/timeMachineStore'
import FilterPanel from '@/components/FilterPanel.vue'
import ItemsTable from '@/components/ItemsTable.vue'
import DetailDialog from '@/components/DetailDialog.vue'
import TimeMachineDrawer from '@/components/TimeMachineDrawer.vue'

const demo = useDemoStore()
const tm = useTimeMachineStore()

const markOpen = ref(false)
const markForm = reactive({
  label: '',
  note: '',
})

const total = computed(() => demo.total)
const items = computed(() => demo.pagedItems)
const selected = computed(() => demo.selectedItem)

const canPrev = computed(() => {
  if (!demo.modal.open || !demo.modal.selectedId) {
    return false
  }
  const list = demo.filteredItems
  const idx = list.findIndex((it) => it.id === demo.modal.selectedId)
  return idx > 0
})

const canNext = computed(() => {
  if (!demo.modal.open || !demo.modal.selectedId) {
    return false
  }
  const list = demo.filteredItems
  const idx = list.findIndex((it) => it.id === demo.modal.selectedId)
  return idx >= 0 && idx < list.length - 1
})

function onApply() {
  demo.applyFilters()
  tm.record('filter_apply')
}

function onReset() {
  demo.resetFilters()
  tm.record('filter_reset')
}

function onPageChange(page) {
  demo.setPage(page)
  tm.record('page_change')
}

function onPageSizeChange(size) {
  demo.setPageSize(size)
  tm.record('page_size_change')
}

function onRowClick(row) {
  demo.openModal(row.id)
  tm.record('modal_open')
}

function onModalClose(v) {
  if (!v) {
    demo.closeModal()
    tm.record('modal_close')
  }
}

function onPrev() {
  demo.navModal(-1)
  tm.record('modal_nav')
}

function onNext() {
  demo.navModal(1)
  tm.record('modal_nav')
}

function openMark() {
  markForm.label = ''
  markForm.note = ''
  markOpen.value = true
}

function submitMark() {
  tm.record('manual_mark', { label: markForm.label, note: markForm.note })
  markOpen.value = false
}

onMounted(async () => {
  tm.hydrate()
  await demo.loadItems()
  if (tm.snapshots.length === 0) {
    tm.record('init')
  }
})
</script>

<template>
  <div class="min-h-screen bg-zinc-50">
    <div class="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur">
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <div>
          <div class="text-base font-semibold text-zinc-900">列表探索页</div>
          <div class="mt-0.5 text-xs text-zinc-500">列表 + 筛选 + 分页 + 弹窗 + 状态快照时光机</div>
        </div>

        <div class="flex items-center gap-2">
          <el-button @click="openMark">手动打点</el-button>
          <el-button type="primary" @click="demo.toggleTimeMachine">{{ demo.timeMachineOpen ? '收起时光机' : '打开时光机' }}</el-button>
        </div>
      </div>
    </div>

    <div class="mx-auto grid max-w-7xl grid-cols-12 gap-4 px-4 py-4">
      <div class="col-span-12 lg:col-span-3">
        <FilterPanel
          v-model="demo.draftFilters"
          :tags-options="demo.tagsOptions"
          :dirty="demo.isFilterDirty"
          :loading="demo.loading"
          @apply="onApply"
          @reset="onReset"
        />
        <div v-if="demo.error" class="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {{ demo.error }}
        </div>
      </div>

      <div class="col-span-12 lg:col-span-9">
        <div class="mb-3 flex items-center justify-between">
          <div class="text-sm text-zinc-700">
            共 <span class="font-semibold text-zinc-900">{{ total }}</span> 条
          </div>
          <div class="flex items-center gap-2">
            <el-button size="small" :disabled="!tm.canUndo" @click="tm.undo">撤销</el-button>
            <el-button size="small" :disabled="!tm.canRedo" @click="tm.redo">重做</el-button>
          </div>
        </div>

        <ItemsTable :items="items" :loading="demo.loading" @row-click="onRowClick" />

        <div class="mt-3 flex justify-end rounded-xl border border-zinc-200 bg-white p-3 shadow-sm">
          <el-pagination
            background
            layout="total, sizes, prev, pager, next"
            :total="total"
            :current-page="demo.pagination.page"
            :page-size="demo.pagination.pageSize"
            :page-sizes="[5, 10, 20]"
            @update:current-page="onPageChange"
            @update:page-size="onPageSizeChange"
          />
        </div>
      </div>
    </div>

    <DetailDialog
      :model-value="demo.modal.open"
      :item="selected"
      :can-prev="canPrev"
      :can-next="canNext"
      @update:model-value="onModalClose"
      @prev="onPrev"
      @next="onNext"
    />

    <TimeMachineDrawer
      v-model="demo.timeMachineOpen"
      :snapshots="tm.snapshots"
      :cursor="tm.cursor"
      :selected-index="tm.selectedIndex"
      :playing="tm.replay.playing"
      :speed="tm.replay.speed"
      :format-title="tm.formatSnapshotTitle"
      @select="tm.select"
      @restore="tm.restoreTo"
      @replay-from="tm.startReplay"
      @undo="tm.undo"
      @redo="tm.redo"
      @pause="tm.pauseReplay"
      @speed-change="tm.setSpeed"
    />

    <el-dialog v-model="markOpen" width="520" align-center>
      <template #header>
        <div class="text-base font-semibold text-zinc-900">手动打点</div>
      </template>
      <el-form label-position="top">
        <el-form-item label="标签">
          <el-input v-model="markForm.label" placeholder="例如：演示关键节点" maxlength="24" show-word-limit />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="markForm.note" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="一句话说明为什么要记住这一刻" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-end gap-2">
          <el-button @click="markOpen = false">取消</el-button>
          <el-button type="primary" @click="submitMark">保存快照</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
