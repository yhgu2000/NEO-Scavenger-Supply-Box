import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ModalProps {
  readonly title: string
  readonly description?: string
  readonly closeLabel: string
  readonly onClose: () => void
  readonly children: ReactNode
  readonly footer?: ReactNode
  /** 面板宽度，默认 max-w-md */
  readonly width?: string
}

/** 浮层外壳：遮罩 + 卡片 + 右上角关闭 */
export function Modal({
  title,
  description,
  closeLabel,
  onClose,
  children,
  footer,
  width = 'max-w-md',
}: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className={`w-full ${width} rounded-xl bg-card p-6 shadow-lg ring-1 ring-border`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-medium text-foreground">{title}</h2>
            {description ? (
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={closeLabel}
            title={closeLabel}
            onClick={onClose}
          >
            <X />
          </Button>
        </div>

        <div className="mt-4">{children}</div>

        {footer ? <div className="mt-5 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  )
}
