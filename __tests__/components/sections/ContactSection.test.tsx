import { render, screen } from '@testing-library/react'
import { ContactSection } from '@/components/sections/ContactSection'

describe('ContactSection', () => {
  it('gives email, phone and a separate path for organizers', () => {
    render(<ContactSection />)
    expect(screen.getByRole('link', { name: 'info@navomarine.com' })).toHaveAttribute(
      'href',
      'mailto:info@navomarine.com',
    )
    expect(screen.getByRole('link', { name: '619-288-9746' })).toHaveAttribute(
      'href',
      'tel:+16192889746',
    )
    expect(screen.getByRole('link', { name: /request help with your regatta/i })).toHaveAttribute(
      'href',
      '/regattas#request',
    )
  })
})
