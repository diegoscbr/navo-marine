import { render, screen, within } from '@testing-library/react'
import AboutPage, { metadata } from '@/app/about/page'

describe('About page', () => {
  const original = process.env.VERCEL_ENV

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2027-01-10T12:00:00Z'))
  })
  afterEach(() => {
    jest.useRealTimers()
    if (original === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = original
  })

  it('has one h1 and a page title', () => {
    render(<AboutPage />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(metadata.title).toMatch(/about/i)
  })

  it('shows role, numbers and source links for the Snipe Worlds', () => {
    render(<AboutPage />)
    const card = screen.getByRole('listitem', { name: 'Snipe World Championship 2026' })
    expect(card).toHaveAttribute('id', 'snipe-worlds-2026')
    expect(card).toHaveTextContent('NAVO’s role: supplied rental units.')
    expect(card).toHaveTextContent('88 entries, 9 races')
    expect(within(card).getByRole('link', { name: /final results/i })).toHaveAttribute(
      'href',
      expect.stringContaining('snipe.org'),
    )
  })

  it('marks the Club 420 Midwinters as upcoming and gives no numbers', () => {
    render(<AboutPage />)
    const card = screen.getByRole('listitem', { name: 'Club 420 Midwinters 2027' })
    expect(card).toHaveTextContent('NAVO’s role: upcoming rental supplier.')
    expect(card).not.toHaveTextContent(/\d+ (boats|entries)/)
  })

  it('hides unconfirmed events and placeholders in production', () => {
    process.env.VERCEL_ENV = 'production'
    render(<AboutPage />)
    expect(screen.queryByText(/star world championship/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/draft/i)).not.toBeInTheDocument()
  })

  it('shows labelled drafts on preview deployments', () => {
    process.env.VERCEL_ENV = 'preview'
    render(<AboutPage />)
    const card = screen.getByRole('listitem', { name: 'Star World Championship 2026' })
    expect(card).toHaveTextContent('NAVO’s role: needs a source.')
    expect(card).toHaveTextContent(/preview deployments only/)
    expect(screen.getByRole('heading', { name: /draft: the people/i })).toBeInTheDocument()
  })

  it('gives organizers one call to action', () => {
    render(<AboutPage />)
    expect(screen.getByRole('link', { name: 'Contact NAVO' })).toHaveAttribute('href', '/contact')
  })
})
