<template>
  <div class="workflow-history">
    <div class="page-container">
      <div class="page-header">
        <h2 class="page-title">审批历史</h2>
      </div>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="申请类型">
          <el-select v-model="searchForm.type" placeholder="请选择" clearable style="width: 150px">
            <el-option 
              v-for="(info, type) in workflowStore.workflowTypeMap" 
              :key="type" 
              :label="info.label" 
              :value="type" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申请状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option 
              v-for="(info, status) in workflowStore.workflowStatusMap" 
              :key="status" 
              :label="info.label" 
              :value="status" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申请日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="申请标题/编号/申请人" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table 
        :data="tableData" 
        border 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="workflowNo" label="申请编号" width="140" fixed="left" />
        <el-table-column prop="typeName" label="申请类型" width="120">
          <template #default="{ row }">
            <el-tag>
              <el-icon>
                <component :is="workflowStore.getTypeInfo(row.type).icon" />
              </el-icon>
              {{ row.typeName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="申请标题" min-width="250">
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">
              {{ row.title }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="department" label="所属部门" width="100" />
        <el-table-column prop="applyDate" label="申请日期" width="120" />
        <el-table-column prop="status" label="申请状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', workflowStore.getStatusInfo(row.status).class]">
              {{ workflowStore.getStatusInfo(row.status).label }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="最后更新" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkflowStore } from '../../store/workflow'

const router = useRouter()
const workflowStore = useWorkflowStore()

const loading = ref(false)

const searchForm = reactive({
  type: '',
  status: '',
  dateRange: [],
  keyword: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const filteredWorkflows = computed(() => {
  let workflows = [...workflowStore.workflows]
  
  if (searchForm.type) {
    workflows = workflows.filter(w => w.type === searchForm.type)
  }
  
  if (searchForm.status) {
    workflows = workflows.filter(w => w.status === searchForm.status)
  }
  
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const [startDate, endDate] = searchForm.dateRange
    workflows = workflows.filter(w => {
      const applyDate = w.applyDate
      return applyDate >= startDate && applyDate <= endDate
    })
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    workflows = workflows.filter(w => 
      w.title.toLowerCase().includes(keyword) ||
      w.workflowNo.toLowerCase().includes(keyword) ||
      w.applicant.toLowerCase().includes(keyword)
    )
  }
  
  return workflows.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const tableData = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return filteredWorkflows.value.slice(start, end)
})

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  workflowStore.refresh()
  pagination.total = filteredWorkflows.value.length
}

const handleSearch = () => {
  pagination.currentPage = 1
  pagination.total = filteredWorkflows.value.length
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.status = ''
  searchForm.dateRange = []
  searchForm.keyword = ''
  handleSearch()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
}

const handleView = (row) => {
  router.push(`/workflow/detail/${row.id}`)
}
</script>
