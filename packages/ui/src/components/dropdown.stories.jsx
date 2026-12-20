import { useTable } from '@tanstack/react-table'
import { AccountDropdown } from '@ui/components/Header/AccountDropdown'
import { LanguageDropdown } from '@ui/components/LanguageDropdown'
import {
  MapPeriod,
  MapPeriodDropdown,
  MapSort,
  MapSortDropdown
} from '@ui/components/maps'
import { MatchCardView, MatchCardViewDropdown } from '@ui/components/matches'
import {
  CopyIdMenuItem,
  MoreActions
} from '@ui/components/PageHeader/MoreActions'
import { defaultOptions, limitOptions } from '@ui/components/Pagination/options'
import { RowsPerPageDropdown } from '@ui/components/Pagination/RowsPerPageDropdown'
import { NavMenu } from '@ui/components/Sidebar/NavMenu'
import {
  ColumnVisibilityDropdown,
  staticTableFeatures
} from '@ui/components/table'
import { TeamSwitcher } from '@ui/components/TeamSwitcher'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@ui/components/ui/table'
import { StatusDropdown } from '@ui/components/UserStatus'
import { useLocale } from '@ui/hooks/useLocale'
import { UserStatus } from '@ui/lib/types'
import { LogOut, MapIcon, User } from 'lucide-react'
import { useState } from 'react'

export default {
  title: 'Overview/Dropdowns',
  parameters: { layout: 'fullscreen' }
}

// Each live preview keeps its own state, so every dropdown stays clickable
const MapPeriodPreview = () => {
  const [period, setPeriod] = useState(MapPeriod.Quarter)

  return <MapPeriodDropdown value={period} onChange={setPeriod} />
}

const MapSortPreview = () => {
  const [sort, setSort] = useState(MapSort.Recent)

  return <MapSortDropdown value={sort} onChange={setSort} />
}

const MatchCardViewPreview = () => {
  const [view, setView] = useState(MatchCardView.Personal)

  return <MatchCardViewDropdown value={view} onChange={setView} />
}

// Every OptionsDropdown variant in use, side by side
const OptionsDropdownPreview = () => (
  <div className='flex flex-wrap gap-2'>
    <MapPeriodPreview />
    <MapSortPreview />
    <MatchCardViewPreview />
  </div>
)

const columns = [
  { accessorKey: 'nickname' },
  { accessorKey: 'email' },
  { accessorKey: 'status' }
]

const ColumnVisibilityPreview = () => {
  const { t } = useLocale()
  const [columnVisibility, setColumnVisibility] = useState({})
  const config = useTable({
    features: staticTableFeatures,
    data: [],
    columns,
    state: { columnVisibility },
    onColumnVisibilityChange: setColumnVisibility
  })

  return (
    <ColumnVisibilityDropdown
      config={config}
      createLabel={id => t(`table.users.${id}`)}
    />
  )
}

const accountMenu = [
  { label: 'account', icon: <User className='size-4' /> },
  {
    label: 'logout.noun',
    icon: <LogOut className='size-4' />,
    separatorBefore: true,
    danger: true
  }
]

const AccountPreview = () => (
  <AccountDropdown
    nickname='Janey'
    status={UserStatus.Active}
    menu={accountMenu}
  />
)

const MoreActionsPreview = () => (
  <MoreActions>
    <CopyIdMenuItem id='user-1' label='Copy ID' />
  </MoreActions>
)

const StatusPreview = () => {
  const [status, setStatus] = useState(UserStatus.Active)

  return <StatusDropdown value={status} onChange={setStatus} />
}

const RowsPerPagePreview = () => {
  const [limit, setLimit] = useState(defaultOptions.limit)

  return (
    <RowsPerPageDropdown
      value={limit}
      options={limitOptions}
      onChange={value => setLimit(Number(value))}
    />
  )
}

const teams = [
  { id: 'kemmer', name: 'Kemmer and Co', position: 'Developer' },
  { id: 'design', name: 'Design', position: 'Designer' }
]

const TeamSwitcherPreview = () => (
  <div className='w-64'>
    <TeamSwitcher teams={teams} />
  </div>
)

const mapsNavGroup = {
  title: 'sidebar.maps',
  icon: MapIcon,
  items: [
    { title: 'sidebar.mapsHistory', url: '/maps/history' },
    { title: 'sidebar.mapsLegacy', url: '/maps/legacy' }
  ]
}

const NavMenuPreview = () => (
  <div className='w-8 overflow-hidden'>
    <NavMenu compact items={[mapsNavGroup]} />
  </div>
)

// Rows are grouped by how the dropdowns look
const groups = [
  {
    title: 'Toolbar select',
    rows: [
      {
        name: 'OptionsDropdown',
        path: 'OptionsDropdown/OptionsDropdown.jsx',
        Preview: OptionsDropdownPreview
      },
      {
        name: 'ColumnVisibilityDropdown',
        path: 'table/ColumnVisibilityDropdown.jsx',
        Preview: ColumnVisibilityPreview
      }
    ]
  },
  {
    title: 'Icon trigger',
    rows: [
      {
        name: 'AccountDropdown',
        path: 'Header/AccountDropdown.jsx',
        Preview: AccountPreview
      },
      {
        name: 'LanguageDropdown',
        path: 'LanguageDropdown/LanguageDropdown.jsx',
        Preview: LanguageDropdown
      },
      {
        name: 'MoreActions',
        path: 'PageHeader/MoreActions.jsx',
        Preview: MoreActionsPreview
      }
    ]
  },
  {
    title: 'Value select',
    rows: [
      {
        name: 'StatusDropdown',
        path: 'UserStatus/StatusDropdown.jsx',
        Preview: StatusPreview
      },
      {
        name: 'RowsPerPageDropdown',
        path: 'Pagination/RowsPerPageDropdown.jsx',
        Preview: RowsPerPagePreview
      }
    ]
  },
  {
    title: 'Sidebar',
    rows: [
      {
        name: 'TeamSwitcher',
        path: 'TeamSwitcher/TeamSwitcher.jsx',
        Preview: TeamSwitcherPreview
      },
      {
        name: 'NavMenu (compact)',
        path: 'Sidebar/NavMenu.jsx',
        Preview: NavMenuPreview
      }
    ]
  }
]

const GroupRows = ({ title, rows }) => (
  <>
    <TableRow className='bg-muted/50 hover:bg-muted/50'>
      <TableCell colSpan={2} className='font-semibold'>
        {title}
      </TableCell>
    </TableRow>

    {rows.map(({ name, path, Preview }) => (
      <TableRow key={name}>
        <TableCell>
          <div className='font-medium'>{name}</div>
          <div className='text-xs text-muted-foreground'>{path}</div>
        </TableCell>
        <TableCell>
          <Preview />
        </TableCell>
      </TableRow>
    ))}
  </>
)

export const Comparison = {
  render: () => (
    <div className='p-6'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Component</TableHead>
            <TableHead>Live</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map(group => (
            <GroupRows key={group.title} {...group} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
