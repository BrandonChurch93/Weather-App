// Private embeds have no durable storage. Share one store for this document
// so that the picker, saved places and current selection agree within a visit.
export function createPreviewStorage() {
  const values = new Map<string, string>()
  return {
    getItem(key: string) {
      return values.get(key) ?? null
    },
    setItem(key: string, value: string) {
      values.set(key, value)
    },
    removeItem(key: string) {
      values.delete(key)
    },
    keys() {
      return Array.from(values.keys())
    },
  }
}

export const previewStorage = /* @__PURE__ */ createPreviewStorage()
