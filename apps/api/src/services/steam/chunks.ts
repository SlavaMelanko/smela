// Steam caps how many ids one call takes, so long lists go in several calls
// Before: (['1', '2', '3'], 2)
// After: [['1', '2'], ['3']]
export const toChunks = (items: string[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  )
