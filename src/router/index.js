import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/asset/list',
    name: 'AssetList',
    component: () => import('../views/asset/AssetList.vue'),
    meta: { title: '资产台账', permission: 'asset:view' }
  },
  {
    path: '/asset/lifecycle',
    name: 'AssetLifecycle',
    component: () => import('../views/asset/AssetLifecycle.vue'),
    meta: { title: '生命周期管理', permission: 'asset:view' }
  },
  {
    path: '/asset/detail/:id',
    name: 'AssetDetail',
    component: () => import('../views/asset/AssetDetail.vue'),
    meta: { title: '资产详情', permission: 'asset:view', hidden: true }
  },
  {
    path: '/workflow/apply',
    name: 'WorkflowApply',
    component: () => import('../views/workflow/WorkflowApply.vue'),
    meta: { title: '我的申请', permission: 'workflow:view' }
  },
  {
    path: '/workflow/approve',
    name: 'WorkflowApprove',
    component: () => import('../views/workflow/WorkflowApprove.vue'),
    meta: { title: '待我审批', permission: 'workflow:approve' }
  },
  {
    path: '/workflow/history',
    name: 'WorkflowHistory',
    component: () => import('../views/workflow/WorkflowHistory.vue'),
    meta: { title: '审批历史', permission: 'workflow:view' }
  },
  {
    path: '/workflow/detail/:id',
    name: 'WorkflowDetail',
    component: () => import('../views/workflow/WorkflowDetail.vue'),
    meta: { title: '申请详情', permission: 'workflow:view', hidden: true }
  },
  {
    path: '/system/user',
    name: 'SystemUser',
    component: () => import('../views/system/UserManagement.vue'),
    meta: { title: '用户管理', permission: 'system:view' }
  },
  {
    path: '/system/role',
    name: 'SystemRole',
    component: () => import('../views/system/RoleManagement.vue'),
    meta: { title: '角色管理', permission: 'system:view' }
  },
  {
    path: '/system/permission',
    name: 'SystemPermission',
    component: () => import('../views/system/PermissionManagement.vue'),
    meta: { title: '权限管理', permission: 'system:view' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  document.title = to.meta.title ? `${to.meta.title} - 资产管理系统` : '资产管理系统'
  
  if (to.meta.permission && !userStore.hasPermission(to.meta.permission)) {
    next('/dashboard')
    return
  }
  
  next()
})

export default router
