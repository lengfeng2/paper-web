<template>
  <div class="canvas-wrapper">
    <div
      ref="canvasContainer"
      class="canvas-container"
      :style="containerStyle"
      @click="handleCanvasClick"
      @dragover="handleDragOver"
      @drop="handleDrop"
    >
      <div
        id="template-canvas"
        class="template-canvas"
        :style="canvasStyle"
        ref="canvasRef"
      >
        <div
          v-if="showGrid"
          class="grid-overlay"
          :style="gridStyle"
        />
        
        <div class="canvas-content" :style="marginStyle">
          <template v-for="element in sortedElements" :key="element.id">
            <div
              v-if="element.visible"
              class="canvas-element"
              :class="{
                'selected': selectedElementId === element.id,
                'locked': element.locked
              }"
              :style="getElementStyle(element)"
              :data-id="element.id"
              @click.stop="handleElementClick(element, $event)"
              @mousedown="handleElementMouseDown(element, $event)"
              v-show="element.visible"
            >
              <template v-if="element.type === 'text'">
                <div
                  class="element-text"
                  :style="getTextStyle(element)"
                  :contenteditable="!element.locked && !element.dataBinding?.enabled"
                  @blur="handleTextBlur(element, $event)"
                  @keydown="handleTextKeydown(element, $event)"
                  @dblclick="handleTextDblClick(element, $event)"
                  :inner-text="getElementContent(element)"
                >
                </div>
                <div
                  v-if="element.dataBinding?.enabled"
                  class="data-binding-indicator"
                >
                  <el-icon :size="12"><Link /></el-icon>
                </div>
              </template>
              
              <template v-else-if="element.type === 'image'">
                <div class="element-image" :style="getImageStyle(element)">
                  <template v-if="element.content">
                    <img :src="element.content" alt="" />
                  </template>
                  <template v-else>
                    <div class="image-placeholder">
                      <el-icon :size="32"><Picture /></el-icon>
                      <span>点击上传图片</span>
                    </div>
                  </template>
                </div>
              </template>
              
              <template v-else-if="element.type === 'rectangle'">
                <div class="element-rectangle" :style="getRectangleStyle(element)" />
              </template>
              
              <template v-else-if="element.type === 'line'">
                <div class="element-line" :style="getLineStyle(element)" />
              </template>
              
              <template v-else-if="element.type === 'barcode'">
                <div class="element-barcode" :style="getBarcodeStyle(element)">
                  <div class="barcode-sim">
                    <div class="barcode-lines">
                      <span
                        v-for="(line, index) in generateBarcodeLines(element.content)"
                        :key="index"
                        :class="line ? 'line-black' : 'line-white'"
                      />
                    </div>
                    <div class="barcode-text">{{ getElementContent(element) }}</div>
                  </div>
                </div>
              </template>
              
              <template v-else-if="element.type === 'qrcode'">
                <div class="element-qrcode" :style="getQRCodeStyle(element)">
                  <img
                    v-if="getQRCodeUrl(element.id)"
                    :src="getQRCodeUrl(element.id)"
                    alt="QR Code"
                    class="qrcode-image"
                  />
                  <div v-else class="qrcode-sim">
                    <el-icon :size="32"><QRCode /></el-icon>
                  </div>
                </div>
              </template>
              
              <div
                v-if="selectedElementId === element.id && !element.locked"
                class="resize-handles"
              >
                <div class="handle handle-nw" @mousedown="handleResizeStart(element, 'nw', $event)" />
                <div class="handle handle-n" @mousedown="handleResizeStart(element, 'n', $event)" />
                <div class="handle handle-ne" @mousedown="handleResizeStart(element, 'ne', $event)" />
                <div class="handle handle-w" @mousedown="handleResizeStart(element, 'w', $event)" />
                <div class="handle handle-e" @mousedown="handleResizeStart(element, 'e', $event)" />
                <div class="handle handle-sw" @mousedown="handleResizeStart(element, 'sw', $event)" />
                <div class="handle handle-s" @mousedown="handleResizeStart(element, 's', $event)" />
                <div class="handle handle-se" @mousedown="handleResizeStart(element, 'se', $event)" />
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
    
    <div v-if="isDragging || isResizing" class="canvas-overlay" @mousemove="handleMouseMove" @mouseup="handleMouseUp" @mouseleave="handleMouseUp" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import QRCode from 'qrcode'
