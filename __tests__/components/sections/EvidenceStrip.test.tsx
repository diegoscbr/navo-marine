import { render, screen } from '@testing-library/react'
import { EvidenceStrip } from '@/components/sections/EvidenceStrip'
import { draftEvents, publishedEvents } from '@/lib/evidence/events'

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

  it('shows class logos with alt text, and the class name when there is no logo', () => {
    render(<EvidenceStrip events={events} />)
    expect(screen.getByRole('img', { name: 'Snipe class' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Club 420 class' })).toBeInTheDocument()
    expect(screen.getByText('E Scow')).toBeInTheDocument()
  })

  it('marks upcoming events as upcoming', () => {
    render(<EvidenceStrip events={events} />)
    expect(screen.getByRole('link', { name: /club 420 midwinters/i })).toHaveTextContent(
      'Upcoming rental supplier',
    )
  })

  it('labels drafts, and leaves them out unless passed', () => {
    const { rerender } = render(<EvidenceStrip events={events} />)
    expect(screen.queryByText(/star world championship/i)).not.toBeInTheDocument()
    rerender(<EvidenceStrip events={events} drafts={draftEvents()} />)
    expect(screen.getByRole('link', { name: /star world championship/i })).toHaveTextContent(
      'Draft: needs a source',
    )
  })

  it('renders nothing when there are no events', () => {
    const { container } = render(<EvidenceStrip events={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
