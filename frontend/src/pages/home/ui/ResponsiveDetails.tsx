import { Dialog } from '@base-ui/react/dialog'
import type { Conversation } from '../model/messenger'
import { useMediaQuery } from '../model/use-media-query'
import { DetailsPanel } from './DetailsPanel'

type ResponsiveDetailsProps = {
  open: boolean
  conversation: Conversation
  onClose: () => void
}

export function ResponsiveDetails({ open, conversation, onClose }: ResponsiveDetailsProps) {
  const mobile = useMediaQuery('(max-width: 767px)')
  const docked = useMediaQuery('(min-width: 1280px)')

  if (!open) return null
  if (mobile) {
    return <div className="h-full min-w-0 flex-1"><DetailsPanel conversation={conversation} onClose={onClose} /></div>
  }
  if (docked) {
    return <div className="h-full w-80 shrink-0"><DetailsPanel conversation={conversation} onClose={onClose} compactHeader /></div>
  }

  return (
    <Dialog.Root open onOpenChange={(nextOpen) => { if (!nextOpen) onClose() }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-[rgba(41,35,31,0.40)] data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-[rgba(0,0,0,0.60)]" />
        <Dialog.Viewport className="fixed inset-0 flex justify-end p-4">
          <Dialog.Popup className="h-full w-[min(22.5rem,calc(100vw-2rem))] rounded-2xl bg-card shadow-[0_16px_48px_rgba(41,35,31,0.18)] outline-none data-ending-style:translate-x-2 data-ending-style:opacity-0 data-starting-style:translate-x-2 data-starting-style:opacity-0">
            <Dialog.Title className="sr-only">Материалы: {conversation.name}</Dialog.Title>
            <DetailsPanel conversation={conversation} onClose={onClose} compactHeader />
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
