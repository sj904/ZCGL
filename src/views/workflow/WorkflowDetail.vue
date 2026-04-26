<template>
  <div class="workflow-detail">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <el-button link @click="goBack">
              <el-icon><ArrowLeft /></el-icon>
              返回
            </el-button>
            <h2 class="page-title">申请详情</h2>
          </div>
          <div v-if="workflow">
            <el-tag 
              :type="getStatusTagType(workflow.status)"
              effect="dark"
              size="large"
            >
              {{ workflowStore.getStatusInfo(workflow.status).label }}
            </el-tag>
            <el-button 
              type="warning" 
              @click="handleCancel" 
              v-if="workflow.status === 'pending' && isApplicant"
              style="margin-left: 10px;"
            >
              <el-icon><Close /></el-icon>
              撤销申请
            </el-button>
          </div>
        </div>
      </div>

      <el-row :gutter="20" v-if="workflow">
        <el-col :span="16">
          <el-card class="card-item">
            <template #header>
              <span>申请信息</span>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="申请编号">{{ workflow.workflowNo }}</el-descriptions-item>
              <el-descriptions-item label="申请类型">
                <el-tag>
                  <el-icon>
                    <component :is="workflowStore.getTypeInfo(workflow.type).icon" />
                  </el-icon>
                  {{ workflow.typeName }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="申请标题" :span="2">{{ workflow.title }}</el-descriptions-item>
              <el-descriptions-item label="申请人">{{ workflow.applicant }}</el-descriptions-item>
              <el-descriptions-item label="所属部门">{{ workflow.department }}</el-descriptions-item>
              <el-descriptions-item label="申请日期">{{ workflow.applyDate }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <span :class="['status-tag', workflowStore.getStatusInfo(workflow.status).class]" style="font-size: 14px;">
                  {{ workflowStore.getStatusInfo(workflow.status).label }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ workflow.createTime }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ workflow.updateTime }}</el-descriptions-item>
              <el-descriptions-item label="申请原因" :span="2">{{ workflow.reason }}</el-descriptions-item>
              <el-descriptions-item label="目标部门" :span="2" v-if="workflow.type === 'transfer'">
                从【{{ workflow.fromDepartment }}】调拨到【{{ workflow.toDepartment }}】
              </el-descriptions-item>
              <el-descriptions-item label="预估残值" :span="2" v-if="workflow.type === 'scrap'">
                ¥{{ formatMoney(workflow.scrapValue) }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>涉及资产</span>
            </template>
            <el-table :data="workflow.assets" border>
              <el-table-column prop="assetNo" label="资产编号" width="140" />
              <el-table-column prop="name" label="资产名称" />
            </el-table>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>审批流程</span>
            </template>
            <el-steps 
              :active="workflow.currentStep - (workflow.status === 'approved' ? 0 : 1)" 
              finish-status="success"
              align-center
            >
              <el-step
                v-for="step in workflow.steps"
                :key="step.id"
                :title="step.name"
                :description="getStepDescription(step)"
                :status="getStepStatus(step)"
              >
                <template #icon>
                  <el-icon v-if="step.status === 'approved'" color="#67c23a"><CircleCheck /></el-icon>
                  <el-icon v-else-if="step.status === 'rejected'" color="#f56c6c"><CircleClose /></el-icon>
                  <el-icon v-else-if="step.stepNo === workflow.currentStep && workflow.status === 'pending'" color="#409eff"><Loading /></el-icon>
                  <el-icon v-else><MoreFilled /></el-icon>
                </template>
              </el-step>
            </el-steps>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>审批记录</span>
            </template>
            <el-timeline>
              <el-timeline-item
                timestamp="申请创建"
                placement="top"
                type="primary"
              >
                <el-card shadow="never">
                  <p><strong>申请人：</strong>{{ workflow.applicant }}</p>
                  <p><strong>申请时间：</strong>{{ workflow.createTime }}</p>
                  <p><strong>操作：</strong>创建申请</p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item
                v-for="step in workflow.steps"
                :key="step.id"
                :timestamp="step.handleTime || '待处理'"
                placement="top"
                :type="step.status === 'approved' ? 'success' : step.status === 'rejected' ? 'danger' : 'warning'"
              >
                <el-card shadow="never">
                  <p><strong>审批人：</strong>{{ step.approver }}</p>
                  <p v-if="step.handleTime"><strong>审批时间：</strong>{{ step.handleTime }}</p>
                  <p>
                    <strong>审批状态：</strong>
                    <span v-if="step.status === 'approved'" style="color: #67c23a;">已通过</span>
                    <span v-else-if="step.status === 'rejected'" style="color: #f56c6c;">已驳回</span>
                    <span v-else style="color: #e6a23c;">待审批</span>
                  </p>
                  <p v-if="step.comment">
                    <strong>审批意见：</strong>{{ step.comment }}
                  </p>
                </el-card>
              </el-timeline-item>
              <el-timeline-item
                v-if="workflow.status === 'cancelled'"
                timestamp="已撤销"
                placement="top"
                type="info"
              >
                <el-card shadow="never">
                  <p><strong>操作：</strong>申请人撤销了申请</p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="card-item" v-if="canApprove">
            <template #header>
              <span>快速审批</span>
            </template>
            <el-form>
              <el-form-item label="审批意见">
                <el-input 
                  v-model="approveComment" 
                  type="textarea" 
                  :rows="4" 
                  placeholder="请输入审批意见（选填）"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="success" @click="handleQuickApprove(true)" style="width: 48%;">
                  <el-icon><CircleCheck /></el-icon>
                  通过
                </el-button>
                <el-button type="danger" @click="handleQuickApprove(false)" style="width: 48%; margin-left: 4%;">
                  <el-icon><CircleClose /></el-icon>
                  驳回
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>状态说明</span>
            </template>
            <div class="status-explanation">
              <div class="status-item">
                <span class="status-tag status-pending">审批中</span>
                <span class="status-desc">申请正在审批流程中</span>
              </div>
              <div class="status-item">
                <span class="status-tag status-approved">已通过</span>
                <span class="status-desc">申请已完成所有审批</span>
              </div>
              <div class="status-item">
                <span class="status-tag status-rejected">已驳回</span>
                <span class="status-desc">申请被审批人驳回</span>
              </div>
            </div>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>操作日志</span>
            </template>
            <div class="operation-log">
              <div class="log-item">
                <div class="log-time">{{ workflow.createTime }}</div>
                <div class="log-content">申请人【{{ workflow.applicant }}】创建了申请</div>
              </div>
              <div 
                v-for="step in workflow.steps" 
                :key="step.id"
                class="log-item"
                v-if="step.handleTime"
              >
                <div class="log-time">{{ step.handleTime }}</div>
                <div class="log-content">
                  审批人【{{ step.approver }}】
                  {{ step.status === 'approved' ? '通过' : '驳回' }}了申请
                  <span v-if="step.comment">，意见：{{ step.comment }}</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWorkflowStore } from '../../store/workflow'
