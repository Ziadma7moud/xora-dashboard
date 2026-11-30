const BROWSERS: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/Firefox\//, 'Firefox'],
  [/Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari'],
]
const SYSTEMS: [RegExp, string][] = [
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'macOS'],
  [/Linux/, 'Linux'],
]

/** "Chrome on Windows" — this device, for the "Current session" row on My Profile. */
export function browserName(agent = navigator.userAgent): string {
  const of = (list: [RegExp, string][]) => list.find(([test]) => test.test(agent))?.[1]
  return `${of(BROWSERS) ?? 'Browser'} on ${of(SYSTEMS) ?? 'this device'}`
}
