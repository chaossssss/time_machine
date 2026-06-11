<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  item: { type: Object, default: null },
  canPrev: { type: Boolean, required: true },
  canNext: { type: Boolean, required: true },
})

const emit = defineEmits(['update:modelValue', 'prev', 'next'])

const open = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

function onPrev() {
  emit('prev')
}

function onNext() {
  emit('next')
}
</script>

<template>
  <el-dialog v-model="open" width="560" align-center>
    <template #header>
      <div class="flex items-center justify-between">
        <div class="text-base font-semibold text-zinc-900">详情</div>
        <div class="text-xs text-zinc-500">点行打开 · 可在弹窗内切换上一条/下一条</div>
      </div>
    </template>

    <div v-if="item" class="space-y-3">
      <div class="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
        <div class="text-sm font-medium text-zinc-900">{{ item.title }}</div>
        <div class="mt-1 text-xs text-zinc-600">{{ item.id }} · {{ item.owner }}</div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-lg border border-zinc-200 p-3">
          <div class="text-xs text-zinc-500">状态</div>
          <div class="mt-1">
            <el-tag :type="item.status === 'open' ? 'success' : 'info'" effect="light">
              {{ item.status === 'open' ? '进行中' : '已关闭' }}
            </el-tag>
          </div>
        </div>
        <div class="rounded-lg border border-zinc-200 p-3">
          <div class="text-xs text-zinc-500">创建时间</div>
          <div class="mt-1 text-sm text-zinc-900">{{ item.createdAt }}</div>
        </div>
      </div>

      <div class="rounded-lg border border-zinc-200 p-3">
        <div class="text-xs text-zinc-500">标签</div>
        <div class="mt-2 flex flex-wrap gap-1">
          <el-tag v-for="t in item.tags" :key="t" type="primary" effect="plain" size="small">{{ t }}</el-tag>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center justify-between">
        <div class="flex gap-2">
          <el-button :disabled="!canPrev" @click="onPrev">上一条</el-button>
          <el-button :disabled="!canNext" @click="onNext">下一条</el-button>
        </div>
        <el-button type="primary" @click="open = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

