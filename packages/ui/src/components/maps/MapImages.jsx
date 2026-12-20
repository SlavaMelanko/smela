import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

// Slides fill the track, so the scroll position tells the current slide
const slideAt = track => Math.round(track.scrollLeft / track.clientWidth)

const SlideButton = ({ ref, label, className, children, ...props }) => (
  <button
    ref={ref}
    type='button'
    aria-label={label}
    className={cn(
      'absolute top-1/2 flex size-8 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full text-white opacity-0 drop-shadow-[0_1px_2px_rgb(0_0_0/0.8)] transition-opacity focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none enabled:group-hover/card:opacity-100 enabled:focus-visible:opacity-100 disabled:pointer-events-none',
      className
    )}
    {...props}
  >
    {children}
  </button>
)

// Native scroll snap does the swiping. The buttons show only on card hover or
// keyboard focus, stop at the first and last image, and only the first image
// loads before it is scrolled into view
export const MapImages = ({ imageUrls }) => {
  const { t } = useLocale()
  const trackRef = useRef(null)
  const previousRef = useRef(null)
  const nextRef = useRef(null)
  const [current, setCurrent] = useState(0)
  const count = imageUrls.length
  const last = count - 1

  const syncCurrent = () => setCurrent(slideAt(trackRef.current))

  // A button hidden at an end would drop focus, so it moves to the other one
  const go = step => {
    const track = trackRef.current
    const target = Math.min(Math.max(slideAt(track) + step, 0), last)

    if (target === 0 && document.activeElement === previousRef.current) {
      nextRef.current.focus()
    }

    if (target === last && document.activeElement === nextRef.current) {
      previousRef.current.focus()
    }

    track.scrollTo({ left: target * track.clientWidth })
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
        ref={previousRef}
        label={t('map.images.previous')}
        className='left-2'
        disabled={current === 0}
        onClick={() => go(-1)}
      >
        <ChevronLeft className='size-6' />
      </SlideButton>
      <SlideButton
        ref={nextRef}
        label={t('map.images.next')}
        className='right-2'
        disabled={current === last}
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
