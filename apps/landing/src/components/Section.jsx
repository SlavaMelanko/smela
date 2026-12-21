import { cn } from '@ui/lib/utils'

export const Section = ({ id, title, lead, className, children }) => (
  <section id={id} className={cn('px-6 py-20 md:py-28', className)}>
    <div className='mx-auto flex max-w-6xl flex-col gap-10'>
      {title && (
        <header className='flex max-w-3xl flex-col gap-4'>
          <h2 className='text-3xl font-extrabold tracking-tight uppercase md:text-5xl'>
            {title}
          </h2>
          {lead && <p className='text-lg text-muted-foreground'>{lead}</p>}
        </header>
      )}
      {children}
    </div>
  </section>
)
