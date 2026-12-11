/** Saves text as a file in the browser (used for the CSV and JSON exports). */
export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const escapeCell = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`

export function downloadCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const lines = [headers.map(escapeCell).join(','), ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(','))]
  downloadFile(filename, `﻿${lines.join('\n')}`, 'text/csv;charset=utf-8')
}