import type { TemplateElement, ElementStyle } from '@/types'
import { useStore } from '@/store'
import { mmToPx, snapToGrid } from '@/utils/helpers'

const store = useStore()

const canvasRef = ref<HTMLElement | null>(null)
const canvasContainer = ref<HTMLElement | null>(null)

const selectedElementId = computed(() => store.selectedElement.value?.id || null)
const showGrid = computed(() => store.showGrid.value)
const snapToGridValue = computed(() => store.snapToGrid.value)
const gridSize = computed(() => store.gridSize.value)
const zoom = computed(() => store.zoom.value)
const template = computed(() => store.currentTemplate.value)

const isDragging = ref(false)
const isResizing = ref(false)
const dragElement = ref<TemplateElement | null>(null)
const resizeElement = ref<TemplateElement | null>(null)
const resizeDirection = ref('')
const dragStart = reactive({ x: 0, y: 0 })
const elementStart = reactive({ x: 0, y: 0, width: 0, height: 0 })

const qrcodeCache = reactive<Record<string, string>>({})

const sortedElements = computed(() => {
  return [...template.value.elements].sort((a, b) => a.zIndex - b.zIndex)
})

const containerStyle = computed(() => ({
  transform: `scale(${zoom.value / 100})`,
  transformOrigin: 'top left'
}))

const canvasStyle = computed(() => {
  const { paperSize, orientation } = template.value
  let width = paperSize.width
  let height = paperSize.height
  
  if (orientation === 'landscape') {
    ;[width, height] = [height, width]
  }
  
  return {
    width: `${mmToPx(width)}px`,
    height: `${mmToPx(height)}px`,
    backgroundColor: '#ffffff',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    position: 'relative'
  }
})

const marginStyle = computed(() => {
  const { margin } = template.value
  return {
    position: 'absolute',
    top: `${mmToPx(margin.top)}px`,
    right: `${mmToPx(margin.right)}px`,
    bottom: `${mmToPx(margin.bottom)}px`,
    left: `${mmToPx(margin.left)}px`,
    border: '1px dashed rgba(0, 0, 0, 0.1)'
  }
})

const gridStyle = computed(() => {
  const size = mmToPx(gridSize.value)
  return {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `
      linear-gradient(rgba(200, 200, 200, 0.5) 1px, transparent 1px),
      linear-gradient(90deg, rgba(200, 200, 200, 0.5) 1px, transparent 1px)
    `,
    backgroundSize: `${size}px ${size}px`,
    pointerEvents: 'none'
  }
})

const getElementContent = (element: TemplateElement): string => {
  if (element.dataBinding?.enabled && element.dataBinding.fieldName) {
    const excelData = store.excelData.value
    if (excelData) {
      const sheet = excelData.sheets.find(s => s.name === excelData.selectedSheet)
      if (sheet && sheet.rows.length > 0) {
        return sheet.rows[0][element.dataBinding.fieldName] || element.content
      }
    }
  }
  return element.content
}

const getElementStyle = (element: TemplateElement) => {
  return {
    position: 'absolute',
    left: `${mmToPx(element.x)}px`,
    top: `${mmToPx(element.y)}px`,
    width: `${mmToPx(element.width)}px`,
    height: `${mmToPx(element.height)}px`,
    opacity: element.opacity,
    cursor: element.locked ? 'not-allowed' : 'move',
    boxSizing: 'border-box'
  }
}

const getTextStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'flex-end' : 'flex-start',
    color: style.color,
    backgroundColor: style.backgroundColor === 'transparent' ? 'transparent' : style.backgroundColor,
    fontSize: `${style.fontSize}px`,
    fontFamily: style.fontFamily,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    textDecoration: style.textDecoration,
    textAlign: style.textAlign,
    padding: '4px 8px',
    boxSizing: 'border-box',
    outline: 'none',
    overflow: 'hidden',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    border: style.borderWidth > 0 ? `${style.borderWidth}px solid ${style.borderColor}` : 'none',
    borderRadius: `${style.borderRadius}px`
  }
}

const getImageStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: style.backgroundColor === 'transparent' ? '#f5f5f5' : style.backgroundColor,
    border: style.borderWidth > 0 ? `${style.borderWidth}px solid ${style.borderColor}` : 'none',
    borderRadius: `${style.borderRadius}px`,
    overflow: 'hidden'
  }
}

const getRectangleStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    backgroundColor: style.backgroundColor === 'transparent' ? 'transparent' : style.backgroundColor,
    border: style.borderWidth > 0 ? `${style.borderWidth}px solid ${style.borderColor}` : 'none',
    borderRadius: `${style.borderRadius}px`
  }
}

const getLineStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    backgroundColor: style.borderColor,
    minHeight: `${style.borderWidth || 1}px`
  }
}

const getBarcodeStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    border: style.borderWidth > 0 ? `${style.borderWidth}px solid ${style.borderColor}` : 'none',
    borderRadius: `${style.borderRadius}px`,
    overflow: 'hidden'
  }
}

const getQRCodeStyle = (element: TemplateElement) => {
  const { style } = element
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    border: style.borderWidth > 0 ? `${style.borderWidth}px solid ${style.borderColor}` : 'none',
    borderRadius: `${style.borderRadius}px`,
    overflow: 'hidden'
  }
}

const generateBarcodeLines = (content: string): boolean[] => {
  const lines: boolean[] = []
  for (let i = 0; i < content.length * 3 + 20; i++) {
    lines.push(i % 3 !== 0)
  }
  return lines
}

const handleCanvasClick = () => {
  store.setSelectedElement(null)
}

const handleElementClick = (element: TemplateElement, event: MouseEvent) => {
  store.setSelectedElement(element.id)
}

const handleElementMouseDown = (element: TemplateElement, event: MouseEvent) => {
  if (element.locked) return
  
  event.preventDefault()
  event.stopPropagation()
  
  store.setSelectedElement(element.id)
  isDragging.value = true
  dragElement.value = element
  dragStart.x = event.clientX
  dragStart.y = event.clientY
  elementStart.x = element.x
  elementStart.y = element.y
}

const handleResizeStart = (element: TemplateElement, direction: string, event: MouseEvent) => {
  if (element.locked) return
  
  event.preventDefault()
  event.stopPropagation()
  
  isResizing.value = true
  resizeElement.value = element
  resizeDirection.value = direction
  dragStart.x = event.clientX
  dragStart.y = event.clientY
  elementStart.x = element.x
  elementStart.y = element.y
  elementStart.width = element.width
  elementStart.height = element.height
}

const handleMouseMove = (event: MouseEvent) => {
  if (!canvasContainer.value) return
  
  const dx = (event.clientX - dragStart.x) / (zoom.value / 100)
  const dy = (event.clientY - dragStart.y) / (zoom.value / 100)
  
  const dxMm = dx / mmToPx(1)
  const dyMm = dy / mmToPx(1)
  
  if (isDragging.value && dragElement.value) {
    let newX = elementStart.x + dxMm
    let newY = elementStart.y + dyMm
    
    if (snapToGridValue.value) {
      newX = snapToGrid(newX, gridSize.value)
      newY = snapToGrid(newY, gridSize.value)
    }
    
    store.updateElement(dragElement.value.id, { x: newX, y: newY })
  }
  
  if (isResizing.value && resizeElement.value) {
    let updates: Partial<TemplateElement> = {}
    
    const dWidth = dxMm
    const dHeight = dyMm
    
    switch (resizeDirection.value) {
      case 'se':
        updates.width = Math.max(10, elementStart.width + dWidth)
        updates.height = Math.max(10, elementStart.height + dHeight)
        break
      case 'sw':
        updates.width = Math.max(10, elementStart.width - dWidth)
        updates.height = Math.max(10, elementStart.height + dHeight)
        updates.x = elementStart.x + (elementStart.width - updates.width)
        break
      case 'ne':
        updates.width = Math.max(10, elementStart.width + dWidth)
        updates.height = Math.max(10, elementStart.height - dHeight)
        updates.y = elementStart.y + (elementStart.height - updates.height)
        break
      case 'nw':
        updates.width = Math.max(10, elementStart.width - dWidth)
        updates.height = Math.max(10, elementStart.height - dHeight)
        updates.x = elementStart.x + (elementStart.width - updates.width)
        updates.y = elementStart.y + (elementStart.height - updates.height)
        break
      case 'n':
        updates.height = Math.max(10, elementStart.height - dHeight)
        updates.y = elementStart.y + (elementStart.height - updates.height)
        break
      case 's':
        updates.height = Math.max(10, elementStart.height + dHeight)
        break
      case 'w':
        updates.width = Math.max(10, elementStart.width - dWidth)
        updates.x = elementStart.x + (elementStart.width - updates.width)
        break
      case 'e':
        updates.width = Math.max(10, elementStart.width + dWidth)
        break
    }
    
    store.updateElement(resizeElement.value.id, updates)
  }
}

