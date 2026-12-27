import { act, fireEvent, render, screen } from '@testing-library/react'
import { HeroAscii } from '@/components/backgrounds/HeroAscii'

describe('HeroAscii', () => {
  it('waits for the page, then lets visitors pause and restart the motion', () => {
    jest.useFakeTimers()
    render(<HeroAscii />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(1000)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Pause background' }))
    expect(screen.getByRole('button', { name: 'Play background' })).toBeInTheDocument()
    jest.useRealTimers()
  })
})
