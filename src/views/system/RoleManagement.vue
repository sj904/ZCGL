<template>
  <div class="role-management">
    <div class="page-container">
      <div class="page-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h2 class="page-title">角色管理</h2>
          <el-button type="primary" @click="handleAdd" v-if="hasPermission('system:add')">
            <el-icon><Plus /></el-icon>
            新增角色
          </el-button>
        </div>
      </div>

      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="card-item">
            <template #header>
              <span>角色列表</span>
            </template>
            <div class="role-list">
              <div 
                v-for="role in roles" 
                :key="role.id"
                class="role-item"
                :class="{ 'is-active': selectedRole?.id === role.id }"
                @click="handleSelectRole(role)"
              >
                <div class="role-item-header">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <el-icon :size="18" color="#409eff"><UserFilled /></el-icon>
                    <span class="role-item-name">{{ role.name }}</span>
                  </div>
                  <el-tag :type="role.status === 'active' ? 'success' : 'danger'" size="small">
                    {{ role.status === 'active' ? '启用' : '禁用' }}
                  </el-tag>
                </div>
                <div class="role-item-info">
                  <span class="role-item-code">编码：{{ role.code }}</span>
                  <span class="role-item-perms">权限数：{{ role.permissions?.length || 0 }}</span>
                </div>
                <div class="role-item-desc">{{ role.description }}</div>
              </div>
              <div v-if="roles.length === 0" class="empty-role">
                <el-icon :size="32" color="#c0c4cc"><UserFilled /></el-icon>
                <p style="margin-top: 10px; color: #909399;">暂无角色数据</p>
              </div>
            </div>
          </el-card>
        </el-col>

        <el-col :span="16">
          <el-card class="card-item" v-if="selectedRole">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>角色详情</span>
                <div>
                  <el-button type="primary" link size="small" @click="handleEdit" v-if="hasPermission('system:edit')">
                    <el-icon><Edit /></el-icon>
                    编辑角色
                  </el-button>
                  <el-button 
                    type="warning" 
                    link 
                    size="small" 
                    @click="handleToggleStatus"
                    v-if="hasPermission('system:edit')"
                  >
                    <el-icon>
                      <component :is="selectedRole.status === 'active' ? 'CircleClose' : 'CircleCheck'" />
                    </el-icon>
                    {{ selectedRole.status === 'active' ? '禁用' : '启用' }}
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
              <el-descriptions-item label="角色名称">{{ selectedRole.name }}</el-descriptions-item>
              <el-descriptions-item label="角色编码">{{ selectedRole.code }}</el-descriptions-item>
              <el-descriptions-item label="角色状态">
                <el-tag :type="selectedRole.status === 'active' ? 'success' : 'danger'">
                  {{ selectedRole.status === 'active' ? '启用' : '禁用' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ selectedRole.createTime }}</el-descriptions-item>
              <el-descriptions-item label="角色描述" :span="2">{{ selectedRole.description }}</el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-if="selectedRole">
            <template #header>
              <span>权限配置</span>
            </template>
            <el-tree
              ref="permTreeRef"
              :data="permissionTree"
              :props="{ label: 'name', children: 'children' }"
              show-checkbox
              node-key="id"
              :default-checked-keys="selectedRole.permissions"
              :check-strictly="true"
              highlight-current
            >
              <template #default="{ node, data }">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <el-icon :size="16">
                    <component :is="data.type === 'menu' ? 'Menu' : 'Cursor'" />
                  </el-icon>
                  <span>{{ data.name }}</span>
                  <el-tag size="small" effect="plain" style="margin-left: 8px;">
                    {{ data.type === 'menu' ? '菜单' : '按钮' }}
                  </el-tag>
                </div>
              </template>
            </el-tree>
            <div style="margin-top: 20px; text-align: right;">
              <el-button type="primary" @click="handleSavePermissions" v-if="hasPermission('system:edit')">
                <el-icon><Check /></el-icon>
                保存权限
              </el-button>
            </div>
          </el-card>

          <el-card class="card-item" style="margin-top: 20px;" v-else>
            <div class="empty-selection">
              <el-icon :size="48" color="#c0c4cc"><Pointer /></el-icon>
              <p style="margin-top: 10px; color: #909399;">请从左侧选择一个角色查看详情</p>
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
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入角色编码（英文）" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="角色状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">启用</el-radio>
            <el-radio value="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入角色描述"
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

