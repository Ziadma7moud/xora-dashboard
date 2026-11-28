/** "Dr. Karim Adel" → "KA"; ignores titles such as "Dr.". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter((part) => part && !/^(dr|mr|mrs|ms)\.?$/i.test(part))
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}
