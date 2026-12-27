import { render, screen } from '@testing-library/react'
import { EvidenceStrip } from '@/components/sections/EvidenceStrip'
import { publishedEvents } from '@/lib/evidence/events'

const events = publishedEvents(new Date('2027-01-10T12:00:00Z'))

describe('EvidenceStrip', () => {
  it('links each event to its sources on the About page', () => {
    render(<EvidenceStrip events={events} />)
    for (const event of events) {
      expect(screen.getByRole('link', { name: new RegExp(event.name) })).toHaveAttribute(
        'href',
        `/about#${event.id}`,
      )
    }
  })

  it('shows three regattas with logos under one heading', () => {
    render(<EvidenceStrip events={events} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getAllByText('Event partner')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Event partner' })).toBeInTheDocument()
    for (const name of ['Snipe class', 'Club 420 class', 'Howler Regatta, Coconut Grove Sailing Club']) {
      expect(screen.getByRole('img', { name })).toBeInTheDocument()
    }
  })

  it('renders nothing when there are no events', () => {
    const { container } = render(<EvidenceStrip events={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
