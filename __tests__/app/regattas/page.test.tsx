import { render, screen } from '@testing-library/react'
import RegattasPage from '@/app/regattas/page'
import { REQUEST_DETAILS } from '@/lib/content/contact'

describe('/regattas', () => {
  beforeEach(() => {
    render(<RegattasPage />)
  })

  it('has one h1 and covers before, during and after', () => {
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    for (const name of ['Before the event', 'On race day', 'After racing']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
  })

  it('opens an email that lists what NAVO needs', () => {
    const href = screen
      .getByRole('link', { name: 'Email your regatta details' })
      .getAttribute('href') as string
    expect(href).toMatch(/^mailto:info@navomarine\.com\?subject=/)
    expect(decodeURIComponent(href)).toContain('Class and expected fleet size:')
    for (const detail of REQUEST_DETAILS) expect(screen.getByText(detail)).toBeInTheDocument()
  })

  it('gives a phone number for visitors without an email app', () => {
    expect(screen.getByRole('link', { name: '619-288-9746' })).toHaveAttribute(
      'href',
      'tel:+16192889746',
    )
  })

  it('shows the Howler numbers with who reported them and who states the role', () => {
    const proof = screen.getByRole('region', { name: /halloween howler/i })
    expect(proof).toHaveTextContent('107')
    expect(proof).toHaveTextContent('Vakaros reported these numbers')
    expect(proof).toHaveTextContent('Role stated by NAVO')
  })
})
