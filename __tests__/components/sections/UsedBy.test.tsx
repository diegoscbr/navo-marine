import { render, screen } from '@testing-library/react'
import { UsedBy } from '@/components/sections/UsedBy'

describe('UsedBy', () => {
  it('shows the club, its burgee and a source', () => {
    render(<UsedBy />)
    expect(screen.getByRole('heading', { name: 'Used by' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /coconut grove sailing club/i })).toBeInTheDocument()
    expect(screen.getByText('Runs its racing on Vakaros.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /vakaros report/i })).toHaveAttribute(
      'href',
      expect.stringContaining('vakaros.com'),
    )
  })
})
