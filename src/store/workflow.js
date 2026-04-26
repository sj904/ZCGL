import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '../utils/storage'
import { useUserStore } from './user'
import { useAssetStore } from './asset'

export const useWorkflowStore = defineStore('workflow', () => {
  const workflows = ref(storage.get('workflows') || [])

  const workflowTypeMap = {
    receive: { label: '资产领用', icon: 'TakeawayBox' },
    transfer: { label: '资产调拨', icon: 'Transfer' },
    scrap: { label: '资产报废', icon: 'Delete' }
  }

  const workflowStatusMap = {
    draft: { label: '草稿', class: '' },
    pending: { label: '审批中', class: 'status-pending' },
    approved: { label: '已通过', class: 'status-approved' },
    rejected: { label: '已驳回', class: 'status-rejected' },
    cancelled: { label: '已取消', class: '' }
  }

  const getTypeInfo = (type) => {
    return workflowTypeMap[type] || { label: '未知类型', icon: 'QuestionFilled' }
  }

  const getStatusInfo = (status) => {
    return workflowStatusMap[status] || { label: '未知', class: '' }
  }

  const generateWorkflowNo = () => {
    const date = new Date()
    const year = date.getFullYear()
    const prefix = `WF${year}`
    const maxNo = workflows.value
      .filter(w => w.workflowNo.startsWith(prefix))
      .map(w => parseInt(w.workflowNo.slice(prefix.length)))
      .reduce((max, curr) => Math.max(max, curr), 0)
    return `${prefix}${String(maxNo + 1).padStart(3, '0')}`
  }

  const getWorkflowById = (id) => {
    return workflows.value.find(w => w.id === id)
  }

  const getMyAppliedWorkflows = (userId) => {
    return workflows.value.filter(w => w.applicantId === userId)
  }

  const getMyPendingWorkflows = (userId) => {
    return workflows.value.filter(w => {
      if (w.status !== 'pending') return false
      const currentStep = w.steps.find(s => s.stepNo === w.currentStep)
      return currentStep && currentStep.approverId === userId && currentStep.status === 'pending'
    })
  }

  const createWorkflow = (workflow) => {
    const userStore = useUserStore()
    const user = userStore.currentUser
    
    workflow.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    workflow.workflowNo = generateWorkflowNo()
    workflow.status = 'pending'
    workflow.currentStep = 1
    workflow.applicant = user?.name || '未知'
    workflow.applicantId = user?.id
    workflow.department = user?.department
    workflow.applyDate = new Date().toISOString().split('T')[0]
    workflow.createTime = new Date().toLocaleString('zh-CN')
    workflow.updateTime = new Date().toLocaleString('zh-CN')
    
    workflow.steps = generateApprovalSteps(workflow.type, user?.id)
    
    workflows.value.push(workflow)
    storage.set('workflows', workflows.value)
    
    return workflow
  }

  const generateApprovalSteps = (type, applicantId) => {
    const userStore = useUserStore()
    const users = userStore.users
    const managers = users.filter(u => u.roleIds.includes('r1') || u.roleIds.includes('r2'))
    
    const steps = []
    
    steps.push({
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      stepNo: 1,
      name: '部门经理审批',
      approver: managers[0]?.name || '张三',
      approverId: managers[0]?.id || 'u1',
      status: 'pending',
      comment: '',
      handleTime: null
    })
    
    if (type === 'scrap') {
      steps.push({
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        stepNo: 2,
        name: '资产管理员确认',
        approver: managers[0]?.name || '张三',
        approverId: managers[0]?.id || 'u1',
        status: 'pending',
        comment: '',
        handleTime: null
      })
    }
    
    return steps
  }

  const approveWorkflow = (workflowId, comment, isApproved) => {
    const userStore = useUserStore()
    const assetStore = useAssetStore()
    const workflow = getWorkflowById(workflowId)
    
    if (!workflow) return null
    
    const stepIndex = workflow.steps.findIndex(s => 
      s.stepNo === workflow.currentStep && 
      s.approverId === userStore.currentUserId &&
      s.status === 'pending'
    )
    
    if (stepIndex === -1) return null
    
    workflow.steps[stepIndex] = {
      ...workflow.steps[stepIndex],
      status: isApproved ? 'approved' : 'rejected',
      comment: comment,
      handleTime: new Date().toLocaleString('zh-CN')
    }
    
    if (!isApproved) {
      workflow.status = 'rejected'
    } else {
      const nextStep = workflow.steps.find(s => s.stepNo === workflow.currentStep + 1)
      if (nextStep) {
        workflow.currentStep = nextStep.stepNo
      } else {
        workflow.status = 'approved'
        executeWorkflowAction(workflow)
      }
    }
    
    workflow.updateTime = new Date().toLocaleString('zh-CN')
    storage.set('workflows', workflows.value)
    
    return workflow
  }

  const executeWorkflowAction = (workflow) => {
    const assetStore = useAssetStore()
    
    switch (workflow.type) {
      case 'receive':
        workflow.assets.forEach(asset => {
          assetStore.updateAsset(asset.id, {
            status: 'using',
            user: workflow.applicant,
            department: workflow.department
          })
        })
        break
        
      case 'transfer':
        workflow.assets.forEach(asset => {
          assetStore.updateAsset(asset.id, {
            department: workflow.toDepartment
          })
        })
        break
        
      case 'scrap':
        workflow.assets.forEach(asset => {
          assetStore.updateAsset(asset.id, {
            status: 'scrap'
          })
        })
        break
    }
  }

  const cancelWorkflow = (workflowId) => {
    const workflow = getWorkflowById(workflowId)
    if (workflow && workflow.status === 'pending') {
      workflow.status = 'cancelled'
      workflow.updateTime = new Date().toLocaleString('zh-CN')
      storage.set('workflows', workflows.value)
      return workflow
    }
    return null
  }

  const searchWorkflows = (params) => {
    let result = [...workflows.value]
    
    if (params.type) {
      result = result.filter(w => w.type === params.type)
    }
    
    if (params.status) {
      result = result.filter(w => w.status === params.status)
    }
    
    if (params.keyword) {
      const keyword = params.keyword.toLowerCase()
      result = result.filter(w => 
        w.title.toLowerCase().includes(keyword) ||
        w.workflowNo.toLowerCase().includes(keyword)
      )
    }
    
    if (params.applicantId) {
      result = result.filter(w => w.applicantId === params.applicantId)
    }
    
    return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  }

  const refresh = () => {
    workflows.value = storage.get('workflows') || []
  }

  return {
    workflows,
    workflowTypeMap,
    workflowStatusMap,
    getTypeInfo,
    getStatusInfo,
    generateWorkflowNo,
    getWorkflowById,
    getMyAppliedWorkflows,
    getMyPendingWorkflows,
    createWorkflow,
    approveWorkflow,
    cancelWorkflow,
    searchWorkflows,
    refresh
  }
})