const handleMouseUp = () => {
  isDragging.value = false
  isResizing.value = false
  dragElement.value = null
  resizeElement.value = null
}

const handleTextBlur = (element: TemplateElement, event: Event) => {
  const newContent = (event.target as HTMLElement).innerText
  store.updateElement(element.id, { content: newContent })
}

const handleTextKeydown = (element: TemplateElement, event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    ;(event.target as HTMLElement).blur()
  }
}

const handleTextDblClick = (element: TemplateElement, event: MouseEvent) => {
  if (element.locked || element.dataBinding?.enabled) {
    event.preventDefault()
    return
  }
  store.setSelectedElement(element.id)
}

const generateQRCode = async (content: string, elementId: string): Promise<string | null> => {
  if (!content || content.trim() === '') {
    return null
  }
  
  const cacheKey = `${elementId}_${content}`
  if (qrcodeCache[cacheKey]) {
    return qrcodeCache[cacheKey]
  }
  
  try {
    const dataUrl = await QRCode.toDataURL(content, {
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
    qrcodeCache[cacheKey] = dataUrl
    return dataUrl
  } catch (error) {
    console.error('Failed to generate QR code:', error)
    return null
  }
}

const getQRCodeUrl = (elementId: string): string | null => {
  const element = template.value.elements.find(el => el.id === elementId)
  if (!element || element.type !== 'qrcode') {
    return null
  }
  
  const content = getElementContent(element)
  if (!content || content.trim() === '') {
    return null
  }
  
  const cacheKey = `${elementId}_${content}`
  if (qrcodeCache[cacheKey]) {
    return qrcodeCache[cacheKey]
  }
  
  generateQRCode(content, elementId)
  return null
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  event.dataTransfer!.dropEffect = 'copy'
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  
  const fieldName = event.dataTransfer?.getData('text/plain')
  if (!fieldName) return
  
  const selectedElement = store.selectedElement.value
  if (selectedElement && selectedElement.type === 'text') {
    store.updateElement(selectedElement.id, {
      content: `{{${fieldName}}}`,
      dataBinding: {
        enabled: true,
        fieldName
      }
    })
    ElMessage.success(`已绑定字段：${fieldName}`)
  } else {
    const rect = canvasContainer.value?.getBoundingClientRect()
    if (rect) {
      const x = (event.clientX - rect.left) / (zoom.value / 100)
      const y = (event.clientY - rect.top) / (zoom.value / 100)
      
      const element = {
        id: `element_${Date.now()}`,
        type: 'text' as const,
        x: x / mmToPx(1),
        y: y / mmToPx(1),
        width: 100,
        height: 30,
        rotation: 0,
        opacity: 1,
        zIndex: Date.now(),
        locked: false,
        visible: true,
        content: `{{${fieldName}}}`,
        style: {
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
        },
        dataBinding: {
          enabled: true,
          fieldName
        }
      }
      
      store.addElement(element)
      ElMessage.success(`已创建绑定字段的文本元素：${fieldName}`)
    }
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  const selectedElement = store.selectedElement.value
  
  if ((event.key === 'Delete' || event.key === 'Backspace') && selectedElement && !selectedElement.locked) {
    const activeElement = document.activeElement
    const isEditingText = activeElement && activeElement.classList.contains('element-text')
    
    if (!isEditingText) {
      event.preventDefault()
      store.deleteElement(selectedElement.id)
      ElMessage.success('元素已删除')
    }
  }
  
  if ((event.ctrlKey || event.metaKey) && event.key === 'c' && selectedElement) {
    event.preventDefault()
    store.copyElements([selectedElement.id])
    ElMessage.success('元素已复制到剪贴板')
  }
  
  if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
    event.preventDefault()
    store.pasteElements()
  }
  
  if ((event.ctrlKey || event.metaKey) && event.key === 'd' && selectedElement && !selectedElement.locked) {
    event.preventDefault()
    store.duplicateElement(selectedElement.id)
    ElMessage.success('元素已复制')
  }
  
  if (selectedElement && !selectedElement.locked) {
    const moveStep = snapToGridValue.value ? gridSize.value : 1
    
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      store.updateElement(selectedElement.id, {
        y: selectedElement.y - moveStep
      })
    }
    
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      store.updateElement(selectedElement.id, {
        y: selectedElement.y + moveStep
      })
    }
    
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      store.updateElement(selectedElement.id, {
        x: selectedElement.x - moveStep
      })
    }
    
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      store.updateElement(selectedElement.id, {
        x: selectedElement.x + moveStep
      })
    }
  }
  
  if (event.key === 'Escape') {
    event.preventDefault()
    store.setSelectedElement(null)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.canvas-wrapper {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px;
  box-sizing: border-box;
  background-color: #f0f2f5;
  background-image: radial-gradient(#d0d0d0 1px, transparent 1px);
  background-size: 20px 20px;
}

.canvas-container {
  position: relative;
  transform-origin: top left;
}

.template-canvas {
  position: relative;
  cursor: default;
}

.grid-overlay {
  pointer-events: none;
}

.canvas-content {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.canvas-element {
  position: absolute;
  box-sizing: border-box;
  transition: box-shadow 0.2s;
}

.canvas-element:hover:not(.locked) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.3);
}

.canvas-element.selected {
  box-shadow: 0 0 0 2px #409eff;
}

.canvas-element.locked {
  cursor: not-allowed;
}

.element-text {
  outline: none;
  min-width: 100%;
  min-height: 100%;
}

.element-text:focus {
  outline: 2px solid #409eff;
  outline-offset: -2px;
}

.element-image {
  position: relative;
}

.element-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #909399;
  font-size: 12px;
}

