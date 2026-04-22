import * as XLSX from 'xlsx'
import type { ExcelData, SheetData } from '@/types'

export const readExcelFile = async (file: File): Promise<ExcelData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        
        const sheets: SheetData[] = workbook.SheetNames.map(sheetName => {
          const worksheet = workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]
          
          if (jsonData.length === 0) {
            return {
              name: sheetName,
              headers: [],
              rows: []
            }
          }
          
          const headers = jsonData[0].map((h: any, index: number) => 
            String(h ?? `列${index + 1}`)
          )
          
          const rows = jsonData.slice(1).filter(row => row.some(cell => cell !== undefined && cell !== null && cell !== ''))
            .map(row => {
              const obj: Record<string, string> = {}
              headers.forEach((header, index) => {
                obj[header] = String(row[index] ?? '')
              })
              return obj
            })
          
          return {
            name: sheetName,
            headers,
            rows
          }
        })
        
        resolve({
          fileName: file.name,
          sheets,
          selectedSheet: sheets.length > 0 ? sheets[0].name : ''
        })
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => {
      reject(new Error('读取文件失败'))
    }
    
    reader.readAsBinaryString(file)
  })
}

export const exportToExcel = (data: any[], filename: string = 'export.xlsx') => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
  XLSX.writeFile(workbook, filename)
}
