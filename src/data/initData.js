import { storage } from '../utils/storage'

export const initPermissions = [
  {
    id: 'p1',
    name: '资产管理-查看',
    code: 'asset:view',
    description: '查看资产信息权限',
    type: 'menu',
    parentId: null
  },
  {
    id: 'p2',
    name: '资产管理-新增',
    code: 'asset:add',
    description: '新增资产权限',
    type: 'button',
    parentId: 'p1'
  },
  {
    id: 'p3',
    name: '资产管理-编辑',
    code: 'asset:edit',
    description: '编辑资产权限',
    type: 'button',
    parentId: 'p1'
  },
  {
    id: 'p4',
    name: '资产管理-删除',
    code: 'asset:delete',
    description: '删除资产权限',
    type: 'button',
    parentId: 'p1'
  },
  {
    id: 'p5',
    name: '工作流-查看',
    code: 'workflow:view',
    description: '查看工作流权限',
    type: 'menu',
    parentId: null
  },
  {
    id: 'p6',
    name: '工作流-申请',
    code: 'workflow:apply',
    description: '发起申请权限',
    type: 'button',
    parentId: 'p5'
  },
  {
    id: 'p7',
    name: '工作流-审批',
    code: 'workflow:approve',
    description: '审批权限',
    type: 'button',
    parentId: 'p5'
  },
  {
    id: 'p8',
    name: '系统管理-查看',
    code: 'system:view',
    description: '查看系统管理权限',
    type: 'menu',
    parentId: null
  },
  {
    id: 'p9',
    name: '系统管理-新增',
    code: 'system:add',
    description: '新增用户/角色权限',
    type: 'button',
    parentId: 'p8'
  },
  {
    id: 'p10',
    name: '系统管理-编辑',
    code: 'system:edit',
    description: '编辑用户/角色权限',
    type: 'button',
    parentId: 'p8'
  },
  {
    id: 'p11',
    name: '系统管理-删除',
    code: 'system:delete',
    description: '删除用户/角色权限',
    type: 'button',
    parentId: 'p8'
  }
]

