import { useEffect, useState } from 'react'

// Turns true only after loading lasts longer than the delay, so fast actions
// never flash a loading state. Turns false as soon as loading ends. The default
// matches the Spinner fade-in delay (--animate-delayed-fade-in)
export const useDelayedLoading = (isLoading, delay = 500) => {
  const [isDelayOver, setIsDelayOver] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      return
    }

    const timeoutId = setTimeout(() => setIsDelayOver(true), delay)

    return () => {
      clearTimeout(timeoutId)
      setIsDelayOver(false)
    }
  }, [isLoading, delay])

  return isLoading && isDelayOver
}
