import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '../utils/storage'

export const useAssetStore = defineStore('asset', () => {
  const assets = ref(storage.get('assets') || [])
  const lifecycleRecords = ref(storage.get('lifecycleRecords') || [])

  const assetStatusMap = {
    normal: { label: '闲置', class: 'status-normal' },
    using: { label: '使用中', class: 'status-using' },
    maintain: { label: '维护中', class: 'status-maintain' },
    scrap: { label: '已报废', class: 'status-scrap' }
  }

  const getStatusInfo = (status) => {
    return assetStatusMap[status] || { label: '未知', class: '' }
  }

  const getAssetById = (id) => {
    return assets.value.find(a => a.id === id)
  }

  const getAssetByNo = (assetNo) => {
    return assets.value.find(a => a.assetNo === assetNo)
  }

  const generateAssetNo = () => {
    const date = new Date()
    const year = date.getFullYear()
    const prefix = `ZC${year}`
    const maxNo = assets.value
      .filter(a => a.assetNo.startsWith(prefix))
      .map(a => parseInt(a.assetNo.slice(prefix.length)))
      .reduce((max, curr) => Math.max(max, curr), 0)
    return `${prefix}${String(maxNo + 1).padStart(3, '0')}`
  }

  const addAsset = (asset) => {
    asset.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    asset.assetNo = asset.assetNo || generateAssetNo()
    asset.status = asset.status || 'normal'
    asset.createTime = new Date().toLocaleString('zh-CN')
    asset.updateTime = new Date().toLocaleString('zh-CN')
    assets.value.push(asset)
    storage.set('assets', assets.value)
    
    addLifecycleRecord({
      assetId: asset.id,
      assetName: asset.name,
      assetNo: asset.assetNo,
      type: 'purchase',
      typeName: '采购入库',
      operator: '系统',
      beforeStatus: null,
      afterStatus: asset.status,
      description: '新建设备入库'
    })
    
    return asset
  }

  const updateAsset = (assetId, updates) => {
    const index = assets.value.findIndex(a => a.id === assetId)
    if (index !== -1) {
      const oldAsset = { ...assets.value[index] }
      assets.value[index] = { 
        ...assets.value[index], 
        ...updates,
        updateTime: new Date().toLocaleString('zh-CN')
      }
      storage.set('assets', assets.value)
      
      if (updates.status && updates.status !== oldAsset.status) {
        const typeMap = {
          normal: { type: 'return', typeName: '资产归还' },
          using: { type: 'receive', typeName: '资产领用' },
          maintain: { type: 'maintain', typeName: '维护保养' },
          scrap: { type: 'scrap', typeName: '资产报废' }
        }
        const typeInfo = typeMap[updates.status] || { type: 'update', typeName: '状态变更' }
        
        addLifecycleRecord({
          assetId: assetId,
          assetName: oldAsset.name,
          assetNo: oldAsset.assetNo,
          type: typeInfo.type,
          typeName: typeInfo.typeName,
          operator: '系统',
          beforeStatus: oldAsset.status,
          afterStatus: updates.status,
          description: `状态从${getStatusInfo(oldAsset.status).label}变更为${getStatusInfo(updates.status).label}`
        })
      }
      
      return assets.value[index]
    }
    return null
  }

  const deleteAsset = (assetId) => {
    const index = assets.value.findIndex(a => a.id === assetId)
    if (index !== -1) {
      const asset = assets.value[index]
      assets.value.splice(index, 1)
      storage.set('assets', assets.value)
      return asset
    }
    return null
  }

  const searchAssets = (params) => {
    let result = [...assets.value]
    
    if (params.keyword) {
      const keyword = params.keyword.toLowerCase()
      result = result.filter(a => 
        a.name.toLowerCase().includes(keyword) ||
        a.assetNo.toLowerCase().includes(keyword) ||
        a.brand.toLowerCase().includes(keyword)
      )
    }
    
    if (params.category) {
      result = result.filter(a => a.category === params.category)
    }
    
    if (params.status) {
      result = result.filter(a => a.status === params.status)
    }
    
    if (params.department) {
      result = result.filter(a => a.department === params.department)
    }
    
    return result
  }

  const getLifecycleRecordsByAssetId = (assetId) => {
    return lifecycleRecords.value.filter(r => r.assetId === assetId).sort((a, b) => 
      new Date(b.operateTime) - new Date(a.operateTime)
    )
  }

  const addLifecycleRecord = (record) => {
    record.id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    record.operateTime = record.operateTime || new Date().toLocaleString('zh-CN')
    lifecycleRecords.value.push(record)
    storage.set('lifecycleRecords', lifecycleRecords.value)
    return record
  }

  const getStatistics = () => {
    const total = assets.value.length
    const byStatus = {}
    const byCategory = {}
    let totalValue = 0
    
    assets.value.forEach(asset => {
      byStatus[asset.status] = (byStatus[asset.status] || 0) + 1
      byCategory[asset.category] = (byCategory[asset.category] || 0) + 1
      totalValue += asset.purchasePrice || 0
    })
    
    return {
      total,
      byStatus,
      byCategory,
      totalValue
    }
  }

  const refresh = () => {
    assets.value = storage.get('assets') || []
    lifecycleRecords.value = storage.get('lifecycleRecords') || []
  }

  return {
    assets,
    lifecycleRecords,
    assetStatusMap,
    getStatusInfo,
    getAssetById,
    getAssetByNo,
    generateAssetNo,
    addAsset,
    updateAsset,
    deleteAsset,
    searchAssets,
    getLifecycleRecordsByAssetId,
    addLifecycleRecord,
    getStatistics,
    refresh
  }
})
