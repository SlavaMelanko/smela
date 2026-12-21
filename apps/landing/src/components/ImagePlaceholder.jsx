import { cn } from '@ui/lib/utils'
import { ImageIcon } from 'lucide-react'

// Marks where a real visual goes later. The note says what to put there
export const ImagePlaceholder = ({ note, className }) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 bg-muted/40 p-6 text-center text-sm text-muted-foreground',
      className
    )}
  >
    <ImageIcon className='size-6 text-primary' />
    <span>{note}</span>
  </div>
)
