import type { KeyboardEvent } from 'react'

/**
 * Enter in a field normally submits the form, but browsers skip that while the submit button is
 * disabled. Validate every field instead, so the user sees what is missing on all of them
 * (Figma "Required fields missing").
 */
export function validateOnBlockedEnter(canSubmit: boolean, validateAll: () => unknown) {
  return (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== 'Enter' || canSubmit || !(e.target instanceof HTMLInputElement)) return
    e.preventDefault()
    void validateAll()
  }
}
