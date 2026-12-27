import Image from 'next/image'
import type { EvidenceLogo } from '@/lib/evidence/events'

/** Event, class or club logo. Dark artwork gets a white tile. */
export function LogoMark({ logo }: { logo: EvidenceLogo }) {
  const image = (
    <Image
      src={logo.src}
      alt={logo.alt}
      width={logo.width}
      height={logo.height}
      className={logo.onWhite ? 'h-14 w-auto object-contain' : 'h-8 w-auto max-w-20 object-contain'}
      unoptimized={logo.src.endsWith('.svg')}
    />
  )

  return logo.onWhite ? <span className="rounded-lg bg-white p-1">{image}</span> : image
}
