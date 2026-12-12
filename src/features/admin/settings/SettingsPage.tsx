import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getSettings, queryKeys, updateSettings } from '@/api'
import { Alert, Button, EmptyState, PageTitle, SkeletonList } from '@/components/ui'
import { useDemoStore } from '@/demo/demoStore'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { formatTime } from '@/lib/dates'
import { toast } from '@/store/toastStore'
import type { Settings } from '@/types/models'
import { PageBanners } from '../shared/PageBanners'
import { SecurityCard } from './SecurityCard'
import { securityOf, thresholdError, type SecurityDraft } from './securityDraft'
import { AiCard, NotificationsCard, PriorityCard } from './SettingsCards'

/** What the admin may change; the rest of `Settings` is read-only. */
type Draft = SecurityDraft & {
  autoStart: boolean
  escalateToAdmins: boolean
  lockedAccountEmail: boolean
  dailySummary: boolean
}

const draftOf = (s: Settings): Draft => ({
  ...securityOf(s),
  autoStart: !!s.ai?.autoStart,
  escalateToAdmins: !!s.ai?.escalateToAdmins,
  lockedAccountEmail: !!s.notifications?.lockedAccountEmail,
  dailySummary: !!s.notifications?.dailySummary,
})

/**
 * Admin › Settings (`/admin/settings`). Figma: Default 4053:29304, unsaved 4053:29559, save
 * failed 4053:29983, saved 4053:30199, saving 4419:51503.
 * Demo keys: L loading · E load error · O offline · F next save fails.
 */
export function SettingsPage() {
  const [forced, setForced] = useState<'loading' | 'error' | null>(null)
  const query = useQuery({ queryKey: queryKeys.admin.settings(), queryFn: getSettings })
  const toggle = (view: 'loading' | 'error') => setForced((v) => (v === view ? null : view))
  useDemoKeys({
    L: () => toggle('loading'),
    E: () => toggle('error'),
    O: () => useDemoStore.getState().toggleOffline(),
    F: () => useDemoStore.getState().armFailure(),
  })
  const failed = forced === 'error' || (query.isError && !query.data)
  const settings = forced ? undefined : query.data
  const retry = () => {
    setForced(null)
    void query.refetch()
  }

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Settings"
        subtitle="System-wide settings for queue, security, AI and notifications."
      />
      <PageBanners
        failed={failed}
        lastUpdatedAt={query.dataUpdatedAt}
        errorTitle="Could not load settings"
        onRetry={retry}
      />
      {settings ? (
        <SettingsForm settings={settings} />
      ) : failed ? (
        <EmptyState
          type="error"
          className="mx-auto py-18"
          title="Could not load settings"
          description="We could not reach the server. Try again in a moment."
          action={<Button onClick={retry}>Retry</Button>}
        />
      ) : (
        <div className="rounded-xl border border-gray-100 bg-gray-25 p-6">
          <SkeletonList rows={6} label="Loading settings…" />
        </div>
      )}
    </div>
  )
}

function SettingsForm({ settings }: { settings: Settings }) {
  const queryClient = useQueryClient()
  const { data: me } = useCurrentUser()
  const saved = draftOf(settings)
  const [edits, setEdits] = useState<Partial<Draft>>({})
  const [savedBy, setSavedBy] = useState<string | null>(null)
  const draft: Draft = { ...saved, ...edits }
  const changes = (Object.keys(saved) as (keyof Draft)[]).filter(
    (k) => draft[k] !== saved[k],
  ).length

  const change = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setEdits((e) => ({ ...e, [key]: value }))
    setSavedBy(null)
  }
  const set = (key: keyof Draft) => (on: boolean) => change(key, on)
  const error = thresholdError(draft.lockoutThreshold)

  const save = useMutation({
    mutationFn: () =>
      updateSettings({
        ai: {
          ...settings.ai,
          autoStart: draft.autoStart,
          escalateToAdmins: draft.escalateToAdmins,
        },
        security: {
          sessionTimeoutMinutes: draft.sessionTimeoutMinutes,
          lockoutThreshold: Number(draft.lockoutThreshold),
          lockoutMinutes: draft.lockoutMinutes,
          passwordExpiryDays: draft.passwordExpiryDays,
        },
        notifications: {
          ...settings.notifications,
          lockedAccountEmail: draft.lockedAccountEmail,
          dailySummary: draft.dailySummary,
        },
      }),
    onSuccess: (next) => {
      queryClient.setQueryData(queryKeys.admin.settings(), next)
      setEdits({})
      setSavedBy(`${formatTime(new Date().toISOString())}${me ? ` by ${me.name}` : ''}`)
      toast({
        type: 'success',
        title: 'Settings saved',
        message: 'New settings apply immediately.',
      })
    },
  })

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <Alert type="error" prominent title="Settings not saved">
          Fix the highlighted field and save again.
        </Alert>
      )}
      {save.isError && (
        <Alert
          type="error"
          prominent
          title="Could not save settings"
          actionLabel="Retry"
          onAction={() => save.mutate()}
          onDismiss={() => save.reset()}
        >
          Your changes are still here. Check your connection and try again.
        </Alert>
      )}
      <div className="grid grid-cols-[minmax(0,540fr)_minmax(0,528fr)] items-start gap-4">
        <div className="flex flex-col gap-4">
          <PriorityCard />
          <AiCard
            autoStart={draft.autoStart}
            escalate={draft.escalateToAdmins}
            retries={settings.ai?.retries ?? 1}
            onAutoStart={set('autoStart')}
            onEscalate={set('escalateToAdmins')}
          />
        </div>
        <div className="flex flex-col gap-4">
          <SecurityCard
            draft={draft}
            error={error}
            twoStep={!!settings.security?.adminTwoStep}
            // The card only ever changes its own fields.
            onChange={(key, value) => change(key, value as Draft[typeof key])}
          />
          <NotificationsCard
            email={me?.email ?? '—'}
            lockedEmail={draft.lockedAccountEmail}
            dailySummary={draft.dailySummary}
            summaryAt={settings.notifications?.dailySummaryAt ?? '07:00'}
            onLockedEmail={set('lockedAccountEmail')}
            onDailySummary={set('dailySummary')}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-6 rounded-xl border border-gray-100 bg-gray-25 px-6 py-4">
        <p
          className={changes ? 'text-14-regular text-warning-600' : 'text-14-regular text-gray-500'}
        >
          {changes
            ? `${changes} unsaved change${changes === 1 ? '' : 's'}`
            : savedBy
              ? `Saved at ${savedBy}`
              : 'All changes saved'}
        </p>
        <div className="flex gap-3">
          <Button
            variant="neutral"
            disabled={!changes || save.isPending}
            onClick={() => setEdits({})}
          >
            Discard
          </Button>
          <Button
            disabled={!changes || !!error}
            loading={save.isPending}
            onClick={() => save.mutate()}
          >
            {save.isPending ? 'Saving' : 'Save settings'}
          </Button>
        </div>
      </div>
    </div>
  )
}
