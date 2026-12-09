import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Button } from './Button'
import { Icon } from './Icon'

export function SubmitButton({ children, icon = 'arrow_forward', className, ...props }: ComponentProps<typeof Button> & { icon?: string }) {
  return (
    <Button type="submit" className={cn('flex items-center justify-center gap-2 py-3 text-base font-semibold', className)} {...props}>
      {children}
      <Icon name={icon} className="text-[18px]! rtl:-scale-x-100" />
    </Button>
  )
}
