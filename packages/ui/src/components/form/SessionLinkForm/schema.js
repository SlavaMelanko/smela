import { createResolver, rules } from '@ui/lib/validation'

export const FieldName = {
  TITLE: 'title',
  URL: 'url'
}

export const getDefaultValues = () => ({
  [FieldName.TITLE]: '',
  [FieldName.URL]: ''
})

export const resolver = createResolver({
  [FieldName.TITLE]: rules.sessionLink.title,
  [FieldName.URL]: rules.sessionLink.url
})
