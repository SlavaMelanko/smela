import { cn } from '@ui/lib/utils'

// Row click is a mouse shortcut for the toggle button, so it skips text
// selection and clicks that links or the button already handle
const isRowClick = event =>
  !window.getSelection()?.toString() && !event.target.closest('a, button')

export const ToggleRow = ({ onToggle, className, children }) => (
  <div
    onClick={event => isRowClick(event) && onToggle()}
    className={cn('group/row cursor-pointer', className)}
  >
    {children}
  </div>
)
