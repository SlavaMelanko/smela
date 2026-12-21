import { CtaButton } from '@/components/CtaButton'

export const FinalCta = () => (
  <section className='bg-primary/10 px-6 py-24 md:py-32'>
    <div className='mx-auto flex max-w-3xl flex-col items-center gap-6 text-center'>
      <h2 className='text-3xl font-black tracking-tight uppercase md:text-5xl'>
        Pick. Play. Brag. <span className='text-primary'>Repeat.</span>
      </h2>
      <p className='text-lg text-muted-foreground'>
        Start the party. Keep the memories. Return later.
      </p>
      <CtaButton>Get started</CtaButton>
    </div>
  </section>
)
