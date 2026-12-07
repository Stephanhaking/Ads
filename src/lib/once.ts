/**
 * Reads a value left for the next page load (a deep link set before a reload) and removes it,
 * so it applies once. Missing storage just means no deep link.
 */
export function takeOnce(key: string): string | null {
  try {
    const v = sessionStorage.getItem(key)
    if (v !== null) sessionStorage.removeItem(key)
    return v
  } catch {
    return null
  }
}
