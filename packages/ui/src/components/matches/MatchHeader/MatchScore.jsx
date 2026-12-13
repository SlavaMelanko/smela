import { useLocale } from '@ui/hooks/useLocale'
import { cn } from '@ui/lib/utils'

import { getResult, getScore, MatchResult } from '../match'

const resultColor = {
  [MatchResult.Win]: 'text-success',
  [MatchResult.Loss]: 'text-destructive',
  [MatchResult.Draw]: 'text-muted-foreground'
}

export const MatchScore = ({ match }) => {
  const { t } = useLocale()
  const [own, enemy] = getScore(match)
  const result = getResult(match)

  return (
    <span
      title={result ? t(`match.result.${result}`) : undefined}
      className={cn(
        'text-xl font-bold tabular-nums',
        resultColor[result] ?? 'text-foreground'
      )}
    >
      {own}-{enemy}
    </span>
  )
}
