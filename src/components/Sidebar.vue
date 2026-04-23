<template>
  <aside class="sidebar">
    <el-tabs v-model="activeTab" class="sidebar-tabs">
      <el-tab-pane label="元素" name="elements">
        <div class="tool-section">
          <div class="section-title">基本元素</div>
          <div class="tool-grid">
            <div
              class="tool-item"
              @click="addElement('text')"
              title="添加文本"
            >
              <el-icon :size="24"><Edit /></el-icon>
              <span class="tool-label">文本</span>
            </div>
            <div
              class="tool-item"
              @click="addElement('image')"
              title="添加图片"
            >
              <el-icon :size="24"><Picture /></el-icon>
              <span class="tool-label">图片</span>
            </div>
            <div
              class="tool-item"
              @click="addElement('rectangle')"
              title="添加矩形"
            >
              <el-icon :size="24"><Crop /></el-icon>
              <span class="tool-label">矩形</span>
            </div>
            <div
              class="tool-item"
              @click="addElement('line')"
              title="添加直线"
            >
              <el-icon :size="24"><Minus /></el-icon>
              <span class="tool-label">直线</span>
            </div>
          </div>
        </div>
        
        <div class="tool-section">
          <div class="section-title">条码元素</div>
          <div class="tool-grid">
            <div
              class="tool-item"
              @click="addElement('barcode')"
              title="添加条形码"
            >
              <el-icon :size="24"><Tickets /></el-icon>
              <span class="tool-label">条形码</span>
            </div>
            <div
              class="tool-item"
              @click="addElement('qrcode')"
              title="添加二维码"
            >
              <el-icon :size="24"><QRCode /></el-icon>
              <span class="tool-label">二维码</span>
            </div>
          </div>
        </div>
        
        <div class="tool-section">
          <div class="section-title">纸张设置</div>
          <div class="setting-form">
            <el-form label-width="60px" size="small">
              <el-form-item label="纸张">
                <el-select v-model="paperSizeName" @change="handlePaperSizeChange">
                  <el-option
                    v-for="size in paperSizes"
                    :key="size.name"
                    :label="size.name"
                    :value="size.name"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="方向">
                <el-radio-group v-model="orientation" @change="handleOrientationChange">
                  <el-radio value="portrait">纵向</el-radio>
                  <el-radio value="landscape">横向</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="上边距">
                <el-input-number
                  v-model="margin.top"
                  :min="0"
                  :max="100"
                  size="small"
                  @change="handleMarginChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              <el-form-item label="下边距">
                <el-input-number
                  v-model="margin.bottom"
                  :min="0"
                  :max="100"
                  size="small"
                  @change="handleMarginChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              <el-form-item label="左边距">
                <el-input-number
                  v-model="margin.left"
                  :min="0"
                  :max="100"
                  size="small"
                  @change="handleMarginChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              <el-form-item label="右边距">
                <el-input-number
                  v-model="margin.right"
                  :min="0"
                  :max="100"
                  size="small"
                  @change="handleMarginChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="预设" name="presets">
        <div class="preset-section">
          <div class="section-title">预设模板</div>
          <div class="preset-list">
            <div
              v-for="preset in presetTemplates"
              :key="preset.id"
              class="preset-item"
              @click="loadPreset(preset)"
            >
              <div class="preset-icon">
                <el-icon :size="28" :color="getCategoryColor(preset.category)">
                  <Document />
                </el-icon>
              </div>
              <div class="preset-content">
                <div class="preset-name">{{ preset.name }}</div>
                <div class="preset-desc">{{ preset.description }}</div>
                <el-tag size="small" :type="getCategoryTagType(preset.category)">
                  {{ preset.category }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="数据" name="data">
        <div class="data-section">
          <div class="section-title">Excel 数据</div>
          <div v-if="!excelData" class="no-data">
            <el-empty description="暂无数据" :image-size="60">
              <el-button type="primary" size="small" @click="handleImportExcel">
                导入 Excel
              </el-button>
            </el-empty>
          </div>
          <div v-else class="data-info">
            <div class="data-header">
              <div class="file-name">
                <el-icon><Document /></el-icon>
                <span>{{ excelData.fileName }}</span>
              </div>
              <el-button type="danger" link size="small" @click="clearExcelData">
                清除
              </el-button>
            </div>
            <div class="sheet-selector">
              <el-select
                v-model="selectedSheet"
                placeholder="选择工作表"
                size="small"
                style="width: 100%"
                @change="handleSheetChange"
              >
                <el-option
                  v-for="sheet in excelData.sheets"
                  :key="sheet.name"
                  :label="`${sheet.name} (${sheet.rows.length}行)`"
                  :value="sheet.name"
                />
              </el-select>
            </div>
            <div class="data-fields">
              <div class="field-title">可用字段：</div>
              <div class="field-list">
                <el-tag
                  v-for="field in currentFields"
                  :key="field"
                  size="small"
                  class="field-tag"
                  draggable="true"
                  @dragstart="handleDragStart(field, $event)"
                >
                  {{ field }}
                </el-tag>
              </div>
            </div>
            <div class="data-preview">
              <div class="preview-title">数据预览 (前5行)</div>
              <el-table :data="previewData" size="small" max-height="200" border>
                <el-table-column
                  v-for="field in currentFields.slice(0, 5)"
                  :key="field"
                  :prop="field"
                  :label="field"
                  :min-width="80"
                  show-overflow-tooltip
                />
              </el-table>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { QRCode } from '@element-plus/icons-vue'
import type { PaperSize, ElementType, PresetTemplate } from '@/types'
import { useStore } from '@/store'
import { createDefaultElement, paperSizes } from '@/utils/helpers'
import { readExcelFile } from '@/utils/excel'

const store = useStore()

const activeTab = ref('elements')
const paperSizeName = ref('A4')
const orientation = ref<'portrait' | 'landscape'>('portrait')
const margin = ref({
  top: 20,
  right: 20,
  bottom: 20,
  left: 20
})

const presetTemplates = computed(() => store.getPresetTemplates())
const excelData = computed(() => store.excelData.value)
const selectedSheet = ref('')

watch(() => store.currentTemplate.value.paperSize, (size) => {
  paperSizeName.value = size.name
}, { immediate: true })

watch(() => store.currentTemplate.value.orientation, (val) => {
  orientation.value = val
}, { immediate: true })

watch(() => store.currentTemplate.value.margin, (val) => {
  margin.value = { ...val }
}, { immediate: true })

watch(() => store.excelData.value, (data) => {
  if (data) {
    selectedSheet.value = data.selectedSheet
  }
}, { immediate: true })

const currentSheet = computed(() => {
  if (!excelData.value) return null
  return excelData.value.sheets.find(s => s.name === selectedSheet.value) || null
})

const currentFields = computed(() => {
  return currentSheet.value?.headers || []
})

const previewData = computed(() => {
  return currentSheet.value?.rows.slice(0, 5) || []
})

const addElement = (type: ElementType) => {
  const element = createDefaultElement(type, 50, 50)
  store.addElement(element)
  ElMessage.success(`已添加${type === 'text' ? '文本' : type === 'image' ? '图片' : type === 'rectangle' ? '矩形' : type === 'line' ? '直线' : type === 'barcode' ? '条形码' : '二维码'}元素`)
}

const handlePaperSizeChange = (name: string) => {
  const size = paperSizes.find(s => s.name === name)
  if (size) {
    store.updateTemplate({
      paperSize: {
        name: size.name,
        width: size.width,
        height: size.height,
        unit: 'mm'
      }
    })
  }
}

const handleOrientationChange = (val: 'portrait' | 'landscape') => {
  store.updateTemplate({ orientation: val })
}

const handleMarginChange = () => {
  store.updateTemplate({ margin: { ...margin.value } })
}

const loadPreset = (preset: PresetTemplate) => {
  store.loadTemplate(preset.template)
  ElMessage.success(`已加载预设模板：${preset.name}`)
}

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    '纸张': '#409eff',
    '清单': '#67c23a',
    '商务': '#e6a23c'
  }
  return colors[category] || '#909399'
}

