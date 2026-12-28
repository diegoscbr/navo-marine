import { render, screen } from '@testing-library/react'
import { Hero } from '@/components/sections/Hero'

describe('Hero', () => {
  it('says what NAVO does and sends organizers to /regattas', () => {
    render(<Hero />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Race technology for your regatta',
    )
    expect(screen.getByRole('link', { name: 'Plan your regatta' })).toHaveAttribute(
      'href',
      '/regattas',
    )
  })

  it('keeps renting one click away', () => {
    render(<Hero />)
    expect(screen.getByRole('link', { name: 'Rent an Atlas 2' })).toHaveAttribute('href', '/reserve')
  })

  it('shows the NAVO logo above the headline', () => {
    render(<Hero />)
    const logo = screen.getByRole('img', { name: 'NAVO Marine Technologies' })
    const headline = screen.getByRole('heading', { level: 1 })
    expect(logo.compareDocumentPosition(headline)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('hides the photo from screen readers, because it only decorates', () => {
    const { container } = render(<Hero />)
    const photo = container.querySelector('img[src*="optimist"]')
    expect(photo?.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})
