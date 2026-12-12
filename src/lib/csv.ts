const escape = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

/** One CSV text from a header and rows. Values with a comma, quote or line break are quoted. */
export const toCsv = (header: string[], rows: string[][]) =>
  [header, ...rows].map((row) => row.map(escape).join(',')).join('\r\n')

/** Saves `text` as a file in the browser. */
export function downloadText(fileName: string, text: string, type = 'text/csv;charset=utf-8') {
  downloadFile(fileName, new Blob([`\uFEFF${text}`], { type }))
}

/** Saves a file the server made. */
export function downloadFile(fileName: string, file: Blob) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
