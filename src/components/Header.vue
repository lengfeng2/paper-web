<template>
  <header class="header">
    <div class="header-left">
      <div class="logo">
        <el-icon :size="24" color="#409eff"><Document /></el-icon>
        <span class="app-name">打印模板设计器</span>
      </div>
      <el-divider direction="vertical" />
      <div class="template-info">
        <el-input
          v-model="templateName"
          size="small"
          placeholder="模板名称"
          @change="handleNameChange"
          class="name-input"
        />
      </div>
    </div>
    
    <div class="header-center">
      <div class="zoom-controls">
        <el-button-group size="small">
          <el-button @click="handleZoomOut">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
          <el-button disabled>{{ zoom }}%</el-button>
          <el-button @click="handleZoomIn">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
          <el-button @click="handleResetZoom">重置</el-button>
        </el-button-group>
      </div>
      <div class="grid-controls">
        <el-checkbox v-model="showGrid" @change="handleGridChange">显示网格</el-checkbox>
        <el-checkbox v-model="snapToGrid" @change="handleSnapChange">对齐网格</el-checkbox>
      </div>
    </div>
    
    <div class="header-right">
      <el-button-group>
        <el-button size="small" @click="handleNewTemplate">
          <el-icon><Plus /></el-icon>新建
        </el-button>
        <el-button size="small" @click="handleSaveTemplate">
          <el-icon><Download /></el-icon>保存
        </el-button>
        <el-button size="small" @click="handleOpenTemplate">
          <el-icon><FolderOpened /></el-icon>打开
        </el-button>
      </el-button-group>
      
      <el-divider direction="vertical" />
      
      <el-button-group>
        <el-button size="small" @click="handleImportExcel">
          <el-icon><Upload /></el-icon>导入Excel
        </el-button>
        <el-button type="primary" size="small" @click="handleExportPDF">
          <el-icon><Printer /></el-icon>导出PDF
        </el-button>
      </el-button-group>
    </div>
  </header>
  
  <el-dialog v-model="templateDialogVisible" title="保存模板" width="400px">
    <el-form :model="saveForm" label-width="80px">
      <el-form-item label="模板名称">
        <el-input v-model="saveForm.name" placeholder="请输入模板名称" />
      </el-form-item>
      <el-form-item label="描述">
        <el-input
          v-model="saveForm.description"
          type="textarea"
          :rows="3"
          placeholder="请输入模板描述"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="templateDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirmSave">保存</el-button>
    </template>
  </el-dialog>
  
  <el-dialog v-model="openDialogVisible" title="我的模板" width="600px">
    <el-table :data="savedTemplates" style="width: 100%" v-if="savedTemplates.length > 0">
      <el-table-column prop="name" label="名称" min-width="150" />
      <el-table-column prop="paperSize.name" label="纸张" width="100" />
      <el-table-column prop="updatedAt" label="更新时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.updatedAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="handleLoadTemplate(row)">
            加载
          </el-button>
          <el-button type="danger" link size="small" @click="handleDeleteTemplate(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-else description="暂无保存的模板" />
  </el-dialog>
  
  <el-dialog v-model="presetDialogVisible" title="预设模板" width="700px">
    <div class="preset-categories">
      <el-radio-group v-model="selectedCategory" size="small">
        <el-radio-button label="全部">全部</el-radio-button>
        <el-radio-button label="纸张">纸张</el-radio-button>
        <el-radio-button label="清单">清单</el-radio-button>
        <el-radio-button label="商务">商务</el-radio-button>
      </el-radio-group>
    </div>
    <div class="preset-grid">
      <div
        v-for="template in filteredPresets"
        :key="template.id"
        class="preset-card"
        @click="handleSelectPreset(template)"
      >
        <div class="preset-preview">
          <el-icon :size="48"><Document /></el-icon>
        </div>
        <div class="preset-info">
          <div class="preset-name">{{ template.name }}</div>
          <div class="preset-desc">{{ template.description }}</div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Template } from '@/types'
import { useStore } from '@/store'
import { readExcelFile } from '@/utils/excel'
import { exportToPDF } from '@/utils/pdf'

const store = useStore()

const templateName = ref('新建模板')
const zoom = computed(() => store.zoom.value)
const showGrid = ref(store.showGrid.value)
const snapToGrid = ref(store.snapToGrid.value)

const templateDialogVisible = ref(false)
const openDialogVisible = ref(false)
const presetDialogVisible = ref(false)
const savedTemplates = ref<Template[]>([])
const selectedCategory = ref('全部')

