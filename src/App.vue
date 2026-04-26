<template>
  <div id="app">
    <el-container style="height: 100vh">
      <el-header class="app-header">
        <div class="logo">
          <el-icon :size="24"><OfficeBuilding /></el-icon>
          <span class="title">资产管理系统</span>
        </div>
        <div class="header-right">
          <RoleSelector />
          <div class="user-info">
            <el-icon :size="20"><User /></el-icon>
            <span>{{ currentUser?.name }}</span>
          </div>
        </div>
      </el-header>
      <el-container>
        <el-aside width="220px" class="app-aside">
          <el-menu
            :default-active="activeMenu"
            class="aside-menu"
            background-color="#304156"
            text-color="#bfcbd9"
            active-text-color="#409EFF"
            router
          >
            <el-menu-item index="/dashboard">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </el-menu-item>
            <el-sub-menu v-if="hasPermission('asset:view')" index="asset">
              <template #title>
                <el-icon><Box /></el-icon>
                <span>资产管理</span>
              </template>
              <el-menu-item index="/asset/list">
                <el-icon><List /></el-icon>
                <span>资产台账</span>
              </el-menu-item>
              <el-menu-item index="/asset/lifecycle">
                <el-icon><Timer /></el-icon>
                <span>生命周期管理</span>
              </el-menu-item>
            </el-sub-menu>
            <el-sub-menu v-if="hasPermission('workflow:view')" index="workflow">
              <template #title>
                <el-icon><Share /></el-icon>
                <span>工作流管理</span>
              </template>
              <el-menu-item index="/workflow/apply">
                <el-icon><Edit /></el-icon>
                <span>我的申请</span>
              </el-menu-item>
              <el-menu-item index="/workflow/approve">
                <el-icon><DocumentChecked /></el-icon>
                <span>待我审批</span>
              </el-menu-item>
              <el-menu-item index="/workflow/history">
                <el-icon><Clock /></el-icon>
                <span>审批历史</span>
              </el-menu-item>
            </el-sub-menu>
            <el-sub-menu v-if="hasPermission('system:view')" index="system">
              <template #title>
                <el-icon><Setting /></el-icon>
                <span>系统管理</span>
              </template>
              <el-menu-item index="/system/user">
                <el-icon><UserFilled /></el-icon>
                <span>用户管理</span>
              </el-menu-item>
              <el-menu-item index="/system/role">
                <el-icon><UserFilled /></el-icon>
                <span>角色管理</span>
              </el-menu-item>
              <el-menu-item index="/system/permission">
                <el-icon><Lock /></el-icon>
                <span>权限管理</span>
              </el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-aside>
        <el-main class="app-main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from './store/user'
import RoleSelector from './components/RoleSelector.vue'

const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)
const currentUser = computed(() => userStore.currentUser)

const hasPermission = (permission) => {
  return userStore.hasPermission(permission)
}
</script>

<style>
#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
