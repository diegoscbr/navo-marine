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

  it('loads no photo or video, so the text can paint first', () => {
    const { container } = render(<Hero />)
    expect(container.querySelector('img, video')).toBeNull()
  })
})
