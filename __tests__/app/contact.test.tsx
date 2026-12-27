import { render, screen } from '@testing-library/react'
import ContactPage from '@/app/contact/page'

jest.mock('next/navigation', () => ({ usePathname: () => '/contact' }))

describe('/contact page', () => {
  it('renders the page heading', () => {
    render(<ContactPage />)
    expect(screen.getByRole('heading', { level: 1, name: 'Contact NAVO' })).toBeInTheDocument()
  })
})
