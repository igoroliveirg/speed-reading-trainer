export function calculateFocalIndex(word: string): number {
  const length = word.length
  if (length <= 1) return 0
  if (length <= 5) return Math.floor(length / 2) - 1
  if (length <= 9) return 2
  if (length <= 13) return 3
  return 4
}

export function splitWordAtFocal(word: string): [string, string, string] {
  if (!word) return ['', '', '']

  const focalIndex = calculateFocalIndex(word)
  const before = word.slice(0, focalIndex)
  const focal = word[focalIndex] || ''
  const after = word.slice(focalIndex + 1)

  return [before, focal, after]
}
