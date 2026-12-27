import Image from 'next/image'
import type { EvidenceEvent } from '@/lib/evidence/events'

type ClassMarkProps = {
  event: Pick<EvidenceEvent, 'className' | 'classLogo'>
}

/** Class logo, or the class name in type when no logo is supplied. */
export function ClassMark({ event }: ClassMarkProps) {
  if (!event.classLogo) {
    return (
      <span className="whitespace-nowrap font-heading text-lg font-semibold text-white">
        {event.className}
      </span>
    )
  }

  return (
    <Image
      src={event.classLogo.src}
      alt={`${event.className} class`}
      width={event.classLogo.width}
      height={event.classLogo.height}
      className="h-8 w-auto max-w-20 object-contain"
      unoptimized={event.classLogo.src.endsWith('.svg')}
    />
  )
}