const submitting = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const selectedRole = ref(null)
const permTreeRef = ref(null)
const formRef = ref(null)

const form = reactive({
  id: '',
  name: '',
  code: '',
  status: 'active',
  description: '',
  permissions: []
})

const rules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[a-zA-Z_]+$/, message: '角色编码只能包含英文和下划线', trigger: 'blur' }
  ]
}

const roles = computed(() => userStore.roles)

const permissionTree = computed(() => {
  const permissions = userStore.permissions
  const tree = []
  const map = {}
  
  permissions.forEach(p => {
    map[p.id] = { ...p, children: [] }
  })
  
  permissions.forEach(p => {
    if (p.parentId && map[p.parentId]) {
      map[p.parentId].children.push(map[p.id])
    } else if (!p.parentId) {
      tree.push(map[p.id])
    }
  })
  
  return tree
})

const dialogTitle = computed(() => isEdit.value ? '编辑角色' : '新增角色')

const hasPermission = (code) => userStore.hasPermission(code)

onMounted(() => {
  refreshData()
})

const refreshData = () => {
  userStore.refresh()
}

const handleSelectRole = (role) => {
  selectedRole.value = role
}

const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogVisible.value = true
}

const handleEdit = () => {
  if (!selectedRole.value) return
  resetForm()
  Object.assign(form, {
    id: selectedRole.value.id,
    name: selectedRole.value.name,
    code: selectedRole.value.code,
    status: selectedRole.value.status,
    description: selectedRole.value.description,
    permissions: [...selectedRole.value.permissions]
  })
  isEdit.value = true
  dialogVisible.value = true
}

const handleToggleStatus = () => {
  if (!selectedRole.value) return
  const newStatus = selectedRole.value.status === 'active' ? 'inactive' : 'active'
  const actionText = newStatus === 'active' ? '启用' : '禁用'
  
  ElMessageBox.confirm(`确定要${actionText}角色【${selectedRole.value.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.updateRole(selectedRole.value.id, { status: newStatus })
    selectedRole.value.status = newStatus
    ElMessage.success(`${actionText}成功`)
  }).catch(() => {})
}

const handleDelete = () => {
  if (!selectedRole.value) return
  
  ElMessageBox.confirm(`确定要删除角色【${selectedRole.value.name}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    userStore.deleteRole(selectedRole.value.id)
    selectedRole.value = null
    ElMessage.success('删除成功')
    refreshData()
  }).catch(() => {})
}

const handleSavePermissions = () => {
  if (!selectedRole.value || !permTreeRef.value) return
  
  const checkedKeys = permTreeRef.value.getCheckedKeys()
  const halfCheckedKeys = permTreeRef.value.getHalfCheckedKeys()
  const allKeys = [...checkedKeys, ...halfCheckedKeys]
  
  ElMessageBox.confirm('确定要保存权限配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    userStore.updateRole(selectedRole.value.id, { permissions: allKeys })
    selectedRole.value.permissions = allKeys
    ElMessage.success('权限保存成功')
  }).catch(() => {})
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      submitting.value = true
      setTimeout(() => {
        const roleData = {
          name: form.name,
          code: form.code,
          status: form.status,
          description: form.description,
          permissions: form.permissions
        }
        
        if (!isEdit.value) {
          userStore.addRole(roleData)
          ElMessage.success('新增成功')
        } else {
          userStore.updateRole(form.id, roleData)
          ElMessage.success('编辑成功')
          if (selectedRole.value?.id === form.id) {
            Object.assign(selectedRole.value, roleData)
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
    status: 'active',
    description: '',
    permissions: []
  })
}
</script>

<style scoped>
.role-list {
  max-height: 500px;
  overflow-y: auto;
}

.role-item {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.role-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.role-item.is-active {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.role-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.role-item-name {
  font-weight: 600;
  color: #303133;
}

.role-item-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.role-item-desc {
  font-size: 12px;
  color: #606266;
  line-height: 1.5;
}

.empty-role, .empty-selection {
  text-align: center;
  padding: 40px;
}
</style>