.image-placeholder span {
  margin-top: 8px;
}

.element-rectangle {
  width: 100%;
  height: 100%;
}

.element-line {
  width: 100%;
  height: 100%;
}

.element-barcode,
.element-qrcode {
  position: relative;
}

.barcode-sim {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.barcode-lines {
  display: flex;
  align-items: center;
  height: 60%;
  margin-bottom: 8px;
}

.line-black {
  width: 2px;
  height: 100%;
  background-color: #000;
}

.line-white {
  width: 1px;
  height: 100%;
  background-color: #fff;
}

.barcode-text {
  font-family: monospace;
  font-size: 10px;
  color: #000;
}

.data-binding-indicator {
  position: absolute;
  top: 2px;
  right: 2px;
  color: #409eff;
  font-size: 10px;
  pointer-events: none;
  z-index: 10;
}

.qrcode-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qrcode-sim {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f0f0f0;
}

.qrcode-text {
  font-size: 8px;
  color: #909399;
  word-break: break-all;
  text-align: center;
  padding: 4px;
}

.resize-handles {
  position: absolute;
  top: -5px;
  left: -5px;
  right: -5px;
  bottom: -5px;
  pointer-events: none;
}

.handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #fff;
  border: 1px solid #409eff;
  border-radius: 2px;
  pointer-events: auto;
}

.handle:hover {
  background-color: #409eff;
}

.handle-nw { top: 0; left: 0; cursor: nw-resize; }
.handle-n { top: 0; left: 50%; margin-left: -5px; cursor: n-resize; }
.handle-ne { top: 0; right: 0; cursor: ne-resize; }
.handle-w { top: 50%; left: 0; margin-top: -5px; cursor: w-resize; }
.handle-e { top: 50%; right: 0; margin-top: -5px; cursor: e-resize; }
.handle-sw { bottom: 0; left: 0; cursor: sw-resize; }
.handle-s { bottom: 0; left: 50%; margin-left: -5px; cursor: s-resize; }
.handle-se { bottom: 0; right: 0; cursor: se-resize; }

.canvas-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  cursor: move;
}
</style>
