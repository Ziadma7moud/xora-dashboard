/** Module words of the activity log, as the back-end writes them. */
export const ACTIVITY_MODULES = [
  'auth',
  'clinical',
  'imaging',
  'patients',
  'roles',
  'settings',
  'users',
  'visits',
]

/** "imaging" → "Imaging". Sign-ins are the `auth` module, which Figma calls "Security". */
export const moduleLabel = (module: string) => {
  if (module === 'auth') return 'Security'
  return module ? module.charAt(0).toUpperCase() + module.slice(1) : '—'
}
