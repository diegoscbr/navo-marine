import { render, screen } from '@testing-library/react'
import { CoreCapabilities } from '@/components/sections/CoreCapabilities'

describe('CoreCapabilities', () => {
  it('renders section heading', () => {
    render(<CoreCapabilities />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'What NAVO does'
    )
  })

  it('renders all 3 capability cards', () => {
    render(<CoreCapabilities />)
    expect(screen.getByText('Atlas 2 setup')).toBeInTheDocument()
    expect(screen.getByText('Race management')).toBeInTheDocument()
    expect(screen.getByText('Race data analysis')).toBeInTheDocument()
  })

  it('renders capability descriptions', () => {
    render(<CoreCapabilities />)
    expect(screen.getByText(/vakaros atlas 2/i)).toBeInTheDocument()
    expect(screen.getByText(/manage regattas with Vakaros RaceSense/i)).toBeInTheDocument()
    expect(screen.getAllByText(/post-race analysis/i).length).toBeGreaterThan(0)
  })
})
