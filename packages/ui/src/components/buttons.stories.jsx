import {
  AddButton,
  BackButton,
  CopyButton,
  DismissButton,
  InviteButton
} from '@ui/components/buttons'
import { SubmitButton } from '@ui/components/form'
import {
  NextButton,
  PrevButton
} from '@ui/components/Pagination/PaginationButtons'
import { GoogleOAuthButton } from '@ui/components/socialAuth'
import { Button } from '@ui/components/ui'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@ui/components/ui/table'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default {
  title: 'Overview/Buttons',
  parameters: { layout: 'fullscreen' }
}

const variants = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link'
]

const VariantsPreview = () => (
  <div className='flex flex-wrap items-center gap-2'>
    {variants.map(variant => (
      <Button key={variant} variant={variant}>
        {variant}
      </Button>
    ))}
  </div>
)

const SizesPreview = () => (
  <div className='flex flex-wrap items-center gap-2'>
    {['xs', 'sm', 'default', 'lg'].map(size => (
      <Button key={size} variant='outline' size={size}>
        {size}
      </Button>
    ))}
    {['icon-xs', 'icon-sm', 'icon', 'icon-lg'].map(size => (
      <Button key={size} variant='outline' size={size} aria-label={size}>
        <Plus />
      </Button>
    ))}
  </div>
)

// Used by DangerItem and confirm dialogs (delete, leave, remove, disconnect)
const DestructivePreview = () => (
  <div className='flex items-center gap-2'>
    <Button variant='destructive'>Delete</Button>
    <Button variant='destructive'>
      <Trash2 />
      Delete
    </Button>
    <Button variant='destructive' disabled>
      Delete
    </Button>
  </div>
)

const AddPreview = () => (
  <div className='flex items-center gap-4'>
    <AddButton label='Add Member' onClick={() => {}} />
    <AddButton label='Add Admin' onClick={() => {}} hideTextOnMobile={false} />
  </div>
)

const InvitePreview = () => (
  <div className='flex items-center gap-4'>
    <InviteButton label='Invite Member' onClick={() => {}} />
    <InviteButton
      label='Invite Admin'
      onClick={() => {}}
      hideTextOnMobile={false}
    />
  </div>
)

// CopyButton stays hidden until its `group/copy` parent is hovered
const CopyPreview = () => (
  <div className='group/copy flex items-center gap-1 text-sm'>
    usr_12345
    <CopyButton value='usr_12345' />
  </div>
)

// Submits under 500ms only disable the button. Slower ones show the spinner
const SubmitPreview = ({ loadTime }) => {
  const [isLoading, setIsLoading] = useState(false)

  const submit = event => {
    event.preventDefault()
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), loadTime)
  }

  return (
    <form onSubmit={submit}>
      <SubmitButton isLoading={isLoading}>Save ({loadTime}ms)</SubmitButton>
    </form>
  )
}

const PaginationPreview = () => (
  <div className='flex items-center gap-1'>
    <PrevButton onClick={() => {}} disabled />
    <NextButton onClick={() => {}} />
  </div>
)

const GoogleOAuthPreview = () => (
  <div className='w-64'>
    <GoogleOAuthButton onClick={() => {}} />
  </div>
)

// Rows are grouped by where the buttons come from
const groups = [
  {
    title: 'Base Button',
    rows: [
      { name: 'Variants', path: 'ui/button.jsx', Preview: VariantsPreview },
      { name: 'Sizes', path: 'ui/button.jsx', Preview: SizesPreview }
    ]
  },
  {
    title: 'Actions',
    rows: [
      {
        name: 'Destructive',
        path: 'ui/button.jsx',
        Preview: DestructivePreview
      },
      { name: 'AddButton', path: 'buttons/AddButton.jsx', Preview: AddPreview },
      {
        name: 'InviteButton',
        path: 'buttons/InviteButton.jsx',
        Preview: InvitePreview
      },
      {
        name: 'BackButton',
        path: 'buttons/BackButton.jsx',
        Preview: BackButton
      },
      {
        name: 'CopyButton',
        path: 'buttons/CopyButton.jsx',
        Preview: CopyPreview
      },
      {
        name: 'DismissButton',
        path: 'buttons/DismissButton.jsx',
        Preview: () => <DismissButton onClick={() => {}} />
      }
    ]
  },
  {
    title: 'Forms',
    rows: [
      {
        name: 'SubmitButton',
        path: 'form/SubmitButton.jsx',
        Preview: SubmitPreview
      },
      {
        name: 'GoogleOAuthButton',
        path: 'socialAuth/GoogleOAuthButton.jsx',
        Preview: GoogleOAuthPreview
      }
    ]
  },
  {
    title: 'Navigation',
    rows: [
      {
        name: 'PrevButton / NextButton',
        path: 'Pagination/PaginationButtons.jsx',
        Preview: PaginationPreview
      }
    ]
  }
]

const GroupRows = ({ title, rows, args }) => (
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
          <Preview {...args} />
        </TableCell>
      </TableRow>
    ))}
  </>
)

export const Comparison = {
  argTypes: {
    loadTime: {
      control: { type: 'range', min: 100, max: 3000, step: 100 }
    }
  },
  args: { loadTime: 300 },
  render: args => (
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
            <GroupRows key={group.title} {...group} args={args} />
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
