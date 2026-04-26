<template>
  <div class="asset-list">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">资产台账</h2>
          <div>
            <el-button type="primary" @click="handleAdd" v-if="hasPermission('asset:add')">
              <el-icon><Plus /></el-icon>
              新增资产
            </el-button>
            <el-button type="success" @click="handleBatchReceive" v-if="hasPermission('workflow:apply')">
              <el-icon><TakeawayBox /></el-icon>
              批量领用
            </el-button>
          </div>
        </div>
      </div>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="资产名称/编号/品牌" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="资产分类">
          <el-select v-model="searchForm.category" placeholder="请选择" clearable style="width: 150px">
            <el-option label="电子设备" value="电子设备" />
            <el-option label="办公设备" value="办公设备" />
            <el-option label="家具用具" value="家具用具" />
            <el-option label="交通工具" value="交通工具" />
          </el-select>
        </el-form-item>
        <el-form-item label="资产状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option 
              v-for="(info, status) in assetStore.assetStatusMap" 
              :key="status" 
              :label="info.label" 
              :value="status" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门">
          <el-select v-model="searchForm.department" placeholder="请选择" clearable style="width: 150px">
            <el-option label="总经办" value="总经办" />
            <el-option label="技术部" value="技术部" />
            <el-option label="行政部" value="行政部" />
            <el-option label="设计部" value="设计部" />
            <el-option label="财务部" value="财务部" />
          </el-select>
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
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="assetNo" label="资产编号" width="140" fixed="left" />
        <el-table-column prop="name" label="资产名称" min-width="200" fixed="left">
          <template #default="{ row }">
            <el-link type="primary" @click="handleView(row)">
              {{ row.name }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="资产分类" width="100" />
        <el-table-column prop="specification" label="规格型号" min-width="200" show-overflow-tooltip />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="purchaseDate" label="采购日期" width="120" />
        <el-table-column prop="purchasePrice" label="采购价格" width="120">
          <template #default="{ row }">
            ¥{{ formatMoney(row.purchasePrice) }}
          </template>
        </el-table-column>
        <el-table-column prop="department" label="所属部门" width="100" />
        <el-table-column prop="user" label="使用人" width="100" />
        <el-table-column prop="status" label="资产状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', assetStore.getStatusInfo(row.status).class]">
              {{ assetStore.getStatusInfo(row.status).label }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handleView(row)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button type="primary" link size="small" @click="handleEdit(row)" v-if="hasPermission('asset:edit')">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row)" v-if="hasPermission('asset:delete')">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </div>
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

    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules" 
        label-width="120px"
        class="form-container"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="资产编号" prop="assetNo">
              <el-input v-model="form.assetNo" placeholder="自动生成，可手动修改" :disabled="isEdit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资产名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入资产名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="资产分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
                <el-option label="电子设备" value="电子设备" />
                <el-option label="办公设备" value="办公设备" />
                <el-option label="家具用具" value="家具用具" />
                <el-option label="交通工具" value="交通工具" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-input v-model="form.brand" placeholder="请输入品牌" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="form.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购日期" prop="purchaseDate">
              <el-date-picker 
                v-model="form.purchaseDate" 
                type="date" 
                placeholder="选择日期" 
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购价格" prop="purchasePrice">
              <el-input-number 
                v-model="form.purchasePrice" 
                :min="0" 
                :precision="2" 
                placeholder="请输入采购价格"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-input v-model="form.supplier" placeholder="请输入供应商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质保期限" prop="warrantyPeriod">
              <el-input v-model="form.warrantyPeriod" placeholder="例如：2024-01-01至2027-01-01" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属部门" prop="department">
              <el-select v-model="form.department" placeholder="请选择" style="width: 100%">
                <el-option label="总经办" value="总经办" />
                <el-option label="技术部" value="技术部" />
                <el-option label="行政部" value="行政部" />
                <el-option label="设计部" value="设计部" />
                <el-option label="财务部" value="财务部" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用人" prop="user">
              <el-input v-model="form.user" placeholder="请输入使用人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="存放地点" prop="location">
              <el-input v-model="form.location" placeholder="请输入存放地点" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资产状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
                <el-option 
                  v-for="(info, status) in assetStore.assetStatusMap" 
                  :key="status" 
                  :label="info.label" 
                  :value="status" 
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注说明" prop="description">
              <el-input 
                v-model="form.description" 
                type="textarea" 
                :rows="3" 
                placeholder="请输入备注说明"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog 
      v-model="detailVisible" 
      title="资产详情" 
      width="900px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="资产编号">{{ currentAsset.assetNo }}</el-descriptions-item>
        <el-descriptions-item label="资产名称">{{ currentAsset.name }}</el-descriptions-item>
        <el-descriptions-item label="资产分类">{{ currentAsset.category }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ currentAsset.brand }}</el-descriptions-item>
        <el-descriptions-item label="规格型号" :span="2">{{ currentAsset.specification }}</el-descriptions-item>
        <el-descriptions-item label="采购日期">{{ currentAsset.purchaseDate }}</el-descriptions-item>
        <el-descriptions-item label="采购价格">¥{{ formatMoney(currentAsset.purchasePrice) }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ currentAsset.supplier }}</el-descriptions-item>
        <el-descriptions-item label="质保期限">{{ currentAsset.warrantyPeriod }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ currentAsset.department }}</el-descriptions-item>
        <el-descriptions-item label="使用人">{{ currentAsset.user }}</el-descriptions-item>
        <el-descriptions-item label="存放地点">{{ currentAsset.location }}</el-descriptions-item>
        <el-descriptions-item label="资产状态">
          <span :class="['status-tag', assetStore.getStatusInfo(currentAsset.status).class]">
            {{ assetStore.getStatusInfo(currentAsset.status).label }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ currentAsset.description }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>生命周期记录</el-divider>
      <el-timeline>
        <el-timeline-item
          v-for="record in lifecycleRecords"
          :key="record.id"
          :timestamp="record.operateTime"
          placement="top"
        >
          <el-card>
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>{{ record.typeName }}</span>
                <span style="color: #909399; font-size: 12px;">操作人：{{ record.operator }}</span>
              </div>
            </template>
            <p>{{ record.description }}</p>
            <p v-if="record.remark" style="color: #909399; font-size: 12px; margin-top: 8px;">
              备注：{{ record.remark }}
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>

    <el-dialog
      v-model="receiveDialogVisible"
      title="资产领用申请"
      width="700px"
    >
      <el-form :model="receiveForm" label-width="100px">
        <el-form-item label="申请原因">
          <el-input v-model="receiveForm.reason" type="textarea" :rows="3" placeholder="请输入申请原因" />
        </el-form-item>
        <el-form-item label="领用资产">
          <el-table :data="selectedAssets" border size="small">
            <el-table-column prop="assetNo" label="资产编号" />
            <el-table-column prop="name" label="资产名称" />
            <el-table-column prop="brand" label="品牌" />
          </el-table>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="receiveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReceive">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAssetStore } from '../../store/asset'
