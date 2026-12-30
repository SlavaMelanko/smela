import { Link } from '@ui/components/links'
import { useLocale } from '@ui/hooks/useLocale'
import { Trans } from 'react-i18next'

import { Prompt } from './Prompt'

export const TermsAndPrivacyPrompt = ({ size = 'sm' }) => {
  const { t } = useLocale()

  return (
    <Prompt size={size}>
      {/* One span keeps the sentence as one flex item, so the gap doesn't split it */}
      <span className='text-center text-balance'>
        <Trans
          t={t}
          i18nKey='termsAndPrivacy'
          components={{
            terms: <Link size={size} to='/terms' openInNewTab />,
            privacy: <Link size={size} to='/privacy' openInNewTab />
          }}
        />
      </span>
    </Prompt>
  )
}
