/** Saves text as a file, without sending it anywhere. */
export function download(name: string, text: string, type: 'application/json' | 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Some browsers read the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
