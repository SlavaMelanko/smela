import { render, screen } from '@testing-library/react'

import { UserAvatar } from '../UserAvatar'

describe('UserAvatar', () => {
  it.each(['Слава', '🌻 Gardener'])(
    'uses the nickname initial for %s',
    nickname => {
      render(<UserAvatar nickname={nickname} />)

      expect(screen.getByText(Array.from(nickname)[0])).toBeInTheDocument()
    }
  )

  it('uses a fallback while the user is unavailable', () => {
    render(<UserAvatar />)

    expect(screen.getByText('?')).toBeInTheDocument()
  })

  it('shows the Steam image instead of the initial', () => {
    const { container } = render(
      <UserAvatar nickname='smela' avatarUrl='https://img/a.jpg' />
    )

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://img/a.jpg'
    )

    expect(screen.queryByText('s')).not.toBeInTheDocument()
  })
})
