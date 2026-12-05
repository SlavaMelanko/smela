export const StatItem = ({ label, value }) => (
  <div className='flex items-baseline gap-1.5'>
    <span className='text-xs text-muted-foreground'>{label}</span>
    <span className='text-base font-semibold tabular-nums'>{value}</span>
  </div>
)
