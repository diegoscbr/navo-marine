import { render, screen } from '@testing-library/react'
import Page from '@/app/page'

const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING

describe('Home page', () => {
  it('orders the page: message, events, how it works, proof, sailors, partners', () => {
    render(<Page />)
    const parts = [
      screen.getByRole('heading', { level: 1, name: /race technology/i }),
      screen.getByRole('link', { name: /snipe world championship 2026/i }),
      screen.getByRole('heading', { name: 'How a regatta runs with NAVO' }),
      screen.getByRole('heading', { name: 'What happened at the Halloween Howler' }),
      screen.getByRole('heading', { name: 'Racing with an Atlas 2' }),
      screen.getByText('Official brand partner'),
      screen.getByRole('heading', { name: 'Used by' }),
    ]
    for (let i = 1; i < parts.length; i++) {
      expect(parts[i - 1].compareDocumentPosition(parts[i]) & FOLLOWS).toBeTruthy()
    }
  })

  it('links to renting and buying directly', () => {
    render(<Page />)
    const main = screen.getByRole('main')
    expect(main.querySelector('a[href="/reserve"]')).not.toBeNull()
    expect(main.querySelector('a[href="/products/atlas-2"]')).not.toBeNull()
  })
})
