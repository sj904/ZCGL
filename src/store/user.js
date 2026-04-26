import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '../utils/storage'

export const useUserStore = defineStore('user', () => {
  const users = ref(storage.get('users') || [])
  const roles = ref(storage.get('roles') || [])
  const permissions = ref(storage.get('permissions') || [])
  const currentUserId = ref(storage.get('currentUserId') || null)
  const currentRoleId = ref(storage.get('currentRoleId') || null)

  const currentUser = computed(() => {
    return users.value.find(u => u.id === currentUserId.value) || null
  })

  const currentRole = computed(() => {
    return roles.value.find(r => r.id === currentRoleId.value) || null
  })

  const userPermissions = computed(() => {
    if (!currentRole.value) return []
    const rolePermissions = currentRole.value.permissions || []
    return permissions.value.filter(p => rolePermissions.includes(p.id))
  })

  const userPermissionCodes = computed(() => {
    return userPermissions.value.map(p => p.code)
  })

  const hasPermission = (permissionCode) => {
    return userPermissionCodes.value.includes(permissionCode)
  }

  const switchUser = (userId) => {
    const user = users.value.find(u => u.id === userId)
    if (user) {
      currentUserId.value = userId
      storage.set('currentUserId', userId)
      if (user.roleIds && user.roleIds.length > 0) {
        switchRole(user.roleIds[0])
      }
    }
  }

  const switchRole = (roleId) => {
    currentRoleId.value = roleId
    storage.set('currentRoleId', roleId)
  }

  const addUser = (user) => {
    user.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    user.createTime = new Date().toLocaleString('zh-CN')
    users.value.push(user)
    storage.set('users', users.value)
  }

  const updateUser = (userId, updates) => {
    const index = users.value.findIndex(u => u.id === userId)
    if (index !== -1) {
      users.value[index] = { ...users.value[index], ...updates }
      storage.set('users', users.value)
    }
  }

  const deleteUser = (userId) => {
    const index = users.value.findIndex(u => u.id === userId)
    if (index !== -1) {
      users.value.splice(index, 1)
      storage.set('users', users.value)
    }
  }

  const addRole = (role) => {
    role.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    role.createTime = new Date().toLocaleString('zh-CN')
    roles.value.push(role)
    storage.set('roles', roles.value)
  }

  const updateRole = (roleId, updates) => {
    const index = roles.value.findIndex(r => r.id === roleId)
    if (index !== -1) {
      roles.value[index] = { ...roles.value[index], ...updates }
      storage.set('roles', roles.value)
    }
  }

  const deleteRole = (roleId) => {
    const index = roles.value.findIndex(r => r.id === roleId)
    if (index !== -1) {
      roles.value.splice(index, 1)
      storage.set('roles', roles.value)
    }
  }

  const addPermission = (permission) => {
    permission.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    permissions.value.push(permission)
    storage.set('permissions', permissions.value)
  }

  const updatePermission = (permissionId, updates) => {
    const index = permissions.value.findIndex(p => p.id === permissionId)
    if (index !== -1) {
      permissions.value[index] = { ...permissions.value[index], ...updates }
      storage.set('permissions', permissions.value)
    }
  }

  const deletePermission = (permissionId) => {
    const index = permissions.value.findIndex(p => p.id === permissionId)
    if (index !== -1) {
      permissions.value.splice(index, 1)
      storage.set('permissions', permissions.value)
    }
  }

  const refresh = () => {
    users.value = storage.get('users') || []
    roles.value = storage.get('roles') || []
    permissions.value = storage.get('permissions') || []
  }

  return {
    users,
    roles,
    permissions,
    currentUserId,
    currentRoleId,
    currentUser,
    currentRole,
    userPermissions,
    userPermissionCodes,
    hasPermission,
    switchUser,
    switchRole,
    addUser,
    updateUser,
    deleteUser,
    addRole,
    updateRole,
    deleteRole,
    addPermission,
    updatePermission,
    deletePermission,
    refresh
  }
})
