import { useLocale } from '@ui/hooks/useLocale'

export const LegalDocument = ({ name }) => {
  const { t } = useLocale()
  const sections = t(`${name}.sections`, { returnObjects: true })

  return (
    <article className='mx-auto max-w-3xl space-y-6'>
      <header className='space-y-1'>
        <h1 className='text-2xl font-semibold'>{t(`${name}.title`)}</h1>
        <p className='text-sm text-muted-foreground'>{t(`${name}.updated`)}</p>
      </header>

      {/* A stale locale copy returns the key string, not a list */}
      {Array.isArray(sections) &&
        sections.map(({ title, text }, index) => (
          // The list is static, and translated titles are not guaranteed unique
          <section key={index} className='space-y-2'>
            <h2 className='text-lg font-medium'>{title}</h2>
            <p className='text-muted-foreground'>{text}</p>
          </section>
        ))}
    </article>
  )
}
