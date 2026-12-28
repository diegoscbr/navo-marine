import { act, fireEvent, render, screen } from '@testing-library/react'
import { HeroMotion, useHeroMotion } from '@/components/backgrounds/HeroMotion'

function Animation({ name }: { name: string }) {
  const { ready, paused } = useHeroMotion()
  return <p>{`${name}: ${ready ? (paused ? 'paused' : 'moving') : 'waiting'}`}</p>
}

describe('HeroMotion', () => {
  it('waits for the page, then pauses every animation with one button', () => {
    jest.useFakeTimers()
    render(
      <HeroMotion>
        <Animation name="background" />
        <Animation name="logo" />
      </HeroMotion>,
    )
    expect(screen.getByText('logo: waiting')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(1000)
    })
    expect(screen.getByText('logo: moving')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Pause animation' }))
    expect(screen.getByText('background: paused')).toBeInTheDocument()
    expect(screen.getByText('logo: paused')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play animation' })).toBeInTheDocument()
    jest.useRealTimers()
  })
})
