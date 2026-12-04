export const StatItem = ({ label, value }) => (
  <div className='flex flex-col'>
    <span className='text-xs text-muted-foreground'>{label}</span>
    <span className='text-base font-semibold tabular-nums'>{value}</span>
  </div>
)
