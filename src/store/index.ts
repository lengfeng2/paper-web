import { reactive, computed } from 'vue'
import type { Template, TemplateElement, ExcelData, PresetTemplate } from '@/types'
import { presetTemplates } from '@/data/presetTemplates'

interface AppState {
  currentTemplate: Template
  selectedElementId: string | null
  clipboardElements: TemplateElement[]
  excelData: ExcelData | null
  zoom: number
  showGrid: boolean
  snapToGrid: boolean
  gridSize: number
}

const defaultPaperSize = {
  name: 'A4',
  width: 210,
  height: 297,
  unit: 'mm' as const
}

const createDefaultTemplate = (): Template => ({
  id: `template_${Date.now()}`,
  name: '新建模板',
  description: '',
  paperSize: { ...defaultPaperSize },
  orientation: 'portrait',
  margin: {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20
  },
  elements: [],
  createdAt: Date.now(),
  updatedAt: Date.now()
})

const state: AppState = reactive({
  currentTemplate: createDefaultTemplate(),
  selectedElementId: null,
  clipboardElements: [],
  excelData: null,
  zoom: 100,
  showGrid: true,
  snapToGrid: true,
  gridSize: 5
})

export const useStore = () => {
  const currentTemplate = computed(() => state.currentTemplate)
  const selectedElement = computed(() => {
    return state.currentTemplate.elements.find(el => el.id === state.selectedElementId) || null
  })
  const excelData = computed(() => state.excelData)
  const zoom = computed(() => state.zoom)
  const showGrid = computed(() => state.showGrid)
  const snapToGrid = computed(() => state.snapToGrid)
  const gridSize = computed(() => state.gridSize)

  const setSelectedElement = (elementId: string | null) => {
    state.selectedElementId = elementId
  }

  const addElement = (element: TemplateElement) => {
    state.currentTemplate.elements.push(element)
    state.currentTemplate.updatedAt = Date.now()
    state.selectedElementId = element.id
  }

  const updateElement = (id: string, updates: Partial<TemplateElement>) => {
    const index = state.currentTemplate.elements.findIndex(el => el.id === id)
    if (index !== -1) {
      state.currentTemplate.elements[index] = {
        ...state.currentTemplate.elements[index],
        ...updates
      }
      state.currentTemplate.updatedAt = Date.now()
    }
  }

  const deleteElement = (id: string) => {
    const index = state.currentTemplate.elements.findIndex(el => el.id === id)
    if (index !== -1) {
      state.currentTemplate.elements.splice(index, 1)
      state.currentTemplate.updatedAt = Date.now()
      if (state.selectedElementId === id) {
        state.selectedElementId = null
      }
    }
  }

  const duplicateElement = (id: string) => {
    const element = state.currentTemplate.elements.find(el => el.id === id)
    if (element) {
      const newElement: TemplateElement = {
        ...JSON.parse(JSON.stringify(element)),
        id: `element_${Date.now()}`,
        x: element.x + 10,
        y: element.y + 10
      }
      addElement(newElement)
    }
  }

  const copyElements = (ids: string[]) => {
    state.clipboardElements = state.currentTemplate.elements
      .filter(el => ids.includes(el.id))
      .map(el => JSON.parse(JSON.stringify(el)))
  }

  const pasteElements = () => {
    if (state.clipboardElements.length === 0) return
    
    const newElements: TemplateElement[] = state.clipboardElements.map(el => ({
      ...JSON.parse(JSON.stringify(el)),
      id: `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      x: el.x + 10,
      y: el.y + 10
    }))
    
    newElements.forEach(el => {
      state.currentTemplate.elements.push(el)
    })
    state.currentTemplate.updatedAt = Date.now()
    
    if (newElements.length > 0) {
      state.selectedElementId = newElements[0].id
    }
  }

  const moveElementUp = (id: string) => {
    const elements = state.currentTemplate.elements
    const index = elements.findIndex(el => el.id === id)
    if (index < elements.length - 1) {
      const currentZ = elements[index].zIndex
      elements[index].zIndex = elements[index + 1].zIndex
      elements[index + 1].zIndex = currentZ
      ;[elements[index], elements[index + 1]] = [elements[index + 1], elements[index]]
      state.currentTemplate.updatedAt = Date.now()
    }
  }

  const moveElementDown = (id: string) => {
    const elements = state.currentTemplate.elements
    const index = elements.findIndex(el => el.id === id)
    if (index > 0) {
      const currentZ = elements[index].zIndex
      elements[index].zIndex = elements[index - 1].zIndex
      elements[index - 1].zIndex = currentZ
      ;[elements[index], elements[index - 1]] = [elements[index - 1], elements[index]]
      state.currentTemplate.updatedAt = Date.now()
    }
  }

  const updateTemplate = (updates: Partial<Template>) => {
    Object.assign(state.currentTemplate, updates)
    state.currentTemplate.updatedAt = Date.now()
  }

  const createNewTemplate = () => {
    state.currentTemplate = createDefaultTemplate()
    state.selectedElementId = null
    state.excelData = null
  }

  const loadTemplate = (template: Template) => {
    const cloned = JSON.parse(JSON.stringify(template)) as Template
    cloned.id = `template_${Date.now()}`
    cloned.updatedAt = Date.now()
    
    cloned.elements = cloned.elements.map(el => ({
      ...el,
      id: `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }))
    
    state.currentTemplate = cloned
    state.selectedElementId = null
    state.excelData = null
  }

  const setExcelData = (data: ExcelData | null) => {
    state.excelData = data
  }

  const setZoom = (zoom: number) => {
    state.zoom = Math.max(10, Math.min(500, zoom))
  }

  const setShowGrid = (show: boolean) => {
    state.showGrid = show
  }

  const setSnapToGrid = (snap: boolean) => {
    state.snapToGrid = snap
  }

  const setGridSize = (size: number) => {
    state.gridSize = Math.max(1, Math.min(50, size))
  }

  const getPresetTemplates = (): PresetTemplate[] => {
    return presetTemplates
  }

  const saveTemplateToLocal = () => {
    const templates = JSON.parse(localStorage.getItem('savedTemplates') || '[]')
    const existingIndex = templates.findIndex((t: Template) => t.id === state.currentTemplate.id)
    
    if (existingIndex !== -1) {
      templates[existingIndex] = JSON.parse(JSON.stringify(state.currentTemplate))
    } else {
      templates.push(JSON.parse(JSON.stringify(state.currentTemplate)))
    }
    
    localStorage.setItem('savedTemplates', JSON.stringify(templates))
  }

  const loadTemplatesFromLocal = (): Template[] => {
    return JSON.parse(localStorage.getItem('savedTemplates') || '[]')
  }

  const deleteTemplateFromLocal = (id: string) => {
    const templates = JSON.parse(localStorage.getItem('savedTemplates') || '[]')
    const filtered = templates.filter((t: Template) => t.id !== id)
    localStorage.setItem('savedTemplates', JSON.stringify(filtered))
  }

  return {
    currentTemplate,
    selectedElement,
    excelData,
    zoom,
    showGrid,
    snapToGrid,
    gridSize,
    setSelectedElement,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    copyElements,
    pasteElements,
    moveElementUp,
    moveElementDown,
    updateTemplate,
    createNewTemplate,
    loadTemplate,
    setExcelData,
    setZoom,
    setShowGrid,
    setSnapToGrid,
    setGridSize,
    getPresetTemplates,
    saveTemplateToLocal,
    loadTemplatesFromLocal,
    deleteTemplateFromLocal
  }
}
