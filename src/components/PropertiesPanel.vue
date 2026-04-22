<template>
  <aside class="properties-panel">
    <div class="panel-header">
      <span class="panel-title">属性面板</span>
      <template v-if="selectedElement">
        <el-tag
          v-if="selectedElement.locked"
          type="warning"
          size="small"
          class="locked-tag"
        >
          <el-icon><Lock /></el-icon>已锁定
        </el-tag>
        <el-button
          v-if="selectedElement.locked"
          type="text"
          size="small"
          @click="handleUnlock"
        >
          解锁
        </el-button>
      </template>
    </div>
    
    <div v-if="!selectedElement" class="no-selection">
      <el-empty description="请选择一个元素" :image-size="60" />
    </div>
    
    <div v-else class="properties-content">
      <el-alert
        v-if="selectedElement.locked"
        title="元素已锁定，无法编辑。点击「解锁」按钮进行编辑。"
        type="warning"
        :closable="false"
        show-icon
        class="lock-alert"
      />

      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="位置大小" name="position">
          <div class="property-section">
            <el-form label-width="60px" size="small">
              <el-form-item label="X 坐标">
                <el-input-number
                  v-model="elementPosition.x"
                  :min="0"
                  :step="1"
                  :precision="1"
                  @change="handlePositionChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              
              <el-form-item label="Y 坐标">
                <el-input-number
                  v-model="elementPosition.y"
                  :min="0"
                  :step="1"
                  :precision="1"
                  @change="handlePositionChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              
              <el-form-item label="宽度">
                <el-input-number
                  v-model="elementPosition.width"
                  :min="1"
                  :step="1"
                  :precision="1"
                  @change="handlePositionChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              
              <el-form-item label="高度">
                <el-input-number
                  v-model="elementPosition.height"
                  :min="1"
                  :step="1"
                  :precision="1"
                  @change="handlePositionChange"
                />
                <span class="unit">mm</span>
              </el-form-item>
              
              <el-form-item label="旋转">
                <el-slider
                  v-model="elementPosition.rotation"
                  :min="0"
                  :max="360"
                  :step="1"
                  @change="handlePositionChange"
                />
                <span class="slider-value">{{ elementPosition.rotation }}°</span>
              </el-form-item>
              
              <el-form-item label="不透明度">
                <el-slider
                  v-model="elementOpacity"
                  :min="0"
                  :max="1"
                  :step="0.1"
                  @change="handleOpacityChange"
                />
                <span class="slider-value">{{ Math.round(elementOpacity * 100) }}%</span>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="样式" name="style">
          <div class="property-section">
            <el-form label-width="60px" size="small">
              <template v-if="selectedElement.type === 'text'">
                <el-form-item label="字体">
                  <el-select v-model="elementStyle.fontFamily" @change="handleStyleChange">
                    <el-option label="Arial" value="Arial" />
                    <el-option label="Times New Roman" value="Times New Roman" />
                    <el-option label="SimSun" value="SimSun" />
                    <el-option label="SimHei" value="SimHei" />
                    <el-option label="Microsoft YaHei" value="Microsoft YaHei" />
                  </el-select>
                </el-form-item>
                
                <el-form-item label="字号">
                  <el-input-number
                    v-model="elementStyle.fontSize"
                    :min="6"
                    :max="200"
                    @change="handleStyleChange"
                  />
                  <span class="unit">px</span>
                </el-form-item>
                
                <el-form-item label="颜色">
                  <el-color-picker v-model="elementStyle.color" @change="handleStyleChange" />
                </el-form-item>
                
                <el-form-item label="加粗">
                  <el-switch
                    v-model="elementStyle.fontWeight"
                    active-value="bold"
                    inactive-value="normal"
                    @change="handleStyleChange"
                  />
                </el-form-item>
                
                <el-form-item label="斜体">
                  <el-switch
                    v-model="elementStyle.fontStyle"
                    active-value="italic"
                    inactive-value="normal"
                    @change="handleStyleChange"
                  />
                </el-form-item>
                
                <el-form-item label="对齐">
                  <el-radio-group v-model="elementStyle.textAlign" @change="handleStyleChange">
                    <el-radio-button value="left">
                      <el-icon><Left /></el-icon>
                    </el-radio-button>
                    <el-radio-button value="center">
                      <el-icon><Minus /></el-icon>
                    </el-radio-button>
                    <el-radio-button value="right">
                      <el-icon><Right /></el-icon>
                    </el-radio-button>
                  </el-radio-group>
                </el-form-item>
              </template>
              
              <el-form-item label="背景色">
                <el-color-picker
                  v-model="elementStyle.backgroundColor"
                  show-alpha
                  @change="handleStyleChange"
                />
              </el-form-item>
              
              <el-form-item label="边框">
                <div class="border-controls">
                  <el-input-number
                    v-model="elementStyle.borderWidth"
                    :min="0"
                    :max="20"
                    size="small"
                    @change="handleStyleChange"
                  />
                  <el-color-picker
                    v-model="elementStyle.borderColor"
                    size="small"
                    @change="handleStyleChange"
                  />
                </div>
              </el-form-item>
              
              <el-form-item label="圆角">
                <el-input-number
                  v-model="elementStyle.borderRadius"
                  :min="0"
                  :max="100"
                  @change="handleStyleChange"
                />
                <span class="unit">px</span>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="内容" name="content">
          <div class="property-section">
            <template v-if="selectedElement.type === 'text'">
              <el-form label-width="60px" size="small">
                <el-form-item label="内容">
                  <el-input
                    v-model="elementContent"
                    type="textarea"
                    :rows="4"
                    placeholder="请输入文本内容"
                    @change="handleContentChange"
                  />
                </el-form-item>
              </el-form>
              
              <el-divider>数据绑定</el-divider>
              
              <el-form label-width="60px" size="small">
                <el-form-item label="绑定">
                  <el-switch v-model="dataBindingEnabled" @change="handleDataBindingChange" />
                </el-form-item>
                
                <el-form-item label="字段" v-if="dataBindingEnabled">
                  <el-select
                    v-model="selectedField"
                    placeholder="选择字段"
                    style="width: 100%"
                    @change="handleFieldChange"
                  >
                    <el-option
                      v-for="field in availableFields"
                      :key="field"
                      :label="field"
                      :value="field"
                    />
                  </el-select>
                  <span v-if="!availableFields.length" class="hint">请先导入 Excel 数据</span>
                </el-form-item>
              </el-form>
            </template>
            
            <template v-else-if="selectedElement.type === 'image'">
              <el-form label-width="60px" size="small">
                <el-form-item label="图片">
                  <el-upload
                    class="image-uploader"
                    :auto-upload="false"
                    :show-file-list="false"
                    :on-change="handleImageUpload"
                    accept="image/*"
                  >
                    <div v-if="elementContent" class="image-preview">
                      <img :src="elementContent" alt="" />
                      <div class="overlay">
                        <el-icon><Edit /></el-icon>
                      </div>
                    </div>
                    <div v-else class="upload-placeholder">
                      <el-icon :size="40"><Plus /></el-icon>
                      <span>点击上传图片</span>
                    </div>
                  </el-upload>
                </el-form-item>
              </el-form>
            </template>
            
            <template v-else-if="selectedElement.type === 'barcode' || selectedElement.type === 'qrcode'">
              <el-form label-width="60px" size="small">
                <el-form-item label="内容">
                  <el-input
                    v-model="elementContent"
                    placeholder="请输入内容"
                    @change="handleContentChange"
                  />
                </el-form-item>
              </el-form>
            </template>
            
            <template v-else>
              <el-empty description="该元素类型无内容设置" :image-size="60" />
            </template>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <div class="action-buttons">
        <el-button
          type="primary"
          size="small"
          @click="handleDuplicate"
          :disabled="!selectedElement"
        >
          <el-icon><CopyDocument /></el-icon>复制
        </el-button>
        <el-button
          type="danger"
          size="small"
          @click="handleDelete"
          :disabled="!selectedElement"
        >
          <el-icon><Delete /></el-icon>删除
        </el-button>
      </div>
      
      <div class="layer-controls">
        <span class="layer-label">层级：</span>
        <el-button-group size="small">
          <el-button @click="handleMoveUp">
            <el-icon><ArrowUp /></el-icon>
          </el-button>
          <el-button @click="handleMoveDown">
            <el-icon><ArrowDown /></el-icon>
          </el-button>
        </el-button-group>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { TemplateElement, ElementStyle } from '@/types'
