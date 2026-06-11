<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  snapshots: { type: Array, required: true },
  cursor: { type: Number, required: true },
  selectedIndex: { type: Number, required: true },
  playing: { type: Boolean, required: true },
  speed: { type: Number, required: true },
  formatTitle: { type: Function, required: true },
})

const emit = defineEmits([
  'update:modelValue',
  'select',
  'restore',
  'replayFrom',
  'undo',
  'redo',
  'pause',
  'speedChange',
])

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const selected = computed(() => props.snapshots[props.selectedIndex] || null)

function onSelect(i) {
  emit('select', i)
}

function onRestore() {
  emit('restore', props.selectedIndex)
}

function onReplay() {
  const start = props.playing ? props.cursor + 1 : props.selectedIndex
  emit('replayFrom', start)
}

function onUndo() {
  emit('undo')
}

function onRedo() {
  emit('redo')
}

function onPause() {
  emit('pause')
}

function onSpeedChange(v) {
  emit('speedChange', v)
}
</script>

<template>
  <el-drawer v-model="open" direction="rtl" size="380px" :with-header="false">
    <div class="flex h-full flex-col">
      <div class="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
        <div>
          <div class="text-sm font-semibold text-zinc-900">时光机</div>
          <div class="mt-0.5 text-xs text-zinc-500">记录 → 时间线 → 一键恢复/回放</div>
        </div>
        <div class="flex items-center gap-2">
          <el-button size="small" @click="onUndo">撤销</el-button>
          <el-button size="small" @click="onRedo">重做</el-button>
        </div>
      </div>

      <div class="px-4 py-3">
        <div class="flex items-center justify-between">
          <div class="text-xs text-zinc-500">播放</div>
          <div class="flex items-center gap-2">
            <el-select :model-value="speed" size="small" style="width: 92px" @update:model-value="onSpeedChange">
              <el-option :label="'0.5x'" :value="0.5" />
              <el-option :label="'1x'" :value="1" />
              <el-option :label="'2x'" :value="2" />
            </el-select>
            <el-button size="small" type="primary" :disabled="snapshots.length === 0" @click="onReplay">
              {{ playing ? '继续' : '从选中回放' }}
            </el-button>
            <el-button size="small" :disabled="!playing" @click="onPause">暂停</el-button>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-hidden px-2">
        <el-scrollbar height="100%">
          <div class="space-y-2 p-2">
            <div
              v-for="(s, i) in snapshots"
              :key="s.meta.id"
              class="cursor-pointer rounded-lg border p-3 transition"
              :class="[
                i === selectedIndex ? 'border-blue-500 bg-blue-50' : 'border-zinc-200 bg-white hover:bg-zinc-50',
                i === cursor ? 'ring-1 ring-blue-500/30' : '',
              ]"
              @click="onSelect(i)"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="text-xs font-medium text-zinc-900">{{ formatTitle(s) }}</div>
                <el-tag v-if="i === cursor" type="success" effect="light" size="small">当前</el-tag>
              </div>
              <div class="mt-1 text-xs text-zinc-600">{{ s.summary?.text || '' }}</div>
              <div v-if="s.meta.note" class="mt-2 rounded-md bg-white/60 p-2 text-xs text-zinc-600">
                {{ s.meta.note }}
              </div>
            </div>
            <div v-if="snapshots.length === 0" class="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500">
              还没有快照，完成一次“应用筛选/翻页/打开弹窗”就会出现
            </div>
          </div>
        </el-scrollbar>
      </div>

      <div class="border-t border-zinc-200 p-4">
        <div class="flex items-center justify-between">
          <div class="text-xs text-zinc-500">已选中</div>
          <div class="text-xs text-zinc-600">
            {{ selected ? selected.meta.id.slice(0, 8) : '-' }}
          </div>
        </div>
        <div class="mt-3 flex gap-2">
          <el-button class="flex-1" type="primary" :disabled="selectedIndex < 0" @click="onRestore">恢复到此快照</el-button>
          <el-button class="flex-1" :disabled="selectedIndex < 0" @click="onReplay">从此处回放</el-button>
        </div>
      </div>
    </div>
  </el-drawer>
</template>
