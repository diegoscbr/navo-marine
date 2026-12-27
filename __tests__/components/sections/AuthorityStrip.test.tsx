import { render, screen } from '@testing-library/react'
import { AuthorityStrip } from '@/components/sections/AuthorityStrip'

describe('AuthorityStrip', () => {
  it('renders Vakaros partnership credential', () => {
    render(<AuthorityStrip />)
    expect(screen.getByText('Official brand partner')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Vakaros' })).toBeInTheDocument()
  })

  it('renders UR SAILING partnership credential', () => {
    render(<AuthorityStrip />)
    expect(screen.getByText('Premier partner')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'UR SAILING' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /cyclops/i })).not.toBeInTheDocument()
  })

  it('does not list SailViewer', () => {
    render(<AuthorityStrip />)
    expect(screen.queryByText(/sailviewer/i)).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
