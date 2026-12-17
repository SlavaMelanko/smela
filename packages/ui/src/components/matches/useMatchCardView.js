import { loadMatchCardView, storeMatchCardView } from '@ui/lib/userPreferences'
import { useState } from 'react'

import { MatchCardView } from './match'

// A stored view that no longer exists falls back to the default
const loadView = () => {
  const stored = loadMatchCardView()

  return Object.values(MatchCardView).includes(stored)
    ? stored
    : MatchCardView.Personal
}

export const useMatchCardView = () => {
  const [view, setView] = useState(loadView)

  const changeView = value => {
    setView(value)
    storeMatchCardView(value)
  }

  return [view, changeView]
}
