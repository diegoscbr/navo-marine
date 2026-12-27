import { fireEvent, render, screen } from '@testing-library/react'
import { StartLineIllustration } from '@/components/sections/StartLineIllustration'

describe('StartLineIllustration', () => {
  it('is labelled as an illustration and explains the early start', () => {
    render(<StartLineIllustration />)
    expect(screen.getByText(/illustration, not live data/i)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /one boat is over the line/i })).toBeInTheDocument()
  })

  it('moves only after someone presses play', () => {
    render(<StartLineIllustration />)
    expect(screen.getByRole('img')).not.toHaveClass('start-line-play')
    fireEvent.click(screen.getByRole('button', { name: 'Play the start' }))
    expect(screen.getByRole('img')).toHaveClass('start-line-play')
  })
})
