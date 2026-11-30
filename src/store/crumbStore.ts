import { create } from 'zustand'

type CrumbState = {
  /** Route id -> text shown in the breadcrumb, e.g. imaging request id -> "ER-2026-00418". */
  labels: Record<string, string>
  setLabel: (id: string, label: string) => void
}

/** URLs carry API ids; pages register the readable code once their data arrives. */
export const useCrumbStore = create<CrumbState>()((set) => ({
  labels: {},
  setLabel: (id, label) => set((s) => ({ labels: { ...s.labels, [id]: label } })),
}))
