import {
  getAccountTabValues,
  getAdminTabValues,
  getUserTabValues
} from '../tabs'

describe('tabs', () => {
  it('account has profile, appearance and security', () => {
    expect(getAccountTabValues()).toEqual(['profile', 'appearance', 'security'])
  })

  it('admin has profile and permissions', () => {
    expect(getAdminTabValues()).toEqual(['profile', 'permissions'])
  })

  it('user tabs depend on membership and team management', () => {
    expect(getUserTabValues(false, true)).toEqual(['profile'])
    expect(getUserTabValues(true, false)).toEqual(['profile', 'membership'])
    expect(getUserTabValues(true, true)).toEqual([
      'profile',
      'membership',
      'permissions'
    ])
  })
})
