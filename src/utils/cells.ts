// Excel quotes fields containing tabs, line breaks or escaped double quotes.
// Keep ordinary literal quotes, including unmatched ones, as validation input.
export function* cells(text: string) {
  let line = 1, column = 1, start = 0
  const quoted = /"(?:""|[^"])*"(?=[\t\r\n]|$)/y
  while (start < text.length) {
    let end = start
    let raw: string
    quoted.lastIndex = start
    const field = text[start] === '"' ? quoted.exec(text)?.[0] : undefined
    if (field && /[\t\r\n]|""/.test(field)) {
      end += field.length
      raw = field.slice(1,-1).replaceAll('""','"')
    } else {
      while (end < text.length && !/[\t\r\n]/.test(text[end]!)) end++
      raw = text.slice(start,end)
    }
    if (raw.trim()) yield {line,column,raw}
    if (text[end] === '\t') column++
    else {
      line++
      column = 1
      if (text[end] === '\r' && text[end+1] === '\n') end++
    }
    start = end+1
  }
}

export function countCells(text: string) {
  let count = 0
  for (const _ of cells(text)) count++
  return count
}
