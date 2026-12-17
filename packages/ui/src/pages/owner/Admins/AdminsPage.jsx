import { InviteButton } from '@ui/components/buttons'
import { SearchInput } from '@ui/components/inputs'
import { PageContent } from '@ui/components/PageContent'
import { Pagination } from '@ui/components/Pagination'
import { Spinner } from '@ui/components/Spinner'
import { ErrorState } from '@ui/components/states'
import {
  ColumnVisibilityDropdown,
  sortableTableFeatures,
  Table,
  useTableConfig
} from '@ui/components/table'
import {
  createInviteItem,
  createOpenItem
} from '@ui/components/table/contextMenuItems'
import { useCurrentUser } from '@ui/hooks/useAuth'
import { useLocale } from '@ui/hooks/useLocale'
import { useAdmins } from '@ui/hooks/useOwner'
import { useNavigate } from '@ui/hooks/useRouter'
import { useSpinDelay } from '@ui/hooks/useSpinDelay'
import { useTableState } from '@ui/hooks/useTableState'
import { useState } from 'react'

import { getColumns } from './columns'
import { useInvite } from './useAdminInvite'

const Toolbar = ({ children }) => (
  <div className='flex min-h-11 items-center gap-4'>{children}</div>
)

export const AdminsPage = () => {
  const { t, formatDate } = useLocale()
  const { can } = useCurrentUser()
  const navigate = useNavigate()

  const { apiParams, setParams, searchValue, setSearchValue } = useTableState()
  const { admins, pagination, isPending, isError, error, refetch } =
    useAdmins(apiParams)
  const {
    openInviteDialog,
    handleResendInvite,
    isResending,
    handleCancelInvite,
    isCancelling
  } = useInvite()

  const columns = getColumns(t, formatDate)
  const [sorting, setSorting] = useState([])

  const canManageAdmins = can('manage:admins')

  const openAdminProfile = admin => navigate(`/admins/${admin.id}`)

  const contextMenu = [
    createOpenItem(t, openAdminProfile),
    createInviteItem(t, {
      handleResendInvite,
      isResending,
      handleCancelInvite,
      isCancelling
    })
  ]

  const config = useTableConfig('admins', {
    features: sortableTableFeatures,
    columns,
    data: admins,
    state: { sorting },
    onSortingChange: setSorting
  })

  const changeLimit = limit => {
    setParams({ limit }, { resetPage: true })
  }

  const changePage = page => {
    setParams({ page })
  }

  const isInitialLoad = isPending && !admins.length
  const showSpinner = useSpinDelay(isInitialLoad)

  if (isError) {
    return <ErrorState error={error} onRetry={refetch} />
  }

  if (isInitialLoad || showSpinner) {
    return <Spinner />
  }

  return (
    <PageContent>
      <Toolbar>
        <SearchInput
          className='flex-1'
          placeholder={t('searchBy.users')}
          value={searchValue}
          onChange={setSearchValue}
        />
        <ColumnVisibilityDropdown
          config={config}
          createLabel={id => t(`table.users.${id}`)}
        />
        {canManageAdmins && (
          <InviteButton label={t('invite.cta')} onClick={openInviteDialog} />
        )}
      </Toolbar>

      <Table
        config={config}
        onRowClick={openAdminProfile}
        contextMenu={contextMenu}
      />
      <Pagination
        pagination={pagination}
        onPageChange={changePage}
        onLimitChange={changeLimit}
      />
    </PageContent>
  )
}
