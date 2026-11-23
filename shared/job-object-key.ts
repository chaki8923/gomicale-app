const uploadName = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(?:pdf|jpe?g|png|webp)$/
const manualName = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.json$/

export function isOwnedJobObjectKey(userId: string, key: unknown, inputMode: 'pdf' | 'manual'): boolean {
  if (typeof key !== 'string') return false
  const [prefix, owner, name, extra] = key.split('/')
  if (owner !== userId || !name || extra !== undefined) return false

  return (inputMode === 'pdf' && prefix === 'uploads' && uploadName.test(name)) ||
    (inputMode === 'manual' && prefix === 'manual' && manualName.test(name))
}
