import { TimeAgoBadge } from '@ui/components/badges'
import { StatusBadge } from '@ui/components/UserStatus'
import { getFullName } from '@ui/lib/format/user'

export const getColumns = (t, formatDate) => {
  const label = key => t(`table.users.${key}`)

  return [
    {
      accessorKey: 'id',
      header: label('id'),
      hidden: true
    },
    {
      accessorKey: 'fullName',
      header: label('fullName'),
      accessorFn: row => getFullName(row),
      sortFn: 'alphanumeric'
    },
    {
      accessorKey: 'nickname',
      header: label('nickname'),
      hidden: true
    },
    {
      accessorKey: 'email',
      header: label('email')
    },
    {
      accessorKey: 'status',
      header: label('status'),
      cell: info => <StatusBadge status={info.getValue()} />
    },
    {
      accessorKey: 'invitedBy',
      header: label('invitedBy'),
      accessorFn: row => row.inviter?.nickname,
      cell: info => info.getValue() ?? '',
      hidden: true
    },
    {
      accessorKey: 'invitedAt',
      header: label('invitedAt'),
      accessorFn: row => row.createdAt,
      cell: info => formatDate(info.getValue())
    },
    {
      accessorKey: 'updatedAt',
      header: label('updatedAt'),
      cell: info => formatDate(info.getValue()),
      hidden: true
    },
    {
      accessorKey: 'lastActive',
      header: label('lastActive'),
      cell: info => <TimeAgoBadge date={info.getValue()} />,
      hidden: true
    }
  ]
}
