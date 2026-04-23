export interface PaperSize {
  name: string
  width: number
  height: number
  unit: 'mm' | 'px'
}

export type ElementType = 'text' | 'image' | 'line' | 'rectangle' | 'barcode' | 'qrcode'

export interface TemplateElement {
  id: string
  type: ElementType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  zIndex: number
  locked: boolean
  visible: boolean
  content: string
  style: ElementStyle
  dataBinding?: DataBinding
}

export interface ElementStyle {
  color: string
  backgroundColor: string
  fontSize: number
  fontFamily: string
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  textDecoration: 'none' | 'underline' | 'line-through'
  textAlign: 'left' | 'center' | 'right'
  borderWidth: number
  borderColor: string
  borderRadius: number
}

export interface DataBinding {
  enabled: boolean
  fieldName: string
  format?: string
}

export interface Template {
  id: string
  name: string
  description: string
  paperSize: PaperSize
  orientation: 'portrait' | 'landscape'
  margin: {
    top: number
    right: number
    bottom: number
    left: number
  }
  elements: TemplateElement[]
  createdAt: number
  updatedAt: number
}

export interface ExcelData {
  fileName: string
  sheets: SheetData[]
  selectedSheet: string
}

export interface SheetData {
  name: string
  headers: string[]
  rows: Record<string, string>[]
}

export interface PresetTemplate {
  id: string
  name: string
  description: string
  thumbnail: string
  category: string
  template: Template
}
