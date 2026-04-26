<template>
  <div class="dashboard">
    <div class="page-container">
      <div class="page-header">
        <h2 class="page-title">数据概览</h2>
      </div>
      
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
            <el-icon :size="32"><Box /></el-icon>
            <div class="stat-number">{{ statistics.total }}</div>
            <div class="stat-label">资产总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%)">
            <el-icon :size="32"><UserFilled /></el-icon>
            <div class="stat-number">{{ statistics.byStatus.using || 0 }}</div>
            <div class="stat-label">使用中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
            <el-icon :size="32"><Warning /></el-icon>
            <div class="stat-number">{{ statistics.byStatus.maintain || 0 }}</div>
            <div class="stat-label">维护中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
            <el-icon :size="32"><Money /></el-icon>
            <div class="stat-number">¥{{ formatMoney(statistics.totalValue) }}</div>
            <div class="stat-label">资产总值</div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card class="card-item">
            <template #header>
              <span>资产状态分布</span>
            </template>
            <el-table :data="statusTableData" border>
              <el-table-column prop="status" label="状态" width="120">
                <template #default="{ row }">
                  <span :class="['status-tag', row.class]">{{ row.label }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="count" label="数量" />
              <el-table-column prop="percentage" label="占比">
                <template #default="{ row }">
                  <el-progress :percentage="row.percentage" :stroke-width="10" :show-text="false" />
                  <span style="margin-left: 8px;">{{ row.percentage }}%</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card class="card-item">
            <template #header>
              <span>待办事项</span>
            </template>
            <div v-if="pendingWorkflows.length === 0" class="empty-todo">
              <el-icon :size="48" color="#c0c4cc"><CircleCheck /></el-icon>
              <p style="margin-top: 10px; color: #909399;">暂无待办事项</p>
            </div>
            <div v-else class="todo-list">
              <div 
                v-for="workflow in pendingWorkflows" 
                :key="workflow.id" 
                class="todo-item"
                @click="goToWorkflowDetail(workflow.id)"
              >
                <div class="todo-header">
                  <span class="todo-type">{{ workflow.typeName }}</span>
                  <span class="status-tag status-pending">待审批</span>
                </div>
                <div class="todo-title">{{ workflow.title }}</div>
                <div class="todo-footer">
                  <span>申请人：{{ workflow.applicant }}</span>
                  <span>申请时间：{{ workflow.applyDate }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="24">
          <el-card class="card-item">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>最新资产</span>
                <el-button type="primary" link @click="goToAssetList">查看全部</el-button>
              </div>
            </template>
            <el-table :data="recentAssets" border>
              <el-table-column prop="assetNo" label="资产编号" width="140" />
              <el-table-column prop="name" label="资产名称" />
              <el-table-column prop="category" label="资产分类" width="120" />
              <el-table-column prop="brand" label="品牌" width="100" />
              <el-table-column prop="purchasePrice" label="采购价格" width="120">
                <template #default="{ row }">
                  ¥{{ formatMoney(row.purchasePrice) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <span :class="['status-tag', assetStore.getStatusInfo(row.status).class]">
                    {{ assetStore.getStatusInfo(row.status).label }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="180" />
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAssetStore } from '../store/asset'
import { useWorkflowStore } from '../store/workflow'
import { useUserStore } from '../store/user'

const router = useRouter()
const assetStore = useAssetStore()
const workflowStore = useWorkflowStore()
const userStore = useUserStore()

const statistics = computed(() => assetStore.getStatistics())

const statusTableData = computed(() => {
  const data = []
  const total = statistics.value.total || 1
  
  for (const [status, info] of Object.entries(assetStore.assetStatusMap)) {
    const count = statistics.value.byStatus[status] || 0
    data.push({
      status,
      label: info.label,
      class: info.class,
      count,
      percentage: Math.round((count / total) * 100)
    })
  }
  
  return data
})

const recentAssets = computed(() => {
  return [...assetStore.assets]
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    .slice(0, 5)
})

const pendingWorkflows = computed(() => {
  return workflowStore.getMyPendingWorkflows(userStore.currentUserId)
})

const formatMoney = (value) => {
  if (!value) return '0.00'
  return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

const goToAssetList = () => {
  router.push('/asset/list')
}

const goToWorkflowDetail = (id) => {
  router.push(`/workflow/detail/${id}`)
}
</script>

<style scoped>
.dashboard {
  height: 100%;
}

.empty-todo {
  text-align: center;
  padding: 40px;
}

.todo-list {
  max-height: 300px;
  overflow-y: auto;
}

.todo-item {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.todo-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.todo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.todo-type {
  font-weight: 600;
  color: #409eff;
}

.todo-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 8px;
}

.todo-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}
</style>