import { useWorkflowStore } from '../../store/workflow'
import { useUserStore } from '../../store/user'

const router = useRouter()
const assetStore = useAssetStore()
const workflowStore = useWorkflowStore()
const userStore = useUserStore()

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const receiveDialogVisible = ref(false)
const isEdit = ref(false)
const selectedAssets = ref([])
const formRef = ref(null)
const currentAsset = ref({})
const lifecycleRecords = ref([])

const searchForm = reactive({
  keyword: '',
  category: '',
  status: '',
  department: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const form = reactive({
  id: '',
  assetNo: '',
  name: '',
  category: '',
  specification: '',
  brand: '',
  purchaseDate: '',
  purchasePrice: 0,
  supplier: '',
  warrantyPeriod: '',
  department: '',
  user: '',
  location: '',
  status: 'normal',
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入资产名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择资产分类', trigger: 'change' }]
}

const receiveForm = reactive({
  reason: ''
})

const filteredAssets = computed(() => {
  return assetStore.searchAssets(searchForm)
})

const tableData = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return filteredAssets.value.slice(start, end)
})

const dialogTitle = computed(() => isEdit.value ? '编辑资产' : '新增资产')

const hasPermission = (code) => userStore.hasPermission(code)

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  assetStore.refresh()
  pagination.total = filteredAssets.value.length
}

const handleSearch = () => {
  pagination.currentPage = 1
  pagination.total = filteredAssets.value.length
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  searchForm.department = ''
  handleSearch()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
}

const handleCurrentChange = (page) => {
  pagination.currentPage = page
}

const handleSelectionChange = (selection) => {
  selectedAssets.value = selection
}

const handleAdd = () => {
  resetForm()
  form.assetNo = assetStore.generateAssetNo()
  isEdit.value = false
  dialogVisible.value = true
}

const handleEdit = (row) => {
  resetForm()
  Object.assign(form, row)
  isEdit.value = true
  dialogVisible.value = true
}

const handleView = (row) => {
  currentAsset.value = row
  lifecycleRecords.value = assetStore.getLifecycleRecordsByAssetId(row.id)
  detailVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定要删除资产【${row.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    assetStore.deleteAsset(row.id)
    ElMessage.success('删除成功')
    refreshData()
  }).catch(() => {})
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true
      setTimeout(() => {
        if (isEdit.value) {
          assetStore.updateAsset(form.id, form)
          ElMessage.success('编辑成功')
        } else {
          assetStore.addAsset(form)
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        submitting.value = false
        refreshData()
      }, 500)
    }
  })
}

const handleBatchReceive = () => {
  if (selectedAssets.value.length === 0) {
    ElMessage.warning('请先选择要领用的资产')
    return
  }
  const available = selectedAssets.value.filter(a => a.status === 'normal')
  if (available.length === 0) {
    ElMessage.warning('所选资产状态不是闲置状态，无法领用')
    return
  }
  selectedAssets.value = available
  receiveForm.reason = ''
  receiveDialogVisible.value = true
}

const handleSubmitReceive = () => {
  if (!receiveForm.reason) {
    ElMessage.warning('请输入申请原因')
    return
  }
  
  workflowStore.createWorkflow({
    type: 'receive',
    typeName: '资产领用',
    title: `申请领用${selectedAssets.value.length}项资产`,
    assets: selectedAssets.value.map(a => ({
      id: a.id,
      name: a.name,
      assetNo: a.assetNo
    })),
    reason: receiveForm.reason
  })
  
  ElMessage.success('申请已提交，等待审批')
  receiveDialogVisible.value = false
}

const resetForm = () => {
  Object.assign(form, {
    id: '',
    assetNo: '',
    name: '',
    category: '',
    specification: '',
    brand: '',
    purchaseDate: '',
    purchasePrice: 0,
    supplier: '',
    warrantyPeriod: '',
    department: '',
    user: '',
    location: '',
    status: 'normal',
    description: ''
  })
}

const formatMoney = (value) => {
  if (!value) return '0.00'
  return Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}
</script>
