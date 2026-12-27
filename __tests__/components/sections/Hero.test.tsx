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

  it('credits the race photo and does not present it as a NAVO event', () => {
    render(<Hero />)
    expect(
      screen.getByText('J/70 World Championship 2024. Photo: Hannah Lee Noll.'),
    ).toBeInTheDocument()
  })

  it('does not load the old video', () => {
    const { container } = render(<Hero />)
    expect(container.querySelector('video')).toBeNull()
  })
})