export const initRoles = [
  {
    id: 'r1',
    name: '超级管理员',
    code: 'admin',
    description: '拥有所有权限',
    permissions: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 'r2',
    name: '部门经理',
    code: 'manager',
    description: '拥有资产管理和审批权限',
    permissions: ['p1', 'p2', 'p3', 'p5', 'p6', 'p7'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 'r3',
    name: '普通员工',
    code: 'employee',
    description: '拥有资产查看和申请权限',
    permissions: ['p1', 'p5', 'p6'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  }
]

export const initUsers = [
  {
    id: 'u1',
    username: 'admin',
    name: '张三',
    password: '123456',
    email: 'admin@example.com',
    phone: '13800138001',
    department: '总经办',
    roleIds: ['r1'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 'u2',
    username: 'manager',
    name: '李四',
    password: '123456',
    email: 'manager@example.com',
    phone: '13800138002',
    department: '技术部',
    roleIds: ['r2'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 'u3',
    username: 'employee',
    name: '王五',
    password: '123456',
    email: 'employee@example.com',
    phone: '13800138003',
    department: '技术部',
    roleIds: ['r3'],
    status: 'active',
    createTime: '2024-01-01 00:00:00'
  }
]

export const initAssets = [
  {
    id: 'a1',
    assetNo: 'ZC2024001',
    name: '联想ThinkPad X1 Carbon',
    category: '电子设备',
    specification: '14英寸/i7-1365U/16GB/512GB',
    brand: '联想',
    purchaseDate: '2024-01-15',
    purchasePrice: 8999,
    supplier: '联想官方旗舰店',
    department: '技术部',
    user: '张三',
    location: '办公楼A座301室',
    status: 'using',
    warrantyPeriod: '2024-01-15至2027-01-14',
    description: '高性能商务笔记本电脑',
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-15 10:00:00'
  },
  {
    id: 'a2',
    assetNo: 'ZC2024002',
    name: '戴尔显示器 U2723QE',
    category: '电子设备',
    specification: '27英寸/4K/IPS/Type-C',
    brand: '戴尔',
    purchaseDate: '2024-02-10',
    purchasePrice: 3999,
    supplier: '戴尔官方商城',
    department: '技术部',
    user: '李四',
    location: '办公楼A座302室',
    status: 'using',
    warrantyPeriod: '2024-02-10至2027-02-09',
    description: '4K高清显示器',
    createTime: '2024-02-10 14:30:00',
    updateTime: '2024-02-10 14:30:00'
  },
  {
    id: 'a3',
    assetNo: 'ZC2024003',
    name: '惠普激光打印机 M479fdw',
    category: '办公设备',
    specification: '彩色激光/打印/复印/扫描/传真',
    brand: '惠普',
    purchaseDate: '2024-03-05',
    purchasePrice: 5299,
    supplier: '惠普京东自营店',
    department: '行政部',
    user: '王五',
    location: '办公楼B座101室',
    status: 'normal',
    warrantyPeriod: '2024-03-05至2026-03-04',
    description: '多功能彩色激光打印机',
    createTime: '2024-03-05 09:00:00',
    updateTime: '2024-03-05 09:00:00'
  },
  {
    id: 'a4',
    assetNo: 'ZC2024004',
    name: '苹果MacBook Pro 16',
    category: '电子设备',
    specification: '16英寸/M3 Pro/18GB/512GB',
    brand: '苹果',
    purchaseDate: '2024-04-01',
    purchasePrice: 16999,
    supplier: '苹果官网',
    department: '设计部',
    user: '赵六',
    location: '办公楼A座201室',
    status: 'using',
    warrantyPeriod: '2024-04-01至2025-03-31',
    description: '专业设计笔记本电脑',
    createTime: '2024-04-01 11:00:00',
    updateTime: '2024-04-01 11:00:00'
  },
  {
    id: 'a5',
    assetNo: 'ZC2024005',
    name: '华为MateStation B515',
    category: '电子设备',
    specification: '台式机/R7-4700G/16GB/512GB',
    brand: '华为',
    purchaseDate: '2024-05-10',
    purchasePrice: 4999,
    supplier: '华为商城',
    department: '财务部',
    user: '孙七',
    location: '办公楼B座201室',
    status: 'maintain',
    warrantyPeriod: '2024-05-10至2027-05-09',
    description: '商务台式电脑',
    createTime: '2024-05-10 15:00:00',
    updateTime: '2024-05-10 15:00:00'
  }
]

export const initWorkflows = [
  {
    id: 'w1',
    workflowNo: 'WF2024001',
    type: 'receive',
    typeName: '资产领用',
    title: '申请领用笔记本电脑',
    applicant: '王五',
    applicantId: 'u3',
    department: '技术部',
    applyDate: '2024-06-01',
    assets: [{ id: 'a3', name: '惠普激光打印机 M479fdw', assetNo: 'ZC2024003' }],
    reason: '办公需要打印文档',
    status: 'pending',
    currentStep: 1,
    steps: [
      {
        id: 's1',
        stepNo: 1,
        name: '部门经理审批',
        approver: '李四',
        approverId: 'u2',
        status: 'pending',
        comment: '',
        handleTime: null
      }
    ],
    createTime: '2024-06-01 09:30:00',
    updateTime: '2024-06-01 09:30:00'
  },
  {
    id: 'w2',
    workflowNo: 'WF2024002',
    type: 'transfer',
    typeName: '资产调拨',
    title: '申请调拨显示器',
    applicant: '李四',
    applicantId: 'u2',
    department: '技术部',
    applyDate: '2024-06-05',
    assets: [{ id: 'a2', name: '戴尔显示器 U2723QE', assetNo: 'ZC2024002' }],
    reason: '从技术部调拨到设计部',
    fromDepartment: '技术部',
    toDepartment: '设计部',
    status: 'approved',
    currentStep: 2,
    steps: [
      {
        id: 's1',
        stepNo: 1,
        name: '部门经理审批',
        approver: '张三',
        approverId: 'u1',
        status: 'approved',
        comment: '同意调拨',
        handleTime: '2024-06-06 10:00:00'
      },
      {
        id: 's2',
        stepNo: 2,
        name: '资产管理员确认',
        approver: '张三',
        approverId: 'u1',
        status: 'approved',
        comment: '已完成调拨',
        handleTime: '2024-06-07 14:00:00'
      }
    ],
    createTime: '2024-06-05 11:00:00',
    updateTime: '2024-06-07 14:00:00'
  },
  {
    id: 'w3',
    workflowNo: 'WF2024003',
    type: 'scrap',
    typeName: '资产报废',
    title: '申请报废老旧台式机',
    applicant: '孙七',
    applicantId: 'u3',
    department: '财务部',
    applyDate: '2024-06-10',
    assets: [{ id: 'a5', name: '华为MateStation B515', assetNo: 'ZC2024005' }],
    reason: '设备老化，无法正常使用',
    scrapValue: 500,
    status: 'rejected',
    currentStep: 1,
    steps: [
      {
        id: 's1',
        stepNo: 1,
        name: '部门经理审批',
        approver: '李四',
        approverId: 'u2',
        status: 'rejected',
        comment: '建议维修后继续使用',
        handleTime: '2024-06-11 09:00:00'
      }
    ],
    createTime: '2024-06-10 16:00:00',
    updateTime: '2024-06-11 09:00:00'
  }
]

export const initLifecycleRecords = [
  {
    id: 'l1',
    assetId: 'a1',
    assetName: '联想ThinkPad X1 Carbon',
    assetNo: 'ZC2024001',
    type: 'purchase',
    typeName: '采购入库',
    operator: '张三',
    operateTime: '2024-01-15 10:00:00',
    beforeStatus: null,
    afterStatus: 'normal',
    description: '新购设备入库',
    remark: ''
  },
  {
    id: 'l2',
    assetId: 'a1',
    assetName: '联想ThinkPad X1 Carbon',
    assetNo: 'ZC2024001',
    type: 'receive',
    typeName: '资产领用',
    operator: '李四',
    operateTime: '2024-01-20 14:00:00',
    beforeStatus: 'normal',
    afterStatus: 'using',
    description: '张三领用',
    remark: '领用部门：技术部'
  },
  {
    id: 'l3',
    assetId: 'a5',
    assetName: '华为MateStation B515',
    assetNo: 'ZC2024005',
    type: 'purchase',
    typeName: '采购入库',
    operator: '张三',
    operateTime: '2024-05-10 15:00:00',
    beforeStatus: null,
    afterStatus: 'normal',
    description: '新购设备入库',
    remark: ''
  },
  {
    id: 'l4',
    assetId: 'a5',
    assetName: '华为MateStation B515',
    assetNo: 'ZC2024005',
    type: 'maintain',
    typeName: '维护保养',
    operator: '王五',
    operateTime: '2024-06-15 09:00:00',
    beforeStatus: 'using',
    afterStatus: 'maintain',
    description: '设备故障送修',
    remark: '预计维修周期：7天'
  }
]

export const initData = () => {
  if (!storage.get('initialized')) {
    storage.set('permissions', initPermissions)
    storage.set('roles', initRoles)
    storage.set('users', initUsers)
    storage.set('assets', initAssets)
    storage.set('workflows', initWorkflows)
    storage.set('lifecycleRecords', initLifecycleRecords)
    storage.set('currentUserId', 'u1')
    storage.set('currentRoleId', 'r1')
    storage.set('initialized', true)
  }
}