import { useUserStore } from '../../store/user'

const route = useRoute()
const router = useRouter()
const workflowStore = useWorkflowStore()
const userStore = useUserStore()

const workflowId = computed(() => route.params.id)
const workflow = ref(null)
const approveComment = ref('')

const isApplicant = computed(() => {
  return workflow.value?.applicantId === userStore.currentUserId
})

const canApprove = computed(() => {
  if (!workflow.value) return false
  if (workflow.value.status !== 'pending') return false
  const currentStep = workflow.value.steps.find(s => s.stepNo === workflow.value.currentStep)
  return currentStep?.approverId === userStore.currentUserId && currentStep?.status === 'pending'
})

onMounted(() => {
  loadWorkflowDetail()
})

const loadWorkflowDetail = () => {
  workflowStore.refresh()
  const data = workflowStore.getWorkflowById(workflowId.value)
  if (data) {
    workflow.value = data
  }
}

const goBack = () => {
  router.back()
}

const getStatusTagType = (status) => {
  const map = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    cancelled: 'info',
    draft: 'info'
  }
  return map[status] || ''
}

const getStepStatus = (step) => {
  if (step.status === 'approved') return 'success'
  if (step.status === 'rejected') return 'error'
  if (step.stepNo === workflow.value?.currentStep && workflow.value?.status === 'pending') return 'process'
  return 'wait'
}

const getStepDescription = (step) => {
  if (step.status === 'approved') return `${step.approver} 已通过`
  if (step.status === 'rejected') return `${step.approver} 已驳回`
  if (step.stepNo === workflow.value?.currentStep && workflow.value?.status === 'pending') return `待 ${step.approver} 审批`
  return '等待审批'
}

const handleCancel = () => {
  ElMessageBox.confirm('确定要撤销该申请吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    workflowStore.cancelWorkflow(workflowId.value)
    ElMessage.success('申请已撤销')
    loadWorkflowDetail()
  }).catch(() => {})
}

const handleQuickApprove = (isApproved) => {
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
    workflowStore.approveWorkflow(workflowId.value, approveComment.value, isApproved)
    ElMessage.success(`审批${actionText}成功`)
    approveComment.value = ''
    loadWorkflowDetail()
  }).catch(() => {})
}

const formatMoney = (value) => {
  if (!value) return '0.00'
  return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}
</script>

<style scoped>
.status-explanation {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-desc {
  font-size: 13px;
  color: #606266;
}

.operation-log {
  max-height: 300px;
  overflow-y: auto;
}

.log-item {
  padding: 10px 0;
  border-bottom: 1px solid #ebeef5;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.log-content {
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
}
</style>
