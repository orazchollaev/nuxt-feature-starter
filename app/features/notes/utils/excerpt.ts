// Auto-imported from features/notes/utils — usable anywhere without an import.
export const makeExcerpt = (text: string, max = 120): string => {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat
}
