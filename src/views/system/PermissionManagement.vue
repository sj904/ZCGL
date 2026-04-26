<template>
  <div class="permission-management">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">权限管理</h2>
          <el-button type="primary" @click="handleAdd" v-if="hasPermission('system:add')">
            <el-icon><Plus /></el-icon>
            新增权限
          </el-button>
        </div>
      </div>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="card-item">
            <template #header>
              <span>权限列表</span>
            </template>
            <el-tree
              ref="treeRef"
              :data="permissionTree"
              :props="{ label: 'name', children: 'children' }"
              highlight-current
              node-key="id"
              default-expand-all
              @node-click="handleNodeClick"
            >
              <template #default="{ node, data }">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <el-icon :size="16" :color="data.type === 'menu' ? '#409eff' : '#67c23a'">
                    <component :is="data.type === 'menu' ? 'Menu' : 'Cursor'" />
                  </el-icon>
                  <span>{{ data.name }}</span>
                  <el-tag size="small" effect="plain" style="margin-left: 8px;">
                    {{ data.type === 'menu' ? '菜单' : '按钮' }}
                  </el-tag>
                </div>
              </template>
            </el-tree>
          </el-card>
        </el-col>

        <el-col :span="16">
          <el-card class="card-item" v-if="selectedPermission">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>权限详情</span>
                <div>
                  <el-button type="primary" link size="small" @click="handleEdit" v-if="hasPermission('system:edit')">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button 
                    type="danger" 
                    link 
                    size="small" 
                    @click="handleDelete"
                    v-if="hasPermission('system:delete')"
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </div>
              </div>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="权限名称">{{ selectedPermission.name }}</el-descriptions-item>
              <el-descriptions-item label="权限编码">{{ selectedPermission.code }}</el-descriptions-item>
              <el-descriptions-item label="权限类型">
                <el-tag :type="selectedPermission.type === 'menu' ? 'primary' : 'success'">
                  {{ selectedPermission.type === 'menu' ? '菜单权限' : '按钮权限' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="父级权限">
                {{ parentPermission?.name || '无（顶级权限）' }}
              </el-descriptions-item>
              <el-descriptions-item label="权限描述" :span="2">{{ selectedPermission.description }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-if="selectedPermission">
            <template #header>
              <span>相关角色</span>
            </template>
            <div v-if="relatedRoles.length > 0">
              <el-tag 
                v-for="role in relatedRoles" 
                :key="role.id"
                type="info"
                size="large"
                style="margin-right: 10px; margin-bottom: 10px;"
              >
                {{ role.name }}
              </el-tag>
            </div>
            <div v-else class="empty-data">
              <p style="color: #909399;">暂无角色拥有此权限</p>
            </div>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-else>
            <div class="empty-selection">
              <el-icon :size="48" color="#c0c4cc"><Pointer /></el-icon>
              <p style="margin-top: 10px; color: #909399;">请从左侧选择一个权限查看详情</p>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle" 
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules" 
        label-width="100px"
      >
        <el-form-item label="权限名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="权限编码" prop="code">
          <el-input v-model="form.code" placeholder="格式：模块:操作，如：asset:view" />
        </el-form-item>
        <el-form-item label="权限类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="menu">菜单权限</el-radio>
            <el-radio value="button">按钮权限</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="父级权限" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="permissionTree"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择父级权限（可选）"
            clearable
            check-strictly
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="权限描述" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入权限描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../../store/user'

const userStore = useUserStore()

const treeRef = ref(null)
const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const selectedPermission = ref(null)
const formRef = ref(null)

const form = reactive({
  id: '',
  name: '',
  code: '',
  type: 'button',
  parentId: null,
  description: ''
})

const rules = {
  name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入权限编码', trigger: 'blur' },
    { pattern: /^[a-z]+:[a-z]+$/, message: '权限编码格式应为：模块:操作，如：asset:view', trigger: 'blur' }
  ],
  type: [{ required: true, message: '请选择权限类型', trigger: 'change' }]
}

const permissions = computed(() => userStore.permissions)

const permissionTree = computed(() => {
  const perms = userStore.permissions
  const tree = []
  const map = {}
  
  perms.forEach(p => {
    map[p.id] = { ...p, children: [] }
  })
  
  perms.forEach(p => {
    if (p.parentId && map[p.parentId]) {
      map[p.parentId].children.push(map[p.id])
    } else if (!p.parentId) {
      tree.push(map[p.id])
    }
  })
  
  return tree
})

const parentPermission = computed(() => {
  if (!selectedPermission.value || !selectedPermission.value.parentId) return null
  return userStore.permissions.find(p => p.id === selectedPermission.value.parentId)
})

const relatedRoles = computed(() => {
  if (!selectedPermission.value) return []
  return userStore.roles.filter(role => 
    role.permissions.includes(selectedPermission.value.id)
  )
})

const dialogTitle = computed(() => isEdit.value ? '编辑权限' : '新增权限')

const hasPermission = (code) => userStore.hasPermission(code)

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  userStore.refresh()
}

const handleNodeClick = (data) => {
  selectedPermission.value = data
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogVisible.value = true
}

const handleEdit = () => {
  if (!selectedPermission.value) return
  resetForm()
  Object.assign(form, {
    id: selectedPermission.value.id,
    name: selectedPermission.value.name,
    code: selectedPermission.value.code,
    type: selectedPermission.value.type,
    parentId: selectedPermission.value.parentId,
    description: selectedPermission.value.description
  })
  isEdit.value = true
  dialogVisible.value = true
}

const handleDelete = () => {
  if (!selectedPermission.value) return
  
  const hasChildren = userStore.permissions.some(p => p.parentId === selectedPermission.value.id)
  if (hasChildren) {
    ElMessage.warning('该权限存在子权限，无法删除')
    return
  }
  
  if (relatedRoles.value.length > 0) {
    ElMessage.warning('该权限已被角色使用，无法删除')
    return
  }
  
  ElMessageBox.confirm(`确定要删除权限【${selectedPermission.value.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.deletePermission(selectedPermission.value.id)
    selectedPermission.value = null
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
        const permData = {
          name: form.name,
          code: form.code,
          type: form.type,
          parentId: form.parentId || null,
          description: form.description
        }
        
        if (!isEdit.value) {
          userStore.addPermission(permData)
          ElMessage.success('新增成功')
        } else {
          userStore.updatePermission(form.id, permData)
          ElMessage.success('编辑成功')
          if (selectedPermission.value?.id === form.id) {
            Object.assign(selectedPermission.value, permData)
          }
        }
        
        dialogVisible.value = false
        submitting.value = false
        refreshData()
      }, 500)
    }
  })
}

const resetForm = () => {
  Object.assign(form, {
    id: '',
    name: '',
    code: '',
    type: 'button',
    parentId: null,
    description: ''
  })
}
</script>

<style scoped>
.empty-selection, .empty-data {
  text-align: center;
  padding: 40px;
}
</style>
