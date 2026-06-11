<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Object, required: true },
  tagsOptions: { type: Array, required: true },
  dirty: { type: Boolean, required: true },
  loading: { type: Boolean, required: true },
})

const emit = defineEmits(['update:modelValue', 'apply', 'reset'])

const model = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

function onApply() {
  emit('apply')
}

function onReset() {
  emit('reset')
}
</script>

<template>
  <div class="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
    <div class="flex items-center justify-between">
      <div class="text-sm font-semibold text-zinc-900">筛选</div>
      <el-tag v-if="dirty" type="warning" effect="light" size="small">未应用更改</el-tag>
    </div>

    <el-form class="mt-3" label-position="top">
      <el-form-item label="关键词">
        <el-input v-model="model.keyword" placeholder="标题/负责人" clearable :disabled="loading" />
      </el-form-item>

      <el-form-item label="状态">
        <el-select v-model="model.status" placeholder="全部" :disabled="loading">
          <el-option label="全部" value="all" />
          <el-option label="进行中" value="open" />
          <el-option label="已关闭" value="closed" />
        </el-select>
      </el-form-item>

      <el-form-item label="标签（任意命中）">
        <el-select v-model="model.tags" multiple collapse-tags collapse-tags-tooltip :disabled="loading">
          <el-option v-for="t in tagsOptions" :key="t" :label="t" :value="t" />
        </el-select>
      </el-form-item>

      <el-form-item label="日期范围">
        <el-date-picker
          v-model="model.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始"
          end-placeholder="结束"
          value-format="YYYY-MM-DD"
          :disabled="loading"
        />
      </el-form-item>

      <div class="mt-2 flex gap-2">
        <el-button type="primary" class="flex-1" :loading="loading" @click="onApply">应用筛选</el-button>
        <el-button class="flex-1" :disabled="loading" @click="onReset">重置</el-button>
      </div>
    </el-form>
  </div>
</template>
