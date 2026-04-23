import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import type { Template, TemplateElement, SheetData } from '@/types'

const mmToPx = (mm: number, dpi: number = 96): number => {
  return (mm * dpi) / 25.4
}

export const exportToPDF = async (
  template: Template,
  canvasElement: HTMLElement,
  excelData?: SheetData | null
): Promise<void> => {
  const { paperSize, orientation, margin } = template
  
  let width = paperSize.width
  let height = paperSize.height
  
  if (orientation === 'landscape') {
    ;[width, height] = [height, width]
  }
  
  const doc = new jsPDF({
    orientation: orientation === 'landscape' ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [width, height]
  })
  
  if (excelData && excelData.rows.length > 0) {
    for (let i = 0; i < excelData.rows.length; i++) {
      if (i > 0) {
        doc.addPage()
      }
      
      await renderPageWithData(doc, template, canvasElement, excelData.rows[i], margin)
    }
  } else {
    await renderPageWithData(doc, template, canvasElement, null, margin)
  }
  
  doc.save(`${template.name || 'template'}.pdf`)
}

const renderPageWithData = async (
  doc: jsPDF,
  template: Template,
  canvasElement: HTMLElement,
  rowData: Record<string, string> | null,
  margin: { top: number; right: number; bottom: number; left: number }
): Promise<void> => {
  const canvas = await html2canvas(canvasElement, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  })
  
  const imgData = canvas.toDataURL('image/png')
  
  const { paperSize, orientation } = template
  let pageWidth = paperSize.width
  let pageHeight = paperSize.height
  
  if (orientation === 'landscape') {
    ;[pageWidth, pageHeight] = [pageHeight, pageWidth]
  }
  
  const contentWidth = pageWidth - margin.left - margin.right
  const contentHeight = pageHeight - margin.top - margin.bottom
  
  const imgWidth = canvas.width
  const imgHeight = canvas.height
  
  const scaleX = contentWidth / (canvasElement.offsetWidth / 96 * 25.4)
  const scaleY = contentHeight / (canvasElement.offsetHeight / 96 * 25.4)
  const scale = Math.min(scaleX, scaleY)
  
  const imgWidthMm = (imgWidth * scale * 25.4) / (2 * 96)
  const imgHeightMm = (imgHeight * scale * 25.4) / (2 * 96)
  
  const x = margin.left + (contentWidth - imgWidthMm) / 2
  const y = margin.top + (contentHeight - imgHeightMm) / 2
  
  doc.addImage(imgData, 'PNG', x, y, imgWidthMm, imgHeightMm)
}

export const exportElementToPDF = (
  element: TemplateElement,
  doc: jsPDF,
  rowData?: Record<string, string> | null
) => {
  let content = element.content
  
  if (rowData && element.dataBinding?.enabled && element.dataBinding.fieldName) {
    content = rowData[element.dataBinding.fieldName] || content
  }
  
  const { style } = element
  
  switch (element.type) {
    case 'text':
      doc.setFontSize(style.fontSize)
      doc.setFont(style.fontFamily, style.fontStyle)
      doc.setTextColor(style.color)
      
      const textX = element.x + style.borderWidth
      const textY = element.y + style.fontSize + style.borderWidth
      
      if (style.backgroundColor && style.backgroundColor !== 'transparent') {
        doc.setFillColor(style.backgroundColor)
        doc.rect(element.x, element.y, element.width, element.height, 'F')
      }
      
      if (style.borderWidth > 0) {
        doc.setDrawColor(style.borderColor)
        doc.setLineWidth(style.borderWidth)
        doc.rect(element.x, element.y, element.width, element.height, 'S')
      }
      
      const align = style.textAlign === 'center' ? 'center' : style.textAlign === 'right' ? 'right' : 'left'
      const textXAligned = align === 'center' 
        ? textX + element.width / 2 - style.borderWidth
        : align === 'right'
        ? textX + element.width - style.borderWidth * 2
        : textX
      
      doc.text(content, textXAligned, textY, { align })
      break
      
    case 'rectangle':
      if (style.backgroundColor && style.backgroundColor !== 'transparent') {
        doc.setFillColor(style.backgroundColor)
        doc.rect(element.x, element.y, element.width, element.height, 'F')
      }
      if (style.borderWidth > 0) {
        doc.setDrawColor(style.borderColor)
        doc.setLineWidth(style.borderWidth)
        doc.rect(element.x, element.y, element.width, element.height, 'S')
      }
      break
      
    case 'line':
      doc.setDrawColor(style.borderColor)
      doc.setLineWidth(style.borderWidth || 1)
      doc.line(element.x, element.y, element.x + element.width, element.y + element.height)
      break
      
    case 'image':
      if (element.content && element.content.startsWith('data:image')) {
        const imgType = element.content.includes('png') ? 'PNG' : 'JPEG'
        doc.addImage(element.content, imgType, element.x, element.y, element.width, element.height)
      }
      break
  }
}
