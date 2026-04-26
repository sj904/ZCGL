<template>
  <div class="role-selector">
    <el-dropdown trigger="click" @command="handleCommand">
      <span class="role-selector-trigger">
        <el-icon :size="16"><UserFilled /></el-icon>
        <span class="role-name">{{ currentRole?.name || '请选择角色' }}</span>
        <el-icon class="el-icon--right"><ArrowDown /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item 
            v-for="role in availableRoles" 
            :key="role.id"
            :command="role.id"
            :disabled="role.status !== 'active'"
            :class="{ 'is-active': role.id === currentRoleId }"
          >
            <div class="role-item">
              <span class="role-item-name">{{ role.name }}</span>
              <span class="role-item-code">({{ role.code }})</span>
            </div>
          </el-dropdown-item>
          <el-dropdown-item divided>
            <div class="switch-user">
              <span>切换用户:</span>
              <el-select 
                v-model="selectedUserId" 
                size="small" 
                placeholder="选择用户"
                style="width: 120px; margin-left: 8px;"
                @change="handleUserChange"
              >
                <el-option 
                  v-for="user in users" 
                  :key="user.id" 
                  :label="user.name" 
                  :value="user.id"
                />
              </el-select>
            </div>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

const selectedUserId = ref(userStore.currentUserId)
const currentRoleId = computed(() => userStore.currentRoleId)
const currentRole = computed(() => userStore.currentRole)
const users = computed(() => userStore.users)

const availableRoles = computed(() => {
  const user = userStore.currentUser
  if (!user || !user.roleIds) return []
  return userStore.roles.filter(r => user.roleIds.includes(r.id))
})

watch(() => userStore.currentUserId, (newVal) => {
  selectedUserId.value = newVal
})

const handleCommand = (roleId) => {
  userStore.switchRole(roleId)
  ElMessage.success(`已切换到角色：${userStore.currentRole?.name}`)
  router.push('/dashboard')
}

const handleUserChange = (userId) => {
  userStore.switchUser(userId)
  ElMessage.success(`已切换到用户：${userStore.currentUser?.name}`)
  router.push('/dashboard')
}
</script>

<style scoped>
.role-selector {
  cursor: pointer;
}

.role-selector-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  transition: background-color 0.2s;
}

.role-selector-trigger:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.role-name {
  font-size: 14px;
  color: #fff;
}

.role-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-item-name {
  font-weight: 500;
}

.role-item-code {
  color: #909399;
  font-size: 12px;
}

.is-active {
  background-color: #ecf5ff !important;
  color: #409eff !important;
}

.switch-user {
  display: flex;
  align-items: center;
  color: #606266;
  font-size: 13px;
}
</style>
