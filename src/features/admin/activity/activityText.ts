/** "imaging" → "Imaging", "auth" → "Auth". The module is a plain word in the contract. */
export const moduleLabel = (module: string) =>
  module ? module.charAt(0).toUpperCase() + module.slice(1) : '—'
