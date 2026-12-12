import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert, Button, Checkbox, FieldMessage, Modal, TextArea } from '@/components/ui'
import type { View } from '@/types/domain'
import { failureText } from '../shared/useTakeCase'
import { VIEWS } from './requestXraySchema'
import type { XrayActions } from './useXrayActions'

const schema = z.object({
  views: z.array(z.enum(VIEWS)).min(1, 'Select at least one view.'),
  reason: z
    .string()
    .trim()
    .min(1, 'Enter a reason for radiology.')
    .max(500, 'Use 500 characters or fewer.'),
})

/**
 * "Request new image": the views to take again and why. Figma draws only the result (4416:51274),
 * so the dialog is ours (docs/figma-issues.md).
 */
export function RequestNewImageDialog({
  views,
  selected,
  action,
  onClose,
}: {
  /** The views of the order. */
  views: View[]
  /** The view open in the viewer, ticked at the start. */
  selected: View
  action: XrayActions['newImage']
  onClose: () => void
}) {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { views: [selected], reason: '' },
  })
  const { errors } = form.formState
  const saving = action.isPending
  const close = () => !saving && onClose()
  const submit = form.handleSubmit((input) => action.mutate(input, { onSuccess: onClose }))

  return (
    <Modal
      open
      scrim="light"
      title="Request new image"
      onClose={close}
      description={
        <form
          id="new-image"
          noValidate
          onSubmit={(e) => void submit(e)}
          className="flex flex-col gap-4"
        >
          <p>
            The request goes back to radiology. The current AI result and priority are cleared, and
            the analysis runs again after the new upload.
          </p>
          {action.isError && (
            <Alert type="error" title="Could not request a new image">
              {failureText(action.error)}
            </Alert>
          )}
          <Controller
            control={form.control}
            name="views"
            render={({ field }) => (
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-14-medium text-gray-800">Views to retake *</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {views.map((view) => (
                    <Checkbox
                      key={view}
                      label={view}
                      checked={field.value.includes(view)}
                      disabled={saving}
                      onChange={(e) =>
                        field.onChange(
                          // In the order of the request, whatever was ticked first.
                          views.filter((v) =>
                            v === view ? e.target.checked : field.value.includes(v),
                          ),
                        )
                      }
                    />
                  ))}
                </div>
                <FieldMessage id="new-image-views" error={errors.views?.message} />
              </fieldset>
            )}
          />
          <TextArea
            label="Reason *"
            placeholder="Example: the AP view is blurred"
            disabled={saving}
            error={errors.reason?.message}
            {...form.register('reason')}
          />
        </form>
      }
      actions={
        <>
          <Button variant="neutral" disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="new-image" loading={saving}>
            Request new image
          </Button>
        </>
      }
    />
  )
}
