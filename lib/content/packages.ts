export type PackageContent = {
  image: string
  description: string
  equipment: string[]
}

/** Copy for the race management packages. Names and prices come from the database. */
export const PACKAGE_CONTENT: Record<string, PackageContent> = {
  'race-committee-package': {
    image: '/rc-standard.jpg',
    description: 'A committee tablet with race software installed.',
    equipment: ['1× committee tablet'],
  },
  'rc-wl-course-package': {
    image: '/windward-leeward-new.jpg',
    description: 'Atlas 2 units and a committee tablet for windward-leeward racing.',
    equipment: ['5× Atlas 2 units', '1× committee tablet'],
  },
  'racesense-management-services': {
    image: '/race-management-official.jpg',
    description: 'NAVO sends a race director and provides the data platform during your event.',
    equipment: ['Dedicated race director on site', 'Data platform during the event'],
  },
}