const getCategoryTagType = (category: string): '' | 'success' | 'warning' | 'info' | 'danger' => {
  const types: Record<string, '' | 'success' | 'warning' | 'info' | 'danger'> = {
    '纸张': '',
    '清单': 'success',
    '商务': 'warning'
  }
  return types[category] || 'info'
}

const handleImportExcel = async () => {
  try {
    const file = await selectExcelFile()
    if (file) {
      const data = await readExcelFile(file)
      store.setExcelData(data)
      ElMessage.success(`成功导入 Excel 文件：${file.name}`)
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

const handleSheetChange = (sheetName: string) => {
  if (excelData.value) {
    store.setExcelData({
      ...excelData.value,
      selectedSheet: sheetName
    })
  }
}

const clearExcelData = () => {
  store.setExcelData(null)
  ElMessage.success('已清除 Excel 数据')
}

const handleDragStart = (field: string, event: DragEvent) => {
  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', field)
    event.dataTransfer.effectAllowed = 'copy'
  }
}
</script>

<style scoped>
.sidebar {
  width: 280px;
  background-color: #ffffff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
}

:deep(.el-tabs__header) {
  margin: 0;
  padding: 0 12px;
}

:deep(.el-tabs__content) {
  flex: 1;
  overflow: auto;
  padding: 12px;
}

.tool-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 12px;
  padding-left: 4px;
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 8px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.tool-item:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.tool-label {
  margin-top: 6px;
  font-size: 11px;
  color: #606266;
}

.setting-form {
  padding: 0 4px;
}

.setting-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.unit {
  margin-left: 4px;
  font-size: 12px;
  color: #909399;
}

.preset-section {
  padding: 4px;
}

.preset-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.preset-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.preset-item:hover {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.preset-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background-color: #f5f7fa;
  border-radius: 6px;
}

.preset-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.preset-name {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.preset-desc {
  font-size: 11px;
  color: #909399;
  margin-bottom: 6px;
  line-height: 1.3;
}

.data-section {
  padding: 4px;
}

.no-data {
  padding: 20px 0;
}

.data-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 12px;
}

.file-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #303133;
}

.sheet-selector {
  margin-bottom: 12px;
}

.data-fields {
  margin-bottom: 16px;
}

.field-title {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.field-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.field-tag {
  cursor: grab;
}

.field-tag:active {
  cursor: grabbing;
}

.data-preview {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.preview-title {
  font-size: 12px;
  color: #606266;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}
</style>
