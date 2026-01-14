
import * as XLSX from "xlsx"

export function parseExcel(filePath: string) {

  // const filePathUrl = path.join(
  //   process.cwd(),
  //   "public",
  //   filePath // "/temp/filename.xlsx"
  // )

  // console.log(filePathUrl)
  const workbook = XLSX.readFile(filePath)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  return XLSX.utils.sheet_to_json(sheet)
}