import heroImage from '@/assets/hero.webp'
import { CtaButton } from '@/components/CtaButton'

export const Hero = () => (
  <section className='relative flex items-center overflow-hidden px-6 py-20 xl:min-h-[34vw] xl:py-10'>
    <div className='mx-auto flex w-full max-w-6xl flex-col gap-12'>
      <div className='z-10 flex flex-col gap-6 xl:max-w-lg'>
        <h1 className='text-5xl leading-none font-black tracking-tight uppercase md:text-6xl xl:max-[90rem]:text-5xl'>
          Private <span className='text-primary'>CS2</span> matches with
          friends.{' '}
          <span className='block text-primary'>Easy. Fun. Remembered.</span>
        </h1>
        <p className='max-w-xl text-lg text-muted-foreground md:text-xl'>
          Choose maps, press Play, and enjoy.
        </p>
        <div className='flex flex-wrap gap-3'>
          <CtaButton>Get started</CtaButton>
          <CtaButton href='#how-it-works' variant='outline'>
            See how it works
          </CtaButton>
        </div>
      </div>
      <img
        src={heroImage}
        alt='Four CS2 players laughing together next to a chicken'
        width={1858}
        height={846}
        className='aspect-video w-full rounded-xl mask-l-from-75% mask-l-to-100% object-cover object-right xl:absolute xl:inset-y-0 xl:right-0 xl:aspect-auto xl:h-full xl:w-auto xl:max-w-none xl:rounded-none xl:mask-l-from-65% xl:mask-l-to-80%'
      />
    </div>
  </section>
)
