import { useOutletContext } from 'react-router'

/** Actions the AppShell offers to the page rendered in its content area. */
export type ShellContext = {
  /** Opens the "Log out of Xora?" confirmation. */
  openLogout: () => void
}

export const useShell = () => useOutletContext<ShellContext>()