const saveForm = ref({
  name: '',
  description: ''
})

const presetTemplates = computed(() => store.getPresetTemplates())

const filteredPresets = computed(() => {
  if (selectedCategory.value === '全部') {
    return presetTemplates.value
  }
  return presetTemplates.value.filter(t => t.category === selectedCategory.value)
})

watch(() => store.currentTemplate.value.name, (newName) => {
  templateName.value = newName
}, { immediate: true })

const handleNameChange = () => {
  store.updateTemplate({ name: templateName.value })
}

const handleZoomIn = () => {
  store.setZoom(zoom.value + 10)
}

const handleZoomOut = () => {
  store.setZoom(zoom.value - 10)
}

const handleResetZoom = () => {
  store.setZoom(100)
}

const handleGridChange = (val: boolean) => {
  store.setShowGrid(val)
}

const handleSnapChange = (val: boolean) => {
  store.setSnapToGrid(val)
}

const handleNewTemplate = () => {
  ElMessageBox.confirm('确定要新建模板吗？未保存的更改将丢失。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    store.createNewTemplate()
    templateName.value = '新建模板'
    ElMessage.success('已创建新模板')
  }).catch(() => {})
}

const handleSaveTemplate = () => {
  saveForm.value = {
    name: store.currentTemplate.value.name,
    description: store.currentTemplate.value.description
  }
  templateDialogVisible.value = true
}

const handleConfirmSave = () => {
  if (!saveForm.value.name.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  store.updateTemplate({
    name: saveForm.value.name,
    description: saveForm.value.description
  })
  store.saveTemplateToLocal()
  templateDialogVisible.value = false
  ElMessage.success('模板保存成功')
}

const handleOpenTemplate = () => {
  savedTemplates.value = store.loadTemplatesFromLocal()
  openDialogVisible.value = true
}

const handleLoadTemplate = (template: Template) => {
  store.loadTemplate(template)
  templateName.value = template.name
  openDialogVisible.value = false
  ElMessage.success('模板加载成功')
}

const handleDeleteTemplate = (template: Template) => {
  ElMessageBox.confirm(`确定要删除模板"${template.name}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    store.deleteTemplateFromLocal(template.id)
    savedTemplates.value = store.loadTemplatesFromLocal()
    ElMessage.success('模板已删除')
  }).catch(() => {})
}

const handleSelectPreset = (preset: any) => {
  store.loadTemplate(preset.template)
  templateName.value = preset.name
  presetDialogVisible.value = false
  ElMessage.success(`已加载预设模板：${preset.name}`)
}

const handleImportExcel = async () => {
  try {
    const file = await selectExcelFile()
    if (file) {
      const data = await readExcelFile(file)
      store.setExcelData(data)
      ElMessage.success(`成功导入 Excel 文件：${file.name}，共 ${data.sheets.length} 个工作表`)
    }
  } catch (error) {
    ElMessage.error('导入 Excel 文件失败')
    console.error(error)
  }
}

const selectExcelFile = (): Promise<File | null> => {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.xlsx,.xls,.csv'
    
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      resolve(files && files.length > 0 ? files[0] : null)
    }
    
    input.oncancel = () => {
      resolve(null)
    }
    
    input.click()
  })
}

const handleExportPDF = async () => {
  try {
    const canvasElement = document.getElementById('template-canvas')
    if (!canvasElement) {
      ElMessage.error('找不到画布元素')
      return
    }
    
    let excelSheet = null
    if (store.excelData.value) {
      const selectedSheet = store.excelData.value.sheets.find(
        s => s.name === store.excelData.value?.selectedSheet
      )
      if (selectedSheet && selectedSheet.rows.length > 0) {
        excelSheet = selectedSheet
        ElMessage.info(`检测到 Excel 数据，将生成 ${selectedSheet.rows.length} 页 PDF`)
      }
    }
    
    await exportToPDF(store.currentTemplate.value, canvasElement, excelSheet)
    ElMessage.success('PDF 导出成功')
  } catch (error) {
    ElMessage.error('PDF 导出失败')
    console.error(error)
  }
}

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.name-input {
  width: 180px;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 24px;
}

.zoom-controls {
  display: flex;
  align-items: center;
}

.grid-controls {
  display: flex;
  gap: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.preset-categories {
  margin-bottom: 16px;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.preset-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.preset-card:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.preset-preview {
  width: 80px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 12px;
}

.preset-info {
  text-align: center;
}

.preset-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.preset-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}
</style>