import { useStore } from '@/store'

const store = useStore()

const activeTab = ref('position')

const selectedElement = computed(() => store.selectedElement.value)

const elementPosition = ref({
  x: 0,
  y: 0,
  width: 100,
  height: 50,
  rotation: 0
})

const elementOpacity = ref(1)
const elementContent = ref('')
const elementStyle = ref<ElementStyle>({
  color: '#000000',
  backgroundColor: 'transparent',
  fontSize: 14,
  fontFamily: 'Arial',
  fontWeight: 'normal',
  fontStyle: 'normal',
  textDecoration: 'none',
  textAlign: 'left',
  borderWidth: 0,
  borderColor: '#000000',
  borderRadius: 0
})

const dataBindingEnabled = ref(false)
const selectedField = ref('')

const availableFields = computed(() => {
  const excelData = store.excelData.value
  if (!excelData) return []
  
  const sheet = excelData.sheets.find(s => s.name === excelData.selectedSheet)
  return sheet?.headers || []
})

watch(selectedElement, (element) => {
  if (element) {
    elementPosition.value = {
      x: element.x,
      y: element.y,
      width: element.width,
      height: element.height,
      rotation: element.rotation
    }
    elementOpacity.value = element.opacity
    elementContent.value = element.content
    elementStyle.value = { ...element.style }
    
    dataBindingEnabled.value = element.dataBinding?.enabled || false
    selectedField.value = element.dataBinding?.fieldName || ''
  }
}, { immediate: true, deep: true })

