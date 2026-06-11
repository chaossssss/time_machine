<script setup>
defineProps({
  items: { type: Array, required: true },
  loading: { type: Boolean, required: true },
})

const emit = defineEmits(['rowClick'])

function onRowClick(row) {
  emit('rowClick', row)
}
</script>

<template>
  <div class="rounded-xl border border-zinc-200 bg-white shadow-sm">
    <el-table :data="items" style="width: 100%" :loading="loading" @row-click="onRowClick">
      <el-table-column prop="id" label="ID" width="110" />
      <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 'open' ? 'success' : 'info'" effect="light">
            {{ scope.row.status === 'open' ? '进行中' : '已关闭' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="标签" min-width="200">
        <template #default="scope">
          <div class="flex flex-wrap gap-1">
            <el-tag v-for="t in scope.row.tags" :key="t" type="primary" effect="plain" size="small">
              {{ t }}
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="owner" label="负责人" width="120" />
      <el-table-column prop="createdAt" label="创建时间" width="180" show-overflow-tooltip />
    </el-table>
  </div>
</template>
