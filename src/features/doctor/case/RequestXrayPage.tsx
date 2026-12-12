import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router'
import { createImagingRequest } from '@/api'
import { Alert, Button, InfoField } from '@/components/ui'
import { useDemoKeys } from '@/demo/useDemoKeys'
import { useCurrentUser } from '@/features/shared/profile/useCurrentUser'
import { toast } from '@/store/toastStore'
import { CaseCard, CaseFooter, CaseNote, FieldGrid } from '../shared/CaseCard'
import { canOrderXray } from '../shared/caseProgress'
import { doctorPaths, viewNames } from '../shared/caseText'
import { failureText, useRefreshCases } from '../shared/useTakeCase'
import { useCaseContext } from './caseContext'
import { RequestXrayFields } from './RequestXrayFields'
import {
  emptyRequest,
  requestXraySchema,
  toRequestInput,
  type RequestXrayValues,
} from './requestXraySchema'

const SIDE_NAME = { right: 'Right', left: 'Left' }

/**
 * Request X-ray form (Figma 4541:58716; validation 4541:59014; filled 4542:58908).
 * Demo key: E validation errors. F makes the next request fail.
 */
export function RequestXrayPage() {
  const { visit, patient } = useCaseContext().bundle
  const navigate = useNavigate()
  const refresh = useRefreshCases()
  const { data: me } = useCurrentUser()
  const form = useForm<RequestXrayValues>({
    resolver: zodResolver(requestXraySchema),
    defaultValues: emptyRequest,
  })
  const { errors, isValid } = form.formState
  const missing = (['exam', 'bodyPart', 'side', 'views'] as const).filter((f) => errors[f]).length
  const overview = doctorPaths.case(visit.id)

  const submit = useMutation({
    mutationFn: (values: RequestXrayValues) =>
      createImagingRequest(visit.id, toRequestInput(values)),
    onSuccess: async (request, values) => {
      await refresh()
      toast({
        type: 'success',
        title: 'X-ray request sent to Radiology',
        message: `${request.exam} (${viewNames(request)}, ${SIDE_NAME[values.side!]}).`,
      })
      navigate(overview)
    },
  })
  useDemoKeys({ E: () => void form.trigger() })

  // An X-ray is ordered once, during the first exam.
  if (!canOrderXray(visit) && !submit.isPending) return <Navigate to={overview} replace />

  let hint = 'Fields marked * are required.'
  if (missing) {
    hint = `Complete the ${missing} required ${missing === 1 ? 'field' : 'fields'} to submit the request.`
  } else if (isValid) {
    hint = `Ready to send · linked to ${patient.patientCode} and ${visit.visitCode}.`
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) => submit.mutate(values))}
      className="flex flex-col gap-4"
    >
      {submit.isError && (
        // Not drawn in Figma: same wording as the other failed saves.
        <Alert type="error" title="Could not send the X-ray request">
          Your entries are kept. {failureText(submit.error)}
        </Alert>
      )}
      <div className="grid grid-cols-[minmax(0,672fr)_minmax(0,396fr)] items-start gap-4">
        <CaseCard title="X-ray request">
          <RequestXrayFields form={form} disabled={submit.isPending} />
        </CaseCard>
        <CaseCard title="Linked to this visit">
          <FieldGrid>
            <InfoField label="Patient" value={patient.fullName} />
            <InfoField label="Patient ID" value={patient.patientCode} />
            <InfoField label="Emergency visit ID" value={visit.visitCode} />
            <InfoField label="Requested by" value={me?.name ?? '—'} />
            <InfoField label="X-ray request ID" value="Assigned on submit" />
            <InfoField label="Request time" value="Set on submit" />
          </FieldGrid>
          <CaseNote>
            Submitting sends this request to Radiology Imaging Requests. No priority is set now — AI
            priority is available only after the images are analyzed.
          </CaseNote>
        </CaseCard>
      </div>
      <CaseFooter message={hint} error={missing > 0}>
        <Button
          type="button"
          variant="neutral"
          disabled={submit.isPending}
          onClick={() => navigate(overview)}
        >
          Cancel
        </Button>
        <Button type="submit" loading={submit.isPending}>
          Submit request
        </Button>
      </CaseFooter>
    </form>
  )
}
