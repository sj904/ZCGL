<template>
  <div class="asset-detail">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <el-button link @click="goBack">
              <el-icon><ArrowLeft /></el-icon>
              返回
            </el-button>
            <h2 class="page-title">资产详情</h2>
          </div>
          <div>
            <el-button type="primary" @click="handleEdit" v-if="hasPermission('asset:edit')">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="success" @click="handleReceive" v-if="hasPermission('workflow:apply') && canReceive">
              <el-icon><TakeawayBox /></el-icon>
              领用申请
            </el-button>
            <el-button type="warning" @click="handleTransfer" v-if="hasPermission('workflow:apply')">
              <el-icon><Transfer /></el-icon>
              调拨申请
            </el-button>
            <el-button type="danger" @click="handleScrap" v-if="hasPermission('workflow:apply') && canScrap">
              <el-icon><Delete /></el-icon>
              报废申请
            </el-button>
          </div>
        </div>
      </div>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="card-item">
            <template #header>
              <span>基本信息</span>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="资产编号">{{ asset.assetNo }}</el-descriptions-item>
              <el-descriptions-item label="资产名称">{{ asset.name }}</el-descriptions-item>
              <el-descriptions-item label="资产分类">{{ asset.category }}</el-descriptions-item>
              <el-descriptions-item label="品牌">{{ asset.brand }}</el-descriptions-item>
              <el-descriptions-item label="规格型号" :span="2">{{ asset.specification }}</el-descriptions-item>
              <el-descriptions-item label="采购日期">{{ asset.purchaseDate }}</el-descriptions-item>
              <el-descriptions-item label="采购价格">
                <span style="color: #f56c6c; font-weight: 600; font-size: 16px;">
                  ¥{{ formatMoney(asset.purchasePrice) }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="供应商">{{ asset.supplier }}</el-descriptions-item>
              <el-descriptions-item label="质保期限">{{ asset.warrantyPeriod }}</el-descriptions-item>
              <el-descriptions-item label="所属部门">{{ asset.department }}</el-descriptions-item>
              <el-descriptions-item label="使用人">{{ asset.user || '暂无' }}</el-descriptions-item>
              <el-descriptions-item label="存放地点">{{ asset.location }}</el-descriptions-item>
              <el-descriptions-item label="资产状态">
                <span :class="['status-tag', assetStore.getStatusInfo(asset.status).class]" style="font-size: 14px;">
                  {{ assetStore.getStatusInfo(asset.status).label }}
                </span>
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ asset.createTime }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ asset.updateTime }}</el-descriptions-item>
              <el-descriptions-item label="备注说明" :span="2">{{ asset.description || '暂无' }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>生命周期记录</span>
            </template>
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in lifecycleRecords"
                :key="record.id"
                :timestamp="record.operateTime"
                placement="top"
                :type="getTimelineType(record.type)"
                :hollow="index === 0"
              >
                <el-card shadow="never">
                  <template #header>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <div style="display: flex; align-items: center; gap: 8px;">
                        <el-icon :size="18" :color="getRecordColor(record.type)">
                          <component :is="getRecordIcon(record.type)" />
                        </el-icon>
                        <span style="font-weight: 600;">{{ record.typeName }}</span>
                        <el-tag v-if="index === 0" type="success" effect="dark" size="small">当前</el-tag>
                      </div>
                      <span style="color: #909399; font-size: 12px;">操作人：{{ record.operator }}</span>
                    </div>
                  </template>
                  <p>{{ record.description }}</p>
                  <div v-if="record.beforeStatus || record.afterStatus" style="margin-top: 10px;">
                    <span v-if="record.beforeStatus">
                      变更前：
                      <span :class="['status-tag', assetStore.getStatusInfo(record.beforeStatus).class]">
                        {{ assetStore.getStatusInfo(record.beforeStatus).label }}
                      </span>
                    </span>
                    <span v-if="record.beforeStatus && record.afterStatus" style="margin: 0 10px;">→</span>
                    <span v-if="record.afterStatus">
                      变更后：
                      <span :class="['status-tag', assetStore.getStatusInfo(record.afterStatus).class]">
                        {{ assetStore.getStatusInfo(record.afterStatus).label }}
                      </span>
                    </span>
                  </div>
                  <p v-if="record.remark" style="margin-top: 10px; color: #909399; font-size: 12px;">
                    备注：{{ record.remark }}
                  </p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
            <div v-if="lifecycleRecords.length === 0" class="empty-data">
              <el-icon :size="48" color="#c0c4cc"><Timer /></el-icon>
              <p style="margin-top: 10px; color: #909399;">暂无生命周期记录</p>
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card class="card-item">
            <template #header>
              <span>快速操作</span>
            </template>
            <div class="quick-actions">
              <div class="action-item" @click="handleReceive" v-if="canReceive">
                <el-icon :size="24" color="#67c23a"><TakeawayBox /></el-icon>
                <span>领用申请</span>
              </div>
              <div class="action-item" @click="handleTransfer">
                <el-icon :size="24" color="#409eff"><Transfer /></el-icon>
                <span>调拨申请</span>
              </div>
              <div class="action-item" @click="handleScrap" v-if="canScrap">
                <el-icon :size="24" color="#f56c6c"><Delete /></el-icon>
                <span>报废申请</span>
              </div>
              <div class="action-item" @click="handleEdit" v-if="hasPermission('asset:edit')">
                <el-icon :size="24" color="#e6a23c"><Edit /></el-icon>
                <span>编辑信息</span>
              </div>
            </div>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>状态流转</span>
            </template>
            <el-steps direction="vertical" :active="currentStepIndex">
              <el-step title="采购入库" description="资产采购完成，入库登记">
                <template #icon>
                  <el-icon><CirclePlus /></el-icon>
                </template>
              </el-step>
              <el-step title="资产领用" description="员工申请领用资产">
                <template #icon>
                  <el-icon><TakeawayBox /></el-icon>
                </template>
              </el-step>
              <el-step title="使用中" description="资产正常使用">
                <template #icon>
                  <el-icon><UserFilled /></el-icon>
                </template>
              </el-step>
              <el-step title="维护保养" description="资产定期维护或故障维修">
                <template #icon>
                  <el-icon><Tools /></el-icon>
                </template>
              </el-step>
              <el-step title="资产报废" description="资产达到使用寿命或损坏报废">
                <template #icon>
                  <el-icon><Delete /></el-icon>
                </template>
              </el-step>
            </el-steps>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;">
            <template #header>
              <span>相关申请</span>
            </template>
            <div v-if="relatedWorkflows.length === 0" class="empty-data">
              <p style="color: #909399;">暂无相关申请记录</p>
            </div>
            <div v-else>
              <div 
                v-for="workflow in relatedWorkflows" 
                :key="workflow.id"
                class="workflow-item"
                @click="goToWorkflowDetail(workflow.id)"
              >
                <div class="workflow-item-header">
                  <span>{{ workflow.typeName }}</span>
                  <span :class="['status-tag', workflowStore.getStatusInfo(workflow.status).class]">
                    {{ workflowStore.getStatusInfo(workflow.status).label }}
                  </span>
                </div>
                <div class="workflow-item-title">{{ workflow.title }}</div>
                <div class="workflow-item-footer">
                  <span>{{ workflow.applyDate }}</span>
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
import { useAssetStore } from '../../store/asset'
import { useWorkflowStore } from '../../store/workflow'
import { useUserStore } from '../../store/user'

const route = useRoute()
const router = useRouter()
const assetStore = useAssetStore()
const workflowStore = useWorkflowStore()
const userStore = useUserStore()

const assetId = computed(() => route.params.id)
const asset = ref({})
const lifecycleRecords = ref([])

const typeIconMap = {
  purchase: 'CirclePlus',
  receive: 'TakeawayBox',
  return: 'ArrowLeft',
  transfer: 'RefreshRight',
  maintain: 'Tools',
  scrap: 'Delete',
  other: 'More'
}

const typeColorMap = {
  purchase: '#67c23a',
  receive: '#409eff',
  return: '#909399',
  transfer: '#e6a23c',
  maintain: '#f56c6c',
  scrap: '#909399',
  other: '#606266'
}

const canReceive = computed(() => asset.value.status === 'normal')
const canScrap = computed(() => asset.value.status !== 'scrap')

const currentStepIndex = computed(() => {
  const status = asset.value.status
  const map = {
    normal: 0,
    using: 2,
    maintain: 3,
    scrap: 4
  }
  return map[status] ?? 0
})

const relatedWorkflows = computed(() => {
  return workflowStore.workflows.filter(w => 
    w.assets.some(a => a.id === assetId.value)
  ).slice(0, 5)
})

const hasPermission = (code) => userStore.hasPermission(code)

onMounted(() => {
  assetStore.refresh()
  workflowStore.refresh()
  loadAssetDetail()
})

const loadAssetDetail = () => {
  const data = assetStore.getAssetById(assetId.value)
  if (data) {
    asset.value = data
    lifecycleRecords.value = assetStore.getLifecycleRecordsByAssetId(assetId.value)
  }
}

const goBack = () => {
  router.back()
}

const handleEdit = () => {
  ElMessage.info('编辑功能可在资产列表页面操作')
}

const handleReceive = () => {
  if (!canReceive.value) {
    ElMessage.warning('该资产当前状态不是闲置，无法申请领用')
    return
  }
  ElMessageBox.confirm(`确定要申请领用资产【${asset.value.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    workflowStore.createWorkflow({
      type: 'receive',
      typeName: '资产领用',
      title: `申请领用【${asset.value.name}】`,
      assets: [{
        id: asset.value.id,
        name: asset.value.name,
        assetNo: asset.value.assetNo
      }],
      reason: '办公需要'
    })
    ElMessage.success('领用申请已提交，等待审批')
  }).catch(() => {})
}

const handleTransfer = () => {
  ElMessageBox.prompt('请输入调拨目标部门', '资产调拨申请', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPlaceholder: '请输入目标部门'
  }).then(({ value }) => {
    if (!value) {
      ElMessage.warning('请输入目标部门')
      return
    }
    workflowStore.createWorkflow({
      type: 'transfer',
      typeName: '资产调拨',
      title: `申请调拨【${asset.value.name}】`,
      assets: [{
        id: asset.value.id,
        name: asset.value.name,
        assetNo: asset.value.assetNo
      }],
      reason: '工作需要',
      fromDepartment: asset.value.department,
      toDepartment: value
    })
    ElMessage.success('调拨申请已提交，等待审批')
  }).catch(() => {})
}

const handleScrap = () => {
  if (!canScrap.value) {
    ElMessage.warning('该资产已报废')
    return
  }
  ElMessageBox.prompt('请输入报废原因', '资产报废申请', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputPlaceholder: '请输入报废原因'
  }).then(({ value }) => {
    if (!value) {
      ElMessage.warning('请输入报废原因')
      return
    }
    workflowStore.createWorkflow({
      type: 'scrap',
      typeName: '资产报废',
      title: `申请报废【${asset.value.name}】`,
      assets: [{
        id: asset.value.id,
        name: asset.value.name,
        assetNo: asset.value.assetNo
      }],
      reason: value,
      scrapValue: 0
    })
    ElMessage.success('报废申请已提交，等待审批')
  }).catch(() => {})
}

const goToWorkflowDetail = (id) => {
  router.push(`/workflow/detail/${id}`)
}

const getTimelineType = (type) => {
  const map = {
    purchase: 'success',
    receive: 'primary',
    return: 'info',
    transfer: 'warning',
    maintain: 'danger',
    scrap: 'info',
    other: ''
  }
  return map[type] || ''
}

const getRecordIcon = (type) => {
  return typeIconMap[type] || 'More'
}

const getRecordColor = (type) => {
  return typeColorMap[type] || '#606266'
}

const formatMoney = (value) => {
  if (!value) return '0.00'
  return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}
</script>

<style scoped>
.empty-data {
  text-align: center;
  padding: 20px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-item:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.action-item span {
  margin-top: 8px;
  font-size: 14px;
  color: #606266;
}

.workflow-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.workflow-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.workflow-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.workflow-item-title {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.workflow-item-footer {
  font-size: 12px;
  color: #909399;
}
</style>
