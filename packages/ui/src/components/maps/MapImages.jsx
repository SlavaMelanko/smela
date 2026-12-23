import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

// Slides fill the track, so the scroll position tells the current slide
const slideAt = track => Math.round(track.scrollLeft / track.clientWidth)

// The slide's own offset, not index times width: a fractional card width
// would put the last slide past the furthest scroll point
const leftOf = (track, slide) =>
  Math.min(
    slide.offsetLeft - track.offsetLeft,
    track.scrollWidth - track.clientWidth
  )

// Runs once the scroll stops at left. The check on left skips the scrollend
// of an instant jump just before. Browsers without scrollend get a short
// pause in scroll events instead. A deadline makes sure it always runs
const afterScrollTo = (track, left, done) => {
  const event = 'onscrollend' in track ? 'scrollend' : 'scroll'
  let timer

  const finish = () => {
    clearTimeout(timer)
    clearTimeout(deadline)
    track.removeEventListener(event, check)
    done()
  }

  const check = () => {
    clearTimeout(timer)
    timer = setTimeout(
      () => {
        if (Math.abs(track.scrollLeft - left) < 1) {
          finish()
        }
      },
      event === 'scroll' ? 100 : 0
    )
  }

  const deadline = setTimeout(finish, 1000)

  track.addEventListener(event, check)
  check()
}

const jumpTo = (track, left) => track.scrollTo({ left, behavior: 'instant' })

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
// keyboard focus, and loop: the first image slides in after the last one, and
// the last before the first. Only the end images load before they are
// scrolled into view, so a loop never slides in a blank image
export const MapImages = ({ imageUrls, onImageError }) => {
  const { t } = useLocale()
  const trackRef = useRef(null)
  const loopingRef = useRef(false)
  const [current, setCurrent] = useState(0)
  const count = imageUrls.length
  const last = count - 1

  // While looping, the visual order differs from the image order
  const syncCurrent = () => {
    if (!loopingRef.current) {
      setCurrent(slideAt(trackRef.current))
    }
  }

  // Parks the other end image next to the current one with CSS order, keeps
  // the view still, and scrolls into it. Then it puts the image back and
  // moves the scroll to its real place. Snap stays off meanwhile, so the
  // browser never snaps to a different image
  const loop = step => {
    const track = trackRef.current
    const forward = step > 0
    const [slide, shown] = forward
      ? [track.firstElementChild, track.lastElementChild]
      : [track.lastElementChild, track.firstElementChild]

    loopingRef.current = true
    setCurrent(forward ? 0 : last)
    track.style.scrollSnapType = 'none'
    slide.style.order = forward ? '1' : '-1'
    jumpTo(track, leftOf(track, shown))

    const left = leftOf(track, slide)

    track.scrollTo({ left })

    afterScrollTo(track, left, () => {
      slide.style.order = ''
      jumpTo(track, leftOf(track, slide))
      track.style.scrollSnapType = ''
      loopingRef.current = false
    })
  }

  const go = step => {
    const track = trackRef.current
    const target = slideAt(track) + step

    if (loopingRef.current) {
      return
    }

    if (target < 0 || target > last) {
      loop(step)

      return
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
              loading={index === 0 || index === last ? 'eager' : 'lazy'}
              draggable={false}
              onError={() => onImageError?.(url)}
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
