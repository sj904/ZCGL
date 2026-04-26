<template>
  <div class="workflow-approve">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">待我审批</h2>
          <el-badge :value="pendingCount" class="badge-item">
            <el-button type="primary" disabled>
              <el-icon><Bell /></el-icon>
              待审批数量
            </el-button>
          </el-badge>
        </div>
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
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="申请标题/编号" clearable style="width: 200px" />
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

      <div v-if="pendingWorkflows.length === 0" class="empty-data">
        <el-icon :size="64" color="#c0c4cc"><CircleCheck /></el-icon>
        <h3 style="margin-top: 20px; color: #909399;">暂无待审批事项</h3>
        <p style="margin-top: 10px; color: #c0c4cc;">您的工作已全部完成，请继续保持！</p>
      </div>

      <div v-else class="workflow-list">
        <div 
          v-for="workflow in tableData" 
          :key="workflow.id"
          class="workflow-card"
        >
          <div class="workflow-card-header">
            <div class="workflow-info">
              <el-tag type="primary">
                <el-icon>
                  <component :is="workflowStore.getTypeInfo(workflow.type).icon" />
                </el-icon>
                {{ workflow.typeName }}
              </el-tag>
              <span class="workflow-no">{{ workflow.workflowNo }}</span>
              <span class="status-tag status-pending">待审批</span>
            </div>
            <div class="workflow-actions">
              <el-button type="primary" link @click="handleView(workflow)">
                <el-icon><View /></el-icon>
                查看详情
              </el-button>
            </div>
          </div>
          
          <div class="workflow-card-body">
            <h3 class="workflow-title">{{ workflow.title }}</h3>
            <div class="workflow-detail">
              <div class="detail-item">
                <span class="detail-label">申请人：</span>
                <span class="detail-value">{{ workflow.applicant }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">所属部门：</span>
                <span class="detail-value">{{ workflow.department }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">申请日期：</span>
                <span class="detail-value">{{ workflow.applyDate }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">当前步骤：</span>
                <span class="detail-value">
                  第{{ workflow.currentStep }}步：{{ currentStepName(workflow) }}
                </span>
              </div>
            </div>
            
            <div class="workflow-assets" v-if="workflow.assets && workflow.assets.length > 0">
              <div class="assets-label">涉及资产：</div>
              <div class="assets-list">
                <el-tag 
                  v-for="(asset, index) in workflow.assets" 
                  :key="index"
                  type="info"
                  style="margin-right: 5px; margin-bottom: 5px;"
                >
                  {{ asset.assetNo }} - {{ asset.name }}
                </el-tag>
              </div>
            </div>
            
            <div class="workflow-reason" v-if="workflow.reason">
              <div class="reason-label">申请原因：</div>
              <div class="reason-content">{{ workflow.reason }}</div>
            </div>
          </div>
          
          <div class="workflow-card-footer">
            <div class="approve-form">
              <el-input 
                v-model="approveComments[workflow.id]" 
                type="textarea" 
                :rows="2" 
                placeholder="请输入审批意见（选填）"
                style="width: 100%;"
              />
            </div>
            <div class="approve-actions">
              <el-button type="success" @click="handleApprove(workflow, true)">
                <el-icon><CircleCheck /></el-icon>
                通过
              </el-button>
              <el-button type="danger" @click="handleApprove(workflow, false)">
                <el-icon><CircleClose /></el-icon>
                驳回
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <el-pagination
        v-if="pendingWorkflows.length > 0"
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50]"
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWorkflowStore } from '../../store/workflow'
import { useUserStore } from '../../store/user'

const router = useRouter()
const workflowStore = useWorkflowStore()
const userStore = useUserStore()

const searchForm = reactive({
  type: '',
  keyword: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const approveComments = reactive({})

const pendingWorkflows = computed(() => {
  let workflows = workflowStore.getMyPendingWorkflows(userStore.currentUserId)
  
  if (searchForm.type) {
    workflows = workflows.filter(w => w.type === searchForm.type)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    workflows = workflows.filter(w => 
      w.title.toLowerCase().includes(keyword) ||
      w.workflowNo.toLowerCase().includes(keyword)
    )
  }
  
  return workflows
})

const pendingCount = computed(() => pendingWorkflows.value.length)

const tableData = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return pendingWorkflows.value.slice(start, end)
})

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  workflowStore.refresh()
  pagination.total = pendingWorkflows.value.length
}

const currentStepName = (workflow) => {
  const step = workflow.steps.find(s => s.stepNo === workflow.currentStep)
  return step?.name || ''
}

const handleSearch = () => {
  pagination.currentPage = 1
  pagination.total = pendingWorkflows.value.length
}

const handleReset = () => {
  searchForm.type = ''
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

const handleApprove = (workflow, isApproved) => {
  const comment = approveComments[workflow.id] || ''
  const actionText = isApproved ? '通过' : '驳回'
  
  ElMessageBox.confirm(
    `确定要${actionText}该申请吗？`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: isApproved ? 'success' : 'warning'
    }
  ).then(() => {
    workflowStore.approveWorkflow(workflow.id, comment, isApproved)
    ElMessage.success(`审批${actionText}成功`)
    delete approveComments[workflow.id]
    refreshData()
  }).catch(() => {})
}
</script>

<style scoped>
.badge-item :deep(.el-badge__content) {
  background-color: #f56c6c;
}

.empty-data {
  text-align: center;
  padding: 60px;
}

.workflow-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.workflow-card {
  background-color: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s;
}

.workflow-card:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.workflow-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #fafafa;
  border-bottom: 1px solid #ebeef5;
}

.workflow-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.workflow-no {
  color: #606266;
  font-size: 13px;
}

.workflow-card-body {
  padding: 20px;
}

.workflow-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 15px;
}

.workflow-detail {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.detail-item {
  display: flex;
  align-items: center;
}

.detail-label {
  color: #909399;
  font-size: 13px;
}

.detail-value {
  color: #303133;
  font-size: 13px;
}

.workflow-assets, .workflow-reason {
  margin-bottom: 10px;
}

.assets-label, .reason-label {
  color: #909399;
  font-size: 13px;
  margin-bottom: 8px;
}

.reason-content {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
}

.workflow-card-footer {
  padding: 15px 20px;
  background-color: #f5f7fa;
  border-top: 1px solid #ebeef5;
}

.approve-form {
  margin-bottom: 15px;
}

.approve-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