const handlePositionChange = () => {
  if (selectedElement.value) {
    store.updateElement(selectedElement.value.id, {
      x: elementPosition.value.x,
      y: elementPosition.value.y,
      width: elementPosition.value.width,
      height: elementPosition.value.height,
      rotation: elementPosition.value.rotation
    })
  }
}

const handleOpacityChange = () => {
  if (selectedElement.value) {
    store.updateElement(selectedElement.value.id, {
      opacity: elementOpacity.value
    })
  }
}

const handleStyleChange = () => {
  if (selectedElement.value) {
    store.updateElement(selectedElement.value.id, {
      style: { ...elementStyle.value }
    })
  }
}

const handleContentChange = () => {
  if (selectedElement.value) {
    store.updateElement(selectedElement.value.id, {
      content: elementContent.value
    })
  }
}

const handleImageUpload = (file: any) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e.target?.result as string
    elementContent.value = base64
    if (selectedElement.value) {
      store.updateElement(selectedElement.value.id, {
        content: base64
      })
    }
    ElMessage.success('图片上传成功')
  }
  reader.readAsDataURL(file.raw)
}

const handleDataBindingChange = (val: boolean) => {
  if (selectedElement.value) {
    if (val && selectedField.value) {
      store.updateElement(selectedElement.value.id, {
        dataBinding: {
          enabled: true,
          fieldName: selectedField.value
        }
      })
    } else if (!val) {
      store.updateElement(selectedElement.value.id, {
        dataBinding: undefined
      })
    }
  }
}

const handleFieldChange = (val: string) => {
  if (selectedElement.value && dataBindingEnabled.value) {
    store.updateElement(selectedElement.value.id, {
      dataBinding: {
        enabled: true,
        fieldName: val
      }
    })
    ElMessage.success(`已绑定字段：${val}`)
  }
}

const handleDuplicate = () => {
  if (selectedElement.value) {
    store.duplicateElement(selectedElement.value.id)
    ElMessage.success('元素已复制')
  }
}

const handleDelete = () => {
  if (selectedElement.value) {
    store.deleteElement(selectedElement.value.id)
    ElMessage.success('元素已删除')
  }
}

const handleMoveUp = () => {
  if (selectedElement.value) {
    store.moveElementUp(selectedElement.value.id)
  }
}

const handleMoveDown = () => {
  if (selectedElement.value) {
    store.moveElementDown(selectedElement.value.id)
  }
}

const handleUnlock = () => {
  if (selectedElement.value) {
    store.updateElement(selectedElement.value.id, { locked: false })
    ElMessage.success('元素已解锁')
  }
}
</script>

<style scoped>
.properties-panel {
  width: 300px;
  background-color: #ffffff;
  border-left: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fafafa;
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.locked-tag {
  margin-left: 12px;
}

.lock-alert {
  margin-bottom: 12px;
}

.no-selection {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.properties-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(.el-tabs) {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(.el-tabs__content) {
  flex: 1;
  overflow: auto;
  padding: 12px;
}

.property-section {
  padding: 4px;
}

.property-section :deep(.el-form-item) {
  margin-bottom: 16px;
}

.unit {
  margin-left: 4px;
  font-size: 12px;
  color: #909399;
}

.slider-value {
  display: inline-block;
  margin-top: 4px;
  font-size: 12px;
  color: #606266;
}

.border-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.image-uploader {
  width: 100%;
}

.image-preview {
  position: relative;
  width: 100%;
  max-height: 150px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.image-preview img {
  width: 100%;
  height: 150px;
  object-fit: contain;
}

.image-preview .overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity 0.2s;
}

.image-preview:hover .overlay {
  opacity: 1;
}

.image-preview .overlay .el-icon {
  color: #fff;
  font-size: 24px;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  color: #909399;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-placeholder:hover {
  border-color: #409eff;
  color: #409eff;
}

.upload-placeholder span {
  margin-top: 8px;
  font-size: 12px;
}

.hint {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.action-buttons {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #e4e7ed;
}

.action-buttons .el-button {
  flex: 1;
}

.layer-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 8px 16px;
  border-top: 1px solid #e4e7ed;
  background-color: #fafafa;
}

.layer-label {
  font-size: 12px;
  color: #606266;
  margin-right: 8px;
}
</style>
