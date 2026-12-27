import { render, screen } from '@testing-library/react'
import { DataCapabilities } from '@/components/sections/DataCapabilities'

beforeAll(() => {
  jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve())
  jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined)
})
afterAll(() => { jest.restoreAllMocks() })

describe('DataCapabilities', () => {
  it('renders section heading', () => {
    render(<DataCapabilities />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'Race data during and after the event'
    )
  })

  it('renders all 5 data capabilities', () => {
    render(<DataCapabilities />)
    expect(screen.getByText(/gps tracking/i)).toBeInTheDocument()
    expect(screen.getByText(/wind.*current.*tactical/i)).toBeInTheDocument()
    expect(screen.getByText(/performance benchmarks/i)).toBeInTheDocument()
    expect(screen.getByText(/race comparison/i)).toBeInTheDocument()
    expect(screen.getByText(/live and post-event data/i)).toBeInTheDocument()
  })

  it('renders explore CTA linking to /contact', () => {
    render(<DataCapabilities />)
    const link = screen.getByRole('link', { name: /ask about race data/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/contact')
  })

  it('renders capabilities video element', () => {
    const { container } = render(<DataCapabilities />)
    const video = container.querySelector('video')
    expect(video).toBeInTheDocument()
    expect(video).toHaveAttribute('loop')
    expect(video).toHaveAttribute('playsinline')
    expect(video).toHaveAttribute('autoplay')
  })

  it('video source points to capabilities-ex.mp4', () => {
    const { container } = render(<DataCapabilities />)
    const source = container.querySelector('video source')
    expect(source).toHaveAttribute('src', '/video/capabilities-ex.mp4')
  })

  it('does NOT render the code mockup panel', () => {
    render(<DataCapabilities />)
    expect(screen.queryByText(/navo-telemetry-dashboard/i)).not.toBeInTheDocument()
  })
})
