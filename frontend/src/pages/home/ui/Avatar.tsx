import { useState } from 'react'
import { cn } from '@/shared/lib'

type AvatarProps = {
  initials: string
  src?: string
  alt?: string
  online?: boolean
  className?: string
  size?: 'message' | 'md' | 'header' | 'profile'
}

const sizes = {
  message: 'size-8 text-xs',
  md: 'size-10 text-sm',
  header: 'size-12 text-base',
  profile: 'size-20 text-2xl',
}

export function Avatar({ initials, src, alt = '', online = false, className, size = 'md' }: AvatarProps) {
  const [failedSource, setFailedSource] = useState<string>()

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        className={cn(
          'relative flex items-center justify-center overflow-hidden rounded-full bg-accent font-semibold text-accent-foreground ring-1 ring-border ring-inset',
          sizes[size],
        )}
      >
        {initials}
        {src && src !== failedSource && (
          <img
            src={src}
            alt={alt}
            className="absolute inset-0 size-full object-cover"
            onError={() => setFailedSource(src)}
          />
        )}
      </span>
      {online && (
        <span className="absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-card">
          <span className="size-2.5 rounded-full bg-success" />
          <span className="sr-only">в сети</span>
        </span>
      )}
    </span>
  )
}
