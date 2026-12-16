import { mapAbbr } from '../match'

export const MapThumb = ({ map }) => {
  if (map.imageUrl) {
    return (
      <img
        src={map.imageUrl}
        alt=''
        className='aspect-16/10 h-12 shrink-0 rounded-md object-cover'
      />
    )
  }

  return (
    <div
      aria-hidden
      className='flex aspect-16/10 h-12 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground'
    >
      {mapAbbr(map)}
    </div>
  )
}
