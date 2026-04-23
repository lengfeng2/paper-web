import type { TemplateElement, ElementStyle } from '@/types'

export const generateId = (prefix: string = 'id'): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const createDefaultStyle = (): ElementStyle => ({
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

export const createDefaultElement = (type: TemplateElement['type'], x: number = 50, y: number = 50): TemplateElement => {
  const baseElement: TemplateElement = {
    id: generateId('element'),
    type,
    x,
    y,
    width: 100,
    height: 50,
    rotation: 0,
    opacity: 1,
    zIndex: Date.now(),
    locked: false,
    visible: true,
    content: '',
    style: createDefaultStyle()
  }

  switch (type) {
    case 'text':
      return {
        ...baseElement,
        content: '文本内容',
        width: 200,
        height: 40
      }
    case 'image':
      return {
        ...baseElement,
        content: '',
        width: 150,
        height: 100
      }
    case 'rectangle':
      return {
        ...baseElement,
        width: 120,
        height: 80,
        style: {
          ...baseElement.style,
          borderWidth: 1,
          backgroundColor: 'transparent'
        }
      }
    case 'line':
      return {
        ...baseElement,
        width: 150,
        height: 1,
        style: {
          ...baseElement.style,
          borderWidth: 1
        }
      }
    case 'barcode':
      return {
        ...baseElement,
        content: '1234567890',
        width: 200,
        height: 60
      }
    case 'qrcode':
      return {
        ...baseElement,
        content: 'https://example.com',
        width: 100,
        height: 100
      }
    default:
      return baseElement
  }
}

export const mmToPx = (mm: number, dpi: number = 96): number => {
  return (mm * dpi) / 25.4
}

export const pxToMm = (px: number, dpi: number = 96): number => {
  return (px * 25.4) / dpi
}

export const snapToGrid = (value: number, gridSize: number): number => {
  return Math.round(value / gridSize) * gridSize
}

export const downloadFile = (content: string, filename: string, mimeType: string = 'application/json') => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const loadFileFromInput = (): Promise<File> => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files
      if (files && files.length > 0) {
        resolve(files[0])
      } else {
        reject(new Error('未选择文件'))
      }
    }
    
    input.oncancel = () => {
      reject(new Error('用户取消选择'))
    }
    
    input.click()
  })
}

export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj))
}

export const paperSizes = [
  { name: 'A0', width: 841, height: 1189 },
  { name: 'A1', width: 594, height: 841 },
  { name: 'A2', width: 420, height: 594 },
  { name: 'A3', width: 297, height: 420 },
  { name: 'A4', width: 210, height: 297 },
  { name: 'A5', width: 148, height: 210 },
  { name: 'A6', width: 105, height: 148 },
  { name: 'B0', width: 1000, height: 1414 },
  { name: 'B1', width: 707, height: 1000 },
  { name: 'B2', width: 500, height: 707 },
  { name: 'B3', width: 353, height: 500 },
  { name: 'B4', width: 250, height: 353 },
  { name: 'B5', width: 176, height: 250 },
  { name: 'Letter', width: 215.9, height: 279.4 },
  { name: 'Legal', width: 215.9, height: 355.6 },
  { name: 'Tabloid', width: 279.4, height: 431.8 }
]
