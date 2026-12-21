import { CtaButton } from '@/components/CtaButton'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'

export const Hero = () => (
  <section className='px-6 pt-24 pb-20 md:pt-32'>
    <div className='mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2'>
      <div className='flex flex-col gap-6'>
        <h1 className='text-5xl leading-none font-black tracking-tight uppercase md:text-6xl'>
          CS2 with friends.{' '}
          <span className='text-primary'>Easy. Fun. Remembered.</span>
        </h1>
        <p className='max-w-xl text-lg text-muted-foreground md:text-xl'>
          Choose maps, press Play, and enjoy CS2.
        </p>
        <div className='flex flex-wrap gap-3'>
          <CtaButton>Get started</CtaButton>
          <CtaButton href='#how-it-works' variant='outline'>
            See how it works
          </CtaButton>
        </div>
      </div>
      <ImagePlaceholder
        note='Desktop app screenshot: map playlist with a big Play button'
        className='aspect-video'
      />
    </div>
  </section>
)
