import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

// Slides fill the track, so the scroll position tells the current slide
const slideAt = track => Math.round(track.scrollLeft / track.clientWidth)

const SlideButton = ({ label, className, children, ...props }) => (
  <button
    type='button'
    aria-label={label}
    className={cn(
      'absolute top-1/2 flex size-8 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full text-white opacity-0 drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)] transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none',
      className
    )}
    {...props}
  >
    {children}
  </button>
)

// Native scroll snap does the swiping. The buttons show only on card hover or
// keyboard focus, and wrap around: past the last image comes the first. Only
// the first image loads before it is scrolled into view
export const MapImages = ({ imageUrls }) => {
  const { t } = useLocale()
  const trackRef = useRef(null)
  const [current, setCurrent] = useState(0)
  const count = imageUrls.length

  const syncCurrent = () => setCurrent(slideAt(trackRef.current))

  // A wrap jumps straight to the other end instead of scrolling back past
  // every image. Steps keep the smooth scroll of the track
  const go = step => {
    const track = trackRef.current
    const next = slideAt(track) + step
    const target = (next + count) % count

    track.scrollTo({
      left: target * track.clientWidth,
      ...(target !== next && { behavior: 'instant' })
    })
  }

  return (
    <section
      aria-roledescription={t('map.images.carousel')}
      aria-label={t('map.images.label')}
      className='relative size-full'
    >
      <div
        ref={trackRef}
        tabIndex={0}
        className='flex size-full touch-manipulation snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden'
        onScroll={syncCurrent}
      >
        {imageUrls.map((url, index) => (
          <div
            key={url}
            role='group'
            aria-roledescription={t('map.images.slide')}
            aria-label={t('map.images.position', {
              current: index + 1,
              count
            })}
            className='size-full shrink-0 snap-center'
          >
            <img
              src={url}
              alt=''
              loading={index === 0 ? 'eager' : 'lazy'}
              draggable={false}
              className='size-full object-cover'
            />
          </div>
        ))}
      </div>
      <SlideButton
        label={t('map.images.previous')}
        className='left-2'
        onClick={() => go(-1)}
      >
        <ChevronLeft className='size-6' />
      </SlideButton>
      <SlideButton
        label={t('map.images.next')}
        className='right-2'
        onClick={() => go(1)}
      >
        <ChevronRight className='size-6' />
      </SlideButton>
      <span
        aria-hidden
        className='absolute top-3 left-3 text-xs font-medium text-white tabular-nums drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)]'
      >
        {current + 1} / {count}
      </span>
      <p className='sr-only' aria-live='polite'>
        {t('map.images.position', { current: current + 1, count })}
      </p>
    </section>
  )
}
