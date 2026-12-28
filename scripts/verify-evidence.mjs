/*
 * Recounts every number published on the site from the raw result files,
 * then compares them with lib/evidence/events.ts.
 *
 *   node scripts/verify-evidence.mjs <folder>
 *
 * The folder holds the files named below (download links are in
 * docs/evidence/event-evidence.md). Needs Node 22.18+ and pdftotext (poppler).
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { EVIDENCE_EVENTS } from '../lib/evidence/events.ts'

const RESULT_FILES = [
  {
    eventId: 'snipe-worlds-2026',
    file: 'snipe-worlds-2026-results.pdf',
    sha256: 'c36f8227e637d83f63493f6f7a5f24f2dc36deba8d83a39e6ce9e467527e8a60',
    totalColumn: 'Points',
  },
]

// Numbers quoted from an article: the saved page must contain each quote.
const QUOTED_FACTS = [
  {
    eventId: 'halloween-howler-2026',
    file: 'halloween-howler-2026-article.html',
    quotes: {
      entries: '216 entries',
      'Optimists on one start line': '107 Optis on one start line',
      races: 'Five races',
      'general recalls': 'no general recalls',
    },
  },
]

/** Boats = finishing positions 1..n with no gaps. Races = numbered score columns. */
function countResults(text, totalColumn) {
  const lines = text.split('\n')

  const header = lines.find((line) => new RegExp(`\\s1\\s+2\\s+3\\s.*${totalColumn}\\s*$`).test(line))
  if (!header) throw new Error('No header row with race columns found')
  const races = header.trim().split(/\s+/).filter((cell) => /^\d+$/.test(cell)).length

  let boats = 0
  for (const line of lines) {
    const position = line.match(/^\s{0,3}(\d+)\s{2,}\S/)
    if (position && Number(position[1]) === boats + 1) boats += 1
  }
  return { boats, races }
}

function main(folder) {
  let failed = false

  for (const { eventId, file, sha256, totalColumn } of RESULT_FILES) {
    const path = join(folder, file)
    const hash = createHash('sha256').update(readFileSync(path)).digest('hex')
    const text = execFileSync('pdftotext', ['-layout', path, '-'], { encoding: 'utf8' })
    const counted = countResults(text, totalColumn)
    const event = EVIDENCE_EVENTS.find((candidate) => candidate.id === eventId)

    console.log(`\n${event.name}`)
    console.log(`  file ${hash === sha256 ? 'unchanged since last check' : 'CHANGED since last check, reread it'}`)

    for (const fact of event.facts) {
      const actual = fact.unit === 'races' ? counted.races : counted.boats
      const matches = actual === fact.value
      if (!matches) failed = true
      console.log(`  ${matches ? 'ok   ' : 'WRONG'} ${fact.unit}: site says ${fact.value}, file says ${actual}`)
    }
  }

  for (const { eventId, file, quotes } of QUOTED_FACTS) {
    const event = EVIDENCE_EVENTS.find((candidate) => candidate.id === eventId)
    const article = readFileSync(join(folder, file), 'utf8')
    console.log(`\n${event.name}`)
    for (const fact of event.facts) {
      const quote = quotes[fact.unit]
      const number = { Five: 5, no: 0 }[quote?.split(' ')[0]] ?? parseInt(quote, 10)
      const ok = quote !== undefined && article.includes(quote) && number === fact.value
      if (!ok) failed = true
      console.log(`  ${ok ? 'ok   ' : 'WRONG'} site says ${fact.value} ${fact.unit}, article says "${quote}"`)
    }
  }

  const checked = new Set([...RESULT_FILES, ...QUOTED_FACTS].map((entry) => entry.eventId))
  for (const event of EVIDENCE_EVENTS) {
    if (event.facts.length > 0 && !checked.has(event.id)) {
      failed = true
      console.log(`\nWRONG ${event.name} publishes numbers but has no raw file here`)
    }
  }
  process.exit(failed ? 1 : 0)
}

const folder = process.argv[2]
if (!folder) {
  console.error('Usage: node scripts/verify-evidence.mjs <folder with result PDFs>')
  process.exit(2)
}
main(folder)
