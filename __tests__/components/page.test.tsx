import { render, screen } from '@testing-library/react'
import Page from '@/app/page'

beforeAll(() => {
  jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve())
  jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined)
})
afterAll(() => { jest.restoreAllMocks() })

describe('Home page', () => {
  it('renders Hero headline', () => {
    render(<Page />)
    expect(screen.getByRole('heading', { name: /technology that moves/i })).toBeInTheDocument()
  })

  it('shows the event band between the hero and the partner strip', () => {
    render(<Page />)
    const headline = screen.getByRole('heading', { name: /technology that moves/i })
    const evidence = screen.getByRole('link', { name: /snipe world championship 2026/i })
    const partners = screen.getByText('OFFICIAL BRAND PARTNER')
    const after = Node.DOCUMENT_POSITION_FOLLOWING
    expect(headline.compareDocumentPosition(evidence) & after).toBeTruthy()
    expect(evidence.compareDocumentPosition(partners) & after).toBeTruthy()
  })

  it('renders VakarosSection heading', () => {
    render(<Page />)
    expect(screen.getByRole('heading', { name: /official vakaros/i })).toBeInTheDocument()
  })

  it('does NOT render CoreCapabilities section', () => {
    render(<Page />)
    expect(screen.queryByRole('heading', { name: /built for high-performance/i })).not.toBeInTheDocument()
  })

  it('does NOT render RaceManagement section', () => {
    render(<Page />)
    expect(screen.queryByRole('heading', { name: /elite race execution/i })).not.toBeInTheDocument()
  })

  it('does NOT render contact section', () => {
    render(<Page />)
    expect(screen.queryByRole('heading', { name: /get in touch/i })).not.toBeInTheDocument()
  })
})
