export function normalize(raw: string): string {
  return raw.trim().replace(/[a-z]/g, letter => letter.toUpperCase())
}
