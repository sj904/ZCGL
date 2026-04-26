<template>
  <div class="workflow-apply">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">我的申请</h2>
          <el-dropdown>
            <el-button type="primary">
              <el-icon><Plus /></el-icon>
              新建申请
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleCreateApply('receive')">
                  <el-icon><TakeawayBox /></el-icon>
                  资产领用
                </el-dropdown-item>
                <el-dropdown-item @click="handleCreateApply('transfer')">
                  <el-icon><Transfer /></el-icon>
                  资产调拨
                </el-dropdown-item>
                <el-dropdown-item @click="handleCreateApply('scrap')">
                  <el-icon><Delete /></el-icon>
                  资产报废
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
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
        <el-table-column prop="department" label="所属部门" width="100" />
        <el-table-column prop="applyDate" label="申请日期" width="120" />
        <el-table-column prop="status" label="申请状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', workflowStore.getStatusInfo(row.status).class]">
              {{ workflowStore.getStatusInfo(row.status).label }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="currentStep" label="当前步骤" width="150">
          <template #default="{ row }">
            <span v-if="row.status === 'pending'">
              第{{ row.currentStep }}步：{{ row.steps.find(s => s.stepNo === row.currentStep)?.name }}
            </span>
            <span v-else-if="row.status === 'approved'">已完成</span>
            <span v-else-if="row.status === 'rejected'">已驳回</span>
            <span v-else>{{ workflowStore.getStatusInfo(row.status).label }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link size="small" @click="handleView(row)">
                <el-icon><View /></el-icon>
                详情
              </el-button>
              <el-button 
                type="warning" 
                link 
                size="small" 
                @click="handleCancel(row)" 
                v-if="row.status === 'pending'"
              >
                <el-icon><Close /></el-icon>
                撤销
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
      v-model="applyDialogVisible"
      :title="applyDialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form ref="applyFormRef" :model="applyForm" :rules="applyRules" label-width="100px">
        <el-form-item label="申请标题" prop="title">
          <el-input v-model="applyForm.title" placeholder="请输入申请标题" />
        </el-form-item>
        <el-form-item label="申请原因" prop="reason">
          <el-input v-model="applyForm.reason" type="textarea" :rows="3" placeholder="请输入申请原因" />
        </el-form-item>
        <el-form-item label="选择资产" prop="assets">
          <el-select 
            v-model="applyForm.assets" 
            multiple 
            filterable 
            placeholder="请选择资产" 
            style="width: 100%"
          >
            <el-option
              v-for="asset in availableAssets"
              :key="asset.id"
              :label="`${asset.assetNo} - ${asset.name}`"
              :value="{ id: asset.id, name: asset.name, assetNo: asset.assetNo }"
            />
          </el-select>
          <div class="selected-assets" v-if="applyForm.assets.length > 0">
            <el-tag 
              v-for="(asset, index) in applyForm.assets" 
              :key="index"
              closable
              @close="removeAsset(index)"
              style="margin-right: 5px; margin-bottom: 5px;"
            >
              {{ asset.assetNo }} - {{ asset.name }}
            </el-tag>
          </div>
        </el-form-item>
        <el-form-item label="目标部门" prop="toDepartment" v-if="applyType === 'transfer'">
          <el-select v-model="applyForm.toDepartment" placeholder="请选择目标部门" style="width: 100%">
            <el-option label="总经办" value="总经办" />
            <el-option label="技术部" value="技术部" />
            <el-option label="行政部" value="行政部" />
            <el-option label="设计部" value="设计部" />
            <el-option label="财务部" value="财务部" />
          </el-select>
        </el-form-item>
        <el-form-item label="预估残值" prop="scrapValue" v-if="applyType === 'scrap'">
          <el-input-number v-model="applyForm.scrapValue" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="applyDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitApply" :loading="submitting">提交申请</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWorkflowStore } from '../../store/workflow'
import { useAssetStore } from '../../store/asset'
import { useUserStore } from '../../store/user'

const router = useRouter()
const workflowStore = useWorkflowStore()
const assetStore = useAssetStore()
const userStore = useUserStore()

const loading = ref(false)
const submitting = ref(false)
const applyDialogVisible = ref(false)
const applyType = ref('')
const applyFormRef = ref(null)

const searchForm = reactive({
  type: '',
  status: '',
  keyword: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const applyForm = reactive({
  title: '',
  reason: '',
  assets: [],
  toDepartment: '',
  scrapValue: 0
})

const applyRules = {
  title: [{ required: true, message: '请输入申请标题', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入申请原因', trigger: 'blur' }],
  assets: [
    { 
      required: true, 
      validator: (rule, value, callback) => {
        if (value.length === 0) {
          callback(new Error('请至少选择一项资产'))
        } else {
          callback()
        }
      },
      trigger: 'change' 
    }
  ]
}

const filteredWorkflows = computed(() => {
  const params = { ...searchForm, applicantId: userStore.currentUserId }
  return workflowStore.searchWorkflows(params)
})

const tableData = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return filteredWorkflows.value.slice(start, end)
})

const applyDialogTitle = computed(() => {
  const typeInfo = workflowStore.getTypeInfo(applyType.value)
  return `新建${typeInfo.label}申请`
})

const availableAssets = computed(() => {
  if (applyType.value === 'receive') {
    return assetStore.assets.filter(a => a.status === 'normal')
  }
  return assetStore.assets.filter(a => a.status !== 'scrap')
})

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  workflowStore.refresh()
  assetStore.refresh()
  pagination.total = filteredWorkflows.value.length
}

const handleSearch = () => {
  pagination.currentPage = 1
  pagination.total = filteredWorkflows.value.length
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.status = ''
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

const handleCancel = (row) => {
  ElMessageBox.confirm(`确定要撤销申请【${row.title}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    workflowStore.cancelWorkflow(row.id)
    ElMessage.success('撤销成功')
    refreshData()
  }).catch(() => {})
}

const handleCreateApply = (type) => {
  applyType.value = type
  applyForm.title = ''
  applyForm.reason = ''
  applyForm.assets = []
  applyForm.toDepartment = ''
  applyForm.scrapValue = 0
  applyDialogVisible.value = true
}

const removeAsset = (index) => {
  applyForm.assets.splice(index, 1)
}

const handleSubmitApply = async () => {
  if (!applyFormRef.value) return
  
  await applyFormRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true
      setTimeout(() => {
        const workflowData = {
          type: applyType.value,
          typeName: workflowStore.getTypeInfo(applyType.value).label,
          title: applyForm.title,
          assets: applyForm.assets,
          reason: applyForm.reason
        }
        
        if (applyType.value === 'transfer') {
          workflowData.fromDepartment = userStore.currentUser?.department
          workflowData.toDepartment = applyForm.toDepartment
        }
        
        if (applyType.value === 'scrap') {
          workflowData.scrapValue = applyForm.scrapValue
        }
        
        workflowStore.createWorkflow(workflowData)
        ElMessage.success('申请提交成功')
        applyDialogVisible.value = false
        submitting.value = false
        refreshData()
      }, 500)
    }
  })
}
</script>
