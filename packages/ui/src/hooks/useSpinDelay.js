import { useEffect, useRef, useState } from 'react'

// Shows the spinner only when loading lasts longer than the delay, so fast
// loads never flash it. Once shown, keeps it for at least minDuration so it
// doesn't blink when data arrives right after. The default delay matches the
// Spinner fade-in delay (--animate-delayed-fade-in)
export const useSpinDelay = (
  isLoading,
  { delay = 500, minDuration = 200 } = {}
) => {
  const [showSpinner, setShowSpinner] = useState(false)
  const shownAtRef = useRef(0)

  useEffect(() => {
    if (isLoading && !showSpinner) {
      const timeoutId = setTimeout(() => {
        shownAtRef.current = Date.now()
        setShowSpinner(true)
      }, delay)

      return () => clearTimeout(timeoutId)
    }

    if (!isLoading && showSpinner) {
      const shownFor = Date.now() - shownAtRef.current
      const timeoutId = setTimeout(
        () => setShowSpinner(false),
        Math.max(minDuration - shownFor, 0)
      )

      return () => clearTimeout(timeoutId)
    }
  }, [isLoading, showSpinner, delay, minDuration])

  return showSpinner
}
