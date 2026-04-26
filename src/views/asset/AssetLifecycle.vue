<template>
  <div class="asset-lifecycle">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">生命周期管理</h2>
          <div>
            <el-button type="primary" @click="handleAddRecord" v-if="hasPermission('asset:edit')">
              <el-icon><Plus /></el-icon>
              新增记录
            </el-button>
          </div>
        </div>
      </div>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="card-item">
            <template #header>
              <span>资产列表</span>
            </template>
            <el-input 
              v-model="assetSearchKeyword" 
              placeholder="搜索资产名称/编号"
              clearable
              style="margin-bottom: 15px;"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <div class="asset-list-container">
              <div 
                v-for="asset in filteredAssetList" 
                :key="asset.id"
                class="asset-item"
                :class="{ 'is-active': selectedAsset?.id === asset.id }"
                @click="handleSelectAsset(asset)"
              >
                <div class="asset-item-header">
                  <span class="asset-item-name">{{ asset.name }}</span>
                  <span :class="['status-tag', assetStore.getStatusInfo(asset.status).class]">
                    {{ assetStore.getStatusInfo(asset.status).label }}
                  </span>
                </div>
                <div class="asset-item-info">
                  <span>编号：{{ asset.assetNo }}</span>
                  <span>分类：{{ asset.category }}</span>
                </div>
              </div>
              <div v-if="filteredAssetList.length === 0" class="empty-asset">
                <el-icon :size="32" color="#c0c4cc"><Box /></el-icon>
                <p style="margin-top: 10px; color: #909399;">暂无资产数据</p>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="16">
          <el-card class="card-item" v-if="selectedAsset">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>资产信息</span>
                <div>
                  <el-button type="primary" link size="small" @click="goToDetail">
                    <el-icon><View /></el-icon>
                    查看详情
                  </el-button>
                </div>
              </div>
            </template>
            <el-descriptions :column="3" border size="small">
              <el-descriptions-item label="资产编号">{{ selectedAsset.assetNo }}</el-descriptions-item>
              <el-descriptions-item label="资产名称">{{ selectedAsset.name }}</el-descriptions-item>
              <el-descriptions-item label="资产分类">{{ selectedAsset.category }}</el-descriptions-item>
              <el-descriptions-item label="品牌">{{ selectedAsset.brand }}</el-descriptions-item>
              <el-descriptions-item label="采购日期">{{ selectedAsset.purchaseDate }}</el-descriptions-item>
              <el-descriptions-item label="采购价格">¥{{ formatMoney(selectedAsset.purchasePrice) }}</el-descriptions-item>
              <el-descriptions-item label="所属部门">{{ selectedAsset.department }}</el-descriptions-item>
              <el-descriptions-item label="使用人">{{ selectedAsset.user || '暂无' }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <span :class="['status-tag', assetStore.getStatusInfo(selectedAsset.status).class]">
                  {{ assetStore.getStatusInfo(selectedAsset.status).label }}
                </span>
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-if="selectedAsset">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>生命周期时间线</span>
                <div>
                  <el-tag v-if="currentLifecycleStage" type="primary" effect="dark">
                    当前阶段：{{ currentLifecycleStage }}
                  </el-tag>
                </div>
              </div>
            </template>
            
            <div v-if="assetLifecycleRecords.length === 0" class="empty-lifecycle">
              <el-icon :size="48" color="#c0c4cc"><Timer /></el-icon>
              <p style="margin-top: 10px; color: #909399;">暂无生命周期记录</p>
            </div>
            
            <el-timeline v-else>
              <el-timeline-item
                v-for="(record, index) in assetLifecycleRecords"
                :key="record.id"
                :timestamp="record.operateTime"
                placement="top"
                :type="getTimelineType(record.type)"
                :hollow="index === 0"
              >
                <el-card shadow="never" :class="['lifecycle-card', { 'is-first': index === 0 }]">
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
                  
                  <div style="margin-bottom: 10px;">
                    <strong>操作描述：</strong>{{ record.description }}
                  </div>
                  
                  <div v-if="record.beforeStatus || record.afterStatus" style="display: flex; gap: 20px; margin-bottom: 10px;">
                    <div v-if="record.beforeStatus">
                      <span style="color: #909399;">变更前：</span>
                      <span :class="['status-tag', assetStore.getStatusInfo(record.beforeStatus).class]">
                        {{ assetStore.getStatusInfo(record.beforeStatus).label }}
                      </span>
                    </div>
                    <div v-if="record.beforeStatus && record.afterStatus">
                      <el-icon color="#409eff"><ArrowRight /></el-icon>
                    </div>
                    <div v-if="record.afterStatus">
                      <span style="color: #909399;">变更后：</span>
                      <span :class="['status-tag', assetStore.getStatusInfo(record.afterStatus).class]">
                        {{ assetStore.getStatusInfo(record.afterStatus).label }}
                      </span>
                    </div>
                  </div>
                  
                  <div v-if="record.remark" style="color: #909399; font-size: 12px;">
                    <strong>备注：</strong>{{ record.remark }}
                  </div>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-else>
            <div class="empty-selection">
              <el-icon :size="48" color="#c0c4cc"><Pointer /></el-icon>
              <p style="margin-top: 10px; color: #909399;">请从左侧选择一个资产查看其生命周期</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog
      v-model="recordDialogVisible"
      title="新增生命周期记录"
      width="600px"
    >
      <el-form :model="recordForm" label-width="100px">
        <el-form-item label="操作类型">
          <el-select v-model="recordForm.type" placeholder="请选择" style="width: 100%">
            <el-option label="采购入库" value="purchase" />
            <el-option label="资产领用" value="receive" />
            <el-option label="资产归还" value="return" />
            <el-option label="资产调拨" value="transfer" />
            <el-option label="维护保养" value="maintain" />
            <el-option label="资产报废" value="scrap" />
            <el-option label="其他操作" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作描述">
          <el-input v-model="recordForm.description" type="textarea" :rows="3" placeholder="请输入操作描述" />
        </el-form-item>
        <el-form-item label="状态变更">
          <div style="display: flex; align-items: center; gap: 10px;">
            <el-select v-model="recordForm.beforeStatus" placeholder="变更前状态" style="width: 150px">
              <el-option 
                v-for="(info, status) in assetStore.assetStatusMap" 
                :key="status" 
                :label="info.label" 
                :value="status" 
              />
            </el-select>
            <el-icon color="#409eff"><ArrowRight /></el-icon>
            <el-select v-model="recordForm.afterStatus" placeholder="变更后状态" style="width: 150px">
              <el-option 
                v-for="(info, status) in assetStore.assetStatusMap" 
                :key="status" 
                :label="info.label" 
                :value="status" 
              />
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="recordForm.remark" type="textarea" :rows="2" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitRecord">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAssetStore } from '../../store/asset'
import { useUserStore } from '../../store/user'

const router = useRouter()
const assetStore = useAssetStore()
const userStore = useUserStore()

const assetSearchKeyword = ref('')
const selectedAsset = ref(null)
const recordDialogVisible = ref(false)

const recordForm = reactive({
  type: '',
  description: '',
  beforeStatus: '',
  afterStatus: '',
  remark: ''
})

const typeNameMap = {
  purchase: '采购入库',
  receive: '资产领用',
  return: '资产归还',
  transfer: '资产调拨',
  maintain: '维护保养',
  scrap: '资产报废',
  other: '其他操作'
}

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

const filteredAssetList = computed(() => {
  let assets = [...assetStore.assets]
  if (assetSearchKeyword.value) {
    const keyword = assetSearchKeyword.value.toLowerCase()
    assets = assets.filter(a => 
      a.name.toLowerCase().includes(keyword) ||
      a.assetNo.toLowerCase().includes(keyword)
    )
  }
  return assets
})

const assetLifecycleRecords = computed(() => {
  if (!selectedAsset.value) return []
  return assetStore.getLifecycleRecordsByAssetId(selectedAsset.value.id)
})

const currentLifecycleStage = computed(() => {
  if (!assetLifecycleRecords.value.length) return null
  return assetLifecycleRecords.value[0].typeName
})

const hasPermission = (code) => userStore.hasPermission(code)

onMounted(() => {
  assetStore.refresh()
})

watch(() => selectedAsset.value, () => {
  if (selectedAsset.value) {
    recordForm.beforeStatus = selectedAsset.value.status
  }
})

const handleSelectAsset = (asset) => {
  selectedAsset.value = asset
  recordForm.beforeStatus = asset.status
}

const goToDetail = () => {
  if (selectedAsset.value) {
    router.push(`/asset/detail/${selectedAsset.value.id}`)
  }
}

const handleAddRecord = () => {
  if (!selectedAsset.value) {
    ElMessage.warning('请先选择一个资产')
    return
  }
  recordForm.type = ''
  recordForm.description = ''
  recordForm.beforeStatus = selectedAsset.value.status
  recordForm.afterStatus = ''
  recordForm.remark = ''
  recordDialogVisible.value = true
}

const handleSubmitRecord = () => {
  if (!recordForm.type) {
    ElMessage.warning('请选择操作类型')
    return
  }
  if (!recordForm.description) {
    ElMessage.warning('请输入操作描述')
    return
  }

  assetStore.addLifecycleRecord({
    assetId: selectedAsset.value.id,
    assetName: selectedAsset.value.name,
    assetNo: selectedAsset.value.assetNo,
    type: recordForm.type,
    typeName: typeNameMap[recordForm.type] || '其他操作',
    operator: userStore.currentUser?.name || '系统',
    beforeStatus: recordForm.beforeStatus || null,
    afterStatus: recordForm.afterStatus || null,
    description: recordForm.description,
    remark: recordForm.remark
  })

  if (recordForm.afterStatus && recordForm.afterStatus !== selectedAsset.value.status) {
    assetStore.updateAsset(selectedAsset.value.id, {
      status: recordForm.afterStatus
    })
    selectedAsset.value.status = recordForm.afterStatus
  }

  ElMessage.success('记录添加成功')
  recordDialogVisible.value = false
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
.asset-list-container {
  max-height: 500px;
  overflow-y: auto;
}

.asset-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.asset-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.asset-item.is-active {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.asset-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.asset-item-name {
  font-weight: 600;
  color: #303133;
}

.asset-item-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.empty-asset, .empty-lifecycle, .empty-selection {
  text-align: center;
  padding: 40px;
}

.lifecycle-card {
  margin-bottom: 10px;
}

.lifecycle-card.is-first {
  border-left: 3px solid #67c23a;
}
</style>
