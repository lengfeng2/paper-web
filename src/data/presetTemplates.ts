import type { PresetTemplate, Template, TemplateElement } from '@/types'
import { generateId, createDefaultStyle } from '@/utils/helpers'

const createLinePaperTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  for (let i = 0; i < 25; i++) {
    elements.push({
      id: generateId('line'),
      type: 'line',
      x: 20,
      y: 40 + i * 10,
      width: 170,
      height: 1,
      rotation: 0,
      opacity: 1,
      zIndex: i,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.5,
        borderColor: '#e0e0e0'
      }
    })
  }
  
  return {
    id: 'preset_line_paper',
    name: '横线纸',
    description: '标准横线信纸，适合书写和笔记',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

const createGridPaperTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  const cellSize = 5
  const startX = 20
  const startY = 20
  const endX = 190
  const endY = 277
  
  for (let x = startX; x <= endX; x += cellSize) {
    elements.push({
      id: generateId('vline'),
      type: 'line',
      x: x,
      y: startY,
      width: 0,
      height: endY - startY,
      rotation: 0,
      opacity: 1,
      zIndex: elements.length,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.3,
        borderColor: x % 25 === startX ? '#c0c0c0' : '#f0f0f0'
      }
    })
  }
  
  for (let y = startY; y <= endY; y += cellSize) {
    elements.push({
      id: generateId('hline'),
      type: 'line',
      x: startX,
      y: y,
      width: endX - startX,
      height: 0,
      rotation: 0,
      opacity: 1,
      zIndex: elements.length,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.3,
        borderColor: y % 25 === startY ? '#c0c0c0' : '#f0f0f0'
      }
    })
  }
  
  return {
    id: 'preset_grid_paper',
    name: '方格纸',
    description: '坐标方格纸，适合绘图、计算和设计',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

const createDotGridPaperTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  const cellSize = 5
  const startX = 20
  const startY = 20
  const endX = 190
  const endY = 277
  
  for (let x = startX; x <= endX; x += cellSize) {
    for (let y = startY; y <= endY; y += cellSize) {
      elements.push({
        id: generateId('dot'),
        type: 'rectangle',
        x: x - 0.5,
        y: y - 0.5,
        width: 1,
        height: 1,
        rotation: 0,
        opacity: 1,
        zIndex: elements.length,
        locked: true,
        visible: true,
        content: '',
        style: {
          ...createDefaultStyle(),
          backgroundColor: x % 25 === startX && y % 25 === startY ? '#999999' : '#cccccc',
          borderRadius: 0.5,
          borderWidth: 0
        }
      })
    }
  }
  
  return {
    id: 'preset_dot_grid',
    name: '点阵纸',
    description: '点阵网格纸，适合手写笔记和设计草图',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

const createChecklistTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  for (let i = 0; i < 15; i++) {
    const y = 40 + i * 16
    
    elements.push({
      id: generateId('checkbox'),
      type: 'rectangle',
      x: 25,
      y: y,
      width: 8,
      height: 8,
      rotation: 0,
      opacity: 1,
      zIndex: elements.length,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.5,
        borderColor: '#333333',
        backgroundColor: 'transparent'
      }
    })
    
    elements.push({
      id: generateId('checkline'),
      type: 'line',
      x: 40,
      y: y + 6,
      width: 150,
      height: 0,
      rotation: 0,
      opacity: 1,
      zIndex: elements.length,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.5,
        borderColor: '#999999'
      }
    })
  }
  
  elements.push({
    id: generateId('title'),
    type: 'text',
    x: 25,
    y: 15,
    width: 170,
    height: 20,
    rotation: 0,
    opacity: 1,
    zIndex: elements.length,
    locked: false,
    visible: true,
    content: '待办清单',
    style: {
      ...createDefaultStyle(),
      fontSize: 18,
      fontWeight: 'bold',
      textAlign: 'center'
    }
  })
  
  return {
    id: 'preset_checklist',
    name: '待办清单',
    description: '复选框清单模板，适合任务管理和购物清单',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

const createInvoiceTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  elements.push({
    id: generateId('invoice_title'),
    type: 'text',
    x: 80,
    y: 25,
    width: 50,
    height: 20,
    rotation: 0,
    opacity: 1,
    zIndex: 0,
    locked: false,
    visible: true,
    content: '发票',
    style: {
      ...createDefaultStyle(),
      fontSize: 24,
      fontWeight: 'bold',
      textAlign: 'center'
    }
  })
  
  elements.push({
    id: generateId('company_name'),
    type: 'text',
    x: 25,
    y: 50,
    width: 80,
    height: 15,
    rotation: 0,
    opacity: 1,
    zIndex: 1,
    locked: false,
    visible: true,
    content: '公司名称',
    style: {
      ...createDefaultStyle(),
      fontSize: 12,
      fontWeight: 'bold'
    }
  })
  
  elements.push({
    id: generateId('company_address'),
    type: 'text',
    x: 25,
    y: 70,
    width: 80,
    height: 10,
    rotation: 0,
    opacity: 1,
    zIndex: 2,
    locked: false,
    visible: true,
    content: '地址：',
    style: {
      ...createDefaultStyle(),
      fontSize: 10
    }
  })
  
  elements.push({
    id: generateId('invoice_no'),
    type: 'text',
    x: 140,
    y: 50,
    width: 50,
    height: 10,
    rotation: 0,
    opacity: 1,
    zIndex: 3,
    locked: false,
    visible: true,
    content: '发票编号：',
    style: {
      ...createDefaultStyle(),
      fontSize: 10
    }
  })
  
  elements.push({
    id: generateId('invoice_date'),
    type: 'text',
    x: 140,
    y: 65,
    width: 50,
    height: 10,
    rotation: 0,
    opacity: 1,
    zIndex: 4,
    locked: false,
    visible: true,
    content: '日期：',
    style: {
      ...createDefaultStyle(),
      fontSize: 10
    }
  })
  
  const tableHeaders = ['项目', '数量', '单价', '金额']
  const headerPositions = [25, 100, 130, 160]
  const headerWidths = [70, 25, 25, 25]
  
  tableHeaders.forEach((header, index) => {
    elements.push({
      id: generateId('header'),
      type: 'text',
      x: headerPositions[index],
      y: 100,
      width: headerWidths[index],
      height: 10,
      rotation: 0,
      opacity: 1,
      zIndex: 10 + index,
      locked: true,
      visible: true,
      content: header,
      style: {
        ...createDefaultStyle(),
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
        backgroundColor: '#f0f0f0'
      }
    })
  })
  
  for (let i = 0; i < 8; i++) {
    const y = 115 + i * 12
    
    elements.push({
      id: generateId('row_line'),
      type: 'line',
      x: 25,
      y: y,
      width: 160,
      height: 0,
      rotation: 0,
      opacity: 1,
      zIndex: 50 + i,
      locked: true,
      visible: true,
      content: '',
      style: {
        ...createDefaultStyle(),
        borderWidth: 0.3,
        borderColor: '#cccccc'
      }
    })
    
    const dataCellPositions = [25, 100, 130, 160]
    const dataCellWidths = [70, 25, 25, 25]
    const dataFields = ['项目', '数量', '单价', '金额']
    
    dataCellPositions.forEach((pos, colIndex) => {
      elements.push({
        id: generateId(`data_row_${i}_col_${colIndex}`),
        type: 'text',
        x: pos,
        y: y - 10,
        width: dataCellWidths[colIndex],
        height: 10,
        rotation: 0,
        opacity: 1,
        zIndex: 100 + i * 10 + colIndex,
        locked: false,
        visible: true,
        content: `{{${dataFields[colIndex]}}}`,
        style: {
          ...createDefaultStyle(),
          fontSize: 9,
          textAlign: 'center'
        },
        dataBinding: {
          enabled: true,
          fieldName: dataFields[colIndex]
        }
      })
    })
  }
  
  elements.push({
    id: generateId('total_label'),
    type: 'text',
    x: 130,
    y: 220,
    width: 25,
    height: 10,
    rotation: 0,
    opacity: 1,
    zIndex: 100,
    locked: false,
    visible: true,
    content: '总计：',
    style: {
      ...createDefaultStyle(),
      fontSize: 12,
      fontWeight: 'bold',
      textAlign: 'right'
    }
  })
  
  return {
    id: 'preset_invoice',
    name: '发票模板',
    description: '标准发票格式，适合商务发票打印',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

const createBusinessCardTemplate = (): Template => {
  const elements: TemplateElement[] = []
  
  elements.push({
    id: generateId('card_border'),
    type: 'rectangle',
    x: 25,
    y: 25,
    width: 90,
    height: 54,
    rotation: 0,
    opacity: 1,
    zIndex: 0,
    locked: true,
    visible: true,
    content: '',
    style: {
      ...createDefaultStyle(),
      borderWidth: 1,
      borderColor: '#333333',
      backgroundColor: 'transparent'
    }
  })
  
  elements.push({
    id: generateId('card_name'),
    type: 'text',
    x: 35,
    y: 40,
    width: 70,
    height: 12,
    rotation: 0,
    opacity: 1,
    zIndex: 1,
    locked: false,
    visible: true,
    content: '张三',
    style: {
      ...createDefaultStyle(),
      fontSize: 14,
      fontWeight: 'bold'
    }
  })
  
  elements.push({
    id: generateId('card_title'),
    type: 'text',
    x: 35,
    y: 53,
    width: 70,
    height: 8,
    rotation: 0,
    opacity: 1,
    zIndex: 2,
    locked: false,
    visible: true,
    content: '产品经理',
    style: {
      ...createDefaultStyle(),
      fontSize: 9
    }
  })
  
  elements.push({
    id: generateId('card_company'),
    type: 'text',
    x: 35,
    y: 62,
    width: 70,
    height: 8,
    rotation: 0,
    opacity: 1,
    zIndex: 3,
    locked: false,
    visible: true,
    content: '某某科技有限公司',
    style: {
      ...createDefaultStyle(),
      fontSize: 8,
      color: '#666666'
    }
  })
  
  elements.push({
    id: generateId('card_phone'),
    type: 'text',
    x: 35,
    y: 70,
    width: 70,
    height: 6,
    rotation: 0,
    opacity: 1,
    zIndex: 4,
    locked: false,
    visible: true,
    content: '电话：138-0000-0000',
    style: {
      ...createDefaultStyle(),
      fontSize: 7
    }
  })
  
  elements.push({
    id: generateId('card_email'),
    type: 'text',
    x: 35,
    y: 75,
    width: 70,
    height: 6,
    rotation: 0,
    opacity: 1,
    zIndex: 5,
    locked: false,
    visible: true,
    content: '邮箱：zhangsan@example.com',
    style: {
      ...createDefaultStyle(),
      fontSize: 7
    }
  })
  
  return {
    id: 'preset_business_card',
    name: '名片模板',
    description: '标准名片尺寸 90x54mm，适合商务名片打印',
    paperSize: {
      name: 'A4',
      width: 210,
      height: 297,
      unit: 'mm'
    },
    orientation: 'portrait',
    margin: {
      top: 20,
      right: 20,
      bottom: 20,
      left: 20
    },
    elements,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
}

export const presetTemplates: PresetTemplate[] = [
  {
    id: 'preset_line_paper',
    name: '横线纸',
    description: '标准横线信纸，适合书写和笔记',
    thumbnail: '',
    category: '纸张',
    template: createLinePaperTemplate()
  },
  {
    id: 'preset_grid_paper',
    name: '方格纸',
    description: '坐标方格纸，适合绘图、计算和设计',
    thumbnail: '',
    category: '纸张',
    template: createGridPaperTemplate()
  },
  {
    id: 'preset_dot_grid',
    name: '点阵纸',
    description: '点阵网格纸，适合手写笔记和设计草图',
    thumbnail: '',
    category: '纸张',
    template: createDotGridPaperTemplate()
  },
  {
    id: 'preset_checklist',
    name: '待办清单',
    description: '复选框清单模板，适合任务管理和购物清单',
    thumbnail: '',
    category: '清单',
    template: createChecklistTemplate()
  },
  {
    id: 'preset_invoice',
    name: '发票模板',
    description: '标准发票格式，适合商务发票打印',
    thumbnail: '',
    category: '商务',
    template: createInvoiceTemplate()
  },
  {
    id: 'preset_business_card',
    name: '名片模板',
    description: '标准名片尺寸，适合商务名片打印',
    thumbnail: '',
    category: '商务',
    template: createBusinessCardTemplate()
  }
]
