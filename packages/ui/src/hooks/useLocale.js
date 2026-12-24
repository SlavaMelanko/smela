import LocaleContext from '@ui/contexts/LocaleContext'
import { toTranslationKey } from '@ui/services/catch'
import { useContext } from 'react'
import { useTranslation } from 'react-i18next'

export const useLocale = (options = {}) => {
  const context = useContext(LocaleContext)
  const { t } = useTranslation(undefined, options)

  const te = (error, fallbackKey = 'error.unknown') =>
    t(toTranslationKey(error, fallbackKey))

  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider')
  }

  return { ...context, t, te }
}
